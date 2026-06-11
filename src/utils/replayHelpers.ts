import type { ReplayEventItem, ReplayFrame, ReplayJourneyGroup } from '@/api/devImageBackendApi'

export const REPLAY_AUTOSTOP_S = 3.0

export type ReplayViewMode = 'raw' | 'id'

export type ReplayRow = {
  viewMode?: ReplayViewMode
  groupKey: string
  journeyKey?: string
  journeyId?: string
  frame_id: number | null
  ts_wall_us: number
  ts_rfc3339: string
  code: string
  allCodes: string[]
  paymentStatus: string
  id: string
  cls: string
  zone: string
  fashionTopClass: string
  fashionTopColor: string
  fashionStatus: string
  fashionAttributeCode: Record<string, unknown> | null
  payKind: string
  cardHex: string
  txnHex: string
  value: unknown[]
  tp: unknown
  _group?: ReplayJourneyGroup
}

export type ReplayQuery = {
  path: string
  solutionId: string | null
  limit: number
  mode: ReplayViewMode
  startUs: number | null
  endUs: number | null
}

function parseClassId(value: unknown) {
  const n = Number.parseInt(String(value ?? ''), 10)
  return Number.isFinite(n) ? n : null
}

export function txnIdDisplay(txnId: unknown, fallbackTxnId?: unknown) {
  const value =
    txnId != null && String(txnId).trim() !== '' ? txnId : fallbackTxnId
  return String(value ?? '').trim()
}

export function classNameFromId(cls: unknown) {
  const n = parseClassId(cls)
  if (n == null) return ''
  if (n === 0) return 'DEFAULT'
  if (n === 1) return 'ADULT'
  if (n === 2) return 'CHILD'
  if (n === 3) return 'VISUALLY_IMPAIRED'
  if (n === 4) return 'WHEELCHAIR_USER'
  if (n === 5) return 'WHEELCHAIR_ASSIST'
  if (n === 6) return 'STROLLER'
  if (n === 7) return 'STROLLER_ASSIST'
  return `CLASS_${n}`
}

export function formatClassDisplay(cls: unknown) {
  const n = parseClassId(cls)
  if (n == null) return ''
  const name = classNameFromId(n)
  return name ? `${name} (${n})` : String(n)
}

export function usToDatetimeLocalValue(tsUs: number | null | undefined) {
  const us = Number(tsUs)
  if (!Number.isFinite(us) || us <= 0) return ''
  const ms = Math.floor(us / 1000)
  const d = new Date(ms)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n: number, w = 2) => String(n).padStart(w, '0')
  const yyyy = d.getFullYear()
  const mm = pad(d.getMonth() + 1)
  const dd = pad(d.getDate())
  const hh = pad(d.getHours())
  const mi = pad(d.getMinutes())
  const ss = pad(d.getSeconds())
  return `${yyyy}-${mm}-${dd}T${hh}:${mi}:${ss}`
}

export function floorUsToSecond(tsUs: number) {
  const us = Number(tsUs)
  if (!Number.isFinite(us) || us <= 0) return us
  return Math.floor(us / 1_000_000) * 1_000_000
}

export function ceilUsToSecond(tsUs: number) {
  const us = Number(tsUs)
  if (!Number.isFinite(us) || us <= 0) return us
  return Math.ceil(us / 1_000_000) * 1_000_000
}

export function dayBoundsUs(tsUs: number) {
  const us = Number(tsUs)
  if (!Number.isFinite(us) || us <= 0) return null
  const d = new Date(Math.floor(us / 1000))
  if (Number.isNaN(d.getTime())) return null
  const start = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0)
  const end = new Date(
    d.getFullYear(),
    d.getMonth(),
    d.getDate(),
    23,
    59,
    59,
    999
  )
  return {
    startUs: Math.round(start.getTime() * 1000),
    endUs: Math.round(end.getTime() * 1000),
  }
}

export function clampInt(
  x: unknown,
  fallback: number,
  minV: number,
  maxV: number
) {
  const n = Number.parseInt(String(x ?? ''), 10)
  const v = Number.isFinite(n) ? n : Number(fallback)
  return Math.max(Number(minV), Math.min(Number(maxV), Number(v)))
}

