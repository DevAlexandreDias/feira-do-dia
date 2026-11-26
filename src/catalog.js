// Catálogo e ilustrações portados da versão 1 (bundle compilado).
import { jsx, jsxs } from 'react/jsx-runtime'
const D = { jsx, jsxs }

export const store = {
  name: 'Feira do Dia',
  city: 'João Pessoa – PB',
  pickupAddress: 'Ponto de retirada de demonstração, Manaíra, João Pessoa',
  deliveryFeeCents: 600,
  freeDeliveryFromCents: 8000,
  neighborhoods: ['Manaíra', 'Tambaú', 'Cabo Branco', 'Bessa', 'Altiplano', 'Bancários'],
}

export const categories = [
  { id: 'folhas', label: 'Folhas e verduras' },
  { id: 'legumes', label: 'Legumes' },
  { id: 'frutas', label: 'Frutas' },
  { id: 'raizes', label: 'Raízes e tubérculos' },
  { id: 'temperos', label: 'Temperos' },
  { id: 'kits', label: 'Kits' },
]

const p = {
    green: `#E4EBDD`,
    warm: `#F2E6D6`,
    rose: `#F1DFD8`,
    sand: `#EDE6D2`
}

export const products = [{
    id: `couve-manteiga`,
    name: `Couve-manteiga`,
    category: `folhas`,
    priceCents: 349,
    pack: `maço`,
    available: !0,
    description: `Maço bem folhoso, ótimo para refogar com alho ou para o caldo verde.`,
    art: {
        kind: `leaf`,
        color: `#2F6B3A`,
        color2: `#244F2C`,
        tint: p.green
    }
}, {
    id: `alface-crespa`,
    name: `Alface crespa`,
    category: `folhas`,
    priceCents: 399,
    pack: `un`,
    available: !0,
    description: `Pé de alface crespa, folhas macias e crocantes para saladas e sanduíches.`,
    art: {
        kind: `cabbage`,
        color: `#7DB04D`,
        color2: `#5E9136`,
        tint: p.green
    }
}, {
    id: `rucula`,
    name: `Rúcula`,
    category: `folhas`,
    priceCents: 429,
    pack: `maço`,
    available: !0,
    description: `Folhas de sabor levemente picante, boas com tomate e queijo.`,
    art: {
        kind: `leaf`,
        color: `#4E8B3A`,
        color2: `#3A6F2C`,
        tint: p.green
    }
}, {
    id: `espinafre`,
    name: `Espinafre`,
    category: `folhas`,
    priceCents: 499,
    pack: `maço`,
    available: !1,
    description: `Folhas tenras para refogados, tortas e sucos. Volta na próxima feira.`,
    art: {
        kind: `leaf`,
        color: `#2E7A45`,
        color2: `#215A33`,
        tint: p.green
    }
}, {
    id: `repolho-verde`,
    name: `Repolho verde`,
    category: `folhas`,
    priceCents: 299,
    pack: `500 g`,
    packGrams: 500,
    available: !0,
    description: `Repolho firme, rende bem em saladas, refogados e sopas.`,
    art: {
        kind: `cabbage`,
        color: `#A8CF86`,
        color2: `#86B462`,
        tint: p.green
    }
}, {
    id: `tomate-italiano`,
    name: `Tomate italiano`,
    category: `legumes`,
    priceCents: 449,
    oldPriceCents: 549,
    pack: `500 g`,
    packGrams: 500,
    available: !0,
    description: `Tomate alongado e firme, bom para molhos, bruschettas e cozidos.`,
    art: {
        kind: `round`,
        color: `#D2402B`,
        color2: `#2F6B3A`,
        tint: p.rose
    }
}, {
    id: `pepino`,
    name: `Pepino japonês`,
    category: `legumes`,
    priceCents: 399,
    pack: `500 g`,
    packGrams: 500,
    available: !0,
    description: `Casca fina e pouca semente, para saladas e conservas.`,
    art: {
        kind: `long`,
        color: `#3F7F3D`,
        color2: `#2F6B3A`,
        tint: p.green
    }
}, {
    id: `pimentao-verde`,
    name: `Pimentão verde`,
    category: `legumes`,
    priceCents: 599,
    pack: `500 g`,
    packGrams: 500,
    available: !0,
    description: `Pimentão de polpa grossa, para recheios, refogados e arroz.`,
    art: {
        kind: `pepper`,
        color: `#4C8F3B`,
        tint: p.green
    }
}, {
    id: `abobrinha-italiana`,
    name: `Abobrinha italiana`,
    category: `legumes`,
    priceCents: 429,
    pack: `500 g`,
    packGrams: 500,
    available: !0,
    description: `Abobrinha tenra, boa na grelha, no forno e em refogados.`,
    art: {
        kind: `long`,
        color: `#5E9A45`,
        color2: `#3F7F3D`,
        tint: p.green
    }
}, {
    id: `berinjela`,
    name: `Berinjela`,
    category: `legumes`,
    priceCents: 499,
    pack: `500 g`,
    packGrams: 500,
    available: !0,
    description: `Berinjela roxa e lustrosa, para assar, grelhar ou fazer antepasto.`,
    art: {
        kind: `eggplant`,
        color: `#4B2A5E`,
        color2: `#2F6B3A`,
        tint: p.sand
    }
}, {
    id: `chuchu`,
    name: `Chuchu`,
    category: `legumes`,
    priceCents: 299,
    pack: `500 g`,
    packGrams: 500,
    available: !0,
    description: `Chuchu fresco, perfeito para sopas, refogados e saladas cozidas.`,
    art: {
        kind: `round`,
        color: `#9CC97A`,
        color2: `#6F9F4F`,
        tint: p.green
    }
}, {
    id: `milho-verde`,
    name: `Milho verde`,
    category: `legumes`,
    priceCents: 790,
    pack: `bandeja 3 un`,
    available: !0,
    description: `Bandeja com três espigas de milho verde, para cozinhar, assar ou fazer curau.`,
    art: {
        kind: `corn`,
        color: `#F0C53C`,
        color2: `#5E9A45`,
        tint: p.warm
    }
}, {
    id: `banana-prata`,
    name: `Banana-prata`,
    category: `frutas`,
    priceCents: 349,
    pack: `500 g`,
    packGrams: 500,
    available: !0,
    description: `Banana-prata no ponto, doce e firme. Boa para o café da manhã.`,
    art: {
        kind: `banana`,
        color: `#F2CB3F`,
        tint: p.warm
    }
}, {
    id: `laranja-pera`,
    name: `Laranja-pera`,
    category: `frutas`,
    priceCents: 549,
    oldPriceCents: 649,
    pack: `kg`,
    packGrams: 1e3,
    available: !0,
    description: `Laranja suculenta, própria para suco e para comer em gomos.`,
    art: {
        kind: `round`,
        color: `#EE8B1E`,
        color2: `#5E9A45`,
        tint: p.warm
    }
}, {
    id: `limao-taiti`,
    name: `Limão taiti`,
    category: `frutas`,
    priceCents: 399,
    pack: `500 g`,
    packGrams: 500,
    available: !0,
    description: `Limão de casca fina e muito suco, para temperar e fazer limonada.`,
    art: {
        kind: `round`,
        color: `#7FB93A`,
        color2: `#4E8B3A`,
        tint: p.green
    }
}, {
    id: `manga-palmer`,
    name: `Manga palmer`,
    category: `frutas`,
    priceCents: 450,
    pack: `un`,
    available: !0,
    description: `Manga grande e doce, de polpa macia e poucas fibras.`,
    art: {
        kind: `round`,
        color: `#E9593A`,
        color2: `#F0A63A`,
        tint: p.rose
    }
}, {
    id: `abacaxi`,
    name: `Abacaxi pérola`,
    category: `frutas`,
    priceCents: 690,
    pack: `un`,
    available: !0,
    description: `Abacaxi doce e pouco ácido, ótimo para comer fresco ou em suco.`,
    art: {
        kind: `pineapple`,
        color: `#E8A92B`,
        color2: `#3F7F3D`,
        tint: p.warm
    }
}, {
    id: `maracuja`,
    name: `Maracujá azedo`,
    category: `frutas`,
    priceCents: 890,
    pack: `500 g`,
    packGrams: 500,
    available: !1,
    description: `Maracujá aromático para suco e mousse. Sem estoque hoje.`,
    art: {
        kind: `round`,
        color: `#B58A2B`,
        color2: `#8C6A1E`,
        tint: p.sand
    }
}, {
    id: `macaxeira`,
    name: `Macaxeira`,
    category: `raizes`,
    priceCents: 329,
    pack: `500 g`,
    packGrams: 500,
    available: !0,
    description: `Macaxeira descascada e macia, para cozinhar, fritar e fazer purê.`,
    art: {
        kind: `long`,
        color: `#B58B5B`,
        color2: `#8E6A41`,
        tint: p.sand
    }
}, {
    id: `batata-doce`,
    name: `Batata-doce`,
    category: `raizes`,
    priceCents: 399,
    pack: `500 g`,
    packGrams: 500,
    available: !0,
    description: `Batata-doce roxa por fora e alaranjada por dentro, boa assada.`,
    art: {
        kind: `long`,
        color: `#A0507A`,
        color2: `#7A3A5C`,
        tint: p.rose
    }
}, {
    id: `cenoura`,
    name: `Cenoura`,
    category: `raizes`,
    priceCents: 349,
    pack: `500 g`,
    packGrams: 500,
    available: !0,
    description: `Cenoura crocante e doce, para salada, sopa e bolo.`,
    art: {
        kind: `long`,
        color: `#EC7A1C`,
        color2: `#3F7F3D`,
        tint: p.warm
    }
}, {
    id: `beterraba`,
    name: `Beterraba`,
    category: `raizes`,
    priceCents: 379,
    pack: `500 g`,
    packGrams: 500,
    available: !0,
    description: `Beterraba firme, para cozinhar, assar ou ralar crua.`,
    art: {
        kind: `round`,
        color: `#8A2548`,
        color2: `#3F7F3D`,
        tint: p.rose
    }
}, {
    id: `cebola`,
    name: `Cebola`,
    category: `raizes`,
    priceCents: 329,
    oldPriceCents: 399,
    pack: `500 g`,
    packGrams: 500,
    available: !0,
    description: `Cebola de casca dourada, base de qualquer refogado.`,
    art: {
        kind: `round`,
        color: `#D9A24B`,
        color2: `#B9833A`,
        tint: p.sand
    }
}, {
    id: `inhame`,
    name: `Inhame`,
    category: `raizes`,
    priceCents: 599,
    pack: `500 g`,
    packGrams: 500,
    available: !0,
    description: `Inhame de polpa clara, bom cozido, com manteiga ou no purê.`,
    art: {
        kind: `long`,
        color: `#9A7B5A`,
        color2: `#7A5F43`,
        tint: p.sand
    }
}, {
    id: `coentro`,
    name: `Coentro`,
    category: `temperos`,
    priceCents: 249,
    pack: `maço`,
    available: !0,
    description: `Maço fresco de coentro, aroma forte para moquecas, feijão e salada.`,
    art: {
        kind: `bunch`,
        color: `#4E9A45`,
        color2: `#3A7F34`,
        tint: p.green
    }
}, {
    id: `cebolinha`,
    name: `Cebolinha`,
    category: `temperos`,
    priceCents: 249,
    pack: `maço`,
    available: !0,
    description: `Cebolinha verde para finalizar pratos e temperar carnes.`,
    art: {
        kind: `bunch`,
        color: `#5FA84A`,
        color2: `#3F7F34`,
        tint: p.green
    }
}, {
    id: `hortela`,
    name: `Hortelã`,
    category: `temperos`,
    priceCents: 299,
    pack: `maço`,
    available: !0,
    description: `Hortelã perfumada para sucos, chás e saladas.`,
    art: {
        kind: `bunch`,
        color: `#3E9A5A`,
        color2: `#2A7A44`,
        tint: p.green
    }
}, {
    id: `alho`,
    name: `Alho`,
    category: `temperos`,
    priceCents: 499,
    pack: `200 g`,
    packGrams: 200,
    available: !0,
    description: `Cabeças de alho firmes e secas, para o tempero de todo dia.`,
    art: {
        kind: `garlic`,
        color: `#F2EBDD`,
        color2: `#D8CDB5`,
        tint: p.sand
    }
}, {
    id: `kit-sopa`,
    name: `Kit sopa de legumes`,
    category: `kits`,
    priceCents: 1490,
    pack: `kit`,
    available: !0,
    description: `Cenoura, batata, chuchu, abobrinha e cebola, na medida para uma sopa de família.`,
    art: {
        kind: `crate`,
        color: `#EC7A1C`,
        color2: `#5E9A45`,
        tint: p.warm
    }
}, {
    id: `kit-salada`,
    name: `Kit salada da semana`,
    category: `kits`,
    priceCents: 1290,
    pack: `kit`,
    available: !0,
    description: `Alface, tomate, pepino, cenoura e cebolinha para as saladas da semana.`,
    art: {
        kind: `crate`,
        color: `#D2402B`,
        color2: `#7DB04D`,
        tint: p.green
    }
}, {
    id: `kit-tempero`,
    name: `Kit tempero verde`,
    category: `kits`,
    priceCents: 690,
    oldPriceCents: 790,
    pack: `kit`,
    available: !0,
    description: `Coentro, cebolinha, salsa e hortelã em quatro maços.`,
    art: {
        kind: `crate`,
        color: `#3E9A5A`,
        color2: `#5FA84A`,
        tint: p.green
    }
}]

