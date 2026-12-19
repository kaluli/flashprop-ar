'use client'

import { useEffect } from 'react'

/**
 * Bloquea el zoom del usuario SOLO en móvil (< 768 px). Safari de iPhone ignora
 * `user-scalable=no`, así que se cancelan los gestos por JavaScript.
 * Decisión de producto: reduce la accesibilidad (WCAG 1.4.4), es intencional.
 */
export function NoZoom() {
  useEffect(() => {
    const isMobile = () => window.innerWidth < 768
    const opts = { passive: false } as AddEventListenerOptions
    let lastTouchEnd = 0

    const stopGesture = (e: Event) => {
      if (isMobile()) e.preventDefault()
    }
    const onTouchStartMove = (e: TouchEvent) => {
      if (isMobile() && e.touches.length > 1) e.preventDefault()
    }
    const onTouchEnd = (e: TouchEvent) => {
      if (!isMobile()) return
      const now = Date.now()
      if (now - lastTouchEnd < 300) e.preventDefault()
      lastTouchEnd = now
    }
    const onDblClick = (e: MouseEvent) => {
      if (isMobile()) e.preventDefault()
    }
    const onWheel = (e: WheelEvent) => {
      if (isMobile() && e.ctrlKey) e.preventDefault()
    }

    document.addEventListener('gesturestart', stopGesture, opts)
    document.addEventListener('gesturechange', stopGesture, opts)
    document.addEventListener('gestureend', stopGesture, opts)
    document.addEventListener('touchstart', onTouchStartMove, opts)
    document.addEventListener('touchmove', onTouchStartMove, opts)
    document.addEventListener('touchend', onTouchEnd, opts)
    document.addEventListener('dblclick', onDblClick, opts)
    document.addEventListener('wheel', onWheel, opts)
    return () => {
      document.removeEventListener('gesturestart', stopGesture)
      document.removeEventListener('gesturechange', stopGesture)
      document.removeEventListener('gestureend', stopGesture)
      document.removeEventListener('touchstart', onTouchStartMove)
      document.removeEventListener('touchmove', onTouchStartMove)
      document.removeEventListener('touchend', onTouchEnd)
      document.removeEventListener('dblclick', onDblClick)
      document.removeEventListener('wheel', onWheel)
    }
  }, [])
  return null
}
