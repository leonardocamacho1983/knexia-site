import { getVercelOidcToken } from '@vercel/oidc'
import { criarHandler } from '../lib/http.mjs'

export default criarHandler({ obterToken: getVercelOidcToken })
