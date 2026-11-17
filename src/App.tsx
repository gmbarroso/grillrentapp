import { BrowserRouter as Router, useLocation } from "react-router-dom"
import { I18nextProvider } from "react-i18next"
import { SWRConfig } from "swr"
import i18n from "./i18n"
import { AuthProvider } from "./context/AuthContext"
import { ThemeProvider } from "./context/ThemeContext"
import { LoadingProvider } from "./context/LoadingContext"
import { ToastProvider } from "./context/ToastContext"
import { AppRoutes } from "./routes"
import { swrConfig } from "./config/swr-config"

// Cada rota define sua estrutura: painel, autenticação ou primeiro acesso.
function AppContent() {
  const { pathname } = useLocation()
  if (pathname === "/") return <AppRoutes />

  return (
    <div className="shadcn-pilot tw:flex tw:min-h-dvh tw:flex-col tw:bg-background tw:text-foreground">
      <main className="tw:flex-1"><AppRoutes /></main>
    </div>
  )
}

function App() {
  return (
    <LoadingProvider>
      <SWRConfig value={swrConfig}>
        <I18nextProvider i18n={i18n}>
          <AuthProvider>
            <ThemeProvider>
                <ToastProvider>
                  <Router>
                    <AppContent />
                  </Router>
                </ToastProvider>
            </ThemeProvider>
          </AuthProvider>
        </I18nextProvider>
      </SWRConfig>
    </LoadingProvider>
  )
}

export default App
