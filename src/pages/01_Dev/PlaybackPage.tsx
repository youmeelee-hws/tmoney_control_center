import React, { useCallback, useEffect, useRef, useState } from 'react'
import clsx from 'clsx'
import playIcon from '@/assets/images/play.svg'
import {
  getDevImageConfig,
  getReplayClip,
  getReplayEvents,
  getReplayRange,
  getReplaySolutions,
  type DevImageConfig,
  type ReplaySolution,
} from '@/api/devImageBackendApi'
import {
  REPLAY_AUTOSTOP_S,
  applyReplayEventFilter,
  buildEventDetailPayload,
  ceilUsToSecond,
  clampInt,
  datetimeLocalToUs,
  dayBoundsUs,
  flattenFramesToRows,
  flattenIdsToRows,
  floorUsToSecond,
  formatClassDisplay,
  replayQueryKey,
  replaceSolutionIdInPath,
  rewriteClipUrl,
  txnIdDisplay,
  usToDatetimeLocalValue,
  type ReplayQuery,
  type ReplayRow,
  type ReplayViewMode,
} from '@/utils/replayHelpers'

type CursorParam = { ts_wall_us: number; frame_id: number } | null

function PaymentBadge({ status }: { status: string }) {
  const st = String(status || '')
  if (st === 'PAID') {
    return <span className="badge green">결제</span>
  }
  if (st === 'UNPAID') {
    return <span className="badge red">미결제</span>
  }
  if (st === 'PENDING') {
    return <span className="badge orange">확인중</span>
  }
  return <span className="replay-muted">-</span>
}

