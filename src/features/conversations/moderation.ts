export type PolicyDecision = 'AUTO' | 'APPROVED' | 'REVIEW' | 'BLOCKED'
export type ModerationStatus = 'PROSPECT' | 'REVIEW' | 'BLOCKED'
export type InboxMode = 'ALL' | ModerationStatus
export type ChatPolicy = { waId: string; decision: PolicyDecision; reason: string | null }

export function moderationStatus(decision?: PolicyDecision): ModerationStatus {
  return decision === 'BLOCKED' || decision === 'REVIEW' ? decision : 'PROSPECT'
}

export const moderationLabels: Record<ModerationStatus, string> = {
  PROSPECT: 'Prospecto',
  REVIEW: 'Por revisar',
  BLOCKED: 'Bloqueado',
}

export const inboxLabels: Record<InboxMode, string> = {
  ALL: 'Todas',
  PROSPECT: 'Prospectos',
  REVIEW: 'Por revisar',
  BLOCKED: 'Bloqueados',
}
