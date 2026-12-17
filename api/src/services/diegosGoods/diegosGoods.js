import { UserInputError } from '@redwoodjs/graphql-server'

import { db } from 'src/lib/db'
import { requireDiegosGoodsAccess } from 'src/lib/diegosGoodsAuth'

const PARTNERS = new Set(['diego', 'jac'])
const TIERS = {
  animal: {
    price: 10000,
    gambaEnabled: false,
    gambaPrice: 0,
    saleEnabled: true,
  },
  people: {
    price: 20000,
    gambaEnabled: true,
    gambaPrice: 10000,
    saleEnabled: true,
  },
  slime: {
    price: 0,
    gambaEnabled: true,
    gambaPrice: 15000,
    saleEnabled: false,
  },
  special: {
    price: 20000,
    gambaEnabled: false,
    gambaPrice: 0,
    saleEnabled: true,
  },
  free: {
    price: 0,
    gambaEnabled: false,
    gambaPrice: 0,
    saleEnabled: true,
  },
}

const IMG = (file) => `/images/diegos-goods/${file}`
const SLIME_IMG = (file) => `/images/diegos-goods/slimes/${file}`

/** Official DiegosGoods catalog — animals 10k, people 20k, specials 20k, slimes gamba 15k */
const DEFAULT_PLUSHIES = [
  {
    slug: 'bm',
    name: 'Banana Monkey',
    emoji: '🐵',
    image: IMG('BM.png'),
    tier: 'animal',
    sortOrder: 1,
  },
  {
    slug: 'mo',
    name: 'Moon Owl',
    emoji: '🦉',
    image: IMG('MO.png'),
    tier: 'animal',
    sortOrder: 2,
  },
  {
    slug: 'hb',
    name: 'Honey Bear',
    emoji: '🐻',
    image: IMG('HB.png'),
    tier: 'animal',
    sortOrder: 3,
  },
  {
    slug: 'lvb',
    name: 'Lavender Bunny',
    emoji: '🐰',
    image: IMG('LVB.png'),
    tier: 'animal',
    sortOrder: 4,
  },
  {
    slug: 'mf',
    name: 'Mushroom Frog',
    emoji: '🐸',
    image: IMG('MF.png'),
    tier: 'animal',
    sortOrder: 5,
  },
  {
    slug: 'sm',
    name: 'Strawberry Mouse',
    emoji: '🐭',
    image: IMG('SM.png'),
    tier: 'animal',
    sortOrder: 6,
  },
  {
    slug: 'felicia',
    name: 'Felicia',
    emoji: '🧍‍♀️',
    image: IMG('felicia.png'),
    tier: 'people',
    sortOrder: 11,
  },
  {
    slug: 'bluebuns',
    name: 'Bluebuns',
    emoji: '🧍',
    image: IMG('bluebuns.png'),
    tier: 'people',
    sortOrder: 12,
  },
  {
    slug: 'granny',
    name: 'Granny',
    emoji: '🧑',
    image: IMG('granny.png'),
    tier: 'people',
    sortOrder: 13,
  },
  {
    slug: 'moonmoon',
    name: 'Moonmoon',
    emoji: '🧍‍♀️',
    image: IMG('moonmoon.png'),
    tier: 'people',
    sortOrder: 14,
  },
  {
    slug: 'jaymaul',
    name: 'Jaymaul',
    emoji: '🧍‍♂️',
    image: IMG('Jaymaul.png'),
    tier: 'people',
    sortOrder: 15,
  },
  {
    slug: 'sammie',
    name: 'Sammie',
    emoji: '👥',
    image: IMG('sammie.png'),
    tier: 'people',
    sortOrder: 16,
  },
  // Slimes — gamba only @ 15k, 10 each
  {
    slug: 'slime-cloud-blue',
    name: 'Cloud Slime',
    emoji: '🫧',
    image: SLIME_IMG('1SlimeCloudBlue.png'),
    tier: 'slime',
    sortOrder: 31,
  },
  {
    slug: 'slime-leaf-blue',
    name: 'Leaf Slime',
    emoji: '🫧',
    image: SLIME_IMG('1SlimeLeafBlue.png'),
    tier: 'slime',
    sortOrder: 32,
  },
  {
    slug: 'slime-pearl-blue',
    name: 'Pearl Slime',
    emoji: '🫧',
    image: SLIME_IMG('1SlimePearlBlue.png'),
    tier: 'slime',
    sortOrder: 33,
  },
  {
    slug: 'slime-snowflake-blue',
    name: 'Snowflake Slime',
    emoji: '🫧',
    image: SLIME_IMG('1SlimeSnowFlakeBlue.png'),
    tier: 'slime',
    sortOrder: 34,
  },
  {
    slug: 'slime-rose-fairy-purple',
    name: 'Rose Fairy Slime',
    emoji: '🫧',
    image: SLIME_IMG('2RoseFairySlime[Purple].png'),
    tier: 'slime',
    sortOrder: 35,
  },
  {
    slug: 'slime-cotton-candy-purple',
    name: 'Cotton Candy Slime',
    emoji: '🫧',
    image: SLIME_IMG('2SlimeCottonCandyPurple.png'),
    tier: 'slime',
    sortOrder: 36,
  },
  {
    slug: 'slime-heart-wand-purple',
    name: 'Heart Wand Slime',
    emoji: '🫧',
    image: SLIME_IMG('2SlimeHeartWandPurple.png'),
    tier: 'slime',
    sortOrder: 37,
  },
  {
    slug: 'slime-casino-pink',
    name: 'Casino Slime',
    emoji: '🫧',
    image: SLIME_IMG('3CasinoSlime[Pink].png'),
    tier: 'slime',
    sortOrder: 38,
  },
  {
    slug: 'slime-lightning-pink',
    name: 'Lightning Slime',
    emoji: '🫧',
    image: SLIME_IMG('3LightningSlime[Pink].png'),
    tier: 'slime',
    sortOrder: 39,
  },
  {
    slug: 'slime-ufo-pink',
    name: 'UFO Slime',
    emoji: '🫧',
    image: SLIME_IMG('3UfoSlime[Pink].png'),
    tier: 'slime',
    sortOrder: 40,
  },
  {
    slug: 'slime-spirit-red',
    name: 'Spirit Slime',
    emoji: '🫧',
    image: SLIME_IMG('4SpiritSlime[Red].png'),
    tier: 'slime',
    sortOrder: 41,
  },
  {
    slug: 'slime-fire-king-gold',
    name: 'Fire King Slime',
    emoji: '🫧',
    image: SLIME_IMG('5FireKingSlime[Gold].png'),
    tier: 'slime',
    sortOrder: 42,
  },
  {
    slug: 'slime-gamba-queen',
    name: 'Gamba Queen Slime',
    emoji: '🫧',
    image: SLIME_IMG('6GambaQueenSlime[FullCollection].png'),
    tier: 'slime',
    sortOrder: 43,
  },
  // Specials — 20k sale, custom per-person stock
  {
    slug: 'foxy',
    name: 'Foxy',
    emoji: '🦊',
    image: IMG('foxy.png'),
    tier: 'special',
    sortOrder: 51,
    diegoStock: 5,
    jacStock: 5,
    cultShipment: 10,
  },
  {
    slug: 'snowfoxy',
    name: 'Snow Foxy',
    emoji: '🦊',
    image: IMG('snowfoxy.png'),
    tier: 'special',
    sortOrder: 52,
    diegoStock: 5,
    jacStock: 5,
    cultShipment: 10,
  },
  {
    slug: 'medic-dove',
    name: 'Medic Dove',
    emoji: '🕊️',
    image: IMG('medicDove.png'),
    tier: 'special',
    sortOrder: 53,
    diegoStock: 5,
    jacStock: 5,
    cultShipment: 10,
  },
  {
    slug: 'duck',
    name: 'Rain Duck',
    emoji: '🦆',
    image: IMG('duck.png'),
    tier: 'special',
    sortOrder: 54,
    diegoStock: 10,
    jacStock: 10,
    cultShipment: 20,
  },
]

