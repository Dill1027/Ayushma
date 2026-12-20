import type { PoolClient } from 'pg'
import { save } from './service'
import { today } from '../shared'
export async function seed(c: PoolClient, clinic: string) {
  const add = (k: string, d: any) => save(c, clinic, '', k, d)
  const names = [
    'Oil application',
    'Ankle Paththu',
    'Wrist Paththu',
    'Knee Paththu',
    'Back Paththu',
    'Shoulder Paththu',
    'Back + Leg Paththu',
    'Zinc plaster',
  ]
  for (const [i, name] of names.entries()) {
    const price = [300, 500, 500, 500, 600, 600, 900, 400][i]
    await add('Treatments', {
      name,
      price,
      minimum: price,
      maximum: price + ([0, 7].includes(i) ? 0 : 100),
      category: 'Sample • approval pending',
      status: 'Active',
    })
  }
  for (let i = 0; i < 3; i++) {
    const medicine = await add('Medicines', {
      name: ['Sample oil', 'Sample powder', 'Sample tablets'][i],
      unit: ['Bottles', 'Packs', 'Tablets'][i],
      price: 200,
      reorder: 5,
      status: 'Active',
    })
    await add('Batches', {
      medicine,
      batch: 'DEMO',
      expiry: today(new Date(Date.now() + 86400000 * (20 + i * 90))),
      quantity: 3 + i * 20,
      cost: 80,
    })
  }
  for (let i = 0; i < 12; i++) {
    const date = today(new Date(Date.now() - Math.max(0, i - 4) * 86400000))
    const patient = await add('Patients', {
      date,
      name:
        ['Amaya Example', 'Nimal Demo', 'Kavini Sample', 'Dilan Example', 'Saman Demo'][i] ||
        'Test Patient ' + i,
      status: 'Active',
    })
    const visit = await add('Visits', {
      patient,
      date,
      complaint: 'Fictional visit',
      status: 'Final',
    })
    await add('Appointments', {
      patient,
      date,
      time: String(9 + i).padStart(2, '0') + ':00',
      duration: 30,
      type: i % 2 ? 'Consultation' : 'Follow-up',
      status: i > 4 ? 'Completed' : 'Scheduled',
    })
    const invoice = await add('Invoices', {
      patient,
      visit,
      date,
      items: [
        {
          name: names[i % 8],
          quantity: 1,
          price: 500 + i * 100,
          unit: 'session',
          category: 'Treatment',
        },
      ],
      status: 'Final',
    })
    await add('Payments', { invoice, date, amount: i % 3 ? 500 + i * 100 : 300, method: 'Cash' })
  }
}
