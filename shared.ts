export type Row = { id: string; version: number; number: string; date: string; [key: string]: any }
export const fields: Record<string, string> = {
  Patients:
    'name* dob@ age# gender phone alternatePhone address occupation emergencyContact emergencyPhone allergies~ consent~ notes~ status',
  Visits:
    'patient* time type complaint* duration illness~ history~ surgeries allergies medications previousTreatments findings~ bloodPressure pulse# temperature# weight# height# diagnosis investigations~ plan~ clinicalNotes~ lifestyle diet response progress followUp@ furtherPlan~ prakriti vikriti vata pitta kapha dosha agni ama dhatu bala nidana samprapti ayurvedaDiagnosis observations~ status',
  Amendments: 'patient* visit* reason* correction~*',
  Treatments: 'name* category description~ price$* minimum$ maximum$ pricing duration# status',
  Procedures:
    'patient* visit* treatment* bodyArea oil paththu quantity#* duration# response price$* overrideReason notes~',
  Prescriptions: 'patient* visit* items* advice~ status',
  Invoices: 'patient* visit items* discount$ discountType format notes~ status',
  Payments: 'invoice* amount$* method* reference',
  Refunds: 'invoice* amount$* reason* method*',
  Credits: 'invoice* amount$* reason*',
  Cancellations: 'invoice* reason*',
  Appointments: 'patient provisionalName phone time* duration#* type reason notes~ visit status',
  Medicines: 'name* category description~ unit* cost$ price$* reorder# status',
  Suppliers: 'name* phone address notes~',
  Batches: 'medicine* supplier batch* manufactured@ expiry@* quantity#* cost$*',
  Movements: 'medicine* batchRef patient visit action* quantity#* reason*',
  Expenses: 'category* description* amount$* method* payee reference notes~ status',
  Corrections: 'expense* amount$* reason*',
  Settings:
    'clinicName* address phone email website doctorName qualifications registration contact prefix format footer method duration# assessmentOptions~ treatmentCategories medicineCategories privacy~ retention~',
  Documents: 'patient visit expense title* file*',
}
export const links: Record<string, string> = {
  patient: 'Patients',
  visit: 'Visits',
  invoice: 'Invoices',
  medicine: 'Medicines',
  supplier: 'Suppliers',
  treatment: 'Treatments',
  expense: 'Expenses',
  batchRef: 'Batches',
}
export const options: Record<string, string[]> = {
  method: ['Cash', 'Bank transfer', 'Card', 'Other'],
  format: ['Detailed', 'Simple'],
  discountType: ['Fixed', 'Percent'],
  action: ['Dispense', 'Sale', 'Consume', 'Damage', 'Expired', 'Remove', 'Return'],
  unit: 'Tablets Capsules Grams Kilograms Millilitres Litres Bottles Packs Pieces'.split(' '),
  gender: ['Female', 'Male', 'Other', 'Unspecified'],
}
export const statuses = (k: string) =>
  k === 'Appointments'
    ? ['Scheduled', 'Completed', 'Cancelled', 'Missed']
    : ['Patients', 'Medicines', 'Treatments'].includes(k)
      ? ['Active', 'Archived']
      : ['Draft', 'Final']
export const today = (d = new Date()) => new Date(+d + 19800000).toISOString().slice(0, 10)
export const keys = (k: string) => fields[k].split(' ').map((x) => x.replace(/\W/g, ''))
export const label = (s: string) =>
  s.replace(/([A-Z])/g, ' $1').replace(/^./, (x) => x.toUpperCase())
export const money = (v: any) =>
  Number(v || 0).toLocaleString('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