const cleanText = (value, max = 500) => {
  if (value == null) return null
  const s = String(value).trim()
  return s ? s.slice(0, max) : null
}

const normalizePartner = (partner) => {
  const p = String(partner || '')
    .trim()
    .toLowerCase()
  if (!PARTNERS.has(p)) {
    throw new UserInputError('soldBy / partner must be diego or jac')
  }
  return p
}

const normalizeTier = (tier) => {
  const t = String(tier || '')
    .trim()
    .toLowerCase()
  if (!TIERS[t]) {
    throw new UserInputError('tier must be animal, people, or free')
  }
  return t
}

const ensureBusinessState = async () => {
  return db.diegosBusinessState.upsert({
    where: { id: 1 },
    create: { id: 1, businessFunds: 0 },
    update: {},
  })
}

const partnerStockField = (partner) =>
  partner === 'jac' ? 'jacStock' : 'diegoStock'

const partnerStock = (plushie, partner) => {
  const field = partnerStockField(partner)
  return Math.max(0, Number(plushie?.[field]) || 0)
}

const totalStockOf = (plushie) =>
  partnerStock(plushie, 'diego') + partnerStock(plushie, 'jac')

const withStats = (plushie, sales) => {
  const mine = sales.filter((s) => s.plushieId === plushie.id)
  const sold = mine.filter((s) => s.type === 'sale')
  const gambas = mine.filter((s) => s.type === 'gamba')
  return {
    ...plushie,
    inStock: totalStockOf(plushie),
    soldCount: sold.length,
    soldMoney: sold.reduce((sum, s) => sum + s.amount, 0),
    gambaCount: gambas.length,
    gambaMoney: gambas.reduce((sum, s) => sum + s.amount, 0),
  }
}

