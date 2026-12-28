import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'

export default function DialogModal({ open, onClose, title, subtitle, icon, children, wide = false }) {
  const dialogRef = useRef(null)
  const triggerRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open) {
      triggerRef.current = document.activeElement
      if (!dialog.open) dialog.showModal()
      const previousOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      return () => {
        document.body.style.overflow = previousOverflow
      }
    }

    if (dialog.open) dialog.close()
    if (triggerRef.current && typeof triggerRef.current.focus === 'function') {
      triggerRef.current.focus()
      triggerRef.current = null
    }
    return undefined
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="modal-title"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose()
      }}
      className={`m-auto max-h-[90vh] ${
        wide ? 'w-[min(50rem,calc(100%-1.5rem))]' : 'w-[min(38rem,calc(100%-1.5rem))]'
      } overflow-hidden rounded-[14px] border border-[var(--divider)] bg-[var(--surface-primary)] p-0 text-[var(--ink)] shadow-2xl backdrop:bg-[#06141D]/72 backdrop:backdrop-blur-[2px]`}
    >
      {open && (
        <div className="rise-in flex max-h-[90vh] flex-col" style={{ animationDuration: '220ms' }}>
          <div className="flex items-start justify-between gap-4 border-b border-[var(--divider)] bg-[var(--surface-secondary)] px-5 py-4 md:px-6">
            <div className="flex min-w-0 items-center gap-3">
              {icon && <div className="shrink-0">{icon}</div>}
              <div className="min-w-0">
                {subtitle && (
                  <p className="font-mono text-[12px] text-[var(--muted-ink)]">{subtitle}</p>
                )}
                <h2
                  id="modal-title"
                  className="mt-0.5 font-heading text-[26px] font-semibold leading-tight text-[var(--ink)] md:text-[30px]"
                >
                  {title}
                </h2>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="tactile inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] border border-[var(--divider)] bg-[var(--surface-primary)] text-[var(--ink)] hover:border-[var(--control-border)]"
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
          <div className="overflow-y-auto px-5 py-5 md:px-6">{children}</div>
        </div>
      )}
    </dialog>
  )
}
