import type { PoolClient } from 'pg'
import { createHash } from 'node:crypto'
import { today } from '../shared'

export type Matrix = (string | number)[][]
export type Reports = Record<string, Matrix>

// Select only the columns needed by each report. No patient identifiers or free text notes.
export async function reports(c: PoolClient, clinic: string): Promise<Reports> {
  await c.query("select set_config('ayushma.clinic',$1,true)", [clinic])
  const date = today()
  async function query(sql: string): Promise<Matrix> {
    const { rows } = await c.query({ text: sql, values: [clinic, date], rowMode: 'array' })
    return rows.map((row) =>
      row.map((v: any) => (typeof v === 'number' && !Number.isFinite(v) ? 0 : v)),
    )
  }
  const income = await query(`select data->>'date' as day,
 sum(case when kind='Payments' then (data->>'amount')::numeric else 0 end)::float8,
 sum(case when kind='Refunds' then (data->>'amount')::numeric else 0 end)::float8,
 sum((data->>'amount')::numeric * case when kind='Payments' then 1 else -1 end)::float8
 from records where clinic=$1 and kind in ('Payments','Refunds') and data->>'date'<=$2 group by day order by day desc`)
  const expenses = await query(`with charges as (
 select r.data->>'date' as day, r.kind,
 coalesce((select a.data->>'amount' from records a where a.clinic=$1 and a.kind='Corrections' and a.expense=r.id and a.data->>'date'<=$2 order by a.created desc,a.number desc limit 1),r.data->>'amount')::numeric as amount
 from records r where r.clinic=$1 and (r.kind='Batches' or (r.kind='Expenses' and r.data->>'status'='Final')) and r.data->>'date'<=$2)
 select day, sum(case when kind='Expenses' then amount else 0 end)::float8,
 sum(case when kind='Batches' then amount else 0 end)::float8,sum(amount)::float8 from charges group by day order by day desc`)
  const stock = await query(`with inventory as (
 select m.number,m.data->>'name' as medicine_name,m.data->>'unit' as unit,
 coalesce(sum((b.data->>'remaining')::numeric) filter(where b.data->>'expiry'>=$2),0) as available,
 coalesce((m.data->>'reorder')::numeric,0) as threshold,
 min(b.data->>'expiry') filter(where (b.data->>'remaining')::numeric>0 and b.data->>'expiry'>=$2) as expiry,
 coalesce(sum((b.data->>'remaining')::numeric) filter(where b.data->>'expiry'<$2),0) as expired
 from records m left join records b on b.clinic=m.clinic and b.kind='Batches' and b.medicine=m.id
 where m.clinic=$1 and m.kind='Medicines' and m.data->>'status'='Active' group by m.id)
 select number,medicine_name,unit,available::float8,threshold::float8,
 case when available<=threshold then 'Low' else 'OK' end,coalesce(expiry,'—'),expired::float8,$2::text from inventory order by medicine_name,number`)
  return {
    'Ayushma Income': [
      ['Date (Colombo)', 'Payments (LKR)', 'Refunds (LKR)', 'Net collected (LKR)'],
      ...income,
    ],
    'Ayushma Expenses': [
      ['Date (Colombo)', 'Operating (LKR)', 'Stock purchases (LKR)', 'Cash expenses (LKR)'],
      ...expenses,
    ],
    'Ayushma Stock': [
      [
        'Medicine ID',
        'Medicine',
        'Unit',
        'Available',
        'Reorder level',
        'Status',
        'Next expiry',
        'Expired quantity',
        'As of (Colombo)',
      ],
      ...stock,
    ],
  }
}

