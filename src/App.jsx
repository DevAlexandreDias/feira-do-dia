import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { categories, drawArt, findProduct, products, store } from './catalog.js'
import {
  brl,
  deliveryDays,
  lineTotal,
  maskCep,
  maskPhone,
  normalize,
  onlyDigits,
  packLabel,
  passwordProblem,
  useAuth,
  useCart,
  useRoute,
  validateContact,
  windows,
} from './lib.js'

const TITLE = 'Feira do Dia: hortifruti em João Pessoa'
const allDepts = [...categories, { id: 'ofertas', label: 'Ofertas' }]
const packName = (pack) => (pack === 'un' ? 'unidade' : pack)

/* ================= peças pequenas ================= */

function ProductArt({ product, label }) {
  const { kind, color, color2 = '#2F6B3A', tint } = product.art
  return (
    <svg
      viewBox="0 0 200 200"
      className="art"
      preserveAspectRatio="xMidYMid slice"
      {...(label === '' ? { 'aria-hidden': 'true' } : { role: 'img', 'aria-label': label ?? `Ilustração de ${product.name}` })}
    >
      <rect width="200" height="200" fill={tint} />
      <ellipse cx="100" cy="162" rx="58" ry="7" fill="#000" opacity=".12" />
      {drawArt(kind, color, color2)}
    </svg>
  )
}

/** Etiqueta de preço escrita à mão, como nas bancas da feira. */
function PriceTag({ product, big = false }) {
  const [reais, cents] = (product.priceCents / 100).toFixed(2).split('.')
  return (
    <p className={`tag${big ? ' tag-big' : ''}${product.oldPriceCents ? ' tag-offer' : ''}`}>
      <span className="sr">
        {brl(product.priceCents)} por {product.pack}
        {product.oldPriceCents ? `, antes ${brl(product.oldPriceCents)}` : ''}
      </span>
      <span aria-hidden="true" className="tag-price">
        <small>R$</small>
        {reais}
        <sup>,{cents}</sup>
      </span>
      <span aria-hidden="true" className="tag-unit">{product.pack}</span>
      {product.oldPriceCents ? (
        <s aria-hidden="true" className="tag-old">
          {brl(product.oldPriceCents)}
        </s>
      ) : null}
    </p>
  )
}

function Qty({ product, qty, onChange }) {
  return (
    <div className="qty" role="group" aria-label={`Quantidade de ${product.name}`}>
      <button type="button" onClick={() => onChange(qty - 1)} aria-label={qty === 1 ? `Remover ${product.name}` : `Diminuir ${product.name}`}>
        {qty === 1 ? <TrashIcon /> : '−'}
      </button>
      <output aria-live="polite">{qty}</output>
      <button type="button" onClick={() => onChange(qty + 1)} aria-label={`Aumentar ${product.name}`} disabled={qty >= 99}>
        +
      </button>
    </div>
  )
}

function TrashIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
    </svg>
  )
}

function BuyButton({ product, qty, onQty, wide = false }) {
  if (!product.available)
    return (
      <p className="soldout">
        Acabou hoje. <span>Volta na próxima feira.</span>
      </p>
    )
  if (qty > 0) return <Qty product={product} qty={qty} onChange={(n) => onQty(product.id, n)} />
  return (
    <button type="button" className={`btn btn-add${wide ? ' btn-wide' : ''}`} onClick={() => onQty(product.id, 1)} aria-label={`Adicionar ${product.name} ao carrinho`}>
      Adicionar
    </button>
  )
}

function Field({ id, label, error, hint, children, optional }) {
  return (
    <div className="field" data-invalid={error ? 'true' : undefined}>
      <label htmlFor={id}>
        {label}
        {optional ? <span className="opt"> (opcional)</span> : null}
      </label>
      {children}
      {hint && !error ? (
        <small id={`${id}-hint`} className="hint">
          {hint}
        </small>
      ) : null}
      {error ? (
        <small id={`${id}-err`} className="err">
          {error}
        </small>
      ) : null}
    </div>
  )
}

const describe = (id, error, hint) => (error ? `${id}-err` : hint ? `${id}-hint` : undefined)

function PasswordInput({ id, value, onChange, autoComplete, error, hint }) {
  const [show, setShow] = useState(false)
  return (
    <div className="pw">
      <input
        id={id}
        type={show ? 'text' : 'password'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        aria-invalid={!!error}
        aria-describedby={describe(id, error, hint)}
      />
      <button type="button" className="pw-toggle" onClick={() => setShow((s) => !s)} aria-pressed={show}>
        {show ? 'Ocultar' : 'Mostrar'}
      </button>
    </div>
  )
}

/** Janela modal nativa: prende o foco, fecha com Esc e devolve o foco ao botão que abriu. */
function Modal({ open, onClose, labelledBy, className = '', children }) {
  const ref = useRef(null)
  const opener = useRef(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) {
      opener.current = document.activeElement
      d.showModal()
      document.documentElement.classList.add('locked')
    } else if (!open && d.open) {
      d.close()
    }
  }, [open])
  useEffect(() => {
    const d = ref.current
    const onClosed = () => {
      document.documentElement.classList.remove('locked')
      opener.current?.focus?.()
      onClose()
    }
    d.addEventListener('close', onClosed)
    return () => d.removeEventListener('close', onClosed)
  }, [onClose])
  return (
    <dialog
      ref={ref}
      className={`modal ${className}`}
      aria-labelledby={labelledBy}
      onClick={(e) => {
        if (e.target === ref.current) ref.current.close()
      }}
    >
      <div className="modal-in">{children}</div>
    </dialog>
  )
}

function Logo() {
  return (
    <span className="logo">
      <svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true">
        <rect width="48" height="48" rx="10" fill="#fff" />
        <path d="M6 14h36l-3 6H9z" fill="#1B4B9B" />
        <path d="M6 14h7l-1 6H9zM20 14h8l-.5 6h-7zM35 14h7l-3 6h-3z" fill="#FFC42E" />
        <circle cx="17" cy="31" r="7" fill="#D2402B" />
        <path d="M17 24c-1-3 1-5 4-5 0 3-2 5-4 5z" fill="#1D7A3E" />
        <path d="M27 38c2-8 6-13 13-14-1 8-6 13-13 14z" fill="#1D7A3E" />
      </svg>
      <span className="logo-text">
        <span className="logo-name">Feira do Dia</span>
        <span className="logo-tag">Hortifruti em João Pessoa</span>
      </span>
    </span>
  )
}

/* ================= cabeçalho ================= */

