import { useEffect, useMemo, useState } from 'react'
import { Metadata, useMutation, useQuery, gql } from '@redwoodjs/web'
import { motion, AnimatePresence } from 'framer-motion'

const STORAGE_KEY = 'diegosGoodsUnlock'

const money = (n) => `$${Number(n || 0).toLocaleString()}`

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
            <th className="px-3 py-2 bg-emerald-500/20 text-emerald-100">
              In stock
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
                      src={p.image}
                      alt={p.name}
                      className="h-14 w-14 rounded-sm border border-[#e0b84a]/35 bg-black object-contain"
                    />
                  ) : (
                    <span className="text-2xl">{p.emoji}</span>
                  )}
                  <span>
                    {p.name}
                    <div className="text-[10px] font-normal text-[#f7f3ea]/45">
                      {money(p.price)} · ship {p.cultShipment}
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
              <td className="px-3 py-2.5 bg-emerald-500/10">
                <input
                  type="number"
                  min="0"
                  defaultValue={p.inStock}
                  key={`${p.id}-${p.inStock}`}
                  onBlur={(e) => {
                    const next = Number(e.target.value)
                    if (Number.isFinite(next) && next !== p.inStock) {
                      onStock(p.id, next)
                    }
                  }}
                  className="w-16 border border-emerald-400/30 bg-[#0b0a09] px-2 py-1 text-sm font-bold text-emerald-100 outline-none"
                />
              </td>
              <td className="px-3 py-2.5">
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    disabled={p.inStock < 1}
                    onClick={() => onSale(p)}
                    className="border border-[#e0b84a]/40 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#ffd56a] disabled:opacity-30"
                  >
                    {p.price > 0 ? '+ Sale' : '+ Give'}
                  </button>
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
                colSpan={showGamba ? 7 : 5}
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
  const gambaTargets = useMemo(
    () => people.filter((p) => p.inStock > 0),
    [people]
  )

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
    setUnlocked(false)
    setPassword('')
    setModal(null)
  }

  const openSale = (plushie) => {
    setModal({ type: 'sale', plushie })
    setSoldBy('diego')
    setNote('')
  }

  const openGamba = (plushie) => {
    setModal({ type: 'gamba', plushie })
    setSoldBy('diego')
    setWonPlushieId(String(plushie.id))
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

  const handleStock = async (id, inStock) => {
    try {
      await updatePlushie({
        variables: { password, input: { id, inStock } },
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
                Plushie tracker — animals 10k, people 20k (gamba 10k), stock,
                who sold, investments, business funds.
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
                      step="1000"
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
                <h3 className="mb-3 text-xs font-extrabold uppercase tracking-[0.18em] text-[#ffd56a]">
                  Recent sales & gambas
                </h3>
                <ul className="space-y-2">
                  {sales.slice(0, 25).map((s) => (
                    <li
                      key={s.id}
                      className="flex flex-wrap items-center justify-between gap-2 border border-[#e0b84a]/15 px-3 py-2 text-sm"
                    >
                      <div>
                        <span className="mr-2 font-bold uppercase text-[#ffd56a]">
                          {s.type}
                        </span>
                        <span className="inline-flex items-center gap-2">
                          {s.plushie?.image ? (
                            <img
                              src={s.plushie.image}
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
                            → won{' '}
                            {s.wonPlushie.image ? (
                              <img
                                src={s.wonPlushie.image}
                                alt=""
                                className="h-8 w-8 bg-black object-contain"
                              />
                            ) : (
                              s.wonPlushie.emoji
                            )}{' '}
                            {s.wonPlushie.name}
                          </span>
                        )}
                        <span className="ml-2 text-[#f7f3ea]/55">
                          {money(s.amount)} · by{' '}
                          <strong className="text-[#f7f3ea]">
                            {s.soldBy}
                          </strong>
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!window.confirm('Undo this entry? Stock + funds will reverse.'))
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
                      src={modal.plushie.image}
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
                      : '$10,000 gamba'}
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
                      onClick={() => setSoldBy(p)}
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
                          {p.name} (stock {p.inStock})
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
