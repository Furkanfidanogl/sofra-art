import { createRemoteJWKSet, jwtVerify } from 'jose'
import authorization from '../functions/authorization.cjs'

const keys = createRemoteJWKSet(
  new URL(
    'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com',
  ),
)

// Only call with the payload of a verified Firebase ID token.
export function isAdminIdentity(token, now = Math.floor(Date.now() / 1000)) {
  if (typeof token?.sub !== 'string' || !token.sub.trim() || token.sub.length > 128 ||
      !Number.isInteger(token.auth_time) || token.auth_time <= 0 || token.auth_time > now ||
      !Number.isInteger(token.iat) || token.iat < token.auth_time || token.iat > now)
    return false
  try {
    authorization.requireAdmin({ auth: { uid: token.sub, token } }, Error)
    return true
  } catch { return false }
}

export async function isAdmin(req) {
  const bearer = req.headers.get('Authorization')?.match(/^Bearer (\S+)$/i)
  if (!bearer) return false
  try {
    const { payload } = await jwtVerify(bearer[1], keys, {
      issuer: 'https://securetoken.google.com/sofra-512816',
      audience: 'sofra-512816',
      algorithms: ['RS256'],
      requiredClaims: ['sub', 'iat', 'auth_time', 'exp'],
    })
    return isAdminIdentity(payload)
  } catch { return false }
}
