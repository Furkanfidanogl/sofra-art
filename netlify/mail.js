// Keep the address users reply to independent of the delivery domain.
export const sender = 'Sofra Mektupları <mektup@sofrart.tr>'
export const replyAddress = 'fatihfidanogl@gmail.com'

// Form input is trimmed and normalized before storage.
export function validCupAddress(email) {
  return typeof email === 'string' && email.length <= 254 &&
    !email.includes('..') && !email.includes('.@') &&
    /^[a-z0-9_+%-][a-z0-9._+%-]{0,63}@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/.test(email)
}
