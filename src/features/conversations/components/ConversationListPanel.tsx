import { useToast } from '../../../shared/notifications/toastContext'
import { createPortal } from "react-dom"
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { Loader } from "../../../shared/components/Loader"
import Badge from '../../../shared/ui/badge/Badge'
import { InboxFilters } from './InboxFilters'
import { inboxLabels, moderationLabels, type InboxMode, type ModerationStatus } from '../moderation'
import { SearchIcon } from "../../../shared/components/SearchIcon"
import { formatLabel } from "../../../shared/utils/formatLabel"
import { formatShortDate } from "../../../shared/utils/formatShortDate"
import type { ConversationListItem } from "../types"

type ContextMenuState = {
  conversation: ConversationListItem
  x: number
  y: number
}

function MoreIcon() {
  return <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" /></svg>
}

function TrashIcon() {
  return <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
}

function FullscreenIcon({ active }: { active: boolean }) {
  return active ? (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M8 3v5H3M16 3v5h5M8 21v-5H3M16 21v-5h5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function ConversationListPanel({
  rows,
  activeConversationId,
  loading,
  error,
  search,
  status,
  statuses,
  onSearchChange,
  onStatusChange,
  onClear,
  onOpen,
  onDeleteRequest,
  onBlockRequest,
  onApproveRequest,
  inboxMode,
  onInboxModeChange,
  moderationByConversation,
  actionLoading,
  onContextMenuStateChange,
  isFullscreen = false,
  onToggleFullscreen,
}: {
  rows: ConversationListItem[]
  activeConversationId: string | null
  loading: boolean
  error: string | null
  search: string
  status: string | undefined
  statuses: string[]
  onSearchChange: (value: string) => void
  onStatusChange: (value: string) => void
  onClear: () => void
  onOpen: (conversationId: string) => void
  onDeleteRequest: (conversation: ConversationListItem) => void
  onBlockRequest: (conversation: ConversationListItem) => void
  onApproveRequest: (conversation: ConversationListItem) => void
  inboxMode: InboxMode
  onInboxModeChange: (mode: InboxMode) => void
  moderationByConversation: Map<string, ModerationStatus>
  actionLoading: boolean
  onContextMenuStateChange: (isOpen: boolean) => void
  isFullscreen?: boolean
  onToggleFullscreen?: () => void
}) {
  const notify=useToast()
  useEffect(()=>{if(error)notify(error,`list:${error}`)},[error,notify])
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null)
  const [filterMenuOpen, setFilterMenuOpen] = useState(false)
  useEffect(() => { onContextMenuStateChange(!!contextMenu || filterMenuOpen) }, [contextMenu, filterMenuOpen, onContextMenuStateChange])
  const menuRef = useRef<HTMLDivElement>(null)
  const rowButtonRef = useRef<HTMLButtonElement>(null)
  const contextMenuId = "conversation-context-menu"

  const closeContextMenu = (restoreFocus = true) => {
    setContextMenu(null)
    if (restoreFocus) window.requestAnimationFrame(() => rowButtonRef.current?.focus())
  }

  const openContextMenu = (conversation: ConversationListItem, x: number, y: number) => {
    setContextMenu({ conversation, x, y })
  }

  useLayoutEffect(() => {
    if (!contextMenu || !menuRef.current) return
    const bounds = menuRef.current.getBoundingClientRect()
    const left = Math.max(8, Math.min(contextMenu.x, window.innerWidth - bounds.width - 8))
    const top = Math.max(8, Math.min(contextMenu.y, window.innerHeight - bounds.height - 8))
    menuRef.current.style.left = `${left}px`
    menuRef.current.style.top = `${top}px`
    menuRef.current.querySelector<HTMLElement>('[role="menuitem"]')?.focus()
  }, [contextMenu])

  useEffect(() => {
    if (!contextMenu) return

    const closeOnPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !menuRef.current?.contains(event.target)) closeContextMenu(false)
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault()
        event.stopPropagation()
        closeContextMenu()
      }
    }
    const closeOnScroll = () => closeContextMenu(false)

    document.addEventListener("pointerdown", closeOnPointerDown)
    document.addEventListener("keydown", closeOnEscape)
    window.addEventListener("scroll", closeOnScroll, true)
    window.addEventListener("resize", closeOnScroll)
    return () => {
      document.removeEventListener("pointerdown", closeOnPointerDown)
      document.removeEventListener("keydown", closeOnEscape)
      window.removeEventListener("scroll", closeOnScroll, true)
      window.removeEventListener("resize", closeOnScroll)
    }
  }, [contextMenu])

  return (
    <section className={isFullscreen
      ? 'fixed inset-0 z-[70] flex h-[100dvh] w-screen flex-col overflow-hidden bg-chat-surface'
      : 'flex h-[calc(100dvh-130px)] min-h-[620px] w-full flex-col overflow-hidden rounded-[28px] border border-chat-edge bg-chat-surface shadow-md dark:shadow-[0_28px_70px_rgba(3,7,18,0.28)] lg:h-195 lg:min-w-75 lg:max-w-sm'}>
      <div className="border-b border-chat-edge bg-chat-toolbar px-4 py-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-chat-muted">Inbox</p>
            <h2 tabIndex={-1} data-conversation-list-heading className="mt-1 text-base font-semibold text-chat-ink outline-none sm:text-lg">Conversaciones</h2>
          </div>
          <div className="flex items-center gap-2">
            <InboxFilters mode={inboxMode} status={status} statuses={statuses} onModeChange={onInboxModeChange} onStatusChange={onStatusChange} onClear={onClear} onMenuStateChange={setFilterMenuOpen} />
            <button
              type="button"
              onClick={onToggleFullscreen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-chat-surface text-chat-secondary transition hover:bg-chat-hover hover:text-chat-ink"
              aria-label={isFullscreen ? 'Reducir inbox' : 'Agrandar inbox'}
              title={isFullscreen ? 'Reducir inbox' : 'Agrandar inbox'}
            >
              <FullscreenIcon active={isFullscreen} />
            </button>
          </div>
        </div>
      </div>

      <div className="border-b border-chat-edge px-4 py-4">
        <label className="relative block">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-chat-muted">
            <SearchIcon />
          </span>
          <input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Buscar por nombre, teléfono o etapa"
            className="h-11 w-full rounded-full border border-chat-input-edge bg-chat-input pl-11 pr-4 text-sm text-chat-ink outline-none transition placeholder:text-chat-muted focus:border-chat-accent"
            type="search"
          />
        </label>

        <div className="mt-3 flex items-center justify-between text-xs text-chat-muted">
          <span>{inboxLabels[inboxMode]} · {rows.length}{status ? ` · ${formatLabel(status)}` : ''}</span>
          {inboxMode !== 'ALL' || status || search ? <button type="button" onClick={onClear} className="rounded px-2 py-1 text-chat-accent hover:bg-chat-pill">Limpiar filtros</button> : null}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto chat-scrollbar pb-20">
        {error ? <p role="alert" className="p-6 text-sm text-danger-ink">No se pudo actualizar el inbox. {error}</p> : null}
        {loading ? (
          <div className="grid min-h-[420px] place-items-center">
            <Loader />
          </div>
        ) : null}



        {!loading && !error && rows.length === 0 ? (
          <div className="p-6 text-sm text-chat-muted">No hay conversaciones que coincidan con el filtro actual.</div>
        ) : null}

        {!loading && !error
          ? rows.map((conversation) => {
              const isActive = conversation.id === activeConversationId
              const moderation = moderationByConversation.get(conversation.id) ?? 'PROSPECT'
              const rowBackground = moderation === 'BLOCKED' ? 'bg-rose-500/15 hover:bg-rose-500/20' : moderation === 'REVIEW' ? 'bg-amber-500/15 hover:bg-amber-500/20' : 'hover:bg-chat-highlight'

              return (
                <div
                  key={conversation.id}
                  data-moderation={moderation}
                  className={`group flex items-stretch border-b border-chat-edge pr-2 transition ${rowBackground} ${isActive ? 'ring-1 ring-inset ring-chat-accent' : ''}`}
                  onContextMenu={(event) => {
                    event.preventDefault()
                    rowButtonRef.current = event.currentTarget.querySelector("[data-conversation-row]")
                    openContextMenu(conversation, event.clientX, event.clientY)
                  }}
                  onKeyDown={(event) => {
                    if (event.currentTarget !== event.target || event.key !== "ContextMenu" && !(event.shiftKey && event.key === "F10")) return
                    event.preventDefault()
                    rowButtonRef.current = event.currentTarget.querySelector("[data-conversation-row]")
                    const bounds = event.currentTarget.getBoundingClientRect()
                    openContextMenu(conversation, bounds.left, bounds.bottom)
                  }}
                >
                  <button
                    type="button"
                    data-conversation-row
                    data-conversation-id={conversation.id}
                    onClick={() => onOpen(conversation.id)}
                    onKeyDown={(event) => {
                      if (event.key !== "ContextMenu" && !(event.shiftKey && event.key === "F10")) return
                      event.preventDefault()
                      rowButtonRef.current = event.currentTarget
                      const bounds = event.currentTarget.getBoundingClientRect()
                      openContextMenu(conversation, bounds.left, bounds.bottom)
                    }}
                    aria-haspopup="menu"
                    aria-expanded={contextMenu?.conversation.id === conversation.id}
                    aria-controls={contextMenuId}
                    aria-current={isActive ? 'true' : undefined}
                    className="flex min-w-0 flex-1 items-start gap-3 py-4 pl-4 pr-2 text-left"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-chat-hover text-sm font-semibold text-chat-ink">
                      {conversation.displayName.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <p className="truncate text-sm font-semibold text-chat-ink">{conversation.displayName}</p>
                        <span className="shrink-0 text-[11px] text-chat-muted">{formatShortDate(conversation.updatedAt)}</span>
                      </div>
                      <p className="mt-1 truncate text-xs text-chat-muted">{conversation.contactWaId || formatLabel(conversation.provider)}</p>
                      <div className="mt-2 flex flex-wrap gap-2 text-[11px]">
                        <Badge size="sm" color={moderation === 'BLOCKED' ? 'error' : moderation === 'REVIEW' ? 'warning' : 'light'}>{moderationLabels[moderation]}</Badge>
                        <span className="rounded-full bg-chat-pill px-2 py-1 text-chat-accent">{formatLabel(conversation.stage)}</span>
                        <span className="rounded-full bg-chat-pill px-2 py-1 text-chat-secondary">{formatLabel(conversation.status)}</span>
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    data-context-menu-trigger
                    aria-label={`Más opciones para ${conversation.displayName}`}
                    aria-haspopup="menu"
                    aria-expanded={contextMenu?.conversation.id === conversation.id}
                    onClick={(event) => {
                      rowButtonRef.current = event.currentTarget
                      if (contextMenu?.conversation.id === conversation.id) closeContextMenu(false)
                      else openContextMenu(conversation, event.currentTarget.getBoundingClientRect().right, event.currentTarget.getBoundingClientRect().bottom)
                    }}
                    className="my-auto inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-chat-secondary transition hover:bg-chat-hover hover:text-chat-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-chat-accent"
                  >
                    <MoreIcon />
                  </button>
                </div>
              )
            })
          : null}
      </div>
      {contextMenu ? createPortal(
        <div
          ref={menuRef}
          id={contextMenuId}
          role="menu"
          aria-label={`Opciones para ${contextMenu.conversation.displayName}`}
          className="fixed z-[99990] min-w-60 rounded-xl border border-chat-edge-strong bg-chat-menu p-1.5 shadow-xl dark:shadow-[0_14px_36px_rgba(0,0,0,0.48)]"
          style={{ left: contextMenu.x, top: contextMenu.y }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.preventDefault()
              event.stopPropagation()
              closeContextMenu()
            } else if (event.key === "Tab") {
              event.preventDefault()
              closeContextMenu()
            }
          }}
        >
          {moderationByConversation.get(contextMenu.conversation.id) === 'REVIEW' && <button type="button" role="menuitem" disabled={actionLoading} className="w-full rounded-lg px-3 py-2.5 text-left text-sm text-chat-secondary hover:bg-chat-hover disabled:opacity-50" onClick={() => {const selected=contextMenu.conversation; closeContextMenu(false); onApproveRequest(selected)}}>Autorizar como prospecto</button>}
          <button type="button" role="menuitem" disabled={actionLoading} className="w-full rounded-lg px-3 py-2.5 text-left text-sm text-chat-secondary hover:bg-chat-hover disabled:opacity-50" onClick={()=>{const selected=contextMenu.conversation;closeContextMenu(false);onBlockRequest(selected)}}>{moderationByConversation.get(contextMenu.conversation.id) === 'BLOCKED'?'Desbloquear IA':'Bloquear IA'}</button>
          <button
            type="button"
            role="menuitem"
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-danger-ink transition hover:bg-rose-500/10 hover:text-danger-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-danger-ink"
            onClick={() => {
              const selected = contextMenu.conversation
              closeContextMenu(false)
              onDeleteRequest(selected)
            }}
          >
            <TrashIcon />
            <span>Eliminar conversación y contacto</span>
          </button>
        </div>,
        document.body,
      ) : null}
    </section>
  )
}
