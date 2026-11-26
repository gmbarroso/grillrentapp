/** Simulator redirects require explicit development mode on a loopback host. */
export function isLocalPaymentDemoUrl(url: URL): boolean {
  return process.env.NODE_ENV === 'development'
    && process.env.REACT_APP_LOCAL_PAYMENT_DEMO === 'true'
    && ['localhost', '127.0.0.1'].includes(window.location.hostname)
    && url.origin === window.location.origin
    && url.pathname.startsWith('/__demo/')
}
export function isLocalPaymentDemoLink(value: string): boolean {
  try { return isLocalPaymentDemoUrl(new URL(value)) } catch { return false }
}