type Tab = {
  properties: {
    sheetId: number
    title: string
    gridProperties: { rowCount: number; columnCount: number }
  }
  developerMetadata?: { metadataKey: string; metadataValue: string }[]
}
export function plan(tabs: Tab[], tables: Reports, clinic: string) {
  const requests: object[] = []
  const owner = createHash('sha256')
    .update('ayushma-v1/' + clinic)
    .digest('hex')
  const metadataKey = 'ayushmaReportV1'
  let next = Math.max(0, ...tabs.map((t) => t.properties.sheetId)) + 1
  for (const [title, rows] of Object.entries(tables)) {
    const tab = tabs.find((t) => t.properties.title === title)
    if (
      tab &&
      !tab.developerMetadata?.some(
        (m) => m.metadataKey === metadataKey && m.metadataValue === owner,
      )
    )
      throw Error('Unmanaged report tab')
    const sheetId = tab?.properties.sheetId ?? next++
    const width = rows[0].length
    const height = rows.length
    const previous = tab?.properties.gridProperties
    const gridProperties = {
      rowCount: Math.max(height, previous?.rowCount || 1),
      columnCount: Math.max(width, previous?.columnCount || 1),
      frozenRowCount: 1,
    }
    if (!tab) {
      requests.push(
        {
          addSheet: {
            properties: {
              title,
              sheetId,
              gridProperties: { ...gridProperties, rowCount: Math.max(2, height) },
            },
          },
        },
        {
          createDeveloperMetadata: {
            developerMetadata: {
              metadataKey,
              metadataValue: owner,
              location: { sheetId },
              visibility: 'DOCUMENT',
            },
          },
        },
      )
    } else {
      if (height > previous!.rowCount || width > previous!.columnCount)
        requests.push({
          updateSheetProperties: {
            properties: { sheetId, gridProperties },
            fields: 'gridProperties(rowCount,columnCount)',
          },
        })
      if (height < previous!.rowCount)
        requests.push({
          repeatCell: {
            range: {
              sheetId,
              startRowIndex: height,
              endRowIndex: previous!.rowCount,
              startColumnIndex: 0,
              endColumnIndex: width,
            },
            cell: {},
            fields: 'userEnteredValue',
          },
        })
    }
    const range = {
      sheetId,
      startRowIndex: 0,
      endRowIndex: height,
      startColumnIndex: 0,
      endColumnIndex: width,
    }
    requests.push({
      updateCells: {
        range,
        fields: 'userEnteredValue,userEnteredFormat',
        rows: rows.map((row, i) => ({
          values: row.map((value, j) => {
            if (
              typeof value === 'number' &&
              (!Number.isFinite(value) || Math.abs(value) > Number.MAX_SAFE_INTEGER / 100)
            )
              throw Error('Invalid report amount')
            return {
              userEnteredValue:
                typeof value === 'number' ? { numberValue: value } : { stringValue: value },
              userEnteredFormat:
                i === 0
                  ? {
                      textFormat: { bold: true },
                      backgroundColor: { red: 0.94, green: 0.94, blue: 0.95 },
                    }
                  : String(rows[0][j]).includes('LKR')
                    ? { numberFormat: { type: 'NUMBER', pattern: '#,##0.00' } }
                    : {},
            }
          }),
        })),
      },
    })
    if (!tab)
      requests.push({
        updateDimensionProperties: {
          range: { sheetId, dimension: 'COLUMNS', startIndex: 0, endIndex: width },
          properties: { pixelSize: 184 },
          fields: 'pixelSize',
        },
      })
  }
  if (Buffer.byteLength(JSON.stringify(requests)) > 1900000) throw Error('Report too large')
  return requests
}

type Request = (url: string, body?: unknown) => Promise<any>
export async function publish(id: string, clinic: string, tables: Reports, request: Request) {
  const base = 'https://sheets.googleapis.com/v4/spreadsheets/' + id
  const meta = await request(base + '?fields=sheets(properties,developerMetadata)')
  const requests = plan(meta.sheets, tables, clinic)
  await request(base + ':batchUpdate', { requests })
  const params = new URLSearchParams({ valueRenderOption: 'UNFORMATTED_VALUE' })
  for (const [name, rows] of Object.entries(tables))
    params.append(
      'ranges',
      "'" + name + "'!A1:" + String.fromCharCode(64 + rows[0].length) + rows.length,
    )
  const result = await request(base + '/values:batchGet?' + params)
  for (const [i, rows] of Object.values(tables).entries()) {
    if (JSON.stringify(result.valueRanges[i]?.values) !== JSON.stringify(rows))
      throw Error('Verification failed')
  }
}
