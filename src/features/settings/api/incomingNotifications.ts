import { httpGet, httpPatchJson, httpPostJson } from '../../../shared/api/httpClient'

export type NotificationType = 'newProspect' | 'firstMessage' | 'accountantRequest'

export type NotificationRecipient = Record<NotificationType, boolean> & { phone: string }

export type IncomingNotificationSettings = {
  recipients: NotificationRecipient[]
}

export type IncomingNotificationSettingsResponse = {
  data: IncomingNotificationSettings
  templatesAvailable: Record<NotificationType, boolean>
}

export type NotificationTestResult = {
  recipient: string
  accepted: boolean
  error?: string
}

const endpoint = '/api/settings/incoming-notifications'

export function getIncomingNotificationSettings() {
  return httpGet<IncomingNotificationSettingsResponse>(endpoint)
}

export function saveIncomingNotificationSettings(settings: IncomingNotificationSettings) {
  return httpPatchJson<IncomingNotificationSettingsResponse, IncomingNotificationSettings>(endpoint, settings)
}

export function testIncomingNotificationSettings(type: NotificationType) {
  return httpPostJson<{ results: NotificationTestResult[] }, { type: NotificationType }>(`${endpoint}/test`, { type })
}
