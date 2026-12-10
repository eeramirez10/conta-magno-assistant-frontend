import type { ConversationListItem } from '../types'
import Badge from '../../../shared/ui/badge/Badge'
import { Loader } from '../../../shared/components/Loader'
import { Table, TableBody, TableCell, TableHeader, TableRow } from '../../../shared/ui/table'
import { formatLabel } from '../../../shared/utils/formatLabel'
import { formatDateTime } from '../../../shared/utils/formatDateTime'

type Props = {
  rows: ConversationListItem[]
  activeConversationId?: string | null
  loading: boolean
  error: string | null
  onRowClick: (conversationId: string) => void
}





function resolveStatusColor(status: string): 'success' | 'warning' | 'error' | 'info' | 'dark' {
  if (status === 'OPEN') return 'success'
  if (status === 'CLOSED') return 'error'
  if (status === 'COMPLETED') return 'info'
  if (status === 'PENDING_HUMAN') return 'warning'
  return 'dark'
}

export function ConversationsTable({
  rows,
  activeConversationId,
  loading,
  error,
  onRowClick,
}: Props) {
  return (
    <div className="relative overflow-hidden rounded-[24px] border border-edge bg-surface shadow-[0_18px_50px_rgba(15,23,42,0.08)]">
      <div className="max-w-full max-h-120  overflow-auto">
        <Table>
          <TableHeader className="sticky top-0 z-10 border-b border-edge bg-surface-muted">
            <TableRow>
              <TableCell isHeader className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">
                Contacto
              </TableCell>
              <TableCell isHeader className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">
                Teléfono
              </TableCell>
              <TableCell isHeader className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">
                Proveedor
              </TableCell>
              <TableCell isHeader className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">
                Estado
              </TableCell>
              <TableCell isHeader className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">
                Etapa
              </TableCell>
              <TableCell isHeader className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">
                Última actividad
              </TableCell>
            </TableRow>
          </TableHeader>

          <TableBody className="divide-y divide-edge ">
            {rows.map((row) => {
              const isActive = row.id === activeConversationId

              return (
                <TableRow
                  key={row.id}
                  onClick={() => onRowClick(row.id)}
                  className={isActive ? 'cursor-pointer bg-success-surface' : 'cursor-pointer transition hover:bg-surface-muted'}
                >
                  <TableCell className="px-5 py-4 text-left">
                    <div>
                      <p className="text-sm font-semibold text-ink">{row.displayName}</p>
                      <p className="text-xs text-ink-muted">{row.contactName || 'Lead capturado por WhatsApp'}</p>
                    </div>
                  </TableCell>
                  <TableCell className="px-5 py-4 text-sm text-ink-secondary">{row.contactPhone || '-'}</TableCell>
                  <TableCell className="px-5 py-4 text-sm text-ink-secondary">{formatLabel(row.provider)}</TableCell>
                  <TableCell className="px-5 py-4 text-sm text-ink-secondary">
                    <Badge size="sm" color={resolveStatusColor(row.status)}>
                      {formatLabel(row.status)}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-5 py-4 text-sm text-ink-secondary">{formatLabel(row.stage)}</TableCell>
                  <TableCell className="px-5 py-4 text-sm text-ink-secondary">{formatDateTime(row.updatedAt)}</TableCell>
                </TableRow>
              )
            })}

            {!loading && !error && rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="px-5 py-10 text-center text-sm text-ink-muted">
                  No hay conversaciones para mostrar.
                </TableCell>
              </TableRow>
            ) : null}

            {!loading && error ? (
              <TableRow>
                <TableCell colSpan={6} className="px-5 py-10 text-center text-sm text-danger-ink">
                  {error}
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </div>

      {loading ? (
        <div className="absolute inset-0 grid place-items-center bg-surface/80 backdrop-blur-sm">
          <Loader />
        </div>
      ) : null}
    </div>
  )
}