export const findProduct = (id) => products.find((p) => p.id === id)

function Se(e, t, n, r, i) {
    return (0, D.jsxs)(`g`, {
        transform: `translate(${e} ${t}) rotate(${n}) scale(${r})`,
        children: [(0, D.jsx)(`path`, {
            d: `M0 0 C-26 -30 -22 -78 0 -96 C22 -78 26 -30 0 0Z`,
            fill: i
        }), (0, D.jsx)(`path`, {
            d: `M0 0 L0 -88`,
            stroke: `#fff`,
            strokeOpacity: `.35`,
            strokeWidth: `2`
        })]
    }, `${e}-${t}-${n}`)
}

export function drawArt(e, t, n) {
    switch (e) {
        case `round`:
            return (0, D.jsxs)(`g`, {
                children: [(0, D.jsx)(`circle`, {
                    cx: `100`,
                    cy: `106`,
                    r: `46`,
                    fill: t
                }), (0, D.jsx)(`ellipse`, {
                    cx: `86`,
                    cy: `90`,
                    rx: `12`,
                    ry: `8`,
                    fill: `#fff`,
                    opacity: `.28`,
                    transform: `rotate(-30 86 90)`
                }), (0, D.jsx)(`path`, {
                    d: `M100 62 C98 52 104 46 112 44 C112 54 108 60 100 62Z`,
                    fill: n
                }), (0, D.jsx)(`path`, {
                    d: `M100 62 L100 54`,
                    stroke: n,
                    strokeWidth: `3`
                })]
            });
        case `long`:
            return (0, D.jsxs)(`g`, {
                children: [(0, D.jsx)(`path`, {
                    d: `M52 140 C46 126 120 74 150 62 C160 60 164 70 156 80 C132 106 70 156 58 152 C54 152 52 146 52 140Z`,
                    fill: t
                }), (0, D.jsx)(`path`, {
                    d: `M150 62 C158 46 170 44 176 48 C172 54 164 58 156 64Z`,
                    fill: n
                }), (0, D.jsx)(`path`, {
                    d: `M60 144 C80 126 110 100 140 76`,
                    stroke: `#fff`,
                    strokeOpacity: `.25`,
                    strokeWidth: `4`,
                    fill: `none`
                })]
            });
        case `leaf`:
            return (0, D.jsx)(`g`, {
                children: [-38, -18, 0, 18, 38].map((e, r) => Se(100 + e * .9, 150, e, .85 + r % 2 * .1, r % 2 ? t : n))
            });
        case `bunch`:
            return (0, D.jsxs)(`g`, {
                children: [
                    [-24, -12, 0, 12, 24].map((e, r) => (0, D.jsxs)(`g`, {
                        children: [(0, D.jsx)(`path`, {
                            d: `M100 152 C${100+e*1.4} 110 ${100+e*2.2} 80 ${100+e*3} 52`,
                            stroke: r % 2 ? t : n,
                            strokeWidth: `5`,
                            fill: `none`,
                            strokeLinecap: `round`
                        }), (0, D.jsx)(`circle`, {
                            cx: 100 + e * 3,
                            cy: `52`,
                            r: `11`,
                            fill: r % 2 ? n : t
                        })]
                    }, e)), (0, D.jsx)(`rect`, {
                        x: `84`,
                        y: `128`,
                        width: `32`,
                        height: `12`,
                        rx: `3`,
                        fill: `#B84E32`
                    })
                ]
            });
        case `cabbage`:
            return (0, D.jsxs)(`g`, {
                children: [(0, D.jsx)(`circle`, {
                    cx: `100`,
                    cy: `104`,
                    r: `48`,
                    fill: n
                }), (0, D.jsx)(`path`, {
                    d: `M100 56 C70 70 60 110 100 152 C140 110 130 70 100 56Z`,
                    fill: t
                }), (0, D.jsx)(`path`, {
                    d: `M100 62 L100 148`,
                    stroke: `#fff`,
                    strokeOpacity: `.35`,
                    strokeWidth: `2`
                }), (0, D.jsx)(`path`, {
                    d: `M72 80 C84 100 84 124 80 142M128 80 C116 100 116 124 120 142`,
                    stroke: `#fff`,
                    strokeOpacity: `.3`,
                    strokeWidth: `2`,
                    fill: `none`
                })]
            });
        case `banana`:
            return (0, D.jsxs)(`g`, {
                children: [(0, D.jsx)(`path`, {
                    d: `M44 84 C60 136 120 160 168 118 C150 130 100 138 66 96 C58 86 50 80 44 84Z`,
                    fill: t
                }), (0, D.jsx)(`path`, {
                    d: `M60 78 C76 126 132 150 176 108 C160 116 110 126 80 92Z`,
                    fill: t,
                    opacity: `.85`
                }), (0, D.jsx)(`path`, {
                    d: `M44 84 L40 74`,
                    stroke: `#7A6A2A`,
                    strokeWidth: `6`,
                    strokeLinecap: `round`
                })]
            });
        case `pineapple`:
            return (0, D.jsxs)(`g`, {
                children: [(0, D.jsx)(`ellipse`, {
                    cx: `100`,
                    cy: `112`,
                    rx: `34`,
                    ry: `46`,
                    fill: t
                }), (0, D.jsx)(`path`, {
                    d: `M80 86 L120 138M120 86 L80 138M70 110 L130 110M100 70 L100 154`,
                    stroke: `#fff`,
                    strokeOpacity: `.35`,
                    strokeWidth: `2`
                }), [-30, -14, 0, 14, 30].map(e => Se(100, 70, e, .4, n))]
            });
        case `eggplant`:
            return (0, D.jsxs)(`g`, {
                children: [(0, D.jsx)(`path`, {
                    d: `M70 92 C60 130 84 160 112 150 C140 140 150 96 130 70 C110 60 90 70 70 92Z`,
                    fill: t
                }), (0, D.jsx)(`ellipse`, {
                    cx: `96`,
                    cy: `100`,
                    rx: `8`,
                    ry: `14`,
                    fill: `#fff`,
                    opacity: `.22`,
                    transform: `rotate(30 96 100)`
                }), (0, D.jsx)(`path`, {
                    d: `M104 66 C116 56 132 60 138 70 C126 74 112 74 104 66Z`,
                    fill: n
                })]
            });
        case `corn`:
            return (0, D.jsxs)(`g`, {
                children: [(0, D.jsx)(`path`, {
                    d: `M100 52 C70 70 66 130 100 150 C134 130 130 70 100 52Z`,
                    fill: t
                }), (0, D.jsx)(`path`, {
                    d: `M84 70 L84 140M100 60 L100 150M116 70 L116 140M72 96 L128 96M72 120 L128 120`,
                    stroke: `#fff`,
                    strokeOpacity: `.4`,
                    strokeWidth: `2`
                }), (0, D.jsx)(`path`, {
                    d: `M100 152 C60 140 54 100 66 70 C60 110 76 140 100 152Z`,
                    fill: n
                }), (0, D.jsx)(`path`, {
                    d: `M100 152 C140 140 146 100 134 70 C140 110 124 140 100 152Z`,
                    fill: n
                })]
            });
        case `pepper`:
            return (0, D.jsxs)(`g`, {
                children: [(0, D.jsx)(`path`, {
                    d: `M66 94 C62 144 96 158 100 152 C104 158 138 144 134 94 C128 72 72 72 66 94Z`,
                    fill: t
                }), (0, D.jsx)(`path`, {
                    d: `M82 92 C80 120 90 136 96 142`,
                    stroke: `#fff`,
                    strokeOpacity: `.3`,
                    strokeWidth: `5`,
                    fill: `none`
                }), (0, D.jsx)(`path`, {
                    d: `M100 76 L100 62 C104 56 114 54 118 58`,
                    stroke: `#2F6B3A`,
                    strokeWidth: `6`,
                    fill: `none`,
                    strokeLinecap: `round`
                })]
            });
        case `garlic`:
            return (0, D.jsxs)(`g`, {
                children: [(0, D.jsx)(`path`, {
                    d: `M100 56 C70 80 64 128 100 150 C136 128 130 80 100 56Z`,
                    fill: t
                }), (0, D.jsx)(`path`, {
                    d: `M100 58 C88 90 88 124 100 148M100 58 C112 90 112 124 100 148`,
                    stroke: n,
                    strokeWidth: `2`,
                    fill: `none`
                }), (0, D.jsx)(`path`, {
                    d: `M100 56 L100 44`,
                    stroke: n,
                    strokeWidth: `5`,
                    strokeLinecap: `round`
                })]
            });
        case `crate`:
            return (0, D.jsxs)(`g`, {
                children: [(0, D.jsx)(`circle`, {
                    cx: `76`,
                    cy: `96`,
                    r: `22`,
                    fill: t
                }), (0, D.jsx)(`circle`, {
                    cx: `116`,
                    cy: `92`,
                    r: `20`,
                    fill: n
                }), (0, D.jsx)(`path`, {
                    d: `M132 60 C150 80 144 110 132 128 C126 108 124 86 132 60Z`,
                    fill: t,
                    opacity: `.9`
                }), Se(100, 110, -10, .45, n), (0, D.jsx)(`rect`, {
                    x: `44`,
                    y: `108`,
                    width: `112`,
                    height: `48`,
                    rx: `3`,
                    fill: `#C9A56B`
                }), (0, D.jsx)(`path`, {
                    d: `M44 124 H156M44 140 H156`,
                    stroke: `#8E6F3B`,
                    strokeWidth: `2`
                })]
            });
        default:
            return (0, D.jsx)(`circle`, {
                cx: `100`,
                cy: `106`,
                r: `40`,
                fill: t
            })
    }
}

