import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { Metadata, useMutation, useQuery, gql } from '@redwoodjs/web'
import { motion, AnimatePresence } from 'framer-motion'

const STORAGE_KEY = 'diegosGoodsUnlock'
const CHART_DAYS = 14

const money = (n) => `$${Number(n || 0).toLocaleString()}`

const imgSrc = (path) => {
  if (!path) return ''
  // Encode path segments so filenames with [ ] work in browsers
  return path
    .split('/')
    .map((part, i) => (i === 0 ? part : encodeURIComponent(part)))
    .join('/')
}

const gambaPriceFor = (plushie) => {
  if (plushie?.tier === 'slime') return 15000
  if (plushie?.tier === 'people') return 10000
  return 10000
}

const canDirectSale = (plushie) => plushie?.tier !== 'slime'

const dayKey = (value) => {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return 'unknown'
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

const formatDayLabel = (key) => {
  if (!key || key === 'unknown') return 'Unknown'
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

const startOfLocalDay = (date = new Date()) => {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  return d
}

const buildDailyStats = (sales) => {
  const map = new Map()
  for (const sale of sales) {
    const key = dayKey(sale.createdAt)
    if (!map.has(key)) {
      map.set(key, {
        key,
        salesCount: 0,
        gambaCount: 0,
        saleMoney: 0,
        gambaMoney: 0,
        diegoMoney: 0,
        jacMoney: 0,
        total: 0,
        items: [],
      })
    }
    const row = map.get(key)
    const amount = Number(sale.amount) || 0
    row.total += amount
    if (sale.soldBy === 'diego') row.diegoMoney += amount
    if (sale.soldBy === 'jac') row.jacMoney += amount
    if (sale.type === 'gamba') {
      row.gambaCount += 1
      row.gambaMoney += amount
    } else {
      row.salesCount += 1
      row.saleMoney += amount
    }
    row.items.push(sale)
  }
  return [...map.values()].sort((a, b) => (a.key < b.key ? 1 : -1))
}

const buildChartDays = (dailyStats, days = CHART_DAYS) => {
  const byKey = new Map(dailyStats.map((d) => [d.key, d]))
  const out = []
  const today = startOfLocalDay()
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(today)
    d.setDate(today.getDate() - i)
    const key = dayKey(d)
    const row = byKey.get(key)
    out.push({
      key,
      label: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      saleMoney: row?.saleMoney || 0,
      gambaMoney: row?.gambaMoney || 0,
      diegoMoney: row?.diegoMoney || 0,
      jacMoney: row?.jacMoney || 0,
      total: row?.total || 0,
      count: (row?.salesCount || 0) + (row?.gambaCount || 0),
    })
  }
  return out
}

const SalesChart = ({ days }) => {
  const max = Math.max(1, ...days.map((d) => d.total))
  const w = 640
  const h = 180
  const padL = 36
  const padR = 12
  const padT = 16
  const padB = 36
  const innerW = w - padL - padR
  const innerH = h - padT - padB
  const gap = 4
  const barW = Math.max(8, innerW / days.length - gap)

  return (
    <div className="overflow-x-auto">
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="min-w-[520px] w-full"
        role="img"
        aria-label="Daily sales chart"
      >
        {[0.25, 0.5, 0.75, 1].map((t) => {
          const y = padT + innerH * (1 - t)
          return (
            <g key={t}>
              <line
                x1={padL}
                x2={w - padR}
                y1={y}
                y2={y}
                stroke="rgba(224,184,74,0.15)"
              />
              <text
                x={padL - 6}
                y={y + 3}
                textAnchor="end"
                fill="rgba(247,243,234,0.45)"
                fontSize="9"
              >
                {Math.round((max * t) / 1000)}k
              </text>
            </g>
          )
        })}
        {days.map((d, i) => {
          const x = padL + i * (barW + gap)
          const saleH = (d.saleMoney / max) * innerH
          const gambaH = (d.gambaMoney / max) * innerH
          const base = padT + innerH
          return (
            <g key={d.key}>
              <title>
                {`${d.label}: ${money(d.total)} (${d.count} deals)`}
              </title>
              {d.saleMoney > 0 && (
                <rect
                  x={x}
                  y={base - saleH - gambaH}
                  width={barW}
                  height={Math.max(1, saleH)}
                  fill="#e0b84a"
                />
              )}
              {d.gambaMoney > 0 && (
                <rect
                  x={x}
                  y={base - gambaH}
                  width={barW}
                  height={Math.max(1, gambaH)}
                  fill="#38bdf8"
                />
              )}
              {d.total === 0 && (
                <rect
                  x={x}
                  y={base - 2}
                  width={barW}
                  height={2}
                  fill="rgba(247,243,234,0.2)"
                />
              )}
              <text
                x={x + barW / 2}
                y={h - 10}
                textAnchor="middle"
                fill="rgba(247,243,234,0.55)"
                fontSize="8"
              >
                {d.label}
              </text>
            </g>
          )
        })}
      </svg>
      <div className="mt-2 flex flex-wrap gap-4 text-[11px] text-[#f7f3ea]/65">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 bg-[#e0b84a]" /> Sales
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 bg-sky-400" /> Gamba
        </span>
      </div>
    </div>
  )
}

const PartnerBars = ({ diego, jac }) => {
  const total = Math.max(1, diego + jac)
  const diegoPct = Math.round((diego / total) * 100)
  const jacPct = 100 - diegoPct
  return (
    <div>
      <div className="mb-2 flex justify-between text-xs text-[#f7f3ea]/65">
        <span>
          Diego <strong className="text-violet-200">{money(diego)}</strong> (
          {diegoPct}%)
        </span>
        <span>
          Jac <strong className="text-pink-200">{money(jac)}</strong> ({jacPct}
          %)
        </span>
      </div>
      <div className="flex h-3 overflow-hidden border border-[#e0b84a]/25">
        <div
          className="bg-violet-400/80"
          style={{ width: `${diegoPct}%` }}
        />
        <div className="bg-pink-400/80" style={{ width: `${jacPct}%` }} />
      </div>
    </div>
  )
}

const BOARD = gql`
  query DiegosGoodsBoard($password: String!) {
    diegosGoodsBoard(password: $password) {
      plushies {
        id
        slug
        name
        emoji
        image
        tier
        price
        gambaEnabled
        diegoStock
        jacStock
        inStock
        cultShipment
        sortOrder
        soldCount
        soldMoney
        gambaCount
        gambaMoney
      }
      sales {
        id
        type
        amount
        soldBy
        note
        createdAt
        plushie {
          id
          name
          emoji
          image
        }
        wonPlushie {
          id
          name
          emoji
          image
        }
      }
      investments {
        id
        partner
        amount
        note
        createdAt
      }
      summary {
        totalSoldMoney
        totalGambaMoney
        totalRevenue
        totalStock
        diegoProfit
        jacProfit
        diegoInvested
        jacInvested
        totalInvested
        businessFunds
      }
    }
  }
`

const UNLOCK = gql`
  mutation UnlockDiegosGoods($password: String!) {
    unlockDiegosGoods(password: $password) {
      ok
    }
  }
`

const SEED = gql`
  mutation SeedDiegosPlushies($password: String!) {
    seedDiegosPlushies(password: $password) {
      id
    }
  }
`

const RECORD_SALE = gql`
  mutation RecordDiegosSale($password: String!, $input: RecordDiegosSaleInput!) {
    recordDiegosSale(password: $password, input: $input) {
      id
    }
  }
`

const RECORD_GAMBA = gql`
  mutation RecordDiegosGamba(
    $password: String!
    $input: RecordDiegosGambaInput!
  ) {
    recordDiegosGamba(password: $password, input: $input) {
      id
    }
  }
`

const DELETE_SALE = gql`
  mutation DeleteDiegosSale($password: String!, $id: Int!) {
    deleteDiegosSale(password: $password, id: $id) {
      id
    }
  }
`

const UPDATE_PLUSHIE = gql`
  mutation UpdateDiegosPlushie(
    $password: String!
    $input: UpdateDiegosPlushieInput!
  ) {
    updateDiegosPlushie(password: $password, input: $input) {
      id
    }
  }
`

const CREATE_INVESTMENT = gql`
  mutation CreateDiegosInvestment(
    $password: String!
    $input: CreateDiegosInvestmentInput!
  ) {
    createDiegosInvestment(password: $password, input: $input) {
      id
    }
  }
`

const DELETE_INVESTMENT = gql`
  mutation DeleteDiegosInvestment($password: String!, $id: Int!) {
    deleteDiegosInvestment(password: $password, id: $id) {
      id
    }
  }
`

const SET_FUNDS = gql`
  mutation SetDiegosBusinessFunds($password: String!, $amount: Int!) {
    setDiegosBusinessFunds(password: $password, amount: $amount) {
      id
      businessFunds
    }
  }
`

const StockInput = ({ value, onCommit, tone = 'emerald' }) => (
  <input
    type="number"
    min="0"
    defaultValue={value}
    key={value}
    onBlur={(e) => {
      const next = Number(e.target.value)
      if (Number.isFinite(next) && next !== value) onCommit(next)
    }}
    className={`w-14 border bg-[#0b0a09] px-1.5 py-1 text-sm font-bold outline-none ${
      tone === 'violet'
        ? 'border-violet-400/40 text-violet-100'
        : tone === 'pink'
          ? 'border-pink-400/40 text-pink-100'
          : 'border-emerald-400/30 text-emerald-100'
    }`}
  />
)

const TierTable = ({
  title,
  badge,
  rows,
  onSale,
  onGamba,
  onStock,
  onRename,
  showGamba,
}) => (
  <section className="mb-6 overflow-hidden border border-[#e0b84a]/30">
    <div className="flex items-center gap-3 border-b border-[#e0b84a]/25 bg-[#e0b84a]/10 px-4 py-3">
      <h2 className="text-sm font-extrabold uppercase tracking-[0.18em] text-[#ffd56a]">
        {title}
      </h2>
      <span className="border border-red-400/70 bg-red-500/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-red-200">
        {badge}
      </span>
    </div>
    <div className="overflow-x-auto">
      <table className="min-w-full text-left text-sm">
        <thead className="bg-[#141210] text-[10px] uppercase tracking-wider text-[#f7f3ea]/55">
          <tr>
            <th className="px-3 py-2">Plushie</th>
            <th className="px-3 py-2 bg-orange-500/20 text-orange-200">Sold</th>
            <th className="px-3 py-2 bg-yellow-500/20 text-yellow-100">Money</th>
            {showGamba && (
              <>
                <th className="px-3 py-2 bg-sky-500/20 text-sky-100">Gamba</th>
                <th className="px-3 py-2 bg-sky-500/20 text-sky-100">
                  Gamba $
                </th>
              </>
            )}
            <th className="px-3 py-2 bg-violet-500/20 text-violet-100">
              Diego
            </th>
            <th className="px-3 py-2 bg-pink-500/20 text-pink-100">Jac</th>
            <th className="px-3 py-2 bg-emerald-500/20 text-emerald-100">
              Total
            </th>
            <th className="px-3 py-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((p) => (
            <tr
              key={p.id}
              className="border-t border-[#e0b84a]/15 hover:bg-[#ffd56a]/5"
            >
              <td className="px-3 py-2.5 font-semibold">
                <button
                  type="button"
                  title="Click to rename"
                  onClick={() => onRename?.(p)}
                  className="flex items-center gap-3 text-left hover:text-[#ffd56a]"
                >
                  {p.image ? (
                    <img
                      src={imgSrc(p.image)}
                      alt={p.name}
                      className="h-14 w-14 rounded-sm border border-[#e0b84a]/35 bg-black object-contain"
                    />
                  ) : (
                    <span className="text-2xl">{p.emoji}</span>
                  )}
                  <span>
                    {p.name}
                    <div className="text-[10px] font-normal text-[#f7f3ea]/45">
                      {p.tier === 'slime'
                        ? `Gamba ${money(15000)} only`
                        : `${money(p.price)} · ship ${p.cultShipment}`}
                    </div>
                  </span>
                </button>
              </td>
              <td className="px-3 py-2.5 bg-orange-500/10 font-bold text-orange-100">
                {p.soldCount}
              </td>
              <td className="px-3 py-2.5 bg-yellow-500/10 font-bold text-yellow-100">
                {money(p.soldMoney)}
              </td>
              {showGamba && (
                <>
                  <td className="px-3 py-2.5 bg-sky-500/10 font-bold text-sky-100">
                    {p.gambaCount}
                  </td>
                  <td className="px-3 py-2.5 bg-sky-500/10 font-bold text-sky-100">
                    {money(p.gambaMoney)}
                  </td>
                </>
              )}
              <td className="px-3 py-2.5 bg-violet-500/10">
                <StockInput
                  value={p.diegoStock ?? 0}
                  tone="violet"
                  onCommit={(next) => onStock(p.id, { diegoStock: next })}
                />
              </td>
              <td className="px-3 py-2.5 bg-pink-500/10">
                <StockInput
                  value={p.jacStock ?? 0}
                  tone="pink"
                  onCommit={(next) => onStock(p.id, { jacStock: next })}
                />
              </td>
              <td className="px-3 py-2.5 bg-emerald-500/10 font-bold text-emerald-100">
                {(p.diegoStock ?? 0) + (p.jacStock ?? 0)}
              </td>
              <td className="px-3 py-2.5">
                <div className="flex flex-wrap gap-1.5">
                  {canDirectSale(p) && (
                    <button
                      type="button"
                      disabled={(p.diegoStock ?? 0) + (p.jacStock ?? 0) < 1}
                      onClick={() => onSale(p)}
                      className="border border-[#e0b84a]/40 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#ffd56a] disabled:opacity-30"
                    >
                      {p.price > 0 ? '+ Sale' : '+ Give'}
                    </button>
                  )}
                  {showGamba && p.gambaEnabled && (
                    <button
                      type="button"
                      onClick={() => onGamba(p)}
                      className="border border-sky-400/40 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-sky-200"
                    >
                      + Gamba
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td
                colSpan={showGamba ? 9 : 7}
                className="px-3 py-6 text-center text-[#f7f3ea]/45"
              >
                No plushies in this tier yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  </section>
)

const DiegosGoodsPage = () => {
  const [password, setPassword] = useState('')
  const [unlocked, setUnlocked] = useState(false)
  const [unlockError, setUnlockError] = useState('')
  const [unlocking, setUnlocking] = useState(false)
  const [flash, setFlash] = useState('')
  const [modal, setModal] = useState(null) // { type: 'sale'|'gamba', plushie }
  const [soldBy, setSoldBy] = useState('diego')
  const [wonPlushieId, setWonPlushieId] = useState('')
  const [note, setNote] = useState('')
  const [investPartner, setInvestPartner] = useState('diego')
  const [investAmount, setInvestAmount] = useState('')
  const [fundsDraft, setFundsDraft] = useState('')
  const [openDay, setOpenDay] = useState(null)

  const [unlockMutation] = useMutation(UNLOCK)
  const [seedMutation] = useMutation(SEED)
  const [recordSale] = useMutation(RECORD_SALE)
  const [recordGamba] = useMutation(RECORD_GAMBA)
  const [deleteSale] = useMutation(DELETE_SALE)
  const [updatePlushie] = useMutation(UPDATE_PLUSHIE)
  const [createInvestment] = useMutation(CREATE_INVESTMENT)
  const [deleteInvestment] = useMutation(DELETE_INVESTMENT)
  const [setFunds] = useMutation(SET_FUNDS)

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY)
      if (saved) {
        setPassword(saved)
        setUnlocked(true)
      }
    } catch {
      // ignore
    }
  }, [])

  const { data, loading, error, refetch } = useQuery(BOARD, {
    variables: { password },
    skip: !unlocked || !password,
    fetchPolicy: 'network-only',
  })

  const syncedRef = useRef(false)

  // Keep catalog current (new collections like slimes) even if already unlocked
  useEffect(() => {
    if (!unlocked || !password || syncedRef.current) return
    syncedRef.current = true
    ;(async () => {
      try {
        await seedMutation({ variables: { password } })
        await refetch()
      } catch {
        syncedRef.current = false
      }
    })()
  }, [unlocked, password, seedMutation, refetch])

  const board = data?.diegosGoodsBoard
  const plushies = board?.plushies || []
  const sales = board?.sales || []
  const investments = board?.investments || []
  const summary = board?.summary

  useEffect(() => {
    if (summary) setFundsDraft(String(summary.businessFunds))
  }, [summary?.businessFunds])

  const animals = useMemo(
    () => plushies.filter((p) => p.tier === 'animal'),
    [plushies]
  )
  const people = useMemo(
    () => plushies.filter((p) => p.tier === 'people'),
    [plushies]
  )
  const freebies = useMemo(
    () => plushies.filter((p) => p.tier === 'free'),
    [plushies]
  )
  const slimes = useMemo(
    () => plushies.filter((p) => p.tier === 'slime'),
    [plushies]
  )
  const specials = useMemo(
    () => plushies.filter((p) => p.tier === 'special'),
    [plushies]
  )
  const gambaTargets = useMemo(() => {
    const tier = modal?.plushie?.tier || 'people'
    const holder = modal ? soldBy : 'diego'
    return plushies.filter((p) => {
      if (p.tier !== tier) return false
      const stock = holder === 'jac' ? p.jacStock : p.diegoStock
      return (stock ?? 0) > 0
    })
  }, [plushies, modal, soldBy])

  const dailyStats = useMemo(() => buildDailyStats(sales), [sales])
  const chartDays = useMemo(
    () => buildChartDays(dailyStats, CHART_DAYS),
    [dailyStats]
  )

  const periodStats = useMemo(() => {
    const todayKey = dayKey(new Date())
    const weekStart = startOfLocalDay()
    weekStart.setDate(weekStart.getDate() - 6)
    const weekStartKey = dayKey(weekStart)

    let todayTotal = 0
    let todayCount = 0
    let weekTotal = 0
    let weekCount = 0

    for (const day of dailyStats) {
      const count = day.salesCount + day.gambaCount
      if (day.key === todayKey) {
        todayTotal = day.total
        todayCount = count
      }
      if (day.key >= weekStartKey) {
        weekTotal += day.total
        weekCount += count
      }
    }

    const invested = summary?.totalInvested || 0
    const revenue = summary?.totalRevenue || 0
    return {
      todayTotal,
      todayCount,
      weekTotal,
      weekCount,
      netAfterInvest: revenue - invested,
    }
  }, [dailyStats, summary])

  const showFlash = (msg) => {
    setFlash(msg)
    window.setTimeout(() => setFlash(''), 2200)
  }

  const refresh = async () => {
    await refetch()
  }

  const handleUnlock = async (e) => {
    e.preventDefault()
    setUnlockError('')
    setUnlocking(true)
    try {
      await unlockMutation({ variables: { password } })
      sessionStorage.setItem(STORAGE_KEY, password)
      setUnlocked(true)
      await seedMutation({ variables: { password } })
      showFlash('Catalog synced with plushie art')
    } catch (err) {
      setUnlockError(err?.message || 'Could not unlock.')
      setUnlocked(false)
    } finally {
      setUnlocking(false)
    }
  }

  const handleLock = () => {
    sessionStorage.removeItem(STORAGE_KEY)
    syncedRef.current = false
    setUnlocked(false)
    setPassword('')
    setModal(null)
  }

  const pickHolder = (plushie) => {
    if ((plushie.diegoStock ?? 0) > 0) return 'diego'
    if ((plushie.jacStock ?? 0) > 0) return 'jac'
    return 'diego'
  }

  const openSale = (plushie) => {
    setModal({ type: 'sale', plushie })
    setSoldBy(pickHolder(plushie))
    setNote('')
  }

  const openGamba = (plushie) => {
    const holder = pickHolder(plushie)
    setModal({ type: 'gamba', plushie })
    setSoldBy(holder)
    const stockKey = holder === 'jac' ? 'jacStock' : 'diegoStock'
    const win =
      (plushie[stockKey] ?? 0) > 0
        ? plushie
        : plushies.find(
            (p) => p.tier === plushie.tier && (p[stockKey] ?? 0) > 0
          )
    setWonPlushieId(win ? String(win.id) : '')
    setNote('')
  }

  const submitModal = async (e) => {
    e.preventDefault()
    if (!modal) return
    try {
      if (modal.type === 'sale') {
        await recordSale({
          variables: {
            password,
            input: {
              plushieId: modal.plushie.id,
              soldBy,
              note: note || null,
            },
          },
        })
        showFlash(`Sale logged · ${soldBy}`)
      } else {
        await recordGamba({
          variables: {
            password,
            input: {
              plushieId: modal.plushie.id,
              wonPlushieId: Number(wonPlushieId),
              soldBy,
              note: note || null,
            },
          },
        })
        showFlash(`Gamba logged · ${soldBy}`)
      }
      setModal(null)
      await refresh()
    } catch (err) {
      showFlash(err?.message || 'Failed')
    }
  }

  const handleStock = async (id, patch) => {
    try {
      await updatePlushie({
        variables: { password, input: { id, ...patch } },
      })
      await refresh()
    } catch (err) {
      showFlash(err?.message || 'Stock update failed')
    }
  }

  const handleRename = async (plushie) => {
    const next = window.prompt('Rename plushie', plushie.name)
    if (next == null) return
    const name = next.trim()
    if (!name || name === plushie.name) return
    try {
      await updatePlushie({
        variables: { password, input: { id: plushie.id, name } },
      })
      showFlash('Renamed')
      await refresh()
    } catch (err) {
      showFlash(err?.message || 'Rename failed')
    }
  }

  const handleInvest = async (e) => {
    e.preventDefault()
    const amount = Number(investAmount)
    if (!amount) return
    try {
      await createInvestment({
        variables: {
          password,
          input: { partner: investPartner, amount },
        },
      })
      setInvestAmount('')
      showFlash('Investment added')
      await refresh()
    } catch (err) {
      showFlash(err?.message || 'Failed')
    }
  }

  const handleFundsSave = async () => {
    try {
      await setFunds({
        variables: { password, amount: Number(fundsDraft) || 0 },
      })
      showFlash('Business funds updated')
      await refresh()
    } catch (err) {
      showFlash(err?.message || 'Failed')
    }
  }

  return (
    <>
      <Metadata
        title="DiegosGoods"
        description="Private"
        robots="noindex,nofollow"
      />

      <div className="min-h-screen bg-[#0b0a09] text-[#f7f3ea]">
        <div
          className="pointer-events-none fixed inset-0 opacity-40"
          style={{
            background:
              'radial-gradient(70% 50% at 90% 0%, rgba(224,184,74,0.18), transparent 55%), radial-gradient(50% 40% at 0% 100%, rgba(120,80,40,0.2), transparent 50%)',
          }}
        />

        <div className="relative mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#e0b84a]/30 pb-5">
            <div>
              <p className="mb-1 text-xs font-extrabold tracking-[0.28em] text-[#ffd56a]">
                PRIVATE · DIEGO + JAC
              </p>
              <h1 className="text-3xl font-extrabold tracking-wide text-[#ffd56a] sm:text-4xl">
                DiegosGoods
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-[#f7f3ea]/65">
                Plushie tracker — animals 10k, people 20k (gamba 10k), specials
                20k, slimes gamba-only 15k, per-person stock, money tools.
              </p>
            </div>
            {unlocked && (
              <button
                type="button"
                onClick={handleLock}
                className="border border-[#e0b84a]/45 px-3 py-2 text-xs font-bold uppercase tracking-wider text-[#ffd56a] hover:bg-[#e0b84a]/10"
              >
                Lock
              </button>
            )}
          </header>

          {!unlocked ? (
            <motion.form
              onSubmit={handleUnlock}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mx-auto max-w-md border border-[#e0b84a]/35 bg-[#141210]/90 p-6"
            >
              <label className="mb-2 block text-sm font-semibold text-[#f7f3ea]/80">
                Access password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mb-3 w-full border border-[#e0b84a]/35 bg-[#0b0a09] px-3 py-2.5 outline-none focus:border-[#ffd56a]"
                autoFocus
                autoComplete="current-password"
              />
              {unlockError && (
                <p className="mb-3 text-sm text-red-300">{unlockError}</p>
              )}
              <button
                type="submit"
                disabled={unlocking || !password}
                className="w-full bg-gradient-to-r from-[#ffd56a] to-[#e0b84a] px-4 py-2.5 font-extrabold text-[#0b0a09] disabled:opacity-50"
              >
                {unlocking ? 'Checking…' : 'Unlock'}
              </button>
            </motion.form>
          ) : (
            <>
              {loading && !board && (
                <p className="text-sm text-[#f7f3ea]/55">Loading board…</p>
              )}
              {error && (
                <p className="mb-4 text-sm text-red-300">
                  {error.message}. Try locking and unlocking again.
                </p>
              )}

              {summary && (
                <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    ['Sold money', summary.totalSoldMoney, 'bg-yellow-500/15'],
                    ['Gamba money', summary.totalGambaMoney, 'bg-sky-500/15'],
                    ['Total profit', summary.totalRevenue, 'bg-[#e0b84a]/15'],
                    ['Total stock', summary.totalStock, 'bg-emerald-500/15'],
                    ['Diego profit', summary.diegoProfit, 'bg-violet-500/15'],
                    ['Jac profit', summary.jacProfit, 'bg-pink-500/15'],
                    [
                      'Invested (Diego)',
                      summary.diegoInvested,
                      'bg-violet-500/10',
                    ],
                    ['Invested (Jac)', summary.jacInvested, 'bg-pink-500/10'],
                  ].map(([label, value, bg]) => (
                    <div
                      key={label}
                      className={`border border-[#e0b84a]/25 ${bg} px-4 py-3`}
                    >
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[#f7f3ea]/55">
                        {label}
                      </div>
                      <div className="mt-1 text-xl font-extrabold text-[#ffd56a]">
                        {label.includes('stock')
                          ? value
                          : money(value)}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {summary && (
                <section className="mb-6 border border-[#e0b84a]/30 bg-[#141210]/85 p-4">
                  <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <h3 className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#ffd56a]">
                        Money & sales by day
                      </h3>
                      <p className="mt-1 text-sm text-[#f7f3ea]/55">
                        Last {CHART_DAYS} days chart · tap a day below for what
                        sold
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      <div className="border border-[#e0b84a]/20 px-3 py-2">
                        <div className="text-[10px] uppercase tracking-wider text-[#f7f3ea]/45">
                          Today
                        </div>
                        <div className="font-extrabold text-[#ffd56a]">
                          {money(periodStats.todayTotal)}
                        </div>
                        <div className="text-[10px] text-[#f7f3ea]/45">
                          {periodStats.todayCount} deals
                        </div>
                      </div>
                      <div className="border border-[#e0b84a]/20 px-3 py-2">
                        <div className="text-[10px] uppercase tracking-wider text-[#f7f3ea]/45">
                          Last 7 days
                        </div>
                        <div className="font-extrabold text-[#ffd56a]">
                          {money(periodStats.weekTotal)}
                        </div>
                        <div className="text-[10px] text-[#f7f3ea]/45">
                          {periodStats.weekCount} deals
                        </div>
                      </div>
                      <div className="border border-[#e0b84a]/20 px-3 py-2">
                        <div className="text-[10px] uppercase tracking-wider text-[#f7f3ea]/45">
                          All revenue
                        </div>
                        <div className="font-extrabold text-[#ffd56a]">
                          {money(summary.totalRevenue)}
                        </div>
                      </div>
                      <div className="border border-[#e0b84a]/20 px-3 py-2">
                        <div className="text-[10px] uppercase tracking-wider text-[#f7f3ea]/45">
                          Net after invest
                        </div>
                        <div className="font-extrabold text-[#ffd56a]">
                          {money(periodStats.netAfterInvest)}
                        </div>
                      </div>
                    </div>
                  </div>

                  <SalesChart days={chartDays} />

                  <div className="mt-5 mb-5">
                    <PartnerBars
                      diego={summary.diegoProfit}
                      jac={summary.jacProfit}
                    />
                  </div>

                  <div className="overflow-x-auto">
                    <table className="min-w-full text-left text-sm">
                      <thead className="text-[10px] uppercase tracking-wider text-[#f7f3ea]/50">
                        <tr>
                          <th className="px-2 py-2">Day</th>
                          <th className="px-2 py-2">Deals</th>
                          <th className="px-2 py-2">Sales $</th>
                          <th className="px-2 py-2">Gamba $</th>
                          <th className="px-2 py-2">Diego</th>
                          <th className="px-2 py-2">Jac</th>
                          <th className="px-2 py-2">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {dailyStats.length === 0 && (
                          <tr>
                            <td
                              colSpan={7}
                              className="px-2 py-6 text-center text-[#f7f3ea]/45"
                            >
                              No sales logged yet — once you record sales,
                              days show up here.
                            </td>
                          </tr>
                        )}
                        {dailyStats.map((day) => {
                          const isOpen = openDay === day.key
                          const deals = day.salesCount + day.gambaCount
                          return (
                            <Fragment key={day.key}>
                              <tr
                                className="cursor-pointer border-t border-[#e0b84a]/15 hover:bg-[#ffd56a]/5"
                                onClick={() =>
                                  setOpenDay(isOpen ? null : day.key)
                                }
                              >
                                <td className="px-2 py-2.5 font-semibold text-[#f7f3ea]">
                                  {formatDayLabel(day.key)}
                                  <span className="ml-2 text-[10px] text-[#ffd56a]">
                                    {isOpen ? '▾' : '▸'}
                                  </span>
                                </td>
                                <td className="px-2 py-2.5">{deals}</td>
                                <td className="px-2 py-2.5 text-yellow-100">
                                  {money(day.saleMoney)}
                                </td>
                                <td className="px-2 py-2.5 text-sky-100">
                                  {money(day.gambaMoney)}
                                </td>
                                <td className="px-2 py-2.5 text-violet-200">
                                  {money(day.diegoMoney)}
                                </td>
                                <td className="px-2 py-2.5 text-pink-200">
                                  {money(day.jacMoney)}
                                </td>
                                <td className="px-2 py-2.5 font-extrabold text-[#ffd56a]">
                                  {money(day.total)}
                                </td>
                              </tr>
                              {isOpen && (
                                <tr className="border-t border-[#e0b84a]/10 bg-[#0b0a09]/60">
                                  <td colSpan={7} className="px-3 py-3">
                                    <ul className="space-y-2">
                                      {day.items.map((s) => (
                                        <li
                                          key={s.id}
                                          className="flex flex-wrap items-center justify-between gap-2 text-sm"
                                        >
                                          <span className="inline-flex flex-wrap items-center gap-2">
                                            <span className="font-bold uppercase text-[#ffd56a]">
                                              {s.type}
                                            </span>
                                            {s.plushie?.image ? (
                                              <img
                                                src={imgSrc(s.plushie.image)}
                                                alt=""
                                                className="h-7 w-7 bg-black object-contain"
                                              />
                                            ) : null}
                                            {s.plushie?.name}
                                            {s.type === 'gamba' &&
                                              s.wonPlushie && (
                                                <span className="text-[#f7f3ea]/55">
                                                  → {s.wonPlushie.name}
                                                </span>
                                              )}
                                            <span className="text-[#f7f3ea]/55">
                                              {money(s.amount)} · {s.soldBy}
                                            </span>
                                          </span>
                                          <button
                                            type="button"
                                            onClick={async (e) => {
                                              e.stopPropagation()
                                              if (
                                                !window.confirm(
                                                  'Undo this entry? Stock + funds will reverse.'
                                                )
                                              )
                                                return
                                              await deleteSale({
                                                variables: {
                                                  password,
                                                  id: s.id,
                                                },
                                              })
                                              showFlash('Undone')
                                              await refresh()
                                            }}
                                            className="text-[10px] font-bold uppercase text-red-300"
                                          >
                                            Undo
                                          </button>
                                        </li>
                                      ))}
                                    </ul>
                                  </td>
                                </tr>
                              )}
                            </Fragment>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              <TierTable
                title="Animals"
                badge="10k"
                rows={animals}
                showGamba={false}
                onSale={openSale}
                onGamba={openGamba}
                onStock={handleStock}
                onRename={handleRename}
              />
              <TierTable
                title="People"
                badge="20k · gamba 10k"
                rows={people}
                showGamba
                onSale={openSale}
                onGamba={openGamba}
                onStock={handleStock}
                onRename={handleRename}
              />
              <TierTable
                title="Specials"
                badge="20k"
                rows={specials}
                showGamba={false}
                onSale={openSale}
                onGamba={openGamba}
                onStock={handleStock}
                onRename={handleRename}
              />
              <TierTable
                title="Slimes"
                badge="Gamba only · 15k"
                rows={slimes}
                showGamba
                onSale={openSale}
                onGamba={openGamba}
                onStock={handleStock}
                onRename={handleRename}
              />
              <TierTable
                title="Free"
                badge="FREE"
                rows={freebies}
                showGamba={false}
                onSale={openSale}
                onGamba={openGamba}
                onStock={handleStock}
                onRename={handleRename}
              />

              <div className="mb-6 grid gap-4 lg:grid-cols-2">
                <section className="border border-[#e0b84a]/30 bg-[#141210]/80 p-4">
                  <h3 className="mb-3 text-xs font-extrabold uppercase tracking-[0.18em] text-[#ffd56a]">
                    Money towards buying plushies
                  </h3>
                  <form
                    onSubmit={handleInvest}
                    className="mb-4 flex flex-wrap gap-2"
                  >
                    <select
                      value={investPartner}
                      onChange={(e) => setInvestPartner(e.target.value)}
                      className="border border-[#e0b84a]/30 bg-[#0b0a09] px-2 py-2 text-sm outline-none"
                    >
                      <option value="diego">Diego</option>
                      <option value="jac">Jac</option>
                    </select>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={investAmount}
                      onChange={(e) => setInvestAmount(e.target.value)}
                      placeholder="Amount"
                      className="min-w-[8rem] flex-1 border border-[#e0b84a]/30 bg-[#0b0a09] px-3 py-2 text-sm outline-none"
                    />
                    <button
                      type="submit"
                      className="bg-gradient-to-r from-[#ffd56a] to-[#e0b84a] px-3 py-2 text-sm font-extrabold text-[#0b0a09]"
                    >
                      Add
                    </button>
                  </form>
                  <div className="mb-3 text-sm text-[#f7f3ea]/70">
                    Total spent on product:{' '}
                    <strong className="text-[#ffd56a]">
                      {money(summary?.totalInvested)}
                    </strong>
                  </div>
                  <ul className="space-y-2">
                    {investments.map((inv) => (
                      <li
                        key={inv.id}
                        className="flex items-center justify-between gap-2 border border-[#e0b84a]/15 px-3 py-2 text-sm"
                      >
                        <span>
                          <strong className="uppercase text-[#ffd56a]">
                            {inv.partner}
                          </strong>{' '}
                          {money(inv.amount)}
                        </span>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteInvestment({
                              variables: { password, id: inv.id },
                            })
                            await refresh()
                          }}
                          className="text-[10px] font-bold uppercase text-red-300"
                        >
                          Delete
                        </button>
                      </li>
                    ))}
                    {investments.length === 0 && (
                      <li className="text-sm text-[#f7f3ea]/45">
                        No personal buy-ins logged yet.
                      </li>
                    )}
                  </ul>
                </section>

                <section className="border border-red-400/30 bg-red-500/10 p-4">
                  <h3 className="mb-3 text-xs font-extrabold uppercase tracking-[0.18em] text-red-200">
                    Business funds
                  </h3>
                  <p className="mb-3 text-sm text-[#f7f3ea]/65">
                    Sales and gambas auto-add here. You can also set the pot
                    manually if you cash out / correct it.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="number"
                      value={fundsDraft}
                      onChange={(e) => setFundsDraft(e.target.value)}
                      className="min-w-[10rem] flex-1 border border-red-300/40 bg-[#0b0a09] px-3 py-2 text-sm font-bold outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleFundsSave}
                      className="border border-red-300/50 px-3 py-2 text-sm font-bold text-red-100"
                    >
                      Save funds
                    </button>
                  </div>
                  <div className="mt-4 text-2xl font-extrabold text-[#ffd56a]">
                    {money(summary?.businessFunds)}
                  </div>
                </section>
              </div>

              <section className="border border-[#e0b84a]/30 bg-[#141210]/80 p-4">
                <h3 className="mb-1 text-xs font-extrabold uppercase tracking-[0.18em] text-[#ffd56a]">
                  Latest activity
                </h3>
                <p className="mb-3 text-sm text-[#f7f3ea]/45">
                  Full day breakdown is in Money & sales by day above.
                </p>
                <ul className="space-y-2">
                  {sales.slice(0, 8).map((s) => (
                    <li
                      key={s.id}
                      className="flex flex-wrap items-center justify-between gap-2 border border-[#e0b84a]/15 px-3 py-2 text-sm"
                    >
                      <div>
                        <span className="mr-2 text-[10px] text-[#f7f3ea]/45">
                          {formatDayLabel(dayKey(s.createdAt))}
                        </span>
                        <span className="mr-2 font-bold uppercase text-[#ffd56a]">
                          {s.type}
                        </span>
                        <span className="inline-flex items-center gap-2">
                          {s.plushie?.image ? (
                            <img
                              src={imgSrc(s.plushie.image)}
                              alt=""
                              className="h-8 w-8 bg-black object-contain"
                            />
                          ) : (
                            s.plushie?.emoji
                          )}
                          {s.plushie?.name}
                        </span>
                        {s.type === 'gamba' && s.wonPlushie && (
                          <span className="inline-flex items-center gap-2 text-[#f7f3ea]/60">
                            {' '}
                            →{' '}
                            {s.wonPlushie.image ? (
                              <img
                                src={imgSrc(s.wonPlushie.image)}
                                alt=""
                                className="h-8 w-8 bg-black object-contain"
                              />
                            ) : null}{' '}
                            {s.wonPlushie.name}
                          </span>
                        )}
                        <span className="ml-2 text-[#f7f3ea]/55">
                          {money(s.amount)} · {s.soldBy}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          if (
                            !window.confirm(
                              'Undo this entry? Stock + funds will reverse.'
                            )
                          )
                            return
                          await deleteSale({
                            variables: { password, id: s.id },
                          })
                          showFlash('Undone')
                          await refresh()
                        }}
                        className="text-[10px] font-bold uppercase text-red-300"
                      >
                        Undo
                      </button>
                    </li>
                  ))}
                  {sales.length === 0 && (
                    <li className="text-sm text-[#f7f3ea]/45">
                      No sales yet — hit + Sale or + Gamba on a plushie.
                    </li>
                  )}
                </ul>
              </section>
            </>
          )}
        </div>

        <AnimatePresence>
          {modal && (
            <motion.div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.form
                onSubmit={submitModal}
                initial={{ y: 12, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 12, opacity: 0 }}
                className="w-full max-w-md border border-[#e0b84a]/40 bg-[#141210] p-5"
              >
                <h3 className="mb-1 text-lg font-extrabold text-[#ffd56a]">
                  {modal.type === 'sale' ? 'Record sale' : 'Record gamba'}
                </h3>
                <div className="mb-4 flex items-center gap-3 text-sm text-[#f7f3ea]/65">
                  {modal.plushie.image ? (
                    <img
                      src={imgSrc(modal.plushie.image)}
                      alt=""
                      className="h-16 w-16 border border-[#e0b84a]/35 bg-black object-contain"
                    />
                  ) : (
                    <span className="text-3xl">{modal.plushie.emoji}</span>
                  )}
                  <div>
                    <div className="font-bold text-[#f7f3ea]">
                      {modal.plushie.name}
                    </div>
                    {modal.type === 'sale'
                      ? money(modal.plushie.price)
                      : `${money(gambaPriceFor(modal.plushie))} gamba`}
                  </div>
                </div>

                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#f7f3ea]/55">
                  Sold by
                </label>
                <div className="mb-3 flex gap-2">
                  {['diego', 'jac'].map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => {
                        setSoldBy(p)
                        if (modal?.type === 'gamba') {
                          const stockKey =
                            p === 'jac' ? 'jacStock' : 'diegoStock'
                          const stillOk = plushies.find(
                            (x) =>
                              x.id === Number(wonPlushieId) &&
                              (x[stockKey] ?? 0) > 0
                          )
                          if (!stillOk) {
                            const next = plushies.find(
                              (x) =>
                                x.tier === modal.plushie.tier &&
                                (x[stockKey] ?? 0) > 0
                            )
                            setWonPlushieId(next ? String(next.id) : '')
                          }
                        }
                      }}
                      className={`flex-1 border px-3 py-2 text-sm font-bold uppercase ${
                        soldBy === p
                          ? 'border-[#ffd56a] bg-[#e0b84a]/20 text-[#ffd56a]'
                          : 'border-[#e0b84a]/25 text-[#f7f3ea]/60'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>

                {modal.type === 'gamba' && (
                  <>
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#f7f3ea]/55">
                      Which plushie was won?
                    </label>
                    <select
                      value={wonPlushieId}
                      onChange={(e) => setWonPlushieId(e.target.value)}
                      className="mb-3 w-full border border-[#e0b84a]/30 bg-[#0b0a09] px-3 py-2 text-sm outline-none"
                      required
                    >
                      {gambaTargets.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({soldBy} stock{' '}
                          {soldBy === 'jac' ? p.jacStock : p.diegoStock})
                        </option>
                      ))}
                    </select>
                  </>
                )}

                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#f7f3ea]/55">
                  Note (optional)
                </label>
                <input
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="mb-4 w-full border border-[#e0b84a]/30 bg-[#0b0a09] px-3 py-2 text-sm outline-none"
                />

                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 bg-gradient-to-r from-[#ffd56a] to-[#e0b84a] px-4 py-2.5 font-extrabold text-[#0b0a09]"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setModal(null)}
                    className="border border-[#e0b84a]/40 px-4 py-2.5 font-bold text-[#ffd56a]"
                  >
                    Cancel
                  </button>
                </div>
              </motion.form>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {flash && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="fixed bottom-5 right-5 z-50 border border-[#e0b84a]/50 bg-[#0b0a09] px-4 py-2 text-sm font-bold text-[#ffd56a]"
            >
              {flash}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  )
}

export default DiegosGoodsPage
