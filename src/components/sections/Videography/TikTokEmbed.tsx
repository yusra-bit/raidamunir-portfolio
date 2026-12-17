import { ArrowUpRight } from 'lucide-react'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Button, Label } from '@/components/ui'
import { tiktokPlayerUrl, type TikTokVideo } from '@/lib/tiktok'

/** TikTok draws its player properly only at this size, so it is drawn at this size and scaled to fit. */
const PLAYER_WIDTH = 325
const PLAYER_HEIGHT = 578
const GIVE_UP_AFTER_MS = 15000
const MAX_SERVER_RETRIES = 2
const PLAYER_ORIGIN = 'https://www.tiktok.com'

/** The same permissions TikTok's own embed code grants. */
const ALLOW =
  'accelerometer; autoplay; clipboard-write; encrypted-media; fullscreen; gyroscope; picture-in-picture; web-share'

type Failure = 'server' | 'unavailable' | 'playback' | 'timeout'

const messages: Record<Failure, string> = {
  server: 'TikTok’s servers could not play this video just now.',
  unavailable: 'This video is no longer available on TikTok.',
  playback: 'This video could not be played here.',
  timeout: 'The TikTok player did not respond in time.',
}

/** TikTok's player error codes (documented at developers.tiktok.com/doc/embed-player). */
const CODE = { invalid: 1001, server: 2001, playback: 3001, autoplay: 3002 } as const
const TYPE_TO_CODE: Record<string, number> = {
  INVALID_VIDEO: CODE.invalid,
  SERVER_ERROR: CODE.server,
  PLAYBACK_ERROR: CODE.playback,
  AUTOPLAY_ERROR: CODE.autoplay,
}

interface PlayerMessage {
  type: string
  code?: number
}

/** Reads a message from the player, or null if it is not one of TikTok's. */
function readMessage(data: unknown): PlayerMessage | null {
  let body = data
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body)
    } catch {
      return null
    }
  }
  if (!body || typeof body !== 'object') return null
  const message = body as { 'x-tiktok-player'?: unknown; type?: unknown; value?: unknown }
  if (message['x-tiktok-player'] !== true || typeof message.type !== 'string') return null
  if (message.type !== 'onPlayerError') return { type: message.type }

  const value = message.value
  let code: number | undefined
  if (typeof value === 'number') code = value
  else if (value && typeof value === 'object') {
    const detail = value as { errorCode?: unknown; code?: unknown; errorType?: unknown }
    if (typeof detail.errorCode === 'number') code = detail.errorCode
    else if (typeof detail.code === 'number') code = detail.code
    else if (typeof detail.errorType === 'string') code = TYPE_TO_CODE[detail.errorType]
  }
  return { type: message.type, code }
}

interface TikTokEmbedProps {
  tiktok: TikTokVideo
  /** Names the player for screen readers, e.g. "TikTok video by @name". */
  label: string
}

/**
 * TikTok's official Embed Player: an iframe pointing at tiktok.com/player/v1/<id>. Playback and
 * all of its controls come from TikTok. Nothing is downloaded or re-hosted, and no script is added.
 *
 * It fills the phone screen. TikTok only lays its player out correctly at 325x578, which is bigger
 * than the screen, so it is drawn at that size and scaled down to fit.
 *
 * It listens for TikTok's own error messages. A "server error" is retried automatically twice
 * before it is ever shown; a browser that refuses to autoplay with sound is retried muted;
 * anything else gets a short message here rather than TikTok's raw error screen.
 *
 * It only exists while its video is playing, so the request to TikTok starts on play and
 * removing it stops playback.
 */
export function TikTokEmbed({ tiktok, label }: TikTokEmbedProps) {
  const boxRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLIFrameElement>(null)
  const [scale, setScale] = useState(1)
  const [attempt, setAttempt] = useState(0) // changing it builds a fresh iframe
  const [muted, setMuted] = useState(false)
  const [phase, setPhase] = useState<'loading' | 'ready' | 'failed'>('loading')
  const [failure, setFailure] = useState<Failure | null>(null)
  const serverRetries = useRef(0)
  const retryTimer = useRef<number | undefined>(undefined)

  useLayoutEffect(() => {
    const box = boxRef.current
    if (!box) return
    const measure = () => setScale(box.clientWidth / PLAYER_WIDTH)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(box)
    return () => observer.disconnect()
  }, [])

  const fail = useCallback((reason: Failure) => {
    setFailure(reason)
    setPhase('failed')
  }, [])

  // Messages from the player.
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== PLAYER_ORIGIN || event.source !== frameRef.current?.contentWindow) return
      const message = readMessage(event.data)
      if (!message) return

      if (message.type === 'onPlayerReady') {
        setPhase((current) => (current === 'failed' ? current : 'ready'))
      } else if (message.type === 'onPlayerError') {
        if (message.code === CODE.invalid) fail('unavailable')
        else if (message.code === CODE.playback) fail('playback')
        else if (message.code === CODE.autoplay) {
          setMuted((already) => {
            if (!already) setAttempt((n) => n + 1) // try once more, muted
            return true
          })
        } else if (message.code === CODE.server) {
          if (serverRetries.current < MAX_SERVER_RETRIES) {
            serverRetries.current += 1
            setPhase('loading')
            window.clearTimeout(retryTimer.current)
            retryTimer.current = window.setTimeout(() => setAttempt((n) => n + 1), 1200 * serverRetries.current)
          } else fail('server')
        }
      }
    }
    window.addEventListener('message', onMessage)
    return () => {
      window.removeEventListener('message', onMessage)
      window.clearTimeout(retryTimer.current)
    }
  }, [fail])

  // If nothing at all has come back for a long time, stop waiting.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPhase((current) => {
        if (current !== 'loading') return current
        setFailure('timeout')
        return 'failed'
      })
    }, GIVE_UP_AFTER_MS)
    return () => window.clearTimeout(timer)
  }, [attempt])

  const tryAgain = () => {
    serverRetries.current = 0
    setMuted(false)
    setFailure(null)
    setPhase('loading')
    setAttempt((n) => n + 1)
  }

  return (
    <div ref={boxRef} className="absolute inset-0 overflow-hidden bg-surface">
      {phase !== 'failed' && (
        <iframe
          key={`${tiktok.id}-${attempt}`}
          ref={frameRef}
          src={tiktokPlayerUrl(tiktok.id, { muted })}
          title={label}
          allow={ALLOW}
          allowFullScreen
          onLoad={() => setPhase((current) => (current === 'loading' ? 'ready' : current))}
          style={{ width: PLAYER_WIDTH, height: PLAYER_HEIGHT, transform: `scale(${scale})`, transformOrigin: '0 0' }}
          className="absolute left-0 top-0 border-0"
        />
      )}

      {phase === 'loading' && (
        <div role="status" className="pointer-events-none absolute inset-0 grid place-items-center bg-surface text-center">
          <Label>Loading from TikTok</Label>
        </div>
      )}

      {phase === 'failed' && failure && (
        <div role="alert" className="absolute inset-0 grid content-center justify-items-start gap-4 p-5">
          <p className="text-small text-soft">{messages[failure]}</p>
          {failure !== 'unavailable' && (
            <button
              type="button"
              onClick={tryAgain}
              className="min-h-11 border px-5 text-label uppercase text-paper transition-colors duration-500 ease-cinematic hover:border-paper"
            >
              Try again
            </button>
          )}
          {tiktok.watchUrl && (
            <Button href={tiktok.watchUrl} target="_blank" rel="noopener noreferrer" variant="secondary" icon={ArrowUpRight}>
              Watch on TikTok
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
