"use client"

import { Button as UiButton } from "../ui/button"

import type React from "react"
import { useState, useEffect } from "react"
import { createPortal } from "react-dom"
import { styles as uiStyles } from "./Toast.styles"

interface ToastProps {
  message: string
  type: "success" | "error"
  duration?: number
  onClose: () => void
}

const Toast: React.FC<ToastProps> = ({ message, type, duration = 3000, onClose }) => {
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false)
      onClose()
    }, duration)

    return () => clearTimeout(timer)
  }, [duration, onClose])

  if (!isVisible) return null

  return createPortal(
    <div role="alert" className={uiStyles(`shadcn-pilot toast ${type === "success" ? "toast-success" : "toast-error"}`)}>
      <span className={uiStyles("toast-message")}>{message}</span>
      <UiButton variant="ghost" size="icon-sm" className={uiStyles("toast-close")} aria-label="Fechar notificação" onClick={() => { setIsVisible(false); onClose() }}>
        ×
      </UiButton>
    </div>,
    document.body,
  )
}

export default Toast