export function datetimeLocalToUs(v: string) {
  const s = String(v || '').trim()
  if (!s) return null
  const ms = Date.parse(s)
  if (!Number.isFinite(ms)) return null
  return Math.round(Number(ms) * 1000)
}

export function replayQueryKey(q: ReplayQuery) {
  return `${q.mode}|${q.solutionId ?? ''}|${q.path}|${q.limit}|${q.startUs ?? ''}|${q.endUs ?? ''}`
}

export function parseEventFilterTokens(filterText: string) {
  const s = String(filterText || '').trim()
  if (!s) return []
  return s
    .split(/[,\s]+/)
    .map(x => String(x || '').trim())
    .filter(Boolean)
    .map(x => x.toUpperCase())
}

export function applyReplayEventFilter(rowsAll: ReplayRow[], filterText: string) {
  const rows = Array.isArray(rowsAll) ? rowsAll : []
  const tokens = parseEventFilterTokens(filterText)
  if (!tokens.length) return rows
  return rows.filter(r => {
    const codes = Array.isArray(r?.allCodes) ? r.allCodes : []
    return codes.some(c => tokens.includes(String(c || '').toUpperCase()))
  })
}

export function replaceSolutionIdInPath(path: string, newSolutionId: string) {
  const p = String(path || '')
    .trim()
    .replace(/^\/+/, '')
  const sid = String(newSolutionId || '').trim()
  if (!sid) return p
  const idx = p.indexOf('/')
  if (idx <= 0) return `${sid}/stitched`
  const suffix = p.slice(idx)
  return `${sid}${suffix}`
}

type FashionFields = {
  fashionTopClass: string
  fashionTopColor: string
  fashionStatus: string
  fashionAttributeCode: Record<string, unknown> | null
}

function fashionFieldsFromValue(value: Record<string, unknown>): FashionFields {
  const val = value && typeof value === 'object' ? value : {}
  const fashion =
    val.Fashion && typeof val.Fashion === 'object'
      ? (val.Fashion as Record<string, unknown>)
      : null
  const attrCode =
    val.Attribute_Code && typeof val.Attribute_Code === 'object'
      ? (val.Attribute_Code as Record<string, unknown>)
      : null
  const attrFashion =
    attrCode && Array.isArray(attrCode.Fashion)
      ? (attrCode.Fashion as unknown[])
      : null
  const topClass =
    fashion && fashion.top_class != null
      ? String(fashion.top_class || '')
      : attrFashion && attrFashion.length > 0
        ? String(attrFashion[0] || '')
        : ''
  const topColor =
    fashion && fashion.top_color != null
      ? String(fashion.top_color || '')
      : attrFashion && attrFashion.length > 1
        ? String(attrFashion[1] || '')
        : ''
  const status =
    fashion && fashion.status != null
      ? String(fashion.status || '')
      : topClass || topColor
        ? 'resolved'
        : ''
  return {
    fashionTopClass: topClass,
    fashionTopColor: topColor,
    fashionStatus: status,
    fashionAttributeCode: attrCode,
  }
}

function fashionFieldsFromEvents(events: ReplayEventItem[]): FashionFields {
  let fallback: FashionFields | null = null
  for (const ev of events) {
    if (!ev || typeof ev !== 'object') continue
    const fields = fashionFieldsFromValue(ev.value || {})
    if (
      !fallback &&
      (fields.fashionTopClass || fields.fashionTopColor || fields.fashionStatus)
    ) {
      fallback = fields
    }
    if (String(ev.Event_Code || '').toUpperCase() === 'FASHION_UPDATE') {
      return fields
    }
  }
  return (
    fallback || {
      fashionTopClass: '',
      fashionTopColor: '',
      fashionStatus: '',
      fashionAttributeCode: null,
    }
  )
}

