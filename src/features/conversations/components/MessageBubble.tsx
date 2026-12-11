import { formatTime } from "../../../shared/utils/formatTime"
import type { ConversationMessage } from "../types"
import { BubbleTail } from "./BubbleTail"

export function MessageBubble({ message }: { message: ConversationMessage }) {
  const outgoing = message.direction === 'OUT'

  return (
    <div className={outgoing ? 'flex justify-end' : 'flex justify-start'}>
      <div className={outgoing ? 'flex min-w-0 max-w-[82%] items-start gap-0' : 'flex min-w-0 max-w-[82%] flex-row-reverse items-start gap-0'}>
        <BubbleTail outgoing={outgoing} />
        <div className={outgoing ? 'min-w-0 rounded-[18px] rounded-tr-sm bg-chat-outgoing px-4 py-3 text-chat-outgoing-ink shadow-sm dark:shadow-[0_10px_24px_rgba(0,0,0,0.18)]' : 'min-w-0 rounded-[18px] rounded-tl-sm bg-chat-incoming px-4 py-3 text-chat-ink shadow-sm dark:shadow-[0_10px_24px_rgba(0,0,0,0.18)]'}>
          <p className="whitespace-pre-wrap wrap-anywhere text-sm leading-6">{message.text}</p>
          <div className={`mt-2 flex justify-end text-[11px] ${outgoing ? 'text-chat-outgoing-time' : 'text-chat-muted'}`}>{formatTime(message.createdAt)}</div>
        </div>
      </div>
    </div>
  )
}