function Header({ query, onQuery, dept, onDept, count, subtotal, onCart, userName, onAccount, onHome }) {
  return (
    <header className="site-head">
      <div className="head-top wrap">
        <a
          className="brand"
          href="#/"
          onClick={(e) => {
            e.preventDefault()
            onHome()
          }}
          aria-label="Feira do Dia, página inicial"
        >
          <Logo />
        </a>
        <form className="search" role="search" onSubmit={(e) => e.preventDefault()}>
          <label htmlFor="q" className="sr">
            Buscar produtos
          </label>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>
          <input id="q" type="search" value={query} onChange={(e) => onQuery(e.target.value)} placeholder="Tomate, macaxeira, coentro…" autoComplete="off" />
        </form>
        <button type="button" className="head-btn" onClick={onAccount} aria-label={userName ? `Minha conta, ${userName}` : 'Entrar ou criar conta'}>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
            <circle cx="12" cy="8" r="4" />
            <path d="M4 20c1-4 4-6 8-6s7 2 8 6" />
          </svg>
          <span className="head-btn-txt">{userName ? userName : 'Entrar'}</span>
        </button>
        <button type="button" className="head-btn cart-btn" onClick={onCart} aria-label={`Abrir carrinho, ${count} ${count === 1 ? 'item' : 'itens'}, ${brl(subtotal)}`}>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 8h14l-1.5 11h-11z" />
            <path d="M9 8V6a3 3 0 0 1 6 0v2" />
          </svg>
          <span className="head-btn-txt">{count ? brl(subtotal) : 'Sacola'}</span>
          {count ? <b className="count">{count}</b> : null}
        </button>
      </div>
      <nav className="dept" aria-label="Departamentos">
        <ul className="wrap dept-row">
          <li>
            <button type="button" aria-current={dept === 'all' ? 'true' : undefined} onClick={() => onDept('all')}>
              Tudo
            </button>
          </li>
          {allDepts.map((c) => (
            <li key={c.id}>
              <button type="button" className={c.id === 'ofertas' ? 'hot' : undefined} aria-current={dept === c.id ? 'true' : undefined} onClick={() => onDept(dept === c.id ? 'all' : c.id)}>
                {c.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <div className="toldo" aria-hidden="true" />
    </header>
  )
}

/* ================= vitrine ================= */

function Hero({ onShop }) {
  const today = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).replace(/^./, (c) => c.toUpperCase())
  const fresh = products.filter((p) => p.available && ['manga-palmer', 'macaxeira', 'coentro', 'abacaxi-perola', 'couve-manteiga'].includes(p.id))
  return (
    <section className="hero wrap" aria-labelledby="hero-t">
      <div className="hero-copy">
        <h1 id="hero-t" tabIndex={-1}>
          A feira veio até você.
        </h1>
        <p className="lead">Frutas, verduras e temperos escolhidos de manhã, entregues em casa em João Pessoa ou separados para você retirar.</p>
        <ul className="promises">
          <li>
            <strong>Entrega grátis</strong> em compras acima de {brl(store.freeDeliveryFromCents)}
          </li>
          <li>
            <strong>Você escolhe</strong> o dia e o horário
          </li>
          <li>
            <strong>Pesamos na hora:</strong> o peso pode variar um pouco, e o preço acompanha
          </li>
        </ul>
        <button type="button" className="btn btn-lg" onClick={onShop}>
          Ver produtos
        </button>
      </div>
      <div className="quadro" aria-label={`Quadro do dia: ${today}`}>
        <p className="quadro-day">{today}</p>
        <p className="quadro-h">Chegou hoje</p>
        <ul>
          {fresh.map((p) => (
            <li key={p.id}>
              <a href={`#/produto/${p.id}`}>
                <span>{p.name}</span>
                <span>{brl(p.priceCents)}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function ProductCard({ product, qty, onQty }) {
  return (
    <article className={`card${product.available ? '' : ' card-out'}`}>
      <a className="card-media" href={`#/produto/${product.id}`} tabIndex={-1} aria-hidden="true">
        <ProductArt product={product} label="" />
        {product.oldPriceCents && product.available ? <span className="ribbon">Oferta</span> : null}
      </a>
      <PriceTag product={product} />
      <div className="card-body">
        <h3 className="card-title">
          <a href={`#/produto/${product.id}`}>{product.name}</a>
        </h3>
        <p className="card-pack">{/^\d/.test(product.pack) ? `Pacote de ${product.pack}` : `Vendido por ${packName(product.pack)}`}</p>
        <BuyButton product={product} qty={qty} onQty={onQty} />
      </div>
    </article>
  )
}

function Shop({ route, go, cart, focusKey }) {
  const params = route.params
  const q = params.get('q') ?? ''
  const dept = params.get('c') ?? 'all'
  const sort = params.get('o') ?? 'relevance'
  const onlyAvail = params.get('d') === '1'
  const filtered = dept !== 'all' || q.trim() !== ''

  const setParam = (k, v) => {
    const p = new URLSearchParams(params)
    if (!v || v === 'all' || v === 'relevance') p.delete(k)
    else p.set(k, v)
    const s = p.toString()
    go(`/${s ? `?${s}` : ''}`, { replace: true })
  }

  const list = useMemo(() => {
    const nq = normalize(q)
    let l = products.filter((p) => {
      if (dept === 'ofertas') {
        if (!p.oldPriceCents) return false
      } else if (dept !== 'all' && p.category !== dept) return false
      if (onlyAvail && !p.available) return false
      if (nq && !normalize(p.name).includes(nq) && !normalize(p.description).includes(nq)) return false
      return true
    })
    if (sort === 'price-asc') l = [...l].sort((a, b) => a.priceCents - b.priceCents)
    if (sort === 'price-desc') l = [...l].sort((a, b) => b.priceCents - a.priceCents)
    if (sort === 'name') l = [...l].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
    return l
  }, [q, dept, sort, onlyAvail])

  const deptLabel = allDepts.find((c) => c.id === dept)?.label
  const heading = q.trim() ? `Resultados para “${q.trim()}”` : dept === 'all' ? 'Todos os produtos' : deptLabel

  useEffect(() => {
    document.title = filtered ? `${heading} | Feira do Dia` : TITLE
  }, [filtered, heading])

  const headingRef = useRef(null)
  useEffect(() => {
    if (focusKey && dept !== 'all') headingRef.current?.focus()
  }, [focusKey, dept])

  const offers = products.filter((p) => p.oldPriceCents && p.available)
  const card = (p) => <ProductCard key={p.id} product={p} qty={cart.items[p.id] ?? 0} onQty={cart.setQty} />

  return (
    <main id="main">
      {!filtered && <Hero onShop={() => document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' })} />}
      <div className="wrap" id="catalogo">
        {!filtered && (
          <section className="block offers" aria-labelledby="ofertas-t">
            <div className="sec-head">
              <h2 id="ofertas-t">Ofertas da semana</h2>
              <button type="button" className="link" onClick={() => setParam('c', 'ofertas')}>
                Ver todas as ofertas
              </button>
            </div>
            <div className="grid">{offers.map(card)}</div>
          </section>
        )}
        <section className="block" aria-labelledby="cat-t">
          <div className="sec-head">
            <h2 id="cat-t" ref={headingRef} tabIndex={-1}>
              {heading}
            </h2>
            <p className="muted" role="status">
              {list.length} {list.length === 1 ? 'produto' : 'produtos'}
            </p>
          </div>
          {filtered && (
            <div className="chips" aria-label="Filtros ativos">
              {dept !== 'all' && (
                <button type="button" className="chip" onClick={() => setParam('c', 'all')} aria-label={`Remover filtro ${deptLabel}`}>
                  {deptLabel} <span aria-hidden="true">✕</span>
                </button>
              )}
              {q.trim() && (
                <button type="button" className="chip" onClick={() => setParam('q', '')} aria-label={`Remover busca ${q.trim()}`}>
                  “{q.trim()}” <span aria-hidden="true">✕</span>
                </button>
              )}
            </div>
          )}
          <div className="tools">
            <label className="chk">
              <input type="checkbox" checked={onlyAvail} onChange={(e) => setParam('d', e.target.checked ? '1' : '')} />
              Só o que tem hoje
            </label>
            <label className="srt">
              Ordenar
              <select value={sort} onChange={(e) => setParam('o', e.target.value)}>
                <option value="relevance">Mais procurados</option>
                <option value="price-asc">Menor preço</option>
                <option value="price-desc">Maior preço</option>
                <option value="name">Nome (A–Z)</option>
              </select>
            </label>
          </div>
          {list.length ? (
            <div className="grid">{list.map(card)}</div>
          ) : (
            <div className="none">
              <p>
                <strong>Nada com esse nome na banca de hoje.</strong>
              </p>
              <p className="muted">Confira a escrita ou limpe os filtros para ver tudo o que chegou.</p>
              <button type="button" className="btn" onClick={() => go('/', { replace: true })}>
                Limpar filtros
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}

function ProductPage({ product, qty, items, onQty, onBack, onCart }) {
  const h1 = useRef(null)
  useEffect(() => {
    document.title = `${product.name} | Feira do Dia`
    window.scrollTo({ top: 0 })
    h1.current?.focus()
  }, [product])
  const cat = categories.find((c) => c.id === product.category)
  const related = products.filter((p) => p.category === product.category && p.id !== product.id && p.available).slice(0, 4)
  return (
    <main id="main" className="wrap pdp">
      <nav aria-label="Você está em" className="crumbs">
        <a href="#/">Início</a>
        <span aria-hidden="true">/</span>
        <a href={`#/?c=${cat.id}`}>{cat.label}</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{product.name}</span>
      </nav>
      <div className="pdp-grid">
        <div className="pdp-art">
          <ProductArt product={product} />
          {product.oldPriceCents && product.available ? <span className="ribbon">Oferta</span> : null}
        </div>
        <div className="pdp-info">
          <h1 ref={h1} tabIndex={-1}>
            {product.name}
          </h1>
          <PriceTag product={product} big />
          <p className={product.available ? 'stock stock-ok' : 'stock stock-no'}>{product.available ? 'Tem na banca hoje' : 'Acabou hoje'}</p>
          <p className="desc">{product.description}</p>
          <dl className="facts">
            <div>
              <dt>Vendido por</dt>
              <dd>{packName(product.pack)}</dd>
            </div>
            {product.packGrams ? (
              <div>
                <dt>Peso aproximado</dt>
                <dd>{product.packGrams >= 1000 ? `${product.packGrams / 1000} kg` : `${product.packGrams} g`}</dd>
              </div>
            ) : null}
          </dl>
          <div className="pdp-buy">
            <BuyButton product={product} qty={qty} onQty={onQty} wide />
            {qty > 0 && (
              <p className="muted">
                {packLabel(product, qty)}: <strong>{brl(product.priceCents * qty)}</strong>{' '}
                <button type="button" className="link" onClick={onCart}>
                  Ver sacola
                </button>
              </p>
            )}
          </div>
          {product.packGrams ? <p className="note">Pesamos na hora da separação. Se o peso variar, cobramos pelo peso real.</p> : null}
          <button type="button" className="link back" onClick={onBack}>
            Voltar para os produtos
          </button>
        </div>
      </div>
      {related.length > 0 && (
        <section className="block" aria-labelledby="rel-t">
          <h2 id="rel-t">Também em {cat.label.toLowerCase()}</h2>
          <div className="grid">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} qty={items[p.id] ?? 0} onQty={onQty} />
            ))}
          </div>
        </section>
      )}
    </main>
  )
}

function PrivacyPage() {
  const h1 = useRef(null)
  useEffect(() => {
    document.title = `Privacidade | Feira do Dia`
    window.scrollTo({ top: 0 })
    h1.current?.focus()
  }, [])
  return (
    <main id="main" className="wrap prose">
      <h1 ref={h1} tabIndex={-1}>
        Privacidade
      </h1>
      <p>
        A Feira do Dia é uma <strong>loja de demonstração</strong> da KODEX Technology. Nenhum pedido é enviado e nenhuma cobrança é feita.
      </p>
      <h2>Quais dados usamos</h2>
      <p>Nome, e-mail, telefone, endereço e pedidos que você informar. Eles servem só para simular o cadastro, a entrega e o histórico de pedidos.</p>
      <h2>Onde ficam</h2>
      <p>
        Somente <strong>neste navegador</strong>, no armazenamento local. Nada é enviado para servidores. A senha é guardada protegida (PBKDF2), nunca em texto.
      </p>
      <p>Ao preencher o CEP, consultamos o serviço público ViaCEP para completar a rua e o bairro. Só o CEP é enviado.</p>
      <h2>Seus direitos</h2>
      <p>Em “Minha conta” você pode corrigir seus dados, baixar uma cópia deles e excluir a conta com todo o histórico. Limpar os dados do navegador também apaga tudo.</p>
      <p>
        <a href="#/">Voltar para a loja</a>
      </p>
    </main>
  )
}

/* ================= sacola e finalização ================= */

const emptyAddr = { cep: '', street: '', number: '', hood: '', complement: '' }

function useCepLookup(address, setAddress) {
  const [state, setState] = useState({ status: 'idle', msg: '' })
  useEffect(() => {
    const cep = onlyDigits(address.cep)
    if (cep.length !== 8) {
      setState({ status: 'idle', msg: '' })
      return
    }
    const ctrl = new AbortController()
    setState({ status: 'loading', msg: 'Buscando endereço…' })
    fetch(`https://viacep.com.br/ws/${cep}/json/`, { signal: ctrl.signal })
      .then((r) => r.json())
      .then((d) => {
        if (d.erro) return setState({ status: 'error', msg: 'CEP não encontrado. Confira os números ou preencha a rua.' })
        if (d.localidade !== 'João Pessoa')
          return setState({ status: 'error', msg: `Esse CEP é de ${d.localidade}. Por enquanto entregamos só em João Pessoa.` })
        const hood = store.neighborhoods.find((n) => normalize(n) === normalize(d.bairro || ''))
        setAddress((a) => ({ ...a, street: d.logradouro || a.street, hood: hood ?? a.hood }))
        setState(
          hood
            ? { status: 'ok', msg: `Entregamos em ${hood}.` }
            : { status: 'error', msg: `Ainda não entregamos em ${d.bairro || 'esse bairro'}. Você pode escolher retirada.` },
        )
      })
      .catch((e) => {
        if (e.name !== 'AbortError') setState({ status: 'idle', msg: 'Não deu para buscar o CEP agora. Preencha a rua.' })
      })
    return () => ctrl.abort()
  }, [address.cep, setAddress])
  return state
}

function AddressFields({ address, setAddress, errors, idp }) {
  const cep = useCepLookup(address, setAddress)
  const set = (k) => (e) => setAddress((a) => ({ ...a, [k]: k === 'cep' ? maskCep(e.target.value) : e.target.value }))
  return (
    <>
      <Field id={`${idp}-cep`} label="CEP" optional hint={cep.msg || 'Preenchemos a rua e o bairro para você.'} error={cep.status === 'error' ? cep.msg : undefined}>
        <input
          id={`${idp}-cep`}
          inputMode="numeric"
          autoComplete="postal-code"
          value={address.cep}
          onChange={set('cep')}
          placeholder="58000-000"
          aria-describedby={`${idp}-cep-${cep.status === 'error' ? 'err' : 'hint'}`}
          className="w-cep"
        />
      </Field>
      <div className="row2">
        <Field id={`${idp}-street`} label="Rua" error={errors.street}>
          <input id={`${idp}-street`} value={address.street} onChange={set('street')} autoComplete="address-line1" aria-invalid={!!errors.street} aria-describedby={describe(`${idp}-street`, errors.street)} />
        </Field>
        <Field id={`${idp}-number`} label="Número" error={errors.number}>
          <input id={`${idp}-number`} value={address.number} onChange={set('number')} inputMode="text" aria-invalid={!!errors.number} aria-describedby={describe(`${idp}-number`, errors.number)} className="w-num" />
        </Field>
      </div>
      <div className="row2">
        <Field id={`${idp}-hood`} label="Bairro" error={errors.hood} hint="Entregamos nestes bairros por enquanto.">
          <select id={`${idp}-hood`} value={address.hood} onChange={set('hood')} aria-invalid={!!errors.hood} aria-describedby={describe(`${idp}-hood`, errors.hood, true)}>
            <option value="">Escolha o bairro</option>
            {store.neighborhoods.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </Field>
        <Field id={`${idp}-comp`} label="Complemento" optional>
          <input id={`${idp}-comp`} value={address.complement} onChange={set('complement')} autoComplete="address-line2" placeholder="Apto, bloco, ponto de referência" />
        </Field>
      </div>
    </>
  )
}

const steps = ['Sacola', 'Entrega', 'Pagamento']

function Checkout({ open, onClose, cart, auth, onAccount, setQty, undo, onUndo }) {
  const [step, setStep] = useState(0)
  const [done, setDone] = useState(null)
  const days = useMemo(() => deliveryDays(), [open])
  const user = auth.user
  const [form, setForm] = useState(() => ({
    mode: 'entrega',
    day: days[0].iso,
    window: windows[0].id,
    name: '',
    phone: '',
    address: emptyAddr,
    pay: 'pix',
    change: '',
    subst: 'similar',
    notes: '',
  }))
  const [errors, setErrors] = useState({})
  const titleId = useId()
  const bodyRef = useRef(null)

  // preenche com os dados da conta
  useEffect(() => {
    if (open && user)
      setForm((f) => ({ ...f, name: f.name || user.name, phone: f.phone || user.phone, address: f.address.street ? f.address : { ...emptyAddr, ...user.address } }))
  }, [open, user])

  useEffect(() => {
    if (!open) {
      setStep(0)
      setDone(null)
      setErrors({})
    }
  }, [open])

  const fee = form.mode === 'retirada' || cart.subtotalCents >= store.freeDeliveryFromCents ? 0 : store.deliveryFeeCents
  const total = cart.subtotalCents + fee
  const missing = Math.max(0, store.freeDeliveryFromCents - cart.subtotalCents)
  const setAddress = (fn) => setForm((f) => ({ ...f, address: typeof fn === 'function' ? fn(f.address) : fn }))
  const set = (k) => (e) => {
    setErrors((er) => (er[k] ? { ...er, [k]: undefined } : er))
    setForm((f) => ({ ...f, [k]: k === 'phone' ? maskPhone(e.target.value) : e.target.value }))
  }

  const goStep = (n) => {
    setStep(n)
    setErrors({})
    requestAnimationFrame(() => bodyRef.current?.querySelector('h3, legend')?.focus?.())
    bodyRef.current?.scrollTo({ top: 0 })
  }

  const fail = (e) => {
    setErrors({ [e.field]: e.error })
    requestAnimationFrame(() => document.getElementById(`co-${e.field}`)?.focus())
  }

  const nextFromDelivery = () => {
    const bad = validateContact({ name: form.name, phone: form.phone, address: form.address }, { needAddress: form.mode === 'entrega' })
    if (bad) return fail(bad)
    goStep(2)
  }

  const place = () => {
    if (form.pay === 'dinheiro' && form.change && Number(onlyDigits(form.change)) * 100 < total)
      return fail({ field: 'change', error: `O troco precisa ser para um valor acima de ${brl(total)}.` })
    const day = days.find((d) => d.iso === form.day)
    const win = windows.find((w) => w.id === form.window)
    const a = form.address
    const order = auth.addOrder({
      mode: form.mode,
      when: `${day.label}, ${day.date}, ${win.label}`,
      address: form.mode === 'entrega' ? `${a.street}, ${a.number}${a.complement ? `, ${a.complement}` : ''}, ${a.hood}` : store.pickupAddress,
      name: form.name.trim(),
      phone: form.phone,
      pay: form.pay,
      subst: form.subst,
      notes: form.notes.trim(),
      lines: cart.lines.map(({ product, qty }) => ({ name: product.name, detail: packLabel(product, qty), totalCents: lineTotal(product, qty) })),
      subtotalCents: cart.subtotalCents,
      feeCents: fee,
      totalCents: total,
    })
    setDone(order)
    cart.clear()
    requestAnimationFrame(() => bodyRef.current?.querySelector('h3')?.focus())
  }

  const title = done ? 'Pedido feito' : steps[step] === 'Sacola' ? 'Sua sacola' : steps[step]
  const payPhrase = { pix: 'no Pix', cartao: 'no cartão na entrega', dinheiro: 'em dinheiro' }

  return (
    <Modal open={open} onClose={onClose} labelledBy={titleId} className="drawer">
      <header className="panel-head">
        <h2 id={titleId}>{title}</h2>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Fechar sacola">
          ✕
        </button>
      </header>
      {!done && cart.lines.length > 0 && (
        <ol className="steps" aria-label="Etapas do pedido">
          {steps.map((s, i) => (
            <li key={s} aria-current={i === step ? 'step' : undefined} className={i < step ? 'past' : undefined}>
              {s}
            </li>
          ))}
        </ol>
      )}

      <div className="panel-body" ref={bodyRef}>
        {done ? (
          <div className="done">
            <svg viewBox="0 0 64 64" width="56" height="56" aria-hidden="true">
              <circle cx="32" cy="32" r="30" fill="#1D7A3E" />
              <path d="M19 33l9 9 17-19" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <h3 tabIndex={-1}>Pedido {done.number} recebido</h3>
            <p>
              {done.mode === 'entrega' ? 'Entrega' : 'Retirada'}: <strong>{done.when}</strong>.
            </p>
            <p>
              Total de <strong>{brl(done.totalCents)}</strong>, {payPhrase[done.pay]}.
            </p>
            {done.pay === 'pix' && (
              <div className="pix-demo">
                <p>
                  <strong>Pix</strong>
                </p>
                <p>Na loja real, o QR code e o código copia-e-cola aparecem aqui, com prazo de 30 minutos para pagar.</p>
              </div>
            )}
            <p className="demo-note">Esta é uma loja de demonstração da KODEX: nenhum pedido foi enviado e nada foi cobrado.</p>
            {user ? <p className="muted">O pedido ficou salvo em Minha conta, na aba Pedidos.</p> : null}
            <button type="button" className="btn btn-wide" onClick={onClose}>
              Voltar para a loja
            </button>
          </div>
        ) : cart.lines.length === 0 ? (
          <div className="empty">
            <svg viewBox="0 0 120 90" width="120" height="90" aria-hidden="true">
              <path d="M12 30h96l-10 52H22z" fill="#E2C48F" stroke="#9C7A45" strokeWidth="2" />
              <path d="M12 46h96M16 62h88" stroke="#9C7A45" strokeWidth="2" />
            </svg>
            <p>
              <strong>Sua sacola está vazia.</strong>
            </p>
            <p className="muted">Escolha frutas, verduras e temperos da banca de hoje.</p>
            <UndoBar undo={open ? undo : null} onUndo={onUndo} inline />
            <button type="button" className="btn" onClick={onClose}>
              Ver produtos
            </button>
          </div>
        ) : step === 0 ? (
          <>
            <div className="freebar" role="status">
              {missing > 0 ? (
                <p>
                  Faltam <strong>{brl(missing)}</strong> para a entrega grátis.
                </p>
              ) : (
                <p>
                  <strong>Entrega grátis</strong> garantida.
                </p>
              )}
              <div className="bar" aria-hidden="true">
                <span style={{ width: `${Math.min(100, (cart.subtotalCents / store.freeDeliveryFromCents) * 100)}%` }} />
              </div>
            </div>
            <UndoBar undo={open ? undo : null} onUndo={onUndo} inline />
            <ul className="lines">
              {cart.lines.map(({ product, qty }) => (
                <li key={product.id} className="line">
                  <div className="line-art">
                    <ProductArt product={product} label="" />
                  </div>
                  <div className="line-info">
                    <strong>{product.name}</strong>
                    <span className="muted small">
                      {brl(product.priceCents)} por {product.pack}
                    </span>
                    <span className="muted small">{packLabel(product, qty)}</span>
                    <Qty product={product} qty={qty} onChange={(n) => setQty(product.id, n)} />
                  </div>
                  <strong className="line-total">{brl(lineTotal(product, qty))}</strong>
                </li>
              ))}
            </ul>
          </>
        ) : step === 1 ? (
          <div className="form">
            <fieldset>
              <legend tabIndex={-1}>Como você quer receber?</legend>
              <div className="cards2">
                <label className="opt-card">
                  <input type="radio" name="mode" checked={form.mode === 'entrega'} onChange={() => setForm((f) => ({ ...f, mode: 'entrega' }))} />
                  <span>
                    <strong>Entrega</strong>
                    <small>{cart.subtotalCents >= store.freeDeliveryFromCents ? 'Grátis neste pedido' : `${brl(store.deliveryFeeCents)}, grátis acima de ${brl(store.freeDeliveryFromCents)}`}</small>
                  </span>
                </label>
                <label className="opt-card">
                  <input type="radio" name="mode" checked={form.mode === 'retirada'} onChange={() => setForm((f) => ({ ...f, mode: 'retirada' }))} />
                  <span>
                    <strong>Retirada</strong>
                    <small>Sem taxa. {store.pickupAddress}</small>
                  </span>
                </label>
              </div>
            </fieldset>
            <fieldset>
              <legend>Quando?</legend>
              <div className="pills">
                {days.map((d) => (
                  <label key={d.iso} className="pill">
                    <input type="radio" name="day" checked={form.day === d.iso} onChange={() => setForm((f) => ({ ...f, day: d.iso }))} />
                    <span>
                      {d.label} <small>{d.date}</small>
                    </span>
                  </label>
                ))}
              </div>
              <div className="pills">
                {windows.map((w) => (
                  <label key={w.id} className="pill">
                    <input type="radio" name="window" checked={form.window === w.id} onChange={() => setForm((f) => ({ ...f, window: w.id }))} />
                    <span>{w.label}</span>
                  </label>
                ))}
              </div>
              <small className="hint">Pedidos até meio-dia podem ser entregues no mesmo dia. Não entregamos aos domingos.</small>
            </fieldset>
            <fieldset>
              <legend>Seus dados</legend>
              {!user && (
                <p className="hint-box">
                  Não precisa de conta para comprar.{' '}
                  <button type="button" className="link" onClick={onAccount}>
                    Entrar
                  </button>{' '}
                  preenche tudo e guarda seus pedidos.
                </p>
              )}
              <Field id="co-name" label="Nome e sobrenome" error={errors.name}>
                <input id="co-name" value={form.name} onChange={set('name')} autoComplete="name" aria-invalid={!!errors.name} aria-describedby={describe('co-name', errors.name)} />
              </Field>
              <Field id="co-phone" label="Celular com DDD" error={errors.phone} hint="Avisamos por aqui quando o pedido sair.">
                <input id="co-phone" type="tel" inputMode="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" placeholder="(83) 99999-0000" aria-invalid={!!errors.phone} aria-describedby={describe('co-phone', errors.phone, true)} className="w-phone" />
              </Field>
              {form.mode === 'entrega' && <AddressFields address={form.address} setAddress={setAddress} errors={errors} idp="co" />}
            </fieldset>
          </div>
        ) : (
          <div className="form">
            <fieldset>
              <legend tabIndex={-1}>Como você quer pagar?</legend>
              <div className="pay">
                {[
                  ['pix', 'Pix', 'Mostramos o QR code depois de fechar o pedido.'],
                  ['cartao', 'Cartão na entrega', 'Crédito ou débito na maquininha.'],
                  ['dinheiro', 'Dinheiro', 'Informe se precisa de troco.'],
                ].map(([id, l, d]) => (
                  <label key={id} className="opt-card">
                    <input type="radio" name="pay" checked={form.pay === id} onChange={() => setForm((f) => ({ ...f, pay: id }))} />
                    <span>
                      <strong>{l}</strong>
                      <small>{d}</small>
                    </span>
                  </label>
                ))}
              </div>
              {form.pay === 'dinheiro' && (
                <Field id="co-change" label="Troco para quanto?" optional error={errors.change}>
                  <div className="money">
                    <span aria-hidden="true">R$</span>
                    <input id="co-change" inputMode="numeric" value={form.change} onChange={(e) => setForm((f) => ({ ...f, change: onlyDigits(e.target.value).slice(0, 4) }))} aria-invalid={!!errors.change} aria-describedby={describe('co-change', errors.change)} className="w-num" />
                  </div>
                </Field>
              )}
            </fieldset>
            <fieldset>
              <legend>Se faltar algum item</legend>
              <div className="pills">
                {[
                  ['similar', 'Trocar por um parecido'],
                  ['ligar', 'Me ligar antes'],
                  ['remover', 'Tirar do pedido'],
                ].map(([id, l]) => (
                  <label key={id} className="pill">
                    <input type="radio" name="subst" checked={form.subst === id} onChange={() => setForm((f) => ({ ...f, subst: id }))} />
                    <span>{l}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <Field id="co-notes" label="Recado para quem separa" optional hint="Ex.: banana mais verde, abacate para usar amanhã.">
              <textarea id="co-notes" rows={3} maxLength={280} value={form.notes} onChange={set('notes')} aria-describedby="co-notes-hint" />
            </Field>
            <ul className="mini">
              {cart.lines.map(({ product, qty }) => (
                <li key={product.id}>
                  <span>
                    {product.name} <small className="muted">({packLabel(product, qty)})</small>
                  </span>
                  <span>{brl(lineTotal(product, qty))}</span>
                </li>
              ))}
            </ul>
            <p className="note">Itens vendidos por peso são pesados na separação. Se o peso variar, o valor final acompanha.</p>
          </div>
        )}
      </div>

      {!done && cart.lines.length > 0 && (
        <footer className="panel-foot">
          <dl className="sum">
            <div>
              <dt>Produtos</dt>
              <dd>{brl(cart.subtotalCents)}</dd>
            </div>
            {step > 0 && (
              <div>
                <dt>{form.mode === 'entrega' ? 'Entrega' : 'Retirada'}</dt>
                <dd>{fee === 0 ? 'Grátis' : brl(fee)}</dd>
              </div>
            )}
            <div className="total">
              <dt>Total</dt>
              <dd>{brl(step > 0 ? total : cart.subtotalCents)}</dd>
            </div>
          </dl>
          <div className="foot-row">
            {step > 0 && (
              <button type="button" className="btn btn-ghost" onClick={() => goStep(step - 1)}>
                Voltar
              </button>
            )}
            {step === 0 && (
              <button type="button" className="btn btn-wide" onClick={() => goStep(1)}>
                Escolher entrega
              </button>
            )}
            {step === 1 && (
              <button type="button" className="btn btn-wide" onClick={nextFromDelivery}>
                Escolher pagamento
              </button>
            )}
            {step === 2 && (
              <button type="button" className="btn btn-wide btn-go" onClick={place}>
                Fazer pedido de {brl(total)}
              </button>
            )}
          </div>
        </footer>
      )}
    </Modal>
  )
}

/* ================= conta ================= */

function Account({ open, onClose, auth, initial }) {
  const user = auth.user
  const [view, setView] = useState(initial)
  const [tab, setTab] = useState('dados')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState(null)
  const [ok, setOk] = useState('')
  const [confirmDel, setConfirmDel] = useState(false)
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '', current: '', next: '', terms: false, address: emptyAddr })
  const titleId = useId()
  const effective = user ? 'account' : view === 'account' ? 'login' : view

  useEffect(() => {
    if (!open) return
    setView(initial)
    setErr(null)
    setOk('')
    setConfirmDel(false)
    setF((cur) =>
      user
        ? { ...cur, name: user.name, phone: user.phone, address: { ...emptyAddr, ...user.address }, current: '', next: '' }
        : { name: '', email: '', phone: '', password: '', current: '', next: '', terms: false, address: emptyAddr },
    )
  }, [open, user, initial])

  const set = (k) => (e) => setF((x) => ({ ...x, [k]: k === 'phone' ? maskPhone(e.target.value) : e.target.value }))
  const setAddress = (fn) => setF((x) => ({ ...x, address: typeof fn === 'function' ? fn(x.address) : fn }))
  const E = (k) => (err?.field === k ? err.error : undefined)
  const fail = (e, prefix = 'ac') => {
    setErr(e)
    requestAnimationFrame(() => document.getElementById(e.field ? `${prefix}-${e.field}` : 'ac-email')?.focus())
  }

  const doLogin = async (e) => {
    e.preventDefault()
    setBusy(true)
    setErr(null)
    const r = await auth.login(f.email, f.password)
    setBusy(false)
    if (r) fail(r)
    else onClose()
  }
  const doRegister = async (e) => {
    e.preventDefault()
    setErr(null)
    if (!f.terms) return fail({ field: 'terms', error: 'Para criar a conta, aceite a política de privacidade.' })
    setBusy(true)
    try {
      const r = await auth.register(f)
      if (r) fail(r)
      else onClose()
    } catch (x) {
      fail({ error: x.message })
    } finally {
      setBusy(false)
    }
  }
  const doSave = (e) => {
    e.preventDefault()
    setErr(null)
    setOk('')
    const r = auth.updateProfile(f)
    if (r) fail(r)
    else setOk('Dados salvos.')
  }
  const doPw = async (e) => {
    e.preventDefault()
    setErr(null)
    setOk('')
    setBusy(true)
    const r = await auth.changePassword(f.current, f.next)
    setBusy(false)
    if (r) fail(r)
    else {
      setF((x) => ({ ...x, current: '', next: '' }))
      setOk('Senha alterada.')
    }
  }

  const tabs = ['dados', 'pedidos']
  const onTabKey = (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return
    e.preventDefault()
    const i = tabs.indexOf(tab)
    const n = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length
    setTab(tabs[n])
    document.getElementById(`tab-${tabs[n]}`)?.focus()
  }

  const title = effective === 'login' ? 'Entrar' : effective === 'register' ? 'Criar conta' : 'Minha conta'
  const generalErr = err && !err.field ? err.error : null

  return (
    <Modal open={open} onClose={onClose} labelledBy={titleId} className="center">
      <header className="panel-head">
        <h2 id={titleId}>{title}</h2>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Fechar">
          ✕
        </button>
      </header>
      <div className="panel-body form">
        {generalErr && (
          <p className="alert" role="alert">
            {generalErr}
          </p>
        )}
        {ok && (
          <p className="ok" role="status">
            {ok}
          </p>
        )}

        {effective === 'login' && (
          <form onSubmit={doLogin} noValidate>
            <Field id="ac-email" label="E-mail">
              <input id="ac-email" type="email" value={f.email} onChange={set('email')} autoComplete="email" />
            </Field>
            <Field id="ac-password" label="Senha">
              <PasswordInput id="ac-password" value={f.password} onChange={(v) => setF((x) => ({ ...x, password: v }))} autoComplete="current-password" />
            </Field>
            <button type="submit" className="btn btn-wide" disabled={busy}>
              {busy ? 'Entrando…' : 'Entrar'}
            </button>
            <p className="switch">
              Primeira vez aqui?{' '}
              <button type="button" className="link" onClick={() => (setErr(null), setView('register'))}>
                Criar conta
              </button>
            </p>
            <p className="muted small">Você também pode comprar sem conta.</p>
          </form>
        )}

        {effective === 'register' && (
          <form onSubmit={doRegister} noValidate>
            <Field id="ac-name" label="Nome e sobrenome" error={E('name')}>
              <input id="ac-name" value={f.name} onChange={set('name')} autoComplete="name" aria-invalid={!!E('name')} aria-describedby={describe('ac-name', E('name'))} />
            </Field>
            <Field id="ac-email" label="E-mail" error={E('email')}>
              <input id="ac-email" type="email" value={f.email} onChange={set('email')} autoComplete="email" aria-invalid={!!E('email')} aria-describedby={describe('ac-email', E('email'))} />
            </Field>
            <Field id="ac-phone" label="Celular com DDD" error={E('phone')}>
              <input id="ac-phone" type="tel" inputMode="tel" value={f.phone} onChange={set('phone')} autoComplete="tel" placeholder="(83) 99999-0000" aria-invalid={!!E('phone')} aria-describedby={describe('ac-phone', E('phone'))} className="w-phone" />
            </Field>
            <AddressFields address={f.address} setAddress={setAddress} errors={{ street: E('street'), number: E('number'), hood: E('hood') }} idp="ac" />
            <Field id="ac-password" label="Crie uma senha" error={E('password')} hint="Pelo menos 8 caracteres. Uma frase curta funciona bem.">
              <PasswordInput id="ac-password" value={f.password} onChange={(v) => setF((x) => ({ ...x, password: v }))} autoComplete="new-password" error={E('password')} hint />
            </Field>
            <div className="field" data-invalid={E('terms') ? 'true' : undefined}>
              <label className="chk">
                <input id="ac-terms" type="checkbox" checked={f.terms} onChange={(e) => setF((x) => ({ ...x, terms: e.target.checked }))} aria-describedby={E('terms') ? 'ac-terms-err' : undefined} />
                <span>
                  Li e aceito a{' '}
                  <a href="#/privacidade" target="_blank" rel="noopener">
                    política de privacidade
                  </a>
                  . Nesta demonstração, os dados ficam só neste navegador.
                </span>
              </label>
              {E('terms') && (
                <small id="ac-terms-err" className="err">
                  {E('terms')}
                </small>
              )}
            </div>
            <button type="submit" className="btn btn-wide" disabled={busy}>
              {busy ? 'Criando conta…' : 'Criar conta'}
            </button>
            <p className="switch">
              Já tem conta?{' '}
              <button type="button" className="link" onClick={() => (setErr(null), setView('login'))}>
                Entrar
              </button>
            </p>
          </form>
        )}

        {effective === 'account' && user && (
          <>
            <p className="who">
              Olá, <strong>{user.name.split(' ')[0]}</strong>
              <span className="muted"> ({user.email})</span>
            </p>
            <div className="tabs" role="tablist" aria-label="Minha conta" onKeyDown={onTabKey}>
              {tabs.map((t) => (
                <button
                  key={t}
                  id={`tab-${t}`}
                  type="button"
                  role="tab"
                  className="tab"
                  aria-selected={tab === t}
                  aria-controls={`panel-${t}`}
                  tabIndex={tab === t ? 0 : -1}
                  onClick={() => (setTab(t), setOk(''), setErr(null))}
                >
                  {t === 'dados' ? 'Meus dados' : `Pedidos (${auth.orders.length})`}
                </button>
              ))}
            </div>
            <div id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`}>
              {tab === 'dados' ? (
                <>
                  <form onSubmit={doSave} noValidate>
                    <Field id="ac-name" label="Nome e sobrenome" error={E('name')}>
                      <input id="ac-name" value={f.name} onChange={set('name')} autoComplete="name" aria-invalid={!!E('name')} aria-describedby={describe('ac-name', E('name'))} />
                    </Field>
                    <Field id="ac-phone" label="Celular com DDD" error={E('phone')}>
                      <input id="ac-phone" type="tel" value={f.phone} onChange={set('phone')} autoComplete="tel" aria-invalid={!!E('phone')} aria-describedby={describe('ac-phone', E('phone'))} className="w-phone" />
                    </Field>
                    <AddressFields address={f.address} setAddress={setAddress} errors={{ street: E('street'), number: E('number'), hood: E('hood') }} idp="ac" />
                    <button type="submit" className="btn btn-wide">
                      Salvar dados
                    </button>
                  </form>
                  <form onSubmit={doPw} noValidate className="sub">
                    <h3>Trocar senha</h3>
                    <Field id="ac-current" label="Senha atual" error={E('current')}>
                      <PasswordInput id="ac-current" value={f.current} onChange={(v) => setF((x) => ({ ...x, current: v }))} autoComplete="current-password" error={E('current')} />
                    </Field>
                    <Field id="ac-next" label="Nova senha" error={E('next')} hint="Pelo menos 8 caracteres.">
                      <PasswordInput id="ac-next" value={f.next} onChange={(v) => setF((x) => ({ ...x, next: v }))} autoComplete="new-password" error={E('next')} hint />
                    </Field>
                    <button type="submit" className="btn btn-ghost" disabled={busy}>
                      Trocar senha
                    </button>
                  </form>
                  <div className="sub">
                    <h3>Seus dados</h3>
                    <div className="foot-row wrap-row">
                      <button type="button" className="btn btn-ghost" onClick={auth.exportData}>
                        Baixar meus dados
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => {
                          auth.logout()
                          onClose()
                        }}
                      >
                        Sair da conta
                      </button>
                    </div>
                    {confirmDel ? (
                      <div className="alert" role="alert">
                        <p>Excluir a conta apaga seus dados e todos os pedidos deste navegador. Não dá para desfazer.</p>
                        <div className="foot-row wrap-row">
                          <button
                            type="button"
                            className="btn btn-danger"
                            onClick={() => {
                              auth.deleteAccount()
                              onClose()
                            }}
                          >
                            Excluir conta e pedidos
                          </button>
                          <button type="button" className="btn btn-ghost" onClick={() => setConfirmDel(false)}>
                            Manter conta
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button type="button" className="link danger" onClick={() => setConfirmDel(true)}>
                        Excluir minha conta
                      </button>
                    )}
                  </div>
                </>
              ) : auth.orders.length === 0 ? (
                <p className="muted">Você ainda não fez pedidos. Eles aparecem aqui depois de finalizados.</p>
              ) : (
                <ul className="orders">
                  {auth.orders.map((o) => (
                    <li key={o.id}>
                      <div className="o-head">
                        <strong>Pedido {o.number}</strong>
                        <span>{brl(o.totalCents)}</span>
                      </div>
                      <p className="muted small">
                        Feito em {new Date(o.createdAt).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}. {o.mode === 'entrega' ? 'Entrega' : 'Retirada'}
                        {o.when ? ` ${o.when}` : ''}, {o.address}.
                      </p>
                      <ul className="mini">
                        {o.lines.map((l, i) => (
                          <li key={i}>
                            <span>
                              {l.name} <small className="muted">({l.detail})</small>
                            </span>
                            <span>{brl(l.totalCents)}</span>
                          </li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
      </div>
    </Modal>
  )
}

/* ================= desfazer remoção ================= */

function UndoBar({ undo, onUndo, inline = false }) {
  if (!undo) return null
  const p = findProduct(undo.id)
  return (
    <div className={inline ? 'undo undo-inline' : 'undo'} role="status">
      <span>
        <strong>{p.name}</strong> saiu da sacola.
      </span>
      <button type="button" className="link" onClick={onUndo}>
        Desfazer
      </button>
    </div>
  )
}

/* ================= app ================= */

export default function App() {
  const cart = useCart()
  const auth = useAuth()
  const [route, go] = useRoute()
  const [cartOpen, setCartOpen] = useState(false)
  const [account, setAccount] = useState(null)
  const [focusKey, setFocusKey] = useState(0)
  const [undo, setUndo] = useState(null)
  const undoTimer = useRef(0)
  const setQty = (id, n) => {
    if (n <= 0 && cart.items[id]) {
      clearTimeout(undoTimer.current)
      setUndo({ id, qty: cart.items[id] })
      undoTimer.current = setTimeout(() => setUndo(null), 6000)
    }
    cart.setQty(id, n)
  }
  const onUndo = () => {
    if (undo) cart.setQty(undo.id, undo.qty)
    clearTimeout(undoTimer.current)
    setUndo(null)
  }

  const q = route.view === 'shop' ? route.params.get('q') ?? '' : ''
  const dept = route.view === 'shop' ? route.params.get('c') ?? 'all' : null

  const setShopParam = (k, v) => {
    const p = new URLSearchParams(route.view === 'shop' ? route.params : '')
    if (!v || v === 'all') p.delete(k)
    else p.set(k, v)
    const s = p.toString()
    go(`/${s ? `?${s}` : ''}`, { replace: route.view === 'shop' })
  }

  const product = route.view === 'product' ? findProduct(route.id) : null
  const firstName = auth.user?.name.split(' ')[0] ?? null

  return (
    <>
      <a className="skip" href="#main" onClick={(e) => (e.preventDefault(), document.querySelector('main h1, main h2')?.focus())}>
        Pular para o conteúdo
      </a>
      <Header
        query={q}
        onQuery={(v) => setShopParam('q', v)}
        dept={dept}
        onDept={(d) => {
          setShopParam('c', d)
          setFocusKey((k) => k + 1)
        }}
        count={cart.count}
        subtotal={cart.subtotalCents}
        onCart={() => setCartOpen(true)}
        userName={firstName}
        onAccount={() => setAccount(auth.user ? 'account' : 'login')}
        onHome={() => go('/')}
      />
      {route.view === 'product' && product ? (
        <ProductPage product={product} qty={cart.items[product.id] ?? 0} items={cart.items} onQty={setQty} onBack={() => window.history.back()} onCart={() => setCartOpen(true)} />
      ) : route.view === 'privacy' ? (
        <PrivacyPage />
      ) : (
        <Shop route={route.view === 'shop' ? route : { params: new URLSearchParams() }} go={go} cart={{ ...cart, setQty }} focusKey={focusKey} />
      )}
      <footer className="foot">
        <div className="wrap foot-in">
          <div>
            <Logo />
            <p className="muted-on-dark">Entregamos em {store.neighborhoods.join(', ')}.</p>
          </div>
          <div>
            <p>
              <a href="#/privacidade">Privacidade</a>
            </p>
            <p className="muted-on-dark">Loja de demonstração criada pela KODEX Technology. Produtos, preços e pedidos são fictícios: não há cobrança nem entrega.</p>
          </div>
        </div>
      </footer>
      {!cartOpen && <UndoBar undo={undo} onUndo={onUndo} />}
      {cart.count > 0 && !cartOpen && (
        <div className="cartbar">
          <button type="button" className="btn btn-wide" onClick={() => setCartOpen(true)}>
            Ver sacola ({cart.count}) <span>{brl(cart.subtotalCents)}</span>
          </button>
        </div>
      )}
      <Checkout
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        setQty={setQty}
        undo={undo}
        onUndo={onUndo}
        auth={auth}
        onAccount={() => {
          setCartOpen(false)
          setAccount('login')
        }}
      />
      <Account open={account !== null} onClose={() => setAccount(null)} auth={auth} initial={account ?? 'login'} />
    </>
  )
}
