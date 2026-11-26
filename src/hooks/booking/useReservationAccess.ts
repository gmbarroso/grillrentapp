import { useAuth } from '../../context/AuthContext'
import { useOrganizationSettings } from '../organization/useOrganizationSettings'
import { reservationAccess } from '../../utils/reservation-access'
export function useReservationAccess() {
  const { user } = useAuth()
  const { organization, isError, mutate } = useOrganizationSettings()
  return {
    ...reservationAccess(organization, user?.role, isError),
    refreshAccess: mutate,
  }
}