export function journeyRowRawForDetail(group: ReplayJourneyGroup | undefined) {
  if (!group || typeof group !== 'object') return null
  const keys = [
    'id',
    'journey_key',
    'journey_id',
    'journey_idx',
    'class',
    'entry_zone_id',
    'exit_zone_id',
    'anchor_ts_wall_us',
    'anchor_ts_rfc3339',
    'last_zone_id',
    'payment_status',
    'gate_pass_event_code',
    'fashion_top_class',
    'fashion_top_color',
    'fashion_status',
    'fashion_attribute_code',
    'pay_kind',
    'card_id',
    'txn_id',
  ] as const
  const out: Record<string, unknown> = {}
  for (const key of keys) {
    if (Object.prototype.hasOwnProperty.call(group, key)) {
      out[key] = group[key]
    }
  }
  if (Array.isArray(group.events)) {
    out.events_count = group.events.length
  }
  return out
}

export function flattenIdsToRows(items: ReplayJourneyGroup[]): ReplayRow[] {
  const ids = Array.isArray(items) ? items : []
  const out: ReplayRow[] = []
  for (const it of ids) {
    if (!it || typeof it !== 'object') continue
    const journeyUuid = String(it.id || '')
    const anchorTsUs = Number(it.anchor_ts_wall_us || 0)
    const journeyKey = String(
      it.journey_key ||
        (journeyUuid && anchorTsUs > 0 ? `${journeyUuid}:${anchorTsUs}` : '')
    )
    const cls = it.class != null ? String(it.class) : ''
    const zone = it.last_zone_id != null ? String(it.last_zone_id) : ''
    const st = String(it.payment_status || '')
    const payStatus =
      st === 'paid'
        ? 'PAID'
        : st === 'unpaid'
          ? 'UNPAID'
          : st === 'pending'
            ? 'PENDING'
            : ''
    const eventFashion = fashionFieldsFromEvents(
      Array.isArray(it.events) ? it.events : []
    )
    const fashionTopClass =
      it.fashion_top_class != null
        ? String(it.fashion_top_class || '')
        : eventFashion.fashionTopClass
    const fashionTopColor =
      it.fashion_top_color != null
        ? String(it.fashion_top_color || '')
        : eventFashion.fashionTopColor
    const fashionStatus =
      it.fashion_status != null
        ? String(it.fashion_status || '')
        : eventFashion.fashionStatus

    out.push({
      viewMode: 'id',
      groupKey: `journey|${journeyKey || journeyUuid}`,
      journeyKey,
      journeyId: String(it.journey_id || ''),
      frame_id: null,
      ts_wall_us: anchorTsUs,
      ts_rfc3339: String(it.anchor_ts_rfc3339 || ''),
      code: String(it.gate_pass_event_code || ''),
      allCodes: [String(it.gate_pass_event_code || '')].filter(Boolean),
      paymentStatus: payStatus,
      id: journeyUuid,
      cls,
      zone,
      fashionTopClass,
      fashionTopColor,
      fashionStatus,
      fashionAttributeCode:
        (it.fashion_attribute_code as Record<string, unknown> | null) ||
        eventFashion.fashionAttributeCode ||
        null,
      payKind: String(it.pay_kind || '').toUpperCase(),
      cardHex: String(it.card_id ?? ''),
      txnHex: String(it.txn_id ?? ''),
      _group: it,
      value: Array.isArray(it.events) ? it.events : [],
      tp: null,
    })
  }
  return out
}

