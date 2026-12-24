import { createRemoteJWKSet, jwtVerify } from 'jose'
const keys = createRemoteJWKSet(
  new URL(
    'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com',
  ),
)
export async function isAdmin(req) {
    try {
      const { payload } = await jwtVerify(
        (req.headers.get('Authorization') || '').replace(/^Bearer /, ''),
        keys,
        {
          issuer: 'https://securetoken.google.com/sofra-512816',
          audience: 'sofra-512816',
          algorithms: ['RS256'],
        },
      )
      if (
        payload.admin !== true ||
        !payload.email_verified ||
        payload.firebase?.sign_in_provider !== 'google.com'
      )
        return false
    return true
  } catch { return false }
}
