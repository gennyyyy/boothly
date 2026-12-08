/** Native `dialog` primitives for the template library (built-in focus trap + Esc). */

import { useEffect, useId, useRef } from 'react'
import type { ReactNode } from 'react'
import { buttonClass, dangerButtonClass, inputClass, labelClass } from './ui.ts'

export function Modal({
  open,
  title,
  onClose,
  panelClassName = '',
  action,
  children,
}: {
  open: boolean
  title: string
  onClose: () => void
  /** Extra classes for the dialog panel, appended after the default width/surface. */
  panelClassName?: string
  /** Optional control rendered at the top right of the title. */
  action?: ReactNode
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    else if (!open && dialog.open) dialog.close()
  }, [open])

  // `close` covers Esc and programmatic closes; the parent state follows the DOM.
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    const handle = (): void => onClose()
    dialog.addEventListener('close', handle)
    dialog.addEventListener('cancel', handle)
    return () => {
      dialog.removeEventListener('close', handle)
      dialog.removeEventListener('cancel', handle)
    }
  }, [onClose])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className={`m-auto w-[min(24rem,calc(100vw-2rem))] rounded-lg border border-gray-200 bg-white p-4 text-gray-900 shadow-xl backdrop:bg-gray-900/40 ${panelClassName}`}
    >
      <div className="flex items-start justify-between gap-3">
        <h2 id={titleId} className="text-base font-semibold">
          {title}
        </h2>
        {action}
      </div>
      <div className="mt-3">{children}</div>
    </dialog>
  )
}

export function NameDialog({
  open,
  title,
  label,
  initialValue,
  confirmLabel,
  onConfirm,
  onClose,
}: {
  open: boolean
  title: string
  label: string
  initialValue: string
  confirmLabel: string
  onConfirm: (name: string) => void
  onClose: () => void
}) {
  const id = useId()

  return (
    <Modal open={open} title={title} onClose={onClose}>
      <form
        className="space-y-3"
        onSubmit={(event) => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          const name = String(data.get('name') ?? '').trim()
          if (name) onConfirm(name)
        }}
      >
        <div className="space-y-1">
          <label htmlFor={id} className={labelClass}>
            {label}
          </label>
          {/* Remounts on open so `defaultValue` re-seeds the field without an effect. */}
          <input
            key={open ? 'open' : 'closed'}
            id={id}
            name="name"
            required
            maxLength={60}
            defaultValue={initialValue}
            className={`${inputClass} w-full text-left`}
          />
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" className={buttonClass} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className={buttonClass}>
            {confirmLabel}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  onConfirm,
  onClose,
}: {
  open: boolean
  title: string
  message: string
  confirmLabel: string
  onConfirm: () => void
  onClose: () => void
}) {
  return (
    <Modal open={open} title={title} onClose={onClose}>
      <p className="text-sm text-gray-600">{message}</p>
      <div className="mt-4 flex justify-end gap-2">
        <button type="button" className={buttonClass} onClick={onClose}>
          Cancel
        </button>
        <button type="button" className={dangerButtonClass} onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </Modal>
  )
}