export function flattenFramesToRows(frames: ReplayFrame[]): ReplayRow[] {
  const groups = new Map<string, ReplayRow & { codes: string[]; items: unknown[] }>()
  if (!Array.isArray(frames)) return []

  for (const fr of frames) {
    if (!fr || typeof fr !== 'object') continue
    const evs = Array.isArray(fr.events) ? fr.events : []
    for (let idx = 0; idx < evs.length; idx += 1) {
      const ev = evs[idx]
      if (!ev || typeof ev !== 'object') continue

      const code = String(ev.Event_Code || '')
      const val =
        ev.value && typeof ev.value === 'object'
          ? (ev.value as Record<string, unknown>)
          : {}
      const tp = (ev as { tp?: unknown }).tp ?? null

      const id = val.ID != null ? String(val.ID) : ''
      const cls = val.CLASS != null ? String(val.CLASS) : ''
      const zone = val.ZONE_ID != null ? String(val.ZONE_ID) : ''

      const key = id
        ? `${fr.frame_id}|${id}`
        : `${fr.frame_id}|__noid__|${idx}|${code}`

      let row = groups.get(key)
      if (!row) {
        row = {
          groupKey: key,
          frame_id: fr.frame_id,
          ts_wall_us: fr.ts_wall_us,
          ts_rfc3339: fr.ts_rfc3339,
          code: '',
          allCodes: [],
          paymentStatus: '',
          id,
          cls,
          zone,
          payKind: '',
          cardHex: '',
          txnHex: '',
          codes: [],
          items: [],
          fashionTopClass: '',
          fashionTopColor: '',
          fashionStatus: '',
          fashionAttributeCode: null,
          value: [],
          tp: null,
        }
        groups.set(key, row)
      }

      if (!row.id && id) row.id = id
      if (!row.cls && cls) row.cls = cls
      if (!row.zone && zone) row.zone = zone
      const fields = fashionFieldsFromValue(val)
      if (!row.fashionTopClass && fields.fashionTopClass)
        row.fashionTopClass = fields.fashionTopClass
      if (!row.fashionTopColor && fields.fashionTopColor)
        row.fashionTopColor = fields.fashionTopColor
      if (!row.fashionStatus && fields.fashionStatus)
        row.fashionStatus = fields.fashionStatus
      if (!row.fashionAttributeCode && fields.fashionAttributeCode)
        row.fashionAttributeCode = fields.fashionAttributeCode

      if (code && !row.codes.includes(code)) {
        row.codes.push(code)
      }

      try {
        if (code === 'TP_PAID' || code === 'PAID_GATE_PASSED') {
          if (val.pay_kind != null) row.payKind = String(val.pay_kind)
          if (val.card_id != null) row.cardHex = String(val.card_id)
          if (
            !row.txnHex &&
            (val.txn_id != null || val.txn_id_decimal != null)
          ) {
            row.txnHex = String(val.txn_id ?? val.txn_id_decimal)
          }
        }
        if (!row.cardHex && code === 'TP_PASSED') {
          if (val.card_id != null) row.cardHex = String(val.card_id)
        }
        if (!row.txnHex && code === 'TP_PASSED') {
          if (val.txn_id != null || val.txn_id_decimal != null) {
            row.txnHex = String(val.txn_id ?? val.txn_id_decimal)
          }
        }
      } catch {
        // ignore
      }

      if ((!row.payKind || !row.cardHex) && tp && typeof tp === 'object') {
        try {
          const g = (tp as { gate_open?: Record<string, unknown> }).gate_open
          if (g) {
            if (!row.payKind && g.pay_kind != null)
              row.payKind = String(g.pay_kind)
            if (!row.cardHex && g.card_id != null)
              row.cardHex = String(g.card_id)
          }
        } catch {
          // ignore
        }
      }

      row.items.push({
        event_id: ev.event_id != null ? ev.event_id : null,
        Event_Code: code,
        value: ev.value,
        tp,
      })
    }
  }

  const out: ReplayRow[] = []
  for (const v of groups.values()) {
    const allCodes = Array.isArray(v.codes) ? v.codes : []
    const displayCodes = allCodes.slice()
    const payStatus = allCodes.includes('PAID_GATE_PASSED')
      ? 'PAID'
      : allCodes.includes('GATE_PASSED_WITHOUT_PAYMENT')
        ? 'UNPAID'
        : ''

    out.push({
      groupKey: v.groupKey,
      frame_id: v.frame_id,
      ts_wall_us: v.ts_wall_us,
      ts_rfc3339: v.ts_rfc3339,
      code: displayCodes.join(' + '),
      allCodes,
      paymentStatus: payStatus,
      id: v.id || '',
      cls: v.cls || '',
      zone: v.zone || '',
      fashionTopClass: v.fashionTopClass || '',
      fashionTopColor: v.fashionTopColor || '',
      fashionStatus: v.fashionStatus || '',
      fashionAttributeCode: v.fashionAttributeCode || null,
      payKind: v.payKind || '',
      cardHex: v.cardHex || '',
      txnHex: v.txnHex || '',
      value: v.items,
      tp: null,
    })
  }
  return out
}

