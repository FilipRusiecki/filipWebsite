import gql from 'graphql-tag'

export const schema = gql`
  type DiegosPlushie {
    id: Int!
    slug: String!
    name: String!
    emoji: String!
    image: String
    tier: String!
    price: Int!
    gambaEnabled: Boolean!
    diegoStock: Int!
    jacStock: Int!
    inStock: Int!
    cultShipment: Int!
    sortOrder: Int!
    soldCount: Int!
    soldMoney: Int!
    gambaCount: Int!
    gambaMoney: Int!
    createdAt: DateTime!
    updatedAt: DateTime!
  }

  type DiegosSale {
    id: Int!
    plushieId: Int!
    plushie: DiegosPlushie!
    type: String!
    amount: Int!
    soldBy: String!
    wonPlushieId: Int
    wonPlushie: DiegosPlushie
    note: String
    createdAt: DateTime!
  }

  type DiegosInvestment {
    id: Int!
    partner: String!
    amount: Int!
    note: String
    createdAt: DateTime!
  }

  type DiegosBusinessState {
    id: Int!
    businessFunds: Int!
    updatedAt: DateTime!
  }

  type DiegosGoodsSummary {
    totalSoldMoney: Int!
    totalGambaMoney: Int!
    totalRevenue: Int!
    totalStock: Int!
    diegoProfit: Int!
    jacProfit: Int!
    diegoInvested: Int!
    jacInvested: Int!
    totalInvested: Int!
    businessFunds: Int!
  }

  type DiegosGoodsBoard {
    plushies: [DiegosPlushie!]!
    sales: [DiegosSale!]!
    investments: [DiegosInvestment!]!
    summary: DiegosGoodsSummary!
  }

  type DiegosGoodsUnlock {
    ok: Boolean!
  }

  input CreateDiegosPlushieInput {
    slug: String!
    name: String!
    emoji: String
    image: String
    tier: String!
    price: Int
    gambaEnabled: Boolean
    diegoStock: Int
    jacStock: Int
    cultShipment: Int
    sortOrder: Int
  }

  input UpdateDiegosPlushieInput {
    id: Int!
    slug: String
    name: String
    emoji: String
    image: String
    tier: String
    price: Int
    gambaEnabled: Boolean
    diegoStock: Int
    jacStock: Int
    cultShipment: Int
    sortOrder: Int
  }

  input RecordDiegosSaleInput {
    plushieId: Int!
    soldBy: String!
    note: String
  }

  input RecordDiegosGambaInput {
    plushieId: Int!
    wonPlushieId: Int!
    soldBy: String!
    note: String
  }

  input CreateDiegosInvestmentInput {
    partner: String!
    amount: Int!
    note: String
  }

  type Query {
    diegosGoodsBoard(password: String!): DiegosGoodsBoard! @skipAuth
  }

  type Mutation {
    unlockDiegosGoods(password: String!): DiegosGoodsUnlock! @skipAuth
    seedDiegosPlushies(password: String!): [DiegosPlushie!]! @skipAuth
    createDiegosPlushie(
      password: String!
      input: CreateDiegosPlushieInput!
    ): DiegosPlushie! @skipAuth
    updateDiegosPlushie(
      password: String!
      input: UpdateDiegosPlushieInput!
    ): DiegosPlushie! @skipAuth
    deleteDiegosPlushie(password: String!, id: Int!): DiegosPlushie! @skipAuth
    recordDiegosSale(
      password: String!
      input: RecordDiegosSaleInput!
    ): DiegosSale! @skipAuth
    recordDiegosGamba(
      password: String!
      input: RecordDiegosGambaInput!
    ): DiegosSale! @skipAuth
    deleteDiegosSale(password: String!, id: Int!): DiegosSale! @skipAuth
    createDiegosInvestment(
      password: String!
      input: CreateDiegosInvestmentInput!
    ): DiegosInvestment! @skipAuth
    deleteDiegosInvestment(password: String!, id: Int!): DiegosInvestment!
      @skipAuth
    setDiegosBusinessFunds(password: String!, amount: Int!): DiegosBusinessState!
      @skipAuth
  }
`