const buildSummary = (plushies, sales, investments, businessFunds) => {
  const saleRows = sales.filter((s) => s.type === 'sale')
  const gambaRows = sales.filter((s) => s.type === 'gamba')
  const totalSoldMoney = saleRows.reduce((sum, s) => sum + s.amount, 0)
  const totalGambaMoney = gambaRows.reduce((sum, s) => sum + s.amount, 0)
  const diegoProfit = sales
    .filter((s) => s.soldBy === 'diego')
    .reduce((sum, s) => sum + s.amount, 0)
  const jacProfit = sales
    .filter((s) => s.soldBy === 'jac')
    .reduce((sum, s) => sum + s.amount, 0)
  const diegoInvested = investments
    .filter((i) => i.partner === 'diego')
    .reduce((sum, i) => sum + i.amount, 0)
  const jacInvested = investments
    .filter((i) => i.partner === 'jac')
    .reduce((sum, i) => sum + i.amount, 0)

  return {
    totalSoldMoney,
    totalGambaMoney,
    totalRevenue: totalSoldMoney + totalGambaMoney,
    totalStock: plushies.reduce((sum, p) => sum + totalStockOf(p), 0),
    diegoProfit,
    jacProfit,
    diegoInvested,
    jacInvested,
    totalInvested: diegoInvested + jacInvested,
    businessFunds,
  }
}

const loadBoard = async () => {
  const [plushies, sales, investments, state] = await Promise.all([
    db.diegosPlushie.findMany({ orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] }),
    db.diegosSale.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        plushie: true,
        wonPlushie: true,
      },
    }),
    db.diegosInvestment.findMany({ orderBy: { createdAt: 'desc' } }),
    ensureBusinessState(),
  ])

  const withSaleStats = plushies.map((p) => withStats(p, sales))

  return {
    plushies: withSaleStats,
    sales,
    investments,
    summary: buildSummary(
      withSaleStats,
      sales,
      investments,
      state.businessFunds
    ),
  }
}

const catalogRow = (p) => {
  const tier = normalizeTier(p.tier)
  const defaults = TIERS[tier]
  return {
    slug: p.slug,
    name: p.name,
    emoji: p.emoji,
    image: p.image,
    tier,
    price: p.price == null ? defaults.price : Math.max(0, Number(p.price) || 0),
    gambaEnabled:
      p.gambaEnabled == null ? defaults.gambaEnabled : !!p.gambaEnabled,
    sortOrder: p.sortOrder,
    diegoStock: p.diegoStock,
    jacStock: p.jacStock,
    cultShipment: p.cultShipment,
  }
}

export const unlockDiegosGoods = ({ password }) => {
  requireDiegosGoodsAccess(password)
  return { ok: true }
}

export const diegosGoodsBoard = async ({ password }) => {
  requireDiegosGoodsAccess(password)
  return loadBoard()
}

/**
 * Creates missing catalog plushies and refreshes name/image/tier metadata.
 * Does not reset stock or wipe sales.
 */
export const seedDiegosPlushies = async ({ password }) => {
  requireDiegosGoodsAccess(password)
  await ensureBusinessState()

  for (const item of DEFAULT_PLUSHIES) {
    const data = catalogRow(item)
    const cultShipment =
      data.cultShipment == null ? 10 : Math.max(0, Number(data.cultShipment) || 0)
    const diegoStock =
      data.diegoStock == null
        ? Math.ceil(cultShipment / 2)
        : Math.max(0, Number(data.diegoStock) || 0)
    const jacStock =
      data.jacStock == null
        ? Math.floor(cultShipment / 2)
        : Math.max(0, Number(data.jacStock) || 0)

    const { diegoStock: _d, jacStock: _j, cultShipment: _c, ...meta } = data

    await db.diegosPlushie.upsert({
      where: { slug: data.slug },
      create: {
        ...meta,
        diegoStock,
        jacStock,
        cultShipment,
      },
      update: {
        name: meta.name,
        emoji: meta.emoji,
        image: meta.image,
        tier: meta.tier,
        price: meta.price,
        gambaEnabled: meta.gambaEnabled,
        sortOrder: meta.sortOrder,
      },
    })
  }

  const board = await loadBoard()
  return board.plushies
}

