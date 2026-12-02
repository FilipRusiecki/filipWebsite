import { AuthenticationError, ForbiddenError } from '@redwoodjs/graphql-server'

/**
 * Shared password gate for DiegosGoods.
 * Set DIEGOS_GOODS_PASSWORD in .env (and Vercel).
 */
export const requireDiegosGoodsAccess = (password) => {
  const expected = process.env.DIEGOS_GOODS_PASSWORD

  if (!expected) {
    throw new ForbiddenError(
      'DiegosGoods is not configured. Set DIEGOS_GOODS_PASSWORD on the server.'
    )
  }

  if (!password || String(password) !== String(expected)) {
    throw new AuthenticationError('Wrong DiegosGoods password.')
  }

  return true
}
