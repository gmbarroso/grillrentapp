import { describe, expect, it } from 'vitest'
import {
  EMPTY_ADDRESS,
  formatPostalCode,
  formatSignupAddress,
  postalCodeDigits,
  signupAddressPayload,
} from './signupAddress'

describe('signup structured address', () => {
  it('normalizes and masks CEP without accepting extra digits', () => {
    expect(postalCodeDigits('01001-000')).toBe('01001000')
    expect(postalCodeDigits('abc010010009')).toBe('01001000')
    expect(formatPostalCode('01001000')).toBe('01001-000')
    expect(formatPostalCode('010')).toBe('010')
  })
  it('keeps the condominium number separate from the street and formats a compatible address', () => {
    const address = {
      postalCode: '01001000',
      street: ' Praça da Sé ',
      addressNumber: ' 42A ',
      neighborhood: ' Sé ',
      city: ' São Paulo ',
      stateCode: 'SP',
    }
    expect(signupAddressPayload(address)).toEqual({
      postalCode: '01001000',
      street: 'Praça da Sé',
      addressNumber: '42A',
      neighborhood: 'Sé',
      city: 'São Paulo',
      stateCode: 'SP',
      address: 'Praça da Sé, 42A, Sé, São Paulo - SP, 01001-000',
    })
  })
  it('allows an omitted address or manual input when CEP lookup is unavailable', () => {
    expect(formatSignupAddress(EMPTY_ADDRESS)).toBe('')
    expect(
      signupAddressPayload({
        ...EMPTY_ADDRESS,
        street: 'Rua manual',
        addressNumber: 'S/N',
      }).address,
    ).toBe('Rua manual, S/N')
  })
})
