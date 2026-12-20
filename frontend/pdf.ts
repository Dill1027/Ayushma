import { PDFDocument, rgb } from 'pdf-lib'
import fontkit from '@pdf-lib/fontkit'
import inter from '@fontsource/inter/files/inter-latin-400-normal.woff?url'
import sinhala from '@fontsource/noto-sans-sinhala/files/noto-sans-sinhala-sinhala-400-normal.woff?url'
import { money } from '../shared'
export async function documentFile(
  clinic: any,
  name: string,
  summary: string,
  table: any[][],
  footer: string,
) {
  const pdf = await PDFDocument.create()
  pdf.registerFontkit(fontkit)
  const bytes = (url: string) => fetch(url).then((r) => r.arrayBuffer())
  const font = await pdf.embedFont(await bytes(inter), { subset: true })
  const si = await pdf.embedFont(await bytes(sinhala), { subset: true })
  const logo = await pdf.embedPng(await bytes('/ayushma-192.png'))
  const purple = rgb(0.35, 0.2, 0.54),
    ink = rgb(0.16, 0.14, 0.21)
  let page = pdf.addPage([595, 842]),
    y = 800
  const text = (value: string, x: number, width: number, size = 10, draw = true) => {
    let offset = 0,
      line = 0
    for (const char of value.normalize()) {
      const face = /[\u0d80-\u0dff]/.test(char) ? si : font
      const w = face.widthOfTextAtSize(char, size)
      if (offset + w > width || char === '\n') {
        offset = 0
        line += size + 5
      }
      if (char === '\n') continue
      if (draw)
        page.drawText(char, {
          font: face,
          size,
          x: x + offset,
          y: y - line,
          color: size > 12 ? purple : ink,
        })
      offset += w
    }
    return line + size + 5
  }
  page.drawImage(logo, { x: 40, y: 765, width: 40, height: 40 })
  y -= text(clinic.clinicName || 'Ayushma Ayurveda Medical Center', 92, 460, 16)
  y -= text(
    [clinic.address, clinic.phone, clinic.doctorName, clinic.qualifications, clinic.registration]
      .filter(Boolean)
      .join(' · '),
    92,
    460,
  )
  y -= 28
  y -= text(name, 40, 515, 15)
  y -= text(summary, 40, 515)
  y -= 18
  const next = () => {
    page = pdf.addPage([595, 842])
    y = 794
  }
  const width = 515 / table[0].length
  function row(values: any[], header = false) {
    const cells = values.map((v) => (typeof v === 'number' ? money(v) : String(v ?? '')))
    const height = Math.max(...cells.map((v) => text(v, 0, width - 14, 10, false))) + 10
    if (y - height < 58) {
      next()
      if (!header) row(table[0], true)
    }
    if (header)
      page.drawRectangle({
        x: 40,
        y: y - height + 15,
        width: 515,
        height,
        color: rgb(0.94, 0.91, 0.98),
      })
    cells.forEach((v, i) => text(v, 47 + i * width, width - 14))
    y -= height
    page.drawLine({
      start: { x: 40, y: y + 15 },
      end: { x: 555, y: y + 15 },
      thickness: 0.5,
      color: rgb(0.89, 0.88, 0.93),
    })
  }
  table.forEach((r, i) => row(r, i === 0))
  if (y < 110) next()
  y -= 22
  text(footer, 40, 515)
  pdf
    .getPages()
    .forEach((p, i) =>
      p.drawText(i + 1 + ' / ' + pdf.getPageCount(), {
        font,
        size: 9,
        x: 514,
        y: 28,
        color: purple,
      }),
    )
  return new File([new Uint8Array(await pdf.save())], 'Ayushma.pdf', { type: 'application/pdf' })
}
export function download(file: File) {
  const url = URL.createObjectURL(file),
    a = document.createElement('a')
  a.href = url
  a.download = file.name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