export const createDiegosPlushie = async ({ password, input }) => {
  requireDiegosGoodsAccess(password)
  const tier = normalizeTier(input.tier)
  const defaults = TIERS[tier]
  const cultShipment =
    input.cultShipment == null ? 10 : Math.max(0, Number(input.cultShipment) || 0)
  const diegoStock =
    input.diegoStock == null
      ? Math.ceil(cultShipment / 2)
      : Math.max(0, Number(input.diegoStock) || 0)
  const jacStock =
    input.jacStock == null
      ? Math.floor(cultShipment / 2)
      : Math.max(0, Number(input.jacStock) || 0)
  const slug =
    cleanText(input.slug, 40)?.toLowerCase().replace(/[^a-z0-9-_]/g, '') ||
    `plushie-${Date.now()}`

  return db.diegosPlushie.create({
    data: {
      slug,
      name: cleanText(input.name, 80) || 'Plushie',
      emoji: cleanText(input.emoji, 8) || '🧸',
      image: cleanText(input.image, 200),
      tier,
      price:
        input.price == null ? defaults.price : Math.max(0, Number(input.price) || 0),
      gambaEnabled:
        input.gambaEnabled == null ? defaults.gambaEnabled : !!input.gambaEnabled,
      diegoStock,
      jacStock,
      cultShipment,
      sortOrder: input.sortOrder == null ? 0 : Number(input.sortOrder) || 0,
    },
  })
}

export const updateDiegosPlushie = async ({ password, input }) => {
  requireDiegosGoodsAccess(password)
  const data = {}
  if (input.slug !== undefined) {
    data.slug =
      cleanText(input.slug, 40)?.toLowerCase().replace(/[^a-z0-9-_]/g, '') ||
      undefined
  }
  if (input.name !== undefined) data.name = cleanText(input.name, 80) || 'Plushie'
  if (input.emoji !== undefined) data.emoji = cleanText(input.emoji, 8) || '🧸'
  if (input.image !== undefined) data.image = cleanText(input.image, 200)
  if (input.tier !== undefined) {
    const tier = normalizeTier(input.tier)
    data.tier = tier
    if (input.price === undefined) data.price = TIERS[tier].price
    if (input.gambaEnabled === undefined) {
      data.gambaEnabled = TIERS[tier].gambaEnabled
    }
  }
  if (input.price !== undefined) data.price = Math.max(0, Number(input.price) || 0)
  if (input.gambaEnabled !== undefined) data.gambaEnabled = !!input.gambaEnabled
  if (input.diegoStock !== undefined) {
    data.diegoStock = Math.max(0, Number(input.diegoStock) || 0)
  }
  if (input.jacStock !== undefined) {
    data.jacStock = Math.max(0, Number(input.jacStock) || 0)
  }
  if (input.cultShipment !== undefined) {
    data.cultShipment = Math.max(0, Number(input.cultShipment) || 0)
  }
  if (input.sortOrder !== undefined) {
    data.sortOrder = Number(input.sortOrder) || 0
  }

  return db.diegosPlushie.update({ where: { id: input.id }, data })
}

export const deleteDiegosPlushie = async ({ password, id }) => {
  requireDiegosGoodsAccess(password)
  return db.diegosPlushie.delete({ where: { id } })
}

export const recordDiegosSale = async ({ password, input }) => {
  requireDiegosGoodsAccess(password)
  const soldBy = normalizePartner(input.soldBy)
  const plushie = await db.diegosPlushie.findUnique({
    where: { id: input.plushieId },
  })
  if (!plushie) throw new UserInputError('Plushie not found')
  const field = partnerStockField(soldBy)
  if (partnerStock(plushie, soldBy) < 1) {
    throw new UserInputError(`Out of stock on ${soldBy}`)
  }
  const tierDefaults = TIERS[plushie.tier] || TIERS.animal
  if (tierDefaults.saleEnabled === false) {
    throw new UserInputError('This plushie is gamba-only')
  }

  const amount = plushie.price
  const [sale] = await db.$transaction([
    db.diegosSale.create({
      data: {
        plushieId: plushie.id,
        type: 'sale',
        amount,
        soldBy,
        note: cleanText(input.note, 300),
      },
      include: { plushie: true, wonPlushie: true },
    }),
    db.diegosPlushie.update({
      where: { id: plushie.id },
      data: { [field]: { decrement: 1 } },
    }),
    db.diegosBusinessState.upsert({
      where: { id: 1 },
      create: { id: 1, businessFunds: amount },
      update: { businessFunds: { increment: amount } },
    }),
  ])

  return sale
}

