import { useEffect, useMemo, useState } from 'react'
import { Check, ChefHat, Clock, Flame, Globe, Leaf, Minus, Pizza, Plus, ShoppingCart, Star, Timer, Trash, X } from '@phosphor-icons/react'
import { detectLang, useDict, type Lang } from './i18n'

type Size = 'S' | 'M' | 'L'
type BaseId = 'classic' | 'thin' | 'stuffed'
type ToppingId = 'pepperoni' | 'mushrooms' | 'olives' | 'peppers' | 'onions' | 'cheese' | 'basil' | 'jalapeno'

interface CartItem {
  key: string
  name: string
  size: Size | null
  base: BaseId | null
  toppings: ToppingId[]
  unitPrice: number
  qty: number
}

interface Order { id: string; step: number }

const SIZE_ADD: Record<Size, number> = { S: 0, M: 3, L: 6 }
const SIZES: Size[] = ['S', 'M', 'L']

const PIZZAS: { id: string; basePrice: number; toppings: ToppingId[] }[] = [
  { id: 'margherita', basePrice: 9.99, toppings: ['cheese', 'basil'] },
  { id: 'pepperoni', basePrice: 11.99, toppings: ['pepperoni', 'cheese'] },
  { id: 'bbqChicken', basePrice: 12.99, toppings: ['onions', 'cheese'] },
  { id: 'veggie', basePrice: 11.49, toppings: ['mushrooms', 'peppers', 'olives', 'onions'] },
  { id: 'fourCheese', basePrice: 12.49, toppings: ['cheese'] },
  { id: 'diavola', basePrice: 12.99, toppings: ['pepperoni', 'jalapeno'] },
]

const TOPPINGS: { id: ToppingId; price: number }[] = [
  { id: 'pepperoni', price: 2 },
  { id: 'mushrooms', price: 1.5 },
  { id: 'olives', price: 1.5 },
  { id: 'peppers', price: 1.5 },
  { id: 'onions', price: 1 },
  { id: 'cheese', price: 2 },
  { id: 'basil', price: 1.5 },
  { id: 'jalapeno', price: 1.5 },
]

const BASES: { id: BaseId; price: number }[] = [
  { id: 'classic', price: 8 },
  { id: 'thin', price: 7 },
  { id: 'stuffed', price: 11 },
]

const STEPS = ['ordered', 'preparing', 'baking', 'onItsWay', 'delivered'] as const

const SPOTS: Record<ToppingId, { x: number; y: number }[]> = {
  pepperoni: [{ x: 70, y: 65 }, { x: 130, y: 60 }, { x: 100, y: 105 }, { x: 65, y: 130 }, { x: 140, y: 135 }],
  mushrooms: [{ x: 85, y: 80 }, { x: 125, y: 95 }, { x: 95, y: 140 }, { x: 145, y: 110 }],
  olives: [{ x: 80, y: 110 }, { x: 115, y: 70 }, { x: 135, y: 95 }, { x: 95, y: 125 }, { x: 120, y: 145 }],
  peppers: [{ x: 75, y: 90 }, { x: 120, y: 80 }, { x: 105, y: 130 }, { x: 140, y: 120 }],
  onions: [{ x: 90, y: 65 }, { x: 130, y: 115 }, { x: 85, y: 140 }, { x: 115, y: 105 }],
  cheese: [{ x: 75, y: 75 }, { x: 125, y: 125 }, { x: 105, y: 85 }, { x: 85, y: 120 }, { x: 135, y: 80 }],
  basil: [{ x: 95, y: 75 }, { x: 125, y: 140 }, { x: 70, y: 115 }],
  jalapeno: [{ x: 110, y: 60 }, { x: 70, y: 100 }, { x: 140, y: 90 }, { x: 100, y: 150 }],
}

function money(n: number) { return `$${n.toFixed(2)}` }

