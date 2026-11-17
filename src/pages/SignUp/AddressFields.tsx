import {
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from 'react'
import { Loader2 } from 'lucide-react'
import { Input } from '../../components/ui/input'
import { getApiBaseUrl } from '../../utils/api'
import { Field } from './SignUpFields'
import {
  formatPostalCode,
  postalCodeDigits,
  type SignupAddress,
} from './signupAddress'

type PostalResult = Omit<SignupAddress, 'addressNumber'>
interface AddressFieldsProps {
  value: SignupAddress
  onChange: Dispatch<SetStateAction<SignupAddress>>
  onLoadingChange: (value: boolean) => void
}
const FIELD_CLASS = 'tw:h-12 tw:text-base'
const READ_ONLY_CLASS = `${FIELD_CLASS} tw:cursor-default tw:bg-muted/50 tw:text-muted-foreground`
export function AddressFields({
  value,
  onChange,
  onLoadingChange,
}: AddressFieldsProps) {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const request = useRef<{ cep: string; controller: AbortController } | null>(
    null,
  )
  useEffect(() => {
    const cep = value.postalCode
    if (cep.length !== 8) {
      setBusy(false)
      onLoadingChange(false)
      setMessage('')
      return
    }
    const controller = new AbortController()
    request.current = { cep, controller }
    let active = true
    setBusy(true)
    onLoadingChange(true)
    setMessage('Buscando endereço…')
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(
          `${getApiBaseUrl()}/onboarding/postal-code/${cep}`,
          { signal: controller.signal },
        )
        const payload = (await response.json()) as PostalResult
        if (!response.ok) {
          throw new Error(
            response.status === 404
              ? 'CEP não encontrado. Confira o CEP e digite novamente.'
              : 'Não foi possível consultar o CEP. Digite novamente para tentar outra vez.',
          )
        }
        if (!active || controller.signal.aborted) return
        onChange((previous) =>
          previous.postalCode === cep
            ? { ...previous, ...payload, addressNumber: previous.addressNumber }
            : previous,
        )
        setMessage(
          payload.street
            ? 'Endereço preenchido automaticamente. Informe o número do condomínio.'
            : 'CEP localizado, mas não informa o logradouro. Confira se há um CEP específico para o condomínio.',
        )
      } catch (error) {
        if (!active || controller.signal.aborted) return
        setMessage(
          error instanceof Error
            ? error.message
            : 'Não foi possível consultar o CEP. Digite novamente para tentar outra vez.',
        )
      } finally {
        if (active) {
          request.current = null
          setBusy(false)
          onLoadingChange(false)
        }
      }
    }, 400)
    return () => {
      active = false
      window.clearTimeout(timer)
      controller.abort()
      if (request.current?.controller === controller) request.current = null
    }
  }, [value.postalCode, onChange, onLoadingChange])

  const changePostalCode = (input: string) => {
    const cep = postalCodeDigits(input)
    if (cep === value.postalCode) return
    request.current?.controller.abort()
    request.current = null
    setMessage('')
    setBusy(cep.length === 8)
    onLoadingChange(cep.length === 8)
    onChange((previous) => ({
      ...previous,
      postalCode: cep,
      street: '',
      neighborhood: '',
      city: '',
      stateCode: '',
    }))
  }
  return (
    <fieldset className="tw:m-0 tw:flex tw:flex-col tw:gap-5 tw:border-0 tw:p-0">
      <legend className="tw:mb-4 tw:w-full tw:text-sm tw:font-semibold">
        Endereço do condomínio{' '}
        <span className="tw:ml-2 tw:text-xs tw:font-normal tw:text-muted-foreground">
          Opcional
        </span>
      </legend>
      <div className="tw:w-44">
        <Field label="CEP" htmlFor="postalCode">
          <div className="tw:relative">
            <Input
              id="postalCode"
              className={`${FIELD_CLASS} tw:pr-10`}
              inputMode="numeric"
              autoComplete="postal-code"
              placeholder="00000-000"
              maxLength={9}
              value={formatPostalCode(value.postalCode)}
              onChange={(event) => changePostalCode(event.target.value)}
              aria-describedby="postalCode-status"
              aria-busy={busy}
            />
            {busy && (
              <Loader2
                className="tw:pointer-events-none tw:absolute tw:right-3 tw:top-1/2 tw:size-4 tw:-translate-y-1/2 tw:animate-spin tw:text-muted-foreground"
                aria-hidden="true"
              />
            )}
          </div>
        </Field>
      </div>
      <p
        id="postalCode-status"
        role="status"
        className="tw:-mt-2 tw:text-xs tw:leading-5 tw:text-muted-foreground"
      >
        {message ||
          'Digite o CEP completo. Rua, bairro, cidade e UF serão preenchidos automaticamente.'}
      </p>
      <div className="tw:grid tw:gap-4 tw:sm:grid-cols-[minmax(0,1fr)_8rem]">
        <Field label="Rua / Avenida" htmlFor="street">
          <Input
            id="street"
            className={READ_ONLY_CLASS}
            readOnly
            tabIndex={-1}
            autoComplete="address-line1"
            maxLength={200}
            placeholder="Preenchida pelo CEP"
            value={value.street}
          />
        </Field>
        <Field label="Número" htmlFor="addressNumber">
          <Input
            id="addressNumber"
            className={FIELD_CLASS}
            maxLength={20}
            placeholder="Ex.: 4344"
            value={value.addressNumber}
            onChange={(event) =>
              onChange((previous) => ({
                ...previous,
                addressNumber: event.target.value,
              }))
            }
          />
        </Field>
      </div>
      <div className="tw:grid tw:gap-4 tw:sm:grid-cols-[1fr_1fr_5rem]">
        <Field label="Bairro" htmlFor="neighborhood">
          <Input
            id="neighborhood"
            className={READ_ONLY_CLASS}
            readOnly
            tabIndex={-1}
            maxLength={120}
            autoComplete="address-level3"
            value={value.neighborhood}
          />
        </Field>
        <Field label="Cidade" htmlFor="city">
          <Input
            id="city"
            className={READ_ONLY_CLASS}
            readOnly
            tabIndex={-1}
            maxLength={120}
            autoComplete="address-level2"
            value={value.city}
          />
        </Field>
        <Field label="UF" htmlFor="stateCode">
          <Input
            id="stateCode"
            className={READ_ONLY_CLASS}
            readOnly
            tabIndex={-1}
            maxLength={2}
            autoComplete="address-level1"
            placeholder="RJ"
            value={value.stateCode}
          />
        </Field>
      </div>
    </fieldset>
  )
}