export default function PlaybackPage() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const timeUpdateHandlerRef = useRef<(() => void) | null>(null)
  const autoStopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const [config, setConfig] = useState<DevImageConfig | null>(null)
  const [path, setPath] = useState('seoul_station_01/stitched')
  const [mediamtxHost, setMediamtxHost] = useState('')

  const [limit, setLimit] = useState(50)
  const [mode, setMode] = useState<ReplayViewMode>('raw')
  const [solutionId, setSolutionId] = useState('')
  const [solutions, setSolutions] = useState<ReplaySolution[]>([])
  const [solutionPaths, setSolutionPaths] = useState<Record<string, string>>({})
  const [startLocal, setStartLocal] = useState('')
  const [endLocal, setEndLocal] = useState('')

  const [eventFilter, setEventFilter] = useState('')
  const [pageInfo, setPageInfo] = useState('')
  const [status, setStatus] = useState('초기화 중...')

  const [loading, setLoading] = useState(false)
  const [pageIndex, setPageIndex] = useState(0)
  const [cursorParams, setCursorParams] = useState<CursorParam[]>([null])
  const [nextCursor, setNextCursor] = useState<CursorParam>(null)
  const [hasMore, setHasMore] = useState(false)
  const [lastQueryKey, setLastQueryKey] = useState<string | null>(null)
  const [lastRowsAll, setLastRowsAll] = useState<ReplayRow[]>([])
  const [displayRows, setDisplayRows] = useState<ReplayRow[]>([])

  const [detailOpen, setDetailOpen] = useState(false)
  const [detailTitle, setDetailTitle] = useState('이벤트 상세')
  const [detailPayload, setDetailPayload] = useState('')

  const clearReplayTimers = useCallback(() => {
    const video = videoRef.current
    if (timeUpdateHandlerRef.current && video) {
      try {
        video.removeEventListener('timeupdate', timeUpdateHandlerRef.current)
      } catch {
        // ignore
      }
    }
    timeUpdateHandlerRef.current = null
    if (autoStopTimerRef.current) {
      try {
        clearTimeout(autoStopTimerRef.current)
      } catch {
        // ignore
      }
    }
    autoStopTimerRef.current = null
  }, [])

  const stopReplay = useCallback(() => {
    clearReplayTimers()
    const video = videoRef.current
    if (!video) return
    try {
      video.pause()
    } catch {
      // ignore
    }
    try {
      video.removeAttribute('src')
    } catch {
      // ignore
    }
    try {
      video.load()
    } catch {
      // ignore
    }
  }, [clearReplayTimers])

  const buildQuery = useCallback((): ReplayQuery => {
    return {
      path: String(path || 'seoul_station_01').trim() || 'seoul_station_01',
      solutionId: String(solutionId || '').trim() || null,
      limit: clampInt(limit, 50, 1, 10000),
      mode,
      startUs: datetimeLocalToUs(startLocal),
      endUs: datetimeLocalToUs(endLocal),
    }
  }, [path, solutionId, limit, mode, startLocal, endLocal])

  const refreshDisplayRows = useCallback(
    (rowsAll: ReplayRow[], filter = eventFilter) => {
      const rows = applyReplayEventFilter(rowsAll, filter)
      setDisplayRows(rows)
    },
    [eventFilter]
  )

  const loadRangeDefaults = useCallback(
    async (opts: { force?: boolean } = {}) => {
      const { force = false } = opts
      if (!force && startLocal && endLocal) return

      const qPath = String(path || 'seoul_station_01').trim()
      const sid = String(solutionId || '').trim()
      try {
        const data = await getReplayRange({
          path: qPath,
          solution_id: sid || undefined,
        })
        const minUs =
          data.min_ts_wall_us != null
            ? floorUsToSecond(data.min_ts_wall_us)
            : null
        const maxUs =
          data.max_ts_wall_us != null
            ? ceilUsToSecond(data.max_ts_wall_us)
            : null
        const anchorUs = maxUs != null ? maxUs : minUs
        const bounds = anchorUs != null ? dayBoundsUs(anchorUs) : null

        let nextStart = startLocal
        let nextEnd = endLocal
        if (bounds) {
          nextStart = usToDatetimeLocalValue(floorUsToSecond(bounds.startUs))
          nextEnd = usToDatetimeLocalValue(floorUsToSecond(bounds.endUs))
        } else {
          if (minUs != null) nextStart = usToDatetimeLocalValue(minUs)
          if (maxUs != null) nextEnd = usToDatetimeLocalValue(maxUs)
        }

        const stUs = datetimeLocalToUs(nextStart)
        const enUs = datetimeLocalToUs(nextEnd)
        if (stUs != null && enUs != null && Number(enUs) <= Number(stUs)) {
          nextEnd = usToDatetimeLocalValue(Number(stUs) + 60_000_000)
        }

        setStartLocal(nextStart)
        setEndLocal(nextEnd)
      } catch {
        // dev convenience: ignore
      }
    },
    [path, solutionId, startLocal, endLocal]
  )

  const loadSolutions = useCallback(
    async (preferSolutionId?: string | null) => {
      try {
        const data = await getReplaySolutions()
        const items = Array.isArray(data?.solutions) ? data.solutions : []
        const paths: Record<string, string> = {}
        for (const it of items) {
          const sid = String(it?.solution_id || '').trim()
          if (!sid) continue
          const p = String(it?.path || '').trim()
          if (p) paths[sid] = p
        }
        setSolutions(items)
        setSolutionPaths(paths)

        const pref = String(preferSolutionId || '').trim()
        if (pref && items.some(it => String(it.solution_id) === pref)) {
          setSolutionId(pref)
          if (paths[pref]) setPath(paths[pref])
        } else if (!solutionId && items.length > 0) {
          const first = String(items[0].solution_id || '').trim()
          if (first) {
            setSolutionId(first)
            if (paths[first]) setPath(paths[first])
          }
        } else if (solutionId && paths[solutionId]) {
          setPath(paths[solutionId])
        }
      } catch {
        setSolutions([])
        setSolutionPaths({})
      }
    },
    [solutionId]
  )

  const loadEvents = useCallback(
    async (
      opts: {
        reset?: boolean
        pageIndexOverride?: number
        cursorParamsOverride?: CursorParam[]
      } = {}
    ) => {
      if (loading) return
      const reset = Boolean(opts.reset)
      const q = buildQuery()
      const qKey = replayQueryKey(q)

      let nextPageIndex =
        opts.pageIndexOverride != null ? opts.pageIndexOverride : pageIndex
      let nextCursorParams =
        opts.cursorParamsOverride != null
          ? [...opts.cursorParamsOverride]
          : [...cursorParams]

      if (reset || lastQueryKey !== qKey) {
        setLastQueryKey(qKey)
        nextCursorParams = [null]
        nextPageIndex = 0
        setCursorParams([null])
        setPageIndex(0)
        setNextCursor(null)
        setHasMore(false)
      } else {
        setPageIndex(nextPageIndex)
        setCursorParams(nextCursorParams)
      }

      const cursorParam =
        q.mode === 'raw'
          ? nextCursorParams[
              Math.max(
                0,
                Math.min(nextPageIndex, nextCursorParams.length - 1)
              )
            ] || null
          : null

      setLoading(true)
      setStatus(
        `이벤트 조회 중... mode=${q.mode} 페이지=${nextPageIndex + 1} solution_id=${q.solutionId || '(default)'} path=${q.path} limit=${q.limit}` +
          (q.startUs != null ? ` start=${q.startUs}` : '') +
          (q.endUs != null ? ` end=${q.endUs}` : '')
      )

      try {
        if (q.mode === 'id') {
          const data = await getReplayEvents({
            path: q.path,
            solution_id: q.solutionId || undefined,
            start_wall_us: q.startUs ?? undefined,
            end_wall_us: q.endUs ?? undefined,
            limit: q.limit,
            group_by: 'id',
          })
          const rowsAll = flattenIdsToRows(data.ids || [])
          setLastRowsAll(rowsAll)
          refreshDisplayRows(rowsAll)
          setHasMore(false)
          setNextCursor(null)
          setStatus('ID 그룹 로드됨')
          setPageInfo(`ID ${rowsAll.length}개`)
        } else {
          const data = await getReplayEvents({
            path: q.path,
            solution_id: q.solutionId || undefined,
            start_wall_us: q.startUs ?? undefined,
            end_wall_us: q.endUs ?? undefined,
            limit: q.limit,
            cursor_ts_wall_us: cursorParam?.ts_wall_us,
            cursor_frame_id: cursorParam?.frame_id,
          })
          const rowsAll = flattenFramesToRows(data.frames || [])
          setLastRowsAll(rowsAll)
          refreshDisplayRows(rowsAll)
          setHasMore(Boolean(data?.page?.has_more))
          setNextCursor(data?.page?.next_cursor || null)
          setStatus('이벤트 로드됨')
          setPageInfo(`페이지 ${nextPageIndex + 1}`)
        }
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e)
        setStatus(`이벤트 로드 실패: ${msg}`)
      } finally {
        setLoading(false)
      }
    },
    [
      loading,
      buildQuery,
      pageIndex,
      cursorParams,
      lastQueryKey,
      refreshDisplayRows,
    ]
  )

  const playClip = useCallback(
    async (tsWallUs: number) => {
      stopReplay()
      const qPath = String(path || 'seoul_station_01').trim()
      const sid = String(solutionId || '').trim()
      setStatus(`클립 URL 생성 중... ts_wall_us=${tsWallUs}`)

      try {
        const data = await getReplayClip({
          path: qPath,
          solution_id: sid || undefined,
          ts_wall_us: tsWallUs,
          pre_s: 0,
          post_s: 10,
        })

        const url = rewriteClipUrl(
          String(data.get_url || ''),
          mediamtxHost
        )
        const video = videoRef.current
        if (!video) return

        const offsetS = Number(data?.clip?.offset_s || 0)
        const stopAt = Math.max(0, offsetS) + REPLAY_AUTOSTOP_S

        video.src = url
        video.preload = 'auto'

        const onLoadedMeta = () => {
          try {
            const dur = Number(video.duration || 0)
            const target =
              dur > 0
                ? Math.min(
                    Math.max(0, offsetS),
                    Math.max(0, dur - 0.01)
                  )
                : Math.max(0, offsetS)
            video.currentTime = target
          } catch {
            // ignore
          }

          const onTimeUpdate = () => {
            try {
              if (Number(video.currentTime || 0) >= stopAt) {
                video.pause()
                if (timeUpdateHandlerRef.current) {
                  video.removeEventListener(
                    'timeupdate',
                    timeUpdateHandlerRef.current
                  )
                }
                timeUpdateHandlerRef.current = null
                if (autoStopTimerRef.current) {
                  clearTimeout(autoStopTimerRef.current)
                }
                autoStopTimerRef.current = null
                setStatus(
                  `자동 정지: ${REPLAY_AUTOSTOP_S.toFixed(1)}s (event_offset=${offsetS.toFixed(3)}s)`
                )
              }
            } catch {
              // ignore
            }
          }
          timeUpdateHandlerRef.current = onTimeUpdate
          try {
            video.addEventListener('timeupdate', onTimeUpdate)
          } catch {
            // ignore
          }

          const armAutoStopTimer = () => {
            if (autoStopTimerRef.current) {
              clearTimeout(autoStopTimerRef.current)
            }
            autoStopTimerRef.current = setTimeout(() => {
              try {
                video.pause()
                if (timeUpdateHandlerRef.current) {
                  video.removeEventListener(
                    'timeupdate',
                    timeUpdateHandlerRef.current
                  )
                }
              } catch {
                // ignore
              }
              timeUpdateHandlerRef.current = null
              autoStopTimerRef.current = null
              setStatus(
                `자동 정지(타이머): ${REPLAY_AUTOSTOP_S.toFixed(1)}s (event_offset=${offsetS.toFixed(3)}s)`
              )
            }, Math.max(0, REPLAY_AUTOSTOP_S) * 1000)
          }
          try {
            video.addEventListener('playing', armAutoStopTimer, { once: true })
          } catch {
            // ignore
          }

          video.play().catch(() => {})
          setStatus(
            `이벤트 시점으로 이동 후 재생(자동 ${REPLAY_AUTOSTOP_S.toFixed(1)}s): ` +
              `${String(data.clip?.start_rfc3339 || '')} (segment_dur=${String(data.clip?.duration_s || '')}s)`
          )
        }

        try {
          video.addEventListener('loadedmetadata', onLoadedMeta, {
            once: true,
          })
        } catch {
          onLoadedMeta()
        }
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e)
        setStatus(`클립 재생 실패: ${msg}`)
      }
    },
    [stopReplay, path, solutionId, mediamtxHost]
  )

  const openDetail = (row: ReplayRow) => {
    const title =
      `${row.ts_rfc3339 || ''}  ${row.code || ''}`.trim() || '이벤트 상세'
    const payload = buildEventDetailPayload(row)
    setDetailTitle(title)
    setDetailPayload(JSON.stringify(payload, null, 2))
    setDetailOpen(true)
  }

  const gotoPrev = () => {
    if (loading || mode === 'id' || pageIndex <= 0) return
    const nextIndex = pageIndex - 1
    loadEvents({ reset: false, pageIndexOverride: nextIndex })
  }

  const gotoNext = () => {
    if (loading || mode === 'id' || !hasMore || !nextCursor) return
    const nextIndex = pageIndex + 1
    const curNext = {
      ts_wall_us: nextCursor.ts_wall_us,
      frame_id: nextCursor.frame_id,
    }
    const nextCursorParams = [...cursorParams]
    if (nextCursorParams.length === nextIndex) {
      nextCursorParams.push(curNext)
    } else if (nextCursorParams.length > nextIndex) {
      nextCursorParams[nextIndex] = curNext
    } else {
      nextCursorParams.push(curNext)
    }
    loadEvents({
      reset: false,
      pageIndexOverride: nextIndex,
      cursorParamsOverride: nextCursorParams,
    })
  }

  const handleSolutionChange = (sid: string) => {
    setSolutionId(sid)
    const nextPath =
      solutionPaths[sid] || replaceSolutionIdInPath(path, sid)
    setPath(nextPath)
    loadRangeDefaults({ force: true }).then(() => {
      loadEvents({ reset: true })
    })
  }

  useEffect(() => {
    let cancelled = false
    const init = async () => {
      try {
        const cfg = await getDevImageConfig()
        if (cancelled) return
        setConfig(cfg)
        setPath(cfg.mediamtx_path || 'seoul_station_01/stitched')
        setMediamtxHost(cfg.mediamtx_host || '')
        await loadSolutions(cfg.solution_id || null)
        if (cancelled) return
        await loadRangeDefaults({ force: false })
        if (cancelled) return
        setStatus('준비됨. 이벤트를 불러오세요.')
        await loadEvents({ reset: true })
      } catch (e) {
        if (!cancelled) {
          const msg = e instanceof Error ? e.message : String(e)
          setStatus(`초기화 실패: ${msg}`)
        }
      }
    }
    init()
    return () => {
      cancelled = true
      stopReplay()
    }
  }, [])

  useEffect(() => {
    refreshDisplayRows(lastRowsAll, eventFilter)
    if (eventFilter.trim()) {
      setStatus('필터 적용됨')
    }
  }, [eventFilter, lastRowsAll, refreshDisplayRows])

  const prevDisabled = loading || mode === 'id' || pageIndex <= 0
  const nextDisabled =
    loading || mode === 'id' || !hasMore || !nextCursor

  const stationTitle = path.split('/')[0] || 'Seoul Station'

  return (
    <div className="dashboard-body replay-page">
      <div className="container">
        <div className="top-box">
          <div className="title mt-10">{stationTitle}</div>
          <p className="live">
            <img src={playIcon} alt="" />
            DB playback
          </p>
          <div className="gate-box">
            <p className="s-tit">View Mode</p>
            <div className="tab-box ml-20 round">
              <p
                className={clsx('tab', mode === 'raw' ? 'active' : '')}
                onClick={() => setMode('raw')}
              >
                RAW events
              </p>
              <p
                className={clsx('tab', mode === 'id' ? 'active' : '')}
                onClick={() => setMode('id')}
              >
                ID groups
              </p>
            </div>
          </div>
        </div>

        <div className="replay-panel">
          <p className="desc replay-desc">
            DB 이벤트 목록에서 선택한 시각 기준으로 MediaMTX playback 클립을
            재생합니다.
          </p>

          <div className="replay-controls">
            <div className="replay-field">
              <span className="replay-label">페이지 크기(limit)</span>
              <input
                type="number"
                value={limit}
                min={1}
                max={10000}
                onChange={e =>
                  setLimit(clampInt(e.target.value, 50, 1, 10000))
                }
              />
            </div>
            <div className="replay-field">
              <span className="replay-label">solution_id (DB)</span>
              <select
                value={solutionId}
                onChange={e => handleSolutionChange(e.target.value)}
              >
                {solutions.length === 0 ? (
                  <option value="">(DB에 solution_id 없음)</option>
                ) : (
                  solutions.map(s => (
                    <option key={s.solution_id} value={s.solution_id}>
                      {s.solution_id} ({s.count_frames})
                    </option>
                  ))
                )}
              </select>
            </div>
            <div className="replay-field">
              <span className="replay-label">path (MediaMTX)</span>
              <input
                type="text"
                value={path}
                onChange={e => setPath(e.target.value)}
              />
            </div>
            <div className="replay-field">
              <span className="replay-label">시작(로컬)</span>
              <input
                type="datetime-local"
                step={1}
                value={startLocal}
                onChange={e => setStartLocal(e.target.value)}
              />
            </div>
            <div className="replay-field">
              <span className="replay-label">끝(로컬)</span>
              <input
                type="datetime-local"
                step={1}
                value={endLocal}
                onChange={e => setEndLocal(e.target.value)}
              />
            </div>
            <div className="replay-field">
              <span className="replay-label">actions</span>
              <div className="replay-actions">
                <button
                  type="button"
                  className="replay-btn replay-btn--primary"
                  disabled={loading}
                  onClick={() => loadEvents({ reset: true })}
                >
                  이벤트 불러오기
                </button>
                <button
                  type="button"
                  className="replay-btn"
                  onClick={() => loadSolutions(config?.solution_id || null)}
                >
                  solution 목록 갱신
                </button>
              </div>
            </div>
          </div>

          <div className="replay-toolbar">
            <div className="replay-toolbar-left">
              <div className="replay-page-info">{pageInfo}</div>
              <div className="replay-field">
                <span className="replay-label">이벤트 필터(Event_Code)</span>
                <input
                  type="text"
                  className="replay-filter-input"
                  placeholder="예: ZONE_EXIT 또는 TP_PAID,TP_PASSED"
                  value={eventFilter}
                  onChange={e => setEventFilter(e.target.value)}
                />
              </div>
              <button
                type="button"
                className="replay-btn replay-btn--sm"
                onClick={() => setEventFilter('')}
              >
                clear
              </button>
            </div>
            <div className="replay-actions">
              <button
                type="button"
                className="replay-btn"
                disabled={prevDisabled}
                onClick={gotoPrev}
              >
                이전
              </button>
              <button
                type="button"
                className="replay-btn"
                disabled={nextDisabled}
                onClick={gotoNext}
              >
                다음
              </button>
            </div>
          </div>

          <p className="replay-status desc">{status}</p>

          <div className="replay-table-wrap">
            <table className="replay-table">
              <thead>
                <tr>
                  {[
                    'No',
                    '시각(UTC)',
                    '이벤트',
                    'ID',
                    'CLASS',
                    'ZONE',
                    '의류',
                    '색상',
                    '결제 상태',
                    'pay_kind',
                    'card',
                    '결제번호',
                    'clip',
                    '상세',
                  ].map(col => (
                    <th key={col}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {displayRows.length === 0 ? (
                  <tr>
                    <td colSpan={14} className="replay-empty">
                      표시할 이벤트가 없습니다. (조건/페이지를 확인하세요)
                    </td>
                  </tr>
                ) : (
                  displayRows.map((row, i) => {
                    const fashionStatus = String(row.fashionStatus || '')
                    return (
                      <tr key={`${row.groupKey}-${i}`}>
                        <td>{i + 1}</td>
                        <td className="mono">{row.ts_rfc3339}</td>
                        <td>{row.code}</td>
                        <td className="mono">{row.id}</td>
                        <td>{formatClassDisplay(row.cls)}</td>
                        <td>{row.zone}</td>
                        <td>
                          {fashionStatus === 'no_result'
                            ? '-'
                            : row.fashionTopClass}
                        </td>
                        <td>
                          {fashionStatus === 'no_result'
                            ? '-'
                            : row.fashionTopColor}
                        </td>
                        <td>
                          <PaymentBadge status={row.paymentStatus} />
                        </td>
                        <td>{String(row.payKind || '').toUpperCase()}</td>
                        <td className="mono">{row.cardHex}</td>
                        <td className="mono">{txnIdDisplay(row.txnHex)}</td>
                        <td>
                          <button
                            type="button"
                            className="replay-btn replay-btn--sm"
                            onClick={() => playClip(row.ts_wall_us)}
                          >
                            재생
                          </button>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="replay-btn replay-btn--sm"
                            onClick={() => openDetail(row)}
                          >
                            보기
                          </button>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="video-wrap replay-video-wrap">
          <div className="video-box">
            <div className="video-card">
              <div className="video replay-video">
                <video ref={videoRef} controls playsInline />
              </div>
            </div>
          </div>
        </div>
      </div>

      {detailOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="이벤트 상세"
          className="replay-modal"
          onClick={() => setDetailOpen(false)}
        >
          <div
            className="replay-modal-panel"
            onClick={e => e.stopPropagation()}
          >
            <div className="replay-modal-header">
              <div>{detailTitle}</div>
              <button
                type="button"
                className="replay-btn replay-btn--sm"
                onClick={() => setDetailOpen(false)}
              >
                닫기
              </button>
            </div>
            <pre>{detailPayload}</pre>
          </div>
        </div>
      )}
    </div>
  )
}
