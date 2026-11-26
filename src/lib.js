import { useCallback, useEffect, useState } from 'react'
import { findProduct } from './catalog.js'

/* ---------- formatação ---------- */
export const brl = (cents) =>
  (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export const normalize = (s) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()

export function packLabel(product, qty) {
  if (product.packGrams) {
    const g = product.packGrams * qty
    const w = g >= 1000 ? `${(g / 1000).toLocaleString('pt-BR')} kg` : `${g} g`
    return qty === 1 ? w : `${qty} × ${product.pack} = ${w}`
  }
  return `${qty} × ${product.pack}`
}

export const lineTotal = (product, qty) => product.priceCents * qty

export const onlyDigits = (s) => s.replace(/\D/g, '')

export function maskPhone(v) {
  const d = onlyDigits(v).slice(0, 11)
  if (d.length <= 2) return d
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
}

export function maskCep(v) {
  const d = onlyDigits(v).slice(0, 8)
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d
}

/* ---------- armazenamento local (demonstração) ---------- */
const memory = new Map()
export function readStore(key, fallback) {
  try {
    const raw = localStorage.getItem(key) ?? memory.get(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}
export function writeStore(key, value) {
  const raw = JSON.stringify(value)
  memory.set(key, raw)
  try {
    localStorage.setItem(key, raw)
  } catch {
    /* modo privado ou armazenamento cheio: fica só na memória */
  }
}

/* ---------- rotas no hash (funciona no GitHub Pages) ---------- */
export function parseHash() {
  const h = window.location.hash.replace(/^#/, '') || '/'
  const [path, query = ''] = h.split('?')
  const params = new URLSearchParams(query)
  const m = path.match(/^\/produto\/([a-z0-9-]+)$/)
  if (m) return { view: 'product', id: m[1], params }
  if (path === '/privacidade') return { view: 'privacy', params }
  return { view: 'shop', params }
}

export function useRoute() {
  const [route, setRoute] = useState(parseHash)
  useEffect(() => {
    const on = () => setRoute(parseHash())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  const go = useCallback((hash, { replace = false } = {}) => {
    const url = `${window.location.pathname}${window.location.search}#${hash}`
    if (replace) {
      window.history.replaceState(null, '', url)
      setRoute(parseHash())
    } else {
      window.location.hash = hash
    }
  }, [])
  return [route, go]
}

/* ---------- carrinho ---------- */
const CART_KEY = 'feira-do-dia:cart:v2'

function loadCart() {
  const saved = readStore(CART_KEY, {})
  const clean = {}
  for (const [id, qty] of Object.entries(saved || {})) {
    const p = findProduct(id)
    if (p && p.available && Number.isInteger(qty) && qty > 0) clean[id] = Math.min(qty, 99)
  }
  return clean
}

export function useCart() {
  const [items, setItems] = useState(loadCart)
  useEffect(() => writeStore(CART_KEY, items), [items])
  const setQty = useCallback((id, qty) => {
    setItems((cur) => {
      const next = { ...cur }
      if (qty <= 0) delete next[id]
      else next[id] = Math.min(qty, 99)
      return next
    })
  }, [])
  const clear = useCallback(() => setItems({}), [])
  const lines = Object.entries(items)
    .map(([id, qty]) => ({ product: findProduct(id), qty }))
    .filter((l) => l.product)
  return {
    items,
    lines,
    count: lines.reduce((s, l) => s + l.qty, 0),
    subtotalCents: lines.reduce((s, l) => s + lineTotal(l.product, l.qty), 0),
    setQty,
    clear,
  }
}

/* ---------- contas e pedidos (demonstração, só neste navegador) ---------- */
const USERS = 'feira-do-dia:users:v1'
const SESSION = 'feira-do-dia:session:v2'
const ORDERS = 'feira-do-dia:orders:v1'
const SEQ = 'feira-do-dia:order-seq:v1'
const SESSION_DAYS = 30

export const emailOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim().toLowerCase())

export function passwordProblem(pw) {
  if (pw.length < 8) return 'Use pelo menos 8 caracteres.'
  return null
}

export function validateContact(c, { needAddress = true } = {}) {
  if (c.name.trim().split(/\s+/).filter(Boolean).length < 2)
    return { field: 'name', error: 'Informe nome e sobrenome.' }
  if ('email' in c && !emailOk(c.email)) return { field: 'email', error: 'Informe um e-mail válido, como nome@exemplo.com.' }
  const ph = onlyDigits(c.phone)
  if (ph.length < 10 || ph.length > 11) return { field: 'phone', error: 'Informe o telefone com DDD, como (83) 99999-0000.' }
  if (needAddress) {
    if (!c.address.street.trim()) return { field: 'street', error: 'Informe a rua.' }
    if (!c.address.number.trim()) return { field: 'number', error: 'Informe o número ou “s/n”.' }
    if (!c.address.hood.trim()) return { field: 'hood', error: 'Escolha o bairro.' }
  }
  return null
}

const hex = (buf) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('')
const unhex = (s) => new Uint8Array((s.match(/.{2}/g) ?? []).map((h) => parseInt(h, 16)))
const randomHex = (n) => hex(crypto.getRandomValues(new Uint8Array(n)))

async function hashPassword(pw, salt) {
  const subtle = globalThis.crypto?.subtle
  if (!subtle) throw new Error('Este navegador não consegue proteger a senha. Abra a loja por https.')
  const key = await subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits'])
  const bits = await subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: unhex(salt), iterations: 210000 }, key, 256)
  return hex(bits)
}

function sameHash(a, b) {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

const cleanAddress = (a) => ({
  cep: maskCep(a.cep || ''),
  street: a.street.trim(),
  number: a.number.trim(),
  hood: a.hood.trim(),
  complement: (a.complement || '').trim(),
})

export function nextOrderNumber() {
  const n = readStore(SEQ, 0) + 1
  writeStore(SEQ, n)
  return `FD-${String(n).padStart(4, '0')}`
}

export function useAuth() {
  const [users, setUsers] = useState(() => readStore(USERS, []))
  const [session, setSession] = useState(() => {
    const s = readStore(SESSION, null)
    return s && s.expires > Date.now() ? s : null
  })
  const [orders, setOrders] = useState(() => readStore(ORDERS, []))
  const [lock, setLock] = useState({ n: 0, until: 0 })

  useEffect(() => writeStore(USERS, users), [users])
  useEffect(() => writeStore(SESSION, session), [session])
  useEffect(() => writeStore(ORDERS, orders), [orders])

  const user = session ? users.find((u) => u.id === session.uid) ?? null : null
  const startSession = (uid) => setSession({ uid, expires: Date.now() + SESSION_DAYS * 864e5 })

  const register = useCallback(
    async (data) => {
      const bad = validateContact(data)
      if (bad) return bad
      const pwBad = passwordProblem(data.password)
      if (pwBad) return { field: 'password', error: pwBad }
      const email = data.email.trim().toLowerCase()
      if (users.some((u) => u.email === email))
        return { field: 'email', error: 'Este e-mail já tem conta neste navegador. Use “Entrar”.' }
      const salt = randomHex(16)
      const hash = await hashPassword(data.password, salt)
      const u = {
        id: randomHex(8),
        name: data.name.trim().replace(/\s+/g, ' '),
        email,
        phone: maskPhone(data.phone),
        address: cleanAddress(data.address),
        salt,
        hash,
        createdAt: new Date().toISOString(),
      }
      setUsers((cur) => [...cur, u])
      startSession(u.id)
      return null
    },
    [users],
  )

  const login = useCallback(
    async (email, pw) => {
      const now = Date.now()
      if (lock.until > now) return { error: `Muitas tentativas. Tente de novo em ${Math.ceil((lock.until - now) / 1000)} s.` }
      if (!emailOk(email) || !pw) return { error: 'Informe e-mail e senha.' }
      const u = users.find((x) => x.email === email.trim().toLowerCase())
      const h = await hashPassword(pw, u?.salt ?? '00'.repeat(16))
      if (!u || !sameHash(h, u.hash)) {
        setLock((l) => (l.n + 1 >= 5 ? { n: 0, until: Date.now() + 30000 } : { n: l.n + 1, until: 0 }))
        return { error: 'E-mail ou senha incorretos.' }
      }
      setLock({ n: 0, until: 0 })
      startSession(u.id)
      return null
    },
    [users, lock],
  )

  const logout = useCallback(() => setSession(null), [])

  const updateProfile = useCallback(
    (data) => {
      if (!user) return { error: 'Entre na sua conta.' }
      const bad = validateContact(data)
      if (bad) return bad
      setUsers((cur) =>
        cur.map((u) =>
          u.id === user.id
            ? { ...u, name: data.name.trim().replace(/\s+/g, ' '), phone: maskPhone(data.phone), address: cleanAddress(data.address) }
            : u,
        ),
      )
      return null
    },
    [user],
  )

  const changePassword = useCallback(
    async (current, next) => {
      if (!user) return { error: 'Entre na sua conta.' }
      const bad = passwordProblem(next)
      if (bad) return { field: 'next', error: bad }
      if (!sameHash(await hashPassword(current, user.salt), user.hash))
        return { field: 'current', error: 'A senha atual não confere.' }
      const salt = randomHex(16)
      const hash = await hashPassword(next, salt)
      setUsers((cur) => cur.map((u) => (u.id === user.id ? { ...u, salt, hash } : u)))
      return null
    },
    [user],
  )

  const deleteAccount = useCallback(() => {
    if (!user) return
    setUsers((cur) => cur.filter((u) => u.id !== user.id))
    setOrders((cur) => cur.filter((o) => o.userId !== user.id))
    setSession(null)
  }, [user])

  const exportData = useCallback(() => {
    if (!user) return
    const { salt, hash, ...profile } = user
    const data = { perfil: profile, pedidos: orders.filter((o) => o.userId === user.id) }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'meus-dados-feira-do-dia.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }, [user, orders])

  const addOrder = useCallback(
    (order) => {
      const full = { ...order, id: randomHex(8), number: nextOrderNumber(), userId: user?.id ?? null, createdAt: new Date().toISOString() }
      setOrders((cur) => [...cur, full])
      return full
    },
    [user],
  )

  return {
    user,
    orders: user ? orders.filter((o) => o.userId === user.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt)) : [],
    register,
    login,
    logout,
    updateProfile,
    changePassword,
    deleteAccount,
    exportData,
    addOrder,
  }
}

/* ---------- datas de entrega ---------- */
export function deliveryDays(now = new Date()) {
  const days = []
  const cutoffToday = now.getHours() < 12
  for (let i = cutoffToday ? 0 : 1; days.length < 3; i++) {
    const d = new Date(now)
    d.setDate(now.getDate() + i)
    if (d.getDay() === 0) continue // domingo: sem entrega
    const label =
      i === 0 ? 'Hoje' : i === 1 ? 'Amanhã' : d.toLocaleDateString('pt-BR', { weekday: 'long' }).replace(/^./, (c) => c.toUpperCase())
    days.push({ iso: d.toISOString().slice(0, 10), label, date: d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) })
  }
  return days
}

export const windows = [
  { id: 'manha', label: '8h às 11h' },
  { id: 'tarde', label: '14h às 17h' },
]
