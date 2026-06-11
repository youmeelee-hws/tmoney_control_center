import { useEffect, useState } from 'react'
import {
  getDevImageConfig,
  getReplayRange,
  getReplaySolutions,
} from '@/api/devImageBackendApi'
import {
  ceilUsToSecond,
  dayBoundsUs,
  floorUsToSecond,
  usToDatetimeLocalValue,
} from '@/utils/replayHelpers'

export function useStatsPageInit() {
  const [path, setPath] = useState('seoul_station_01/stitched')
  const [solutionId, setSolutionId] = useState('')
  const [startLocal, setStartLocal] = useState('')
  const [endLocal, setEndLocal] = useState('')
  const [initError, setInitError] = useState('')
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let cancelled = false

    const init = async () => {
      try {
        const cfg = await getDevImageConfig()
        if (cancelled) return

        const cfgPath = cfg.mediamtx_path || 'seoul_station_01/stitched'
        setPath(cfgPath)

        let sid = cfg.solution_id || ''
        try {
          const solutions = await getReplaySolutions()
          const items = solutions.solutions || []
          if (items.length > 0) {
            const pref = String(cfg.solution_id || '').trim()
            const found = items.find(it => it.solution_id === pref)
            sid = found ? pref : String(items[0].solution_id || '')
          }
        } catch {
          // ignore
        }
        if (cancelled) return
        setSolutionId(sid)

        const range = await getReplayRange({
          path: cfgPath,
          solution_id: sid || undefined,
        })
        if (cancelled) return

        const minUs =
          range.min_ts_wall_us != null
            ? floorUsToSecond(range.min_ts_wall_us)
            : null
        const maxUs =
          range.max_ts_wall_us != null
            ? ceilUsToSecond(range.max_ts_wall_us)
            : null
        const anchorUs = maxUs != null ? maxUs : minUs
        const bounds = anchorUs != null ? dayBoundsUs(anchorUs) : null

        let nextStart = ''
        let nextEnd = ''
        if (bounds) {
          nextStart = usToDatetimeLocalValue(floorUsToSecond(bounds.startUs))
          nextEnd = usToDatetimeLocalValue(floorUsToSecond(bounds.endUs))
        } else {
          if (minUs != null) nextStart = usToDatetimeLocalValue(minUs)
          if (maxUs != null) nextEnd = usToDatetimeLocalValue(maxUs)
        }

        setStartLocal(nextStart)
        setEndLocal(nextEnd)
        setReady(true)
      } catch (e) {
        if (!cancelled) {
          const msg = e instanceof Error ? e.message : String(e)
          setInitError(msg)
          setReady(true)
        }
      }
    }

    init()
    return () => {
      cancelled = true
    }
  }, [])

  return {
    path,
    solutionId,
    startLocal,
    endLocal,
    setStartLocal,
    setEndLocal,
    initError,
    ready,
  }
}