export const recordDiegosGamba = async ({ password, input }) => {
  requireDiegosGoodsAccess(password)
  const soldBy = normalizePartner(input.soldBy)
  const plushie = await db.diegosPlushie.findUnique({
    where: { id: input.plushieId },
  })
  if (!plushie) throw new UserInputError('Plushie not found')
  if (!plushie.gambaEnabled) {
    throw new UserInputError('Gamba is not enabled for this plushie')
  }

  const won = await db.diegosPlushie.findUnique({
    where: { id: input.wonPlushieId },
  })
  if (!won) throw new UserInputError('Won plushie not found')
  if (won.tier !== plushie.tier) {
    throw new UserInputError('Won plushie must be from the same collection')
  }
  const field = partnerStockField(soldBy)
  if (partnerStock(won, soldBy) < 1) {
    throw new UserInputError(`Out of stock on ${soldBy} for that win`)
  }

  const amount = TIERS[plushie.tier]?.gambaPrice || 10000
  const [sale] = await db.$transaction([
    db.diegosSale.create({
      data: {
        plushieId: plushie.id,
        type: 'gamba',
        amount,
        soldBy,
        wonPlushieId: won.id,
        note: cleanText(input.note, 300),
      },
      include: { plushie: true, wonPlushie: true },
    }),
    db.diegosPlushie.update({
      where: { id: won.id },
      data: { [field]: { decrement: 1 } },
    }),
    db.diegosBusinessState.upsert({
      where: { id: 1 },
      create: { id: 1, businessFunds: amount },
      update: { businessFunds: { increment: amount } },
    }),
  ])

  return sale
}

export const deleteDiegosSale = async ({ password, id }) => {
  requireDiegosGoodsAccess(password)
  const sale = await db.diegosSale.findUnique({ where: { id } })
  if (!sale) throw new UserInputError('Sale not found')

  const restockId =
    sale.type === 'gamba' && sale.wonPlushieId
      ? sale.wonPlushieId
      : sale.plushieId
  const field = partnerStockField(sale.soldBy)

  const [deleted] = await db.$transaction([
    db.diegosSale.delete({
      where: { id },
      include: { plushie: true, wonPlushie: true },
    }),
    db.diegosPlushie.update({
      where: { id: restockId },
      data: { [field]: { increment: 1 } },
    }),
    db.diegosBusinessState.upsert({
      where: { id: 1 },
      create: { id: 1, businessFunds: 0 },
      update: { businessFunds: { decrement: sale.amount } },
    }),
  ])

  return deleted
}

export const createDiegosInvestment = async ({ password, input }) => {
  requireDiegosGoodsAccess(password)
  const partner = normalizePartner(input.partner)
  const amount = Math.max(0, Number(input.amount) || 0)
  if (!amount) throw new UserInputError('Amount must be > 0')

  return db.diegosInvestment.create({
    data: {
      partner,
      amount,
      note: cleanText(input.note, 300),
    },
  })
}

export const deleteDiegosInvestment = async ({ password, id }) => {
  requireDiegosGoodsAccess(password)
  return db.diegosInvestment.delete({ where: { id } })
}

export const setDiegosBusinessFunds = async ({ password, amount }) => {
  requireDiegosGoodsAccess(password)
  const value = Math.max(0, Number(amount) || 0)
  return db.diegosBusinessState.upsert({
    where: { id: 1 },
    create: { id: 1, businessFunds: value },
    update: { businessFunds: value },
  })
}

/** Defaults when nested plushie objects don't include board stats */
export const DiegosPlushie = {
  diegoStock: (_args, { root }) => root.diegoStock ?? 0,
  jacStock: (_args, { root }) => root.jacStock ?? 0,
  inStock: (_args, { root }) =>
    root.inStock ?? totalStockOf(root),
  soldCount: (_args, { root }) => root.soldCount ?? 0,
  soldMoney: (_args, { root }) => root.soldMoney ?? 0,
  gambaCount: (_args, { root }) => root.gambaCount ?? 0,
  gambaMoney: (_args, { root }) => root.gambaMoney ?? 0,
}