function ToppingShape({ id, x, y }: { id: ToppingId; x: number; y: number }) {
  switch (id) {
    case 'pepperoni': return <circle cx={x} cy={y} r={11} fill="#b91c1c" stroke="#7f1d1d" strokeWidth={2} />
    case 'mushrooms': return <g><ellipse cx={x} cy={y} rx={9} ry={6} fill="#e7d8b8" /><rect x={x - 2.5} y={y} width={5} height={8} rx={2} fill="#d9c49a" /></g>
    case 'olives': return <circle cx={x} cy={y} r={6} fill="#1c1917" stroke="#44403c" strokeWidth={2.5} />
    case 'peppers': return <rect x={x - 9} y={y - 3} width={18} height={6} rx={3} fill="#16a34a" transform={`rotate(${(x + y) % 60 - 30} ${x} ${y})`} />
    case 'onions': return <circle cx={x} cy={y} r={8} fill="none" stroke="#c084fc" strokeWidth={3} />
    case 'cheese': return <circle cx={x} cy={y} r={7} fill="#fbbf24" opacity={0.9} />
    case 'basil': return <ellipse cx={x} cy={y} rx={9} ry={5} fill="#15803d" transform={`rotate(${(x * y) % 70 - 35} ${x} ${y})`} />
    case 'jalapeno': return <circle cx={x} cy={y} r={7} fill="none" stroke="#22c55e" strokeWidth={3.5} />
  }
}

function PizzaVisual({ toppings, className = '' }: { toppings: ToppingId[]; className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} role="img" aria-hidden="true">
      <circle cx={100} cy={100} r={96} fill="#b45309" />
      <circle cx={100} cy={100} r={96} fill="none" stroke="#92400e" strokeWidth={3} />
      <circle cx={100} cy={100} r={84} fill="#dc2626" />
      <circle cx={100} cy={100} r={80} fill="#f59e0b" />
      <circle cx={72} cy={72} r={16} fill="#fbbf24" opacity={0.7} />
      <circle cx={128} cy={78} r={12} fill="#fcd34d" opacity={0.7} />
      <circle cx={118} cy={128} r={18} fill="#fbbf24" opacity={0.6} />
      <circle cx={80} cy={125} r={11} fill="#fcd34d" opacity={0.7} />
      {toppings.map((id) => SPOTS[id].map((s, i) => <ToppingShape key={`${id}-${i}`} id={id} x={s.x} y={s.y} />))}
      <circle cx={100} cy={100} r={84} fill="none" stroke="#92400e" strokeWidth={2} opacity={0.4} />
    </svg>
  )
}

