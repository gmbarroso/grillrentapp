export interface SignupAddress {
  postalCode: string
  street: string
  addressNumber: string
  neighborhood: string
  city: string
  stateCode: string
}
export const EMPTY_ADDRESS: SignupAddress = {
  postalCode: '',
  street: '',
  addressNumber: '',
  neighborhood: '',
  city: '',
  stateCode: '',
}
export const postalCodeDigits = (value: string) =>
  value.replace(/\D/g, '').slice(0, 8)
export const formatPostalCode = (value: string) =>
  value.length > 5 ? `${value.slice(0, 5)}-${value.slice(5)}` : value
export function formatSignupAddress(value: SignupAddress) {
  const street = [value.street.trim(), value.addressNumber.trim()]
    .filter(Boolean)
    .join(', ')
  const city = [value.city.trim(), value.stateCode.trim()]
    .filter(Boolean)
    .join(' - ')
  return [
    street,
    value.neighborhood.trim(),
    city,
    formatPostalCode(value.postalCode),
  ]
    .filter(Boolean)
    .join(', ')
}
export function signupAddressPayload(value: SignupAddress) {
  return {
    postalCode: postalCodeDigits(value.postalCode),
    street: value.street.trim(),
    addressNumber: value.addressNumber.trim(),
    neighborhood: value.neighborhood.trim(),
    city: value.city.trim(),
    stateCode: value.stateCode.trim().toUpperCase(),
    address: formatSignupAddress(value),
  }
}
