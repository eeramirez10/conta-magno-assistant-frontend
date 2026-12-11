import { useToast } from '../../../shared/notifications/toastContext'
import { useChatCapabilities } from '../hooks/useChatCapabilities'
import { AttachmentPicker, ChatStatus, ConversationMenu, MediaCard } from "./ChatCapabilities"
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react"
import { Loader } from "../../../shared/components/Loader"
import { MessageIcon } from "../../../shared/components/MessageIcon"
import { SendIcon } from "../../../shared/components/SendIcon"
import { formatDayLabel } from "../../../shared/utils/formatDayLable"
import { formatLabel } from "../../../shared/utils/formatLabel"
import { isSameDay } from "../../../shared/utils/isSameDay"
import type { ConversationDetail } from "../types"
import { MessageBubble } from "./MessageBubble"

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

export function ConversationChatPanel({
  conversation,
  loading,
  error,
  actionLoading,
  actionError,
  showBackButton = false,
  isFullscreen = false,
  onBack,
  onToggleFullscreen,
  onTakeControl,
  onReleaseControl,
  onSendMessage,
  onPolicyChanged,
}: {
  conversation: ConversationDetail | null
  loading: boolean
  error: string | null
  actionLoading: boolean
  actionError: string | null
  showBackButton?: boolean
  isFullscreen?: boolean
  onBack?: () => void
  onToggleFullscreen?: () => void
  onTakeControl: () => Promise<void>
  onReleaseControl: () => Promise<void>
  onSendMessage: (text: string) => Promise<void>
  onPolicyChanged: () => Promise<void>
}) {
  const notify=useToast()
  useEffect(()=>{if(error)notify(error,`detail:${conversation?.id}:${error}`)},[error,conversation?.id,notify])
  useEffect(()=>{if(actionError)notify(actionError)},[actionError,notify])
  const capabilities = useChatCapabilities(conversation?.id)
  const [messageText, setMessageText] = useState("")
  const hasHumanControl = conversation?.stage === "PENDING_HUMAN" && !!capabilities.data?.control && Date.parse(capabilities.data.control.expiresAt) > capabilities.now


  const messagesContainerRef = useRef<HTMLDivElement>(null)
  const messagesContentRef = useRef<HTMLDivElement>(null)
  const followLatest = useRef(true)
  const displayedConversation = useRef<string | undefined>(undefined)
  const conversationId = conversation?.id
  const lastMessageId = conversation?.messages.at(-1)?.id

  useLayoutEffect(() => {
    if (!conversationId) { displayedConversation.current = undefined; followLatest.current = true; return }
    if (loading) return
    const container = messagesContainerRef.current
    if (!container) return
    if (displayedConversation.current !== conversationId) {
      displayedConversation.current = conversationId
      followLatest.current = true
    }
    if (followLatest.current) container.scrollTop = container.scrollHeight
  }, [loading, conversationId, lastMessageId])

  useEffect(() => {
    const container = messagesContainerRef.current
    const content = messagesContentRef.current
    if (loading || !container || !content) return
    // Attachments and viewport changes can resize content after message rendering.
    const observer = new ResizeObserver(() => {
      if (followLatest.current) container.scrollTop = container.scrollHeight
    })
    observer.observe(content)
    observer.observe(container)
    return () => observer.disconnect()
  }, [loading, conversationId])

  const handleScroll = () => {
    const container = messagesContainerRef.current
    if (container) followLatest.current = container.scrollHeight - container.clientHeight - container.scrollTop <= 80
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const text = messageText.trim()
    if (!text || !hasHumanControl || actionLoading) return

    try {
      await onSendMessage(text)
      await capabilities.refresh()
      setMessageText("")
    } catch {
      // The action error is shown by the toast effect.
    }
  }

  return (
    <section className={isFullscreen
      ? '@container fixed inset-0 z-[70] flex h-[100dvh] min-w-0 flex-col overflow-hidden bg-chat-canvas'
      : '@container flex h-[calc(100dvh-130px)] min-h-155 w-full min-w-0 flex-col overflow-hidden rounded-[28px] border border-chat-edge bg-chat-canvas shadow-md dark:shadow-[0_28px_70px_rgba(3,7,18,0.3)] lg:h-195'}>
      {conversation ? (
        <div className="relative flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-b border-chat-edge bg-chat-toolbar px-3 py-3 @xl:px-6 @xl:py-4">
          <div className="flex min-w-0 flex-[1_1_12rem] items-center gap-2 @xl:gap-4">
            {showBackButton ? (
              <button
                type="button"
                onClick={onBack}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-chat-surface text-lg font-semibold text-chat-ink transition hover:bg-chat-hover lg:hidden"
                aria-label="Volver a conversaciones"
              >
                ←
              </button>
            ) : null}
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-chat-hover text-sm font-semibold text-chat-ink">
              {conversation.displayName.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-chat-ink">{conversation.displayName}</p>
              <p className="truncate text-xs text-chat-muted">
                {conversation.contactWaId || 'Sin número de WhatsApp'} · {formatLabel(conversation.provider)}
              </p>
            </div>
          </div>

          <div className="ml-auto flex min-w-0 flex-wrap items-center justify-end gap-2">
            <ConversationMenu key={conversation.id} id={conversation.id} capabilities={capabilities.data} refresh={capabilities.refresh} setError={capabilities.setError} onPolicyChanged={onPolicyChanged} />
            <div className="hidden items-center gap-2 @2xl:flex">
              <span className="rounded-full bg-chat-pill px-3 py-1 text-xs text-chat-accent">{hasHumanControl ? `Atiende operador · ${Math.floor(Math.max(0,Math.ceil((Date.parse(capabilities.data!.control!.expiresAt)-capabilities.now)/1000))/60)}:${String(Math.max(0,Math.ceil((Date.parse(capabilities.data!.control!.expiresAt)-capabilities.now)/1000))%60).padStart(2,"0")}` : formatLabel(conversation.stage)}</span>
              <span className="rounded-full bg-chat-pill px-3 py-1 text-xs text-chat-secondary">{formatLabel(conversation.status)}</span>
            </div>
            <button
              type="button"
              disabled={actionLoading}
              onClick={() => {
                void (hasHumanControl ? onReleaseControl() : onTakeControl()).then(() => capabilities.refresh()).catch(() => undefined)
              }}
              className="rounded-full bg-chat-action px-3 py-2 text-xs font-semibold text-chat-on-action transition hover:bg-chat-action-hover disabled:cursor-not-allowed disabled:opacity-50 sm:px-4"
            >
              {actionLoading
                ? "Procesando..."
                : hasHumanControl
                  ? "Liberar control"
                  : "Tomar control"}
            </button>
            <button
              type="button"
              onClick={onToggleFullscreen}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-chat-surface text-chat-secondary transition hover:bg-chat-hover hover:text-chat-ink"
              aria-label={isFullscreen ? 'Reducir chat' : 'Agrandar chat'}
              title={isFullscreen ? 'Reducir chat' : 'Agrandar chat'}
            >
              <FullscreenIcon active={isFullscreen} />
            </button>
          </div>
        </div>
      ) : (
        <div className="border-b border-chat-edge bg-chat-toolbar px-6 py-4">
          <p className="text-sm text-chat-muted">Centro de mensajes</p>
        </div>
      )}

      <div ref={messagesContainerRef} onScroll={handleScroll} className="min-h-0 min-w-0 flex-1 overflow-y-auto chat-scrollbar chat-wallpaper px-3 py-6 @xl:px-5">
        {loading ? (
          <div className="grid h-full min-h-[420px] place-items-center">
            <Loader />
          </div>
        ) : null}



        {!loading && !error && !conversation ? (
          <div className="grid h-full min-h-[420px] place-items-center">
            <div className="max-w-sm text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-chat-pill text-chat-accent">
                <MessageIcon />
              </div>
              <h3 className="mt-6 text-xl font-semibold text-chat-ink">Selecciona una conversación</h3>
              <p className="mt-3 text-sm leading-6 text-chat-muted">
                La vista ya quedó lista para leer contexto, revisar la etapa del lead y preparar la futura respuesta humana desde el panel.
              </p>
            </div>
          </div>
        ) : null}

        {!loading && !error && conversation ? (
          <div ref={messagesContentRef} className="space-y-4">
            {conversation.messages.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-chat-edge bg-chat-pill px-5 py-4 text-sm text-chat-muted">
                Esta conversación todavía no tiene mensajes registrados.
              </div>
            ) : null}

            {conversation.messages.map((message, index) => {
              const previousMessage = conversation.messages[index - 1]
              const showDateDivider = !previousMessage || !isSameDay(previousMessage.createdAt, message.createdAt)

              return (
                <div key={message.id} className="space-y-3">
                  {showDateDivider ? (
                    <div className="flex justify-center">
                      <span className="rounded-full bg-chat-highlight px-3 py-1 text-[11px] font-medium uppercase tracking-[0.16em] text-chat-secondary">
                        {formatDayLabel(message.createdAt)}
                      </span>
                    </div>
                  ) : null}
                  <MessageBubble message={message} />
                  {capabilities.data?.attachments.filter(a => a.messageId === message.id).map(a => <MediaCard key={a.id} attachment={a} onChanged={capabilities.refresh} />)}
                </div>
              )
            })}
          </div>
        ) : null}
      </div>

      <div className="shrink-0 border-t border-chat-edge bg-chat-toolbar px-2 py-3 @xl:px-5 @xl:py-4">
        <form className="rounded-[24px] bg-chat-surface p-2 sm:p-4" onSubmit={handleSubmit}>
          <div className="relative flex items-center gap-2 sm:gap-3">
            {conversation && <AttachmentPicker key={conversation.id} caption={messageText} onFilesSent={()=>setMessageText("")} disabled={!hasHumanControl || actionLoading || conversation.provider!=="META"} id={conversation.id} capabilities={capabilities.data} refresh={capabilities.refresh} setError={capabilities.setError} />}
            <div className="min-w-0 flex-1">
              <input
                value={messageText}
                onChange={(event) => { setMessageText(event.target.value); capabilities.activity() }}
                disabled={!hasHumanControl || actionLoading}
                className="h-12 w-full rounded-full border border-chat-input-edge bg-chat-input px-3 text-sm text-chat-secondary outline-none placeholder:text-chat-muted focus:border-chat-accent sm:px-5"
                placeholder={
                  hasHumanControl
                    ? "Escribe un mensaje"
                    : "Toma el control para responder"
                }
                type="text"
                maxLength={4000}
              />
            </div>
            <button
              type="submit"
              disabled={!hasHumanControl || actionLoading || messageText.trim().length === 0}
              className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-chat-action text-chat-on-action transition hover:bg-chat-action-hover disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Enviar mensaje"
            >
              <SendIcon />
            </button>
          </div>
          {(
            <p className="mt-3 text-xs leading-5 text-chat-muted">
              {hasHumanControl
                ? "Control humano activo. El asistente no responderá mientras mantengas el control."
                : capabilities.data?.policy.decision === 'BLOCKED' ? 'IA bloqueada. Puedes tomar el control para responder manualmente.' : capabilities.data?.policy.decision === 'REVIEW' ? 'IA detenida hasta autorizar al prospecto.' : "El asistente tiene el control de esta conversación."}
            </p>
          )}
          <ChatStatus capabilities={capabilities.data} error={capabilities.error} />
        </form>
      </div>
    </section>
  )
}