export function buildEventDetailPayload(row: ReplayRow) {
  const isGroupedJourneyRow = String(row.viewMode || '') === 'id'
  const apiRaw: Record<string, unknown> = {
    source: isGroupedJourneyRow
      ? 'GET /api/replay/events?group_by=id'
      : 'GET /api/replay/events',
    frame: {
      frame_id: row.frame_id,
      ts_wall_us: row.ts_wall_us,
      ts_rfc3339: row.ts_rfc3339,
    },
  }
  if (isGroupedJourneyRow) {
    const journeyRow = journeyRowRawForDetail(row._group)
    if (journeyRow) {
      apiRaw.journey_row = journeyRow
    }
  }
  apiRaw.events = row.value

  const derived = {
    grouping: {
      group_key: row.groupKey,
      rule: isGroupedJourneyRow
        ? '같은 upstream UUID 안의 이벤트를 logical journey로 분할하고, 각 row를 journey_key(id + anchor_ts_wall_us)로 식별'
        : '같은 frame_id + 같은 value.ID 를 1행으로 묶음 (ID가 없으면 event index로 분리)',
    },
    display_row: {
      Event_Codes_display: row.code,
      Event_Codes_all: row.allCodes,
      ID: row.id,
      journey_key: row.journeyKey || '',
      journey_id: row.journeyId || '',
      CLASS: row.cls,
      CLASS_NAME: classNameFromId(row.cls),
      ZONE_ID: row.zone,
      Fashion: {
        top_class: row.fashionTopClass || '',
        top_color: row.fashionTopColor || '',
        status: row.fashionStatus || '',
        attribute_code: row.fashionAttributeCode || null,
      },
      payment_status: row.paymentStatus,
      pay_kind_display: String(row.payKind || '').toUpperCase(),
      card_id: row.cardHex,
      txn_id: txnIdDisplay(row.txnHex),
    },
    reconstruction_steps: isGroupedJourneyRow
      ? [
          '1) API 원문: /api/replay/events?group_by=id.ids[] 를 수신',
          '2) 선택 구간에 등장한 upstream UUID(value.ID / targets[].ID)를 고른다',
          '3) 확장 구간의 이벤트를 gateway zone 기준 logical journey로 분할/보정한다',
          '4) 각 row는 id는 그대로 유지하고, journey_key=id+anchor_ts_wall_us 로 pass를 구분한다',
          '5) 결제 상태: PAID_GATE_PASSED 포함→PAID, GATE_PASSED_WITHOUT_PAYMENT 포함→UNPAID, 그 외→PENDING/ -',
          '6) 결제 정보: PAID_GATE_PASSED 또는 TP_PASSED/TP_PAID에서 pay_kind/card_id/txn_id를 표시한다',
        ]
      : [
          '1) API 원문: /api/replay/events.frames[].events[] 를 수신',
          '2) 그룹핑: (frame_id, value.ID) 기준으로 한 행으로 묶음 (ID가 없으면 이벤트 단위로 노출)',
          '3) Event_Code 목록 수집: 행에 포함된 이벤트들의 코드 목록을 합침',
          '4) 결제 상태: PAID_GATE_PASSED 포함→PAID, GATE_PASSED_WITHOUT_PAYMENT 포함→UNPAID, 그 외→-',
          '5) 결제 정보: TP_PAID.value(pay_kind/card_id) 또는 TP_PASSED.value(card_id)를 표시',
          '6) CLASS 표시: 숫자 CLASS를 외부 최종 클래스 이름(DEFAULT/ADULT/CHILD/...)으로 매핑',
        ],
  }

  return {
    api_raw: apiRaw,
    derived,
  }
}

export function rewriteClipUrl(getUrl: string, host: string) {
  let url = String(getUrl || '')
  try {
    const u = new URL(url)
    if (host) u.hostname = String(host)
    url = u.toString()
  } catch {
    // keep original
  }
  return url
}
