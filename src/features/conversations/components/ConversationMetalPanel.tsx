import Badge from "../../../shared/ui/badge/Badge";
import { formatDateTime } from "../../../shared/utils/formatDateTime";
import { formatLabel } from "../../../shared/utils/formatLabel";
import { statusColor } from "../../../shared/utils/statusColor";
import type { ConversationDetail } from "../types";

export function ConversationMetaPanel({ conversation }: { conversation: ConversationDetail | null }) {
  return (
    <aside className="space-y-4">
      <div className="rounded-[28px] border border-edge bg-surface p-6 shadow-[0_18px_50px_rgba(15,23,42,0.08)]">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ink-muted">Ficha del lead</p>
        {conversation ? (
          <>
            <div className="mt-5 flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emphasis text-sm font-semibold text-on-emphasis">
                {conversation.displayName.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0">
                <h3 className="truncate text-lg font-semibold text-ink">{conversation.displayName}</h3>
                <p className="truncate text-sm text-ink-muted">{conversation.contactPhone || 'Sin teléfono confirmado'}</p>
              </div>
            </div>

            <dl className="mt-6 space-y-4">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">Estado</dt>
                <dd className="mt-2">
                  <Badge size="sm" color={statusColor(conversation.status)}>
                    {formatLabel(conversation.status)}
                  </Badge>
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">Etapa</dt>
                <dd className="mt-2 text-sm text-ink-secondary">{formatLabel(conversation.stage)}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">Proveedor</dt>
                <dd className="mt-2 text-sm text-ink-secondary">{formatLabel(conversation.provider)}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">Creada</dt>
                <dd className="mt-2 text-sm text-ink-secondary">{formatDateTime(conversation.createdAt)}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">Última actividad</dt>
                <dd className="mt-2 text-sm text-ink-secondary">{formatDateTime(conversation.updatedAt)}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">Mensajes</dt>
                <dd className="mt-2 text-sm text-ink-secondary">{conversation.messages.length}</dd>
              </div>
            </dl>
          </>
        ) : (
          <p className="mt-5 text-sm leading-6 text-ink-muted">
            Elige una conversación para ver los datos principales del lead y su contexto operativo.
          </p>
        )}
      </div>

      <div className="rounded-[28px] border border-success-edge bg-success-surface p-6 shadow-[0_18px_50px_rgba(15,23,42,0.06)]">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-success-ink">Siguiente integración</p>
        <h3 className="mt-3 text-lg font-semibold text-ink">Respuesta humana desde el panel</h3>
        <p className="mt-3 text-sm leading-6 text-ink-secondary">
          Esta vista ya quedó estructurada para leer mensajes y seleccionar leads. El siguiente paso natural en backend es exponer un endpoint para enviar mensajes OUT por la misma cuenta de WhatsApp Business conectada a Meta.
        </p>
      </div>
    </aside>
  )
}