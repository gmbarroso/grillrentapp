import type { OrganizationSettings } from '../types/Organization'
export function reservationAccess(
  organization: OrganizationSettings | undefined,
  role: string | undefined,
  error?: unknown,
) {
  // Authentication is handled centrally; never show a condominium warning during logout.
  if ((error as { status?: number } | undefined)?.status === 401)
    return { canReserve: false, message: '' }
  if (error)
    return {
      canReserve: false,
      message:
        'Não foi possível verificar a situação do condomínio. Atualize a situação antes de reservar.',
    }
  if (!organization)
    return {
      canReserve: false,
      message: 'Consultando a situação do condomínio…',
    }
  if (organization.subscriptionStatus === 'legacy')
    return { canReserve: true, message: '' }
  if (organization.subscriptionStatus === 'pending_verification')
    return {
      canReserve: false,
      message:
        role === 'admin'
          ? 'Confirme o e-mail do administrador para ativar seu condomínio.'
          : 'O condomínio precisa confirmar o cadastro. Entre em contato com seu síndico ou com a administração.',
    }
  if (
    organization.canWrite === false ||
    ['trial_expired', 'suspended'].includes(
      organization.subscriptionStatus || '',
    )
  )
    return {
      canReserve: false,
      message:
        role === 'admin'
          ? 'Regularize a assinatura do condomínio para liberar novas reservas. Os dados continuam disponíveis para consulta.'
          : 'O condomínio precisa regularizar a assinatura para liberar novas reservas. Entre em contato com seu síndico ou com a administração do condomínio.',
    }
  return { canReserve: true, message: '' }
}
