import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { httpGet } from '../../../shared/api/httpClient'
import { useRealtime } from '../../../shared/realtime/realtime-context'
import type { ChatPolicy } from '../moderation'

export function useChatPolicies() {
  const [policies, setPolicies] = useState<ChatPolicy[]>([])
  const [ready, setReady] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const requestId = useRef(0)
  const { socket } = useRealtime()
  const refresh = useCallback(async () => {
    const current = ++requestId.current
    try {
      const result = await httpGet<{ items: ChatPolicy[] }>('/api/chat-policies')
      if (current !== requestId.current) return
      setPolicies(result.items)
      setReady(true)
      setError(null)
    } catch (error) {
      if (current === requestId.current) setError(error instanceof Error ? error.message : 'No se pudieron cargar los estados de las conversaciones')
    }
  }, [])

  useEffect(() => {
    let timer = window.setTimeout(() => { void refresh() }, 0)
    const scheduleRefresh = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => { void refresh() }, 75)
    }
    const visible = () => { if (document.visibilityState === 'visible') scheduleRefresh() }
    const interval = window.setInterval(visible, 5000)
    socket.on('conversation:updated', scheduleRefresh)
    socket.on('connect', scheduleRefresh)
    window.addEventListener('focus', visible)
    document.addEventListener('visibilitychange', visible)
    return () => {
      requestId.current += 1
      window.clearTimeout(timer)
      window.clearInterval(interval)
      socket.off('conversation:updated', scheduleRefresh)
      socket.off('connect', scheduleRefresh)
      window.removeEventListener('focus', visible)
      document.removeEventListener('visibilitychange', visible)
    }
  }, [refresh, socket])

  const byNumber = useMemo(() => new Map(policies.map(policy => [policy.waId, policy])), [policies])
  return { byNumber, loading: !ready && !error, ready, error, refresh }
}