function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem('pizzeria-3d-cart')
    return raw ? (JSON.parse(raw) as CartItem[]) : []
  } catch { return [] }
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectLang())
  const { t } = useDict(lang)
  const [cart, setCart] = useState<CartItem[]>(() => loadCart())
  const [cartOpen, setCartOpen] = useState(false)
  const [sizes, setSizes] = useState<Record<string, Size>>({})
  const [toast, setToast] = useState('')
  const [base, setBase] = useState<BaseId>('classic')
  const [picked, setPicked] = useState<ToppingId[]>(['pepperoni', 'basil'])
  const [order, setOrder] = useState<Order | null>(null)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try { localStorage.setItem('pizzeria-3d-lang', lang) } catch { /* ignore */ }
  }, [lang])

  useEffect(() => {
    try { localStorage.setItem('pizzeria-3d-cart', JSON.stringify(cart)) } catch { /* ignore */ }
  }, [cart])

  useEffect(() => {
    if (!order || order.step >= 4) return
    const id = window.setInterval(() => setOrder((o) => (o && o.step < 4 ? { ...o, step: o.step + 1 } : o)), 8000)
    return () => window.clearInterval(id)
  }, [order])

  const count = useMemo(() => cart.reduce((s, i) => s + i.qty, 0), [cart])
  const subtotal = useMemo(() => cart.reduce((s, i) => s + i.unitPrice * i.qty, 0), [cart])
  const delivery = subtotal === 0 ? 0 : subtotal >= 25 ? 0 : 2.99
  const total = subtotal + delivery

  const buildTotal = useMemo(() => {
    const basePrice = BASES.find((b) => b.id === base)?.price ?? 8
    return basePrice + picked.reduce((s, id) => s + (TOPPINGS.find((x) => x.id === id)?.price ?? 0), 0)
  }, [base, picked])

  function addToCart(item: Omit<CartItem, 'key' | 'qty'>) {
    const key = `${item.name}-${item.size ?? ''}-${item.base ?? ''}-${item.toppings.join('+')}`
    setCart((prev) => {
      const ex = prev.find((p) => p.key === key)
      if (ex) return prev.map((p) => (p.key === key ? { ...p, qty: p.qty + 1 } : p))
      return [...prev, { ...item, key, qty: 1 }]
    })
    setToast(t('cart.added'))
    window.setTimeout(() => setToast(''), 2200)
  }

  function checkout() {
    if (cart.length === 0) return
    setOrder({ id: `PIZ-${String(Math.floor(1000 + Math.random() * 9000))}`, step: 0 })
    setCart([])
    setCartOpen(false)
    document.getElementById('tracker')?.scrollIntoView({ behavior: 'smooth' })
  }

  function toggleTopping(id: ToppingId) {
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))
  }

  const sizeFor = (id: string) => sizes[id] ?? 'M'

  return (
    <div className="min-h-screen bg-[#0c0a09] text-stone-100 font-sans">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-stone-800/80 bg-[#0c0a09]/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <a href="#top" className="flex items-center gap-2">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-red-600 text-white"><Pizza size={24} weight="fill" /></span>
            <span className="font-display text-2xl font-black tracking-wide text-amber-400">{t('header.brand')}</span>
          </a>
          <nav className="hidden items-center gap-6 text-sm font-semibold text-stone-300 md:flex">
            <a href="#menu" className="hover:text-amber-400">{t('header.navMenu')}</a>
            <a href="#build" className="hover:text-amber-400">{t('header.navBuild')}</a>
            <a href="#about" className="hover:text-amber-400">{t('header.navAbout')}</a>
          </nav>
          <div className="flex items-center gap-2">
            <button onClick={() => setLang(lang === 'en' ? 'ar' : 'en')} className="flex items-center gap-1.5 rounded-full border border-stone-700 px-3 py-2 text-sm font-bold hover:border-amber-400 hover:text-amber-400">
              <Globe size={18} /> {t('header.language')}
            </button>
            <button onClick={() => setCartOpen(true)} aria-label={t('header.cart')} className="relative flex items-center gap-2 rounded-full bg-amber-500 px-4 py-2 text-sm font-bold text-stone-950 hover:bg-amber-400">
              <ShoppingCart size={19} weight="fill" /> <span className="hidden sm:inline">{t('header.cart')}</span>
              {count > 0 && <span className="absolute -top-2 -end-2 grid h-6 w-6 place-items-center rounded-full bg-red-600 text-xs font-black text-white">{count}</span>}
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section id="top" className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-24 start-1/3 h-96 w-96 rounded-full bg-red-600/20 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 end-0 h-72 w-72 rounded-full bg-amber-500/15 blur-3xl" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 md:grid-cols-2 md:py-20">
          <div>
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-500/40 bg-amber-500/10 px-3 py-1 text-xs font-bold tracking-widest text-amber-300 uppercase"><Flame size={15} weight="fill" /> {t('hero.eyebrow')}</p>
            <h1 className="font-display text-6xl font-black leading-none tracking-tight text-amber-400 sm:text-7xl lg:text-8xl">{t('hero.title')}</h1>
            <p className="mt-4 text-2xl font-extrabold text-white sm:text-3xl">{t('hero.tagline')}</p>
            <p className="mt-4 max-w-lg leading-relaxed text-stone-400">{t('hero.subtitle')}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#menu" className="rounded-full bg-red-600 px-6 py-3 font-bold text-white shadow-lg shadow-red-900/50 hover:bg-red-500">{t('hero.ctaMenu')}</a>
              <a href="#build" className="rounded-full border border-stone-600 px-6 py-3 font-bold hover:border-amber-400 hover:text-amber-400">{t('hero.ctaBuild')}</a>
            </div>
            <dl className="mt-10 grid grid-cols-3 gap-4">
              <div><dt className="text-2xl font-black text-amber-400">{t('hero.statTimeValue')}</dt><dd className="text-xs text-stone-400">{t('hero.statTimeLabel')}</dd></div>
              <div><dt className="flex items-center gap-1 text-2xl font-black text-amber-400"><Star size={20} weight="fill" /> {t('hero.statRatingValue')}</dt><dd className="text-xs text-stone-400">{t('hero.statRatingLabel')}</dd></div>
              <div><dt className="text-2xl font-black text-amber-400">{t('hero.statFreshValue')}</dt><dd className="text-xs text-stone-400">{t('hero.statFreshLabel')}</dd></div>
            </dl>
          </div>
          <div className="relative mx-auto w-full max-w-md">
            <div className="animate-[spin_60s_linear_infinite]"><PizzaVisual toppings={['pepperoni', 'basil', 'cheese']} className="w-full drop-shadow-[0_25px_50px_rgba(220,38,38,0.35)]" /></div>
            <div className="absolute -bottom-2 -start-2 flex items-center gap-3 rounded-2xl border border-stone-700 bg-stone-900/90 px-4 py-3 shadow-xl backdrop-blur">
              <span className="flex -space-x-2">
                <span className="h-9 w-9 rounded-full bg-[#e8c88f] ring-2 ring-stone-900" />
                <span className="h-9 w-9 rounded-full bg-[#dfb877] ring-2 ring-stone-900" />
                <span className="h-9 w-9 rounded-full bg-[#f0d5a0] ring-2 ring-stone-900" />
              </span>
              <span className="text-sm font-bold">{t('hero.doughLabel')}</span>
            </div>
            <span className="absolute -top-3 end-6 inline-flex items-center gap-1 rounded-full bg-amber-500 px-3 py-1 text-xs font-black text-stone-950"><Timer size={14} weight="fill" /> {t('hero.statTimeValue')}</span>
          </div>
        </div>
      </section>

      {/* Menu */}
      <section id="menu" className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="font-display text-4xl font-black">{t('menu.title')}</h2>
        <p className="mt-2 text-stone-400">{t('menu.subtitle')}</p>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PIZZAS.map((p) => {
            const size = sizeFor(p.id)
            const price = p.basePrice + SIZE_ADD[size]
            return (
              <article key={p.id} className="flex flex-col overflow-hidden rounded-3xl border border-stone-800 bg-stone-900/60">
                <div className="bg-gradient-to-b from-stone-800/70 to-transparent p-6 pb-0">
                  <PizzaVisual toppings={p.toppings} className="mx-auto w-44 transition-transform duration-500 hover:rotate-12" />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-xl font-extrabold">{t(`menu.pizzas.${p.id}.name`)}</h3>
                    <span className="shrink-0 rounded-full bg-amber-500/15 px-3 py-1 text-lg font-black text-amber-400">{money(price)}</span>
                  </div>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-stone-400">{t(`menu.pizzas.${p.id}.desc`)}</p>
                  <p className="mt-4 text-xs font-bold tracking-wide text-stone-400 uppercase">{t('sizes.label')}</p>
                  <div className="mt-2 flex gap-2" role="group" aria-label={t('sizes.label')}>
                    {SIZES.map((s) => (
                      <button key={s} onClick={() => setSizes((prev) => ({ ...prev, [p.id]: s }))} aria-pressed={size === s} className={`flex-1 rounded-full border px-3 py-2 text-sm font-bold ${size === s ? 'border-amber-400 bg-amber-500 text-stone-950' : 'border-stone-700 hover:border-amber-400'}`}>
                        {s} · {t(`sizes.${s.toLowerCase()}`)}
                      </button>
                    ))}
                  </div>
                  <button onClick={() => addToCart({ name: t(`menu.pizzas.${p.id}.name`), size, base: null, toppings: p.toppings, unitPrice: price })} className="mt-4 flex items-center justify-center gap-2 rounded-full bg-red-600 px-4 py-3 font-bold text-white hover:bg-red-500">
                    <Plus size={18} weight="bold" /> {t('menu.addToCart')} · {money(price)}
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      {/* Build your own */}
      <section id="build" className="border-y border-stone-800/80 bg-stone-900/40">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <h2 className="font-display text-4xl font-black">{t('build.title')}</h2>
          <p className="mt-2 text-stone-400">{t('build.subtitle')}</p>
          <div className="mt-8 grid gap-8 lg:grid-cols-2">
            <div>
              <p className="text-sm font-bold tracking-wide text-stone-300 uppercase">{t('build.baseLabel')}</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {BASES.map((b) => (
                  <button key={b.id} onClick={() => setBase(b.id)} aria-pressed={base === b.id} className={`rounded-2xl border p-4 text-start ${base === b.id ? 'border-amber-400 bg-amber-500/10' : 'border-stone-700 hover:border-amber-400'}`}>
                    <span className="block font-extrabold">{t(`build.bases.${b.id}.name`)}</span>
                    <span className="mt-1 block text-xs leading-relaxed text-stone-400">{t(`build.bases.${b.id}.desc`)}</span>
                    <span className="mt-2 block font-black text-amber-400">{money(b.price)}</span>
                  </button>
                ))}
              </div>
              <p className="mt-8 text-sm font-bold tracking-wide text-stone-300 uppercase">{t('toppings.title')}</p>
              <p className="mt-1 text-sm text-stone-400">{t('toppings.subtitle')}</p>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {TOPPINGS.map((top) => {
                  const on = picked.includes(top.id)
                  return (
                    <button key={top.id} onClick={() => toggleTopping(top.id)} aria-pressed={on} className={`rounded-2xl border p-3 text-start ${on ? 'border-amber-400 bg-amber-500/15' : 'border-stone-700 hover:border-amber-400'}`}>
                      <span className="flex items-center justify-between gap-1 font-bold">{t(`toppings.items.${top.id}.name`)} {on && <Check size={16} className="shrink-0 text-amber-400" weight="bold" />}</span>
                      <span className="mt-1 block text-xs text-stone-400">+{money(top.price)} {t('toppings.each')}</span>
                    </button>
                  )
                })}
              </div>
              <button onClick={() => setPicked([])} className="mt-4 text-sm font-bold text-stone-400 underline hover:text-amber-400">{t('build.clear')}</button>
            </div>
            <div className="rounded-3xl border border-stone-800 bg-stone-900/70 p-6 text-center">
              <p className="text-sm font-bold tracking-wide text-stone-300 uppercase">{t('build.yourPizza')}</p>
              <PizzaVisual toppings={picked} className="mx-auto mt-4 w-64 animate-[spin_60s_linear_infinite]" />
              <p className="mt-2 text-sm text-stone-400">
                {t('build.toppingsLabel')}: {picked.length ? picked.map((id) => t(`toppings.items.${id}.name`)).join(' · ') : t('build.noToppings')}
              </p>
              <p className="mt-4 flex items-center justify-between border-t border-stone-800 pt-4 text-lg font-black"><span>{t('build.totalLabel')}</span><span className="text-amber-400">{money(buildTotal)}</span></p>
              <button onClick={() => addToCart({ name: t('build.yourPizza'), size: null, base, toppings: picked, unitPrice: buildTotal })} className="mt-4 w-full rounded-full bg-red-600 px-4 py-3 font-bold text-white hover:bg-red-500">{t('build.addToCart')} · {money(buildTotal)}</button>
            </div>
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="font-display text-4xl font-black">{t('about.title')}</h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-stone-400">{t('about.text')}</p>
        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          {(['f1', 'f2', 'f3'] as const).map((f) => (
            <div key={f} className="rounded-3xl border border-stone-800 bg-stone-900/60 p-5">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-amber-500/15 text-amber-400">{f === 'f1' ? <Flame size={22} weight="fill" /> : f === 'f2' ? <Leaf size={22} weight="fill" /> : <Clock size={22} />}</span>
              <h3 className="mt-3 font-extrabold">{t(`about.${f}.title`)}</h3>
              <p className="mt-1 text-sm text-stone-400">{t(`about.${f}.desc`)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Tracker */}
      {order && (
        <section id="tracker" className="mx-auto max-w-6xl px-4 pb-14">
          <div className="rounded-3xl border border-amber-500/30 bg-amber-500/5 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="inline-flex items-center gap-2 rounded-full bg-amber-500 px-3 py-1 text-xs font-black text-stone-950"><ChefHat size={15} weight="fill" /> {t('tracker.demoLabel')}</p>
                <h2 className="mt-3 font-display text-3xl font-black">{t('tracker.title')}</h2>
                <p className="text-sm text-stone-400">{t('tracker.subtitle')}</p>
              </div>
              <p className="font-black text-amber-400">{t('tracker.order')} {order.id}</p>
            </div>
            <ol className="mt-8 grid gap-4 sm:grid-cols-5">
              {STEPS.map((s, i) => {
                const done = i < order.step
                const current = i === order.step
                return (
                  <li key={s} className={`rounded-2xl border p-4 ${current ? 'border-amber-400 bg-amber-500/15' : done ? 'border-emerald-500/50 bg-emerald-500/10' : 'border-stone-800 bg-stone-900/50'}`}>
                    <span className={`grid h-9 w-9 place-items-center rounded-full font-black ${current ? 'bg-amber-500 text-stone-950' : done ? 'bg-emerald-500 text-white' : 'bg-stone-800 text-stone-400'}`}>{done ? <Check size={18} weight="bold" /> : i + 1}</span>
                    <p className="mt-3 font-extrabold">{t(`tracker.steps.${s}`)}</p>
                    <p className="mt-1 text-xs leading-relaxed text-stone-400">{t(`tracker.stepDesc.${s}`)}</p>
                  </li>
                )
              })}
            </ol>
            {order.step >= 4 && <button onClick={() => setOrder(null)} className="mt-6 rounded-full bg-amber-500 px-5 py-3 font-bold text-stone-950 hover:bg-amber-400">{t('tracker.newOrder')}</button>}
          </div>
        </section>
      )}

      <footer className="border-t border-stone-800">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-4 py-8 sm:flex-row sm:items-center">
          <div>
            <p className="font-display text-xl font-black text-amber-400">{t('header.brand')} — {t('footer.tagline')}</p>
            <p className="mt-1 text-sm text-stone-400">{t('footer.demo')}</p>
            <p className="text-xs text-stone-500">{t('footer.note')}</p>
          </div>
          <p className="flex items-center gap-2 text-sm text-stone-400"><Clock size={16} /> {t('footer.hours')}</p>
        </div>
      </footer>

      {/* Toast */}
      {toast && <div role="status" className="fixed bottom-5 start-1/2 z-50 -translate-x-1/2 rounded-full bg-amber-500 px-5 py-3 font-bold text-stone-950 shadow-xl rtl:translate-x-1/2">{toast}</div>}

      {/* Cart drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50">
          <button aria-label={t('cart.close')} onClick={() => setCartOpen(false)} className="absolute inset-0 bg-black/70" />
          <aside className="absolute end-0 top-0 flex h-full w-full max-w-md flex-col bg-stone-950 shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-800 p-5">
              <h2 className="text-xl font-black">{t('cart.title')} ({count})</h2>
              <button onClick={() => setCartOpen(false)} aria-label={t('cart.close')} className="rounded-full border border-stone-700 p-2 hover:border-amber-400"><X size={18} /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              {cart.length === 0 ? (
                <div className="py-16 text-center">
                  <Pizza size={48} className="mx-auto text-stone-700" />
                  <p className="mt-4 font-bold text-stone-400">{t('cart.empty')}</p>
                  <a href="#menu" onClick={() => setCartOpen(false)} className="mt-4 inline-block rounded-full bg-red-600 px-5 py-3 font-bold text-white">{t('cart.emptyCta')}</a>
                </div>
              ) : (
                <ul className="space-y-4">
                  {cart.map((item) => (
                    <li key={item.key} className="rounded-2xl border border-stone-800 bg-stone-900/60 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-extrabold">{item.name}</p>
                          <p className="mt-1 text-xs text-stone-400">
                            {item.size ? `${t('cart.size')}: ${item.size} · ${t(`sizes.${item.size.toLowerCase()}`)}` : item.base ? `${t('cart.base')}: ${t(`build.bases.${item.base}.name`)}` : ''}
                          </p>
                          <p className="mt-1 text-xs text-stone-400">{t('cart.toppings')}: {item.toppings.length ? item.toppings.map((id) => t(`toppings.items.${id}.name`)).join(' · ') : '—'}</p>
                        </div>
                        <button onClick={() => setCart((prev) => prev.filter((p) => p.key !== item.key))} aria-label={t('cart.remove')} className="rounded-full p-2 text-stone-400 hover:text-red-400"><Trash size={18} /></button>
                      </div>
                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <button onClick={() => setCart((prev) => prev.map((p) => (p.key === item.key ? { ...p, qty: Math.max(1, p.qty - 1) } : p)))} aria-label={t('cart.remove')} className="grid h-8 w-8 place-items-center rounded-full border border-stone-700"><Minus size={15} weight="bold" /></button>
                          <span className="w-6 text-center font-black">{item.qty}</span>
                          <button onClick={() => setCart((prev) => prev.map((p) => (p.key === item.key ? { ...p, qty: p.qty + 1 } : p)))} aria-label={t('cart.added')} className="grid h-8 w-8 place-items-center rounded-full border border-stone-700"><Plus size={15} weight="bold" /></button>
                        </div>
                        <span className="font-black text-amber-400">{money(item.unitPrice * item.qty)}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {cart.length > 0 && (
              <div className="border-t border-stone-800 p-5">
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between"><dt className="text-stone-400">{t('cart.subtotal')}</dt><dd className="font-bold">{money(subtotal)}</dd></div>
                  <div className="flex justify-between"><dt className="text-stone-400">{t('cart.delivery')}</dt><dd className="font-bold">{delivery === 0 ? t('cart.free') : money(delivery)}</dd></div>
                  <div className="flex justify-between border-t border-stone-800 pt-2 text-lg font-black"><dt>{t('cart.total')}</dt><dd className="text-amber-400">{money(total)}</dd></div>
                </dl>
                <button onClick={checkout} className="mt-4 w-full rounded-full bg-red-600 px-4 py-3 font-bold text-white hover:bg-red-500">{t('cart.checkout')} · {money(total)}</button>
                <p className="mt-3 text-center text-xs text-stone-500">{t('cart.demoNote')}</p>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  )
}
