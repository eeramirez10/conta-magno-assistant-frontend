import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { formatLabel } from '../../../shared/utils/formatLabel'
import { inboxLabels, type InboxMode } from '../moderation'

type Props = {
  mode: InboxMode
  status?: string
  statuses: string[]
  onModeChange: (mode: InboxMode) => void
  onStatusChange: (status: string) => void
  onClear: () => void
  onMenuStateChange: (open: boolean) => void
}

export function InboxFilters({ mode, status, statuses, onModeChange, onStatusChange, onClear, onMenuStateChange }: Props) {
  const [open, setOpen] = useState(false)
  const [position, setPosition] = useState({ left: 16, top: 0, maxHeight: 400 })
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const close = () => {
    setOpen(false)
    window.requestAnimationFrame(() => trigger.current?.focus())
  }

  useEffect(() => {
    onMenuStateChange(open)
    if (!open) return
    menu.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus()
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target) && !menu.current?.contains(event.target)) setOpen(false)
    }
    const reposition = () => setOpen(false)
    document.addEventListener('pointerdown', outside)
    window.addEventListener('resize', reposition)
    return () => {
      document.removeEventListener('pointerdown', outside)
      window.removeEventListener('resize', reposition)
    }
  }, [open, onMenuStateChange])

  const active = !!status || mode === 'PROSPECT' || mode === 'REVIEW'
  return <>
    <div ref={root} className="relative">
      <button ref={trigger} type="button" aria-label="Filtros del inbox" title="Filtros del inbox" aria-haspopup="menu" aria-expanded={open} aria-controls="inbox-filter-menu" onClick={event => {
        const bounds = event.currentTarget.getBoundingClientRect()
        const width = Math.min(256, window.innerWidth - 32)
        setPosition({ left: Math.max(16, Math.min(bounds.right - width, window.innerWidth - width - 16)), top: bounds.bottom + 8, maxHeight: Math.max(80, window.innerHeight - bounds.bottom - 24) })
        setOpen(value => !value)
      }} className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-chat-accent ${active ? 'bg-chat-accent/15 text-chat-accent' : 'bg-chat-surface text-chat-secondary hover:bg-chat-hover'}`}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 5h16l-6 7v6l-4 2v-8L4 5Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" /></svg>
      </button>
      {open && createPortal(<div ref={menu} id="inbox-filter-menu" role="menu" aria-label="Filtros del inbox" style={position} className="fixed z-[99990] w-64 max-w-[calc(100vw-32px)] overflow-y-auto rounded-xl border border-chat-edge-strong bg-chat-menu p-2 text-sm text-chat-ink shadow-xl" onKeyDown={event => {
        if (event.key === 'Escape' || event.key === 'Tab') {
          if (event.key === 'Escape') event.preventDefault()
          event.stopPropagation()
          close()
        } else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
          event.preventDefault()
          const items = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role^="menuitem"]'))
          const current = items.indexOf(document.activeElement as HTMLButtonElement)
          const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : (current + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length
          items[next]?.focus()
        }
      }}>
        <div role="group" aria-label="Categoría">
        <p className="px-3 py-2 text-xs font-semibold text-chat-muted">Conversaciones</p>
        {(['ALL', 'PROSPECT', 'REVIEW'] as const).map(value => <button key={value} type="button" role="menuitemradio" aria-checked={mode === value} onClick={() => { onModeChange(value); close() }} className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left hover:bg-chat-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-chat-accent">
          {inboxLabels[value]}<span aria-hidden="true">{mode === value ? '✓' : ''}</span>
        </button>)}
        </div>
        <div role="group" aria-label="Estado de conversación">
        <p className="mt-2 border-t border-chat-edge px-3 pb-2 pt-3 text-xs font-semibold text-chat-muted">Estado de conversación</p>
        {['', ...statuses].map(value => <button key={value} type="button" role="menuitemradio" aria-checked={(status ?? '') === value} onClick={() => { onStatusChange(value); close() }} className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left hover:bg-chat-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-chat-accent">
          {value ? formatLabel(value) : 'Todos los estados'}<span aria-hidden="true">{(status ?? '') === value ? '✓' : ''}</span>
        </button>)}
        </div>
        <button type="button" role="menuitem" onClick={() => { onClear(); close() }} className="mt-2 w-full border-t border-chat-edge px-3 py-3 text-left text-chat-accent hover:bg-chat-highlight">Limpiar filtros</button>
      </div>, document.body)}
    </div>
    <button type="button" aria-label="Mostrar bloqueados" title={mode === 'BLOCKED' ? 'Volver a todas las conversaciones' : 'Mostrar bloqueados'} aria-pressed={mode === 'BLOCKED'} onClick={() => { setOpen(false); onModeChange(mode === 'BLOCKED' ? 'ALL' : 'BLOCKED') }} className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-danger-ink ${mode === 'BLOCKED' ? 'bg-rose-500/20 text-danger-ink' : 'bg-chat-surface text-chat-secondary hover:bg-chat-hover'}`}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.8"/><path d="m6.5 6.5 11 11" stroke="currentColor" strokeWidth="1.8"/></svg>
    </button>
  </>
}
