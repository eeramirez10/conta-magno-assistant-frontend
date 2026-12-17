import { useEffect, useState, type FormEvent } from 'react'
import {
  getIncomingNotificationSettings,
  saveIncomingNotificationSettings,
  testIncomingNotificationSettings,
  type IncomingNotificationSettingsResponse,
  type NotificationRecipient,
  type NotificationTestResult,
  type NotificationType,
} from '../features/settings/api/incomingNotifications'
import Button from '../shared/ui/button/Button'

const notificationTypes = ['newProspect', 'firstMessage', 'accountantRequest'] as const
const labels: Record<NotificationType, string> = {
  newProspect: 'Nuevo prospecto',
  firstMessage: 'Primer mensaje',
  accountantRequest: 'Solicitar un contador',
}
const recipientLimit = 10

export function SettingsPage() {
  const [recipients, setRecipients] = useState<NotificationRecipient[] | null>(null)
  const [saved, setSaved] = useState<IncomingNotificationSettingsResponse | null>(null)
  const [phone, setPhone] = useState('')
  const [testType, setTestType] = useState<NotificationType>('firstMessage')
  const [loading, setLoading] = useState(true)
  const [action, setAction] = useState<'save' | 'test' | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [testResults, setTestResults] = useState<NotificationTestResult[]>([])
  const [loadVersion, setLoadVersion] = useState(0)

  useEffect(() => {
    let active = true
    getIncomingNotificationSettings()
      .then((response) => {
        if (!active) return
        setRecipients(response.data.recipients)
        setSaved(response)
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : 'No se pudieron cargar los números')
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [loadVersion])

  const dirty = recipients !== null && JSON.stringify(recipients) !== JSON.stringify(saved?.data.recipients)
  const busy = action !== null
  const canTest = saved?.templatesAvailable[testType] && saved.data.recipients.some(item => item[testType])

  function clearFeedback() {
    setError(null)
    setNotice(null)
    setTestResults([])
  }

  function addRecipient() {
    if (!recipients || recipients.length >= recipientLimit || !phone.trim()) return
    clearFeedback()
    const digits = phone.replace(/\D/g, '').replace(/^00/, '').replace(/^521([0-9]{10})$/, '52$1')
    if (!/^\+?[\d\s().-]+$/.test(phone.trim()) || !/^[1-9]\d{7,14}$/.test(digits)) {
      setError('Escribe un número con código de país y entre 8 y 15 dígitos')
      return
    }
    if (recipients.some(item => item.phone === digits)) {
      setError('Este número ya está en la lista')
      return
    }
    setRecipients([...recipients, { phone: digits, newProspect: false, firstMessage: true, accountantRequest: true }])
    setPhone('')
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!recipients || recipients.length > recipientLimit || busy || !dirty) return
    setAction('save')
    clearFeedback()
    try {
      const response = await saveIncomingNotificationSettings({ recipients })
      setRecipients(response.data.recipients)
      setSaved(response)
      setNotice('Preferencias guardadas.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudieron guardar las preferencias')
    } finally {
      setAction(null)
    }
  }

  async function sendTest() {
    if (busy || dirty || !canTest) return
    setAction('test')
    clearFeedback()
    try {
      const response = await testIncomingNotificationSettings(testType)
      setTestResults(response.results)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo enviar la prueba')
    } finally {
      setAction(null)
    }
  }

  return (
    <section className="min-w-0 rounded-[28px] border border-edge bg-surface p-5 shadow-[0_18px_50px_rgba(15,23,42,0.08)] sm:p-8">
      <h1 className="text-2xl font-semibold text-ink">Notificaciones por WhatsApp</h1>
      <p className="mt-4 max-w-2xl text-sm leading-6 text-ink-secondary">
        Activa <strong>Nuevo prospecto</strong> para avisar cuando se complete la calificación.
        Activa <strong>Primer mensaje</strong> para avisar al inicio de cada ciclo de un contacto.
        Activa <strong>Solicitar un contador</strong> para avisar cuando el cliente pida o acepte atención humana.
      </p>
      {loading && <p role="status" className="mt-6 text-sm text-ink-muted">Cargando números…</p>}
      {error && <p role="alert" className="mt-6 rounded-xl bg-danger-surface p-4 text-sm text-danger-ink">{error}</p>}
      {!loading && recipients === null && <Button className="mt-4" variant="outline" onClick={() => { setLoading(true); setError(null); setLoadVersion((value) => value + 1) }}>Volver a intentar</Button>}
      {recipients && (
        <form onSubmit={save} className="mt-8 max-w-3xl space-y-6">
          <div>
            <label htmlFor="notification-phone" className="text-sm font-medium text-ink">Número de WhatsApp</label>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <input id="notification-phone" type="tel" value={phone} disabled={busy || recipients.length >= recipientLimit}
                onChange={event => setPhone(event.target.value)}
                onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); if (!busy) addRecipient() } }}
                placeholder="+525512345678" aria-describedby="recipients-help"
                className="w-56 max-w-full rounded-xl border border-edge-strong bg-surface px-4 py-2.5 text-sm text-ink outline-none focus:border-focus focus:ring-2 focus:ring-focus/20 disabled:bg-surface-muted" />
              <Button type="button" variant="outline" onClick={addRecipient} disabled={busy || recipients.length >= recipientLimit || !phone.trim()}>Agregar número</Button>
            </div>
            <p id="recipients-help" className="mt-2 text-xs leading-5 text-ink-muted">Hasta 10 destinatarios. En México usa +52 seguido de los 10 dígitos.</p>
          </div>
          {recipients.length > 0 && <ul aria-label="Números destinatarios" className="divide-y divide-edge rounded-xl border border-edge">
            {recipients.map(recipient => (
              <li key={recipient.phone} className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3 p-3 sm:px-4">
                <span className="text-sm font-medium tabular-nums text-ink">+{recipient.phone}</span>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                  {notificationTypes.map(type => (
                    <label key={type} className="inline-flex cursor-pointer items-center gap-2 text-sm text-ink-secondary">
                      <input type="checkbox" role="switch" checked={recipient[type] ?? (type === 'accountantRequest')} disabled={busy}
                        aria-label={`${labels[type]} para +${recipient.phone}`}
                        onChange={event => {
                          const checked = event.target.checked
                          clearFeedback()
                          setRecipients(recipients.map(item => item.phone === recipient.phone ? { ...item, [type]: checked } : item))
                        }}
                        className="peer sr-only" />
                      <span aria-hidden="true" className="relative h-5 w-9 shrink-0 rounded-full border border-edge-strong bg-surface-muted after:absolute after:inset-y-0.5 after:left-0.5 after:w-3.5 after:rounded-full after:bg-ink-muted after:transition-transform peer-checked:border-chat-action peer-checked:bg-chat-action peer-checked:after:translate-x-4 peer-checked:after:bg-chat-on-action peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus peer-disabled:opacity-50" />
                      {labels[type]}
                    </label>
                  ))}
                  <button type="button" disabled={busy} aria-label={`Quitar +${recipient.phone}`}
                    className="rounded-md px-2 py-1 text-sm text-danger-ink hover:bg-danger-surface focus-visible:outline-2 focus-visible:outline-focus disabled:opacity-50"
                    onClick={() => {
                      clearFeedback()
                      setRecipients(recipients.filter(item => item.phone !== recipient.phone))
                    }}>Quitar</button>
                </div>
              </li>
            ))}
          </ul>}
          {recipients.length > recipientLimit && <p className="text-sm text-warning-ink">Quita un número para guardar un máximo de 10 destinatarios.</p>}
          <Button type="submit" disabled={busy || !dirty || recipients.length > recipientLimit}>{action === 'save' ? 'Guardando…' : 'Guardar preferencias'}</Button>
          <div className="space-y-2 border-t border-edge pt-5">
            <label htmlFor="notification-test-type" className="block text-sm font-medium text-ink">Aviso de prueba</label>
            <div className="flex flex-wrap items-center gap-3">
              <select id="notification-test-type" disabled={busy} value={testType} onChange={event => {
                setTestType(event.target.value as NotificationType)
                clearFeedback()
              }} className="rounded-xl border border-edge-strong bg-surface px-3 py-2.5 text-sm text-ink focus-visible:outline-2 focus-visible:outline-focus">
                {notificationTypes.map(type => <option key={type} value={type}>{labels[type]}</option>)}
              </select>
              <Button type="button" variant="outline" onClick={() => { void sendTest() }} disabled={busy || dirty || !canTest}>{action === 'test' ? 'Enviando…' : 'Enviar prueba'}</Button>
            </div>
            <p className="text-xs leading-5 text-ink-muted">La prueba envía un WhatsApp con datos ficticios a los números guardados que tienen activo este aviso.</p>
            {saved && !saved.templatesAvailable[testType] && <p className="text-sm text-warning-ink">La plantilla de {labels[testType].toLowerCase()} requiere configuración en el backend.</p>}
          </div>
          {notice && <p role="status" className="rounded-xl bg-success-surface p-4 text-sm text-success-ink">{notice}</p>}
          {testResults.length > 0 && <ul aria-live="polite" className="space-y-2 text-sm">
            {testResults.map((result) => <li key={result.recipient} className={'rounded-xl p-3 ' + (result.accepted ? 'bg-success-surface text-success-ink' : 'bg-danger-surface text-danger-ink')}>
              +{result.recipient} · {result.accepted ? 'Prueba aceptada por Meta. Comprueba la recepción en WhatsApp.' : result.error}
            </li>)}
          </ul>}
        </form>
      )}
    </section>
  )
}
