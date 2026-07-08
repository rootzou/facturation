import { useEffect, useRef, useState } from 'react'
import { Bell, CalendarDays, Clock, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../../services/api'

const STORAGE_KEY = 'agenda_seen_notifications'

function readSeenKeys() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function makeKey(item) {
  return `${item.id}:${item.updated_at || item.start_at}`
}

export default function AgendaNotifications() {
  const [items, setItems] = useState([])
  const [open, setOpen] = useState(false)
  const seenRef = useRef(new Set(readSeenKeys()))

  const loadNotifications = async () => {
    try {
      const res = await api.get('/agenda/notifications')
      const payload = res?.data ?? res
      const rows = payload?.data?.data ?? payload?.data ?? []
      const notifications = Array.isArray(rows) ? rows : []
      setItems(notifications)

      notifications.forEach((item) => {
        const key = makeKey(item)
        if (seenRef.current.has(key)) return

        seenRef.current.add(key)
        const title = item.type === 'event' ? 'Evenement prochain' : 'Rendez-vous prochain'
        const message = `${item.title} dans ${Math.max(0, item.minutes_left || 0)} min`

        toast.success(message)

        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification(title, {
            body: `${item.title}${item.location ? ` - ${item.location}` : ''}`,
          })
        }
      })

      localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(seenRef.current).slice(-200)))
    } catch {
      // Notifications are best-effort.
    }
  }

  useEffect(() => {
    loadNotifications()
    const timer = setInterval(loadNotifications, 15000)
    return () => clearInterval(timer)
  }, [])

  const unreadCount = items.length

  return (
    <div className="relative">
      <button
        type="button"
        onClick={async () => {
          setOpen((prev) => !prev)
          if ('Notification' in window && Notification.permission === 'default') {
            try {
              await Notification.requestPermission()
            } catch {
              // Ignore permission errors.
            }
          }
        }}
        className="relative flex items-center justify-center w-10 h-10 rounded-lg hover:bg-[var(--hover-bg)] transition-colors"
        aria-label="Notifications agenda"
      >
        <Bell className="w-5 h-5 text-[var(--text-muted)]" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-[#ef4444] text-white text-[10px] font-semibold flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-2 w-96 max-w-[90vw] bg-[var(--surface)] rounded-xl shadow-2xl border border-[var(--border)] z-20 overflow-hidden">
            <div className="px-4 py-3 border-b border-[var(--border)] flex items-center justify-between">
              <div>
                <p className="font-semibold text-[var(--text-primary)]">Agenda</p>
                <p className="text-xs text-[var(--text-muted)]">Rendez-vous et evenements a venir</p>
              </div>
              <Link to="/agenda" className="text-xs text-[#7c3aed] hover:text-[#8b5cf6]">
                Ouvrir
              </Link>
            </div>
            <div className="max-h-80 overflow-y-auto">
              {items.length === 0 ? (
                <div className="p-4 text-sm text-[var(--text-muted)] text-center">
                  Aucun rappel imminent
                </div>
              ) : (
                items.map((item) => (
                  <div key={makeKey(item)} className="px-4 py-3 border-b border-[var(--border)] hover:bg-[var(--hover-bg)]">
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#7c3aed]/10 text-[#7c3aed] flex items-center justify-center">
                        <CalendarDays className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-medium text-sm text-[var(--text-primary)] truncate">{item.title}</p>
                          <span className="text-[10px] uppercase tracking-wide text-[var(--text-subtle)]">
                            {item.type === 'event' ? 'Evenement' : 'Rdv'}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--text-muted)] flex items-center gap-1 mt-1">
                          <Clock className="w-3 h-3" />
                          Dans {Math.max(0, item.minutes_left || 0)} min
                        </p>
                        {item.location && (
                          <p className="text-xs text-[var(--text-muted)] flex items-center gap-1 mt-1">
                            <MapPin className="w-3 h-3" />
                            {item.location}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
