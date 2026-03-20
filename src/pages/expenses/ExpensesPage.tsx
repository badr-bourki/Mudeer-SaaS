import { useState } from 'react'
import { AppShell } from '@/components/layout/AppShell'
import { Button } from '@/components/ui/Button'
import { Input, Select } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { useUIStore } from '@/stores/uiStore'
import { formatMAD } from '@/lib/utils'
import type { Expense, ExpenseCategory } from '@/types'

const CATEGORY_LABELS: Record<ExpenseCategory, { ar: string; fr: string }> = {
  office: { ar: 'مكتب', fr: 'Bureau' },
  transport: { ar: 'نقل', fr: 'Transport' },
  utilities: { ar: 'خدمات', fr: 'Services publics' },
  marketing: { ar: 'تسويق', fr: 'Marketing' },
  salary: { ar: 'رواتب', fr: 'Salaires' },
  taxes: { ar: 'ضرائب', fr: 'Impôts' },
  other: { ar: 'أخرى', fr: 'Autres' },
}

const MOCK_EXPENSES: Expense[] = [
  {
    id: '1',
    company_id: 'c1',
    category: 'office',
    description: 'أدوات مكتبية',
    amount: 320,
    expense_date: '2025-02-10',
    created_at: new Date().toISOString(),
  },
  {
    id: '2',
    company_id: 'c1',
    category: 'transport',
    description: 'تكاليف السفر للعمل',
    amount: 780,
    expense_date: '2025-02-15',
    created_at: new Date().toISOString(),
  },
  {
    id: '3',
    company_id: 'c1',
    category: 'marketing',
    description: 'إعلانات فيسبوك',
    amount: 2500,
    expense_date: '2025-02-18',
    created_at: new Date().toISOString(),
  },
]

export function ExpensesPage() {
  const { addToast } = useUIStore()
  const [expenses, setExpenses] = useState<Expense[]>(MOCK_EXPENSES)
  const [showAdd, setShowAdd] = useState(false)
  const [category, setCategory] = useState<ExpenseCategory>('office')
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])

  const total = expenses.reduce((s, e) => s + e.amount, 0)

  const handleAdd = () => {
    if (!description || !amount) {
      addToast('يرجى ملء الحقول الإلزامية', 'error')
      return
    }
    const expense: Expense = {
      id: crypto.randomUUID(),
      company_id: 'c1',
      category,
      description,
      amount: Number(amount),
      expense_date: date,
      created_at: new Date().toISOString(),
    }
    setExpenses((prev) => [expense, ...prev])
    addToast('تم إضافة المصروف — Dépense ajoutée', 'success')
    setShowAdd(false)
    setDescription(''); setAmount('')
  }

  return (
    <AppShell
      pageTitle="المصاريف"
      pageTitleFr="Dépenses"
      actions={
        <Button size="sm" onClick={() => setShowAdd(true)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
          إضافة مصروف
        </Button>
      }
    >
      {/* Summary */}
      <div
        style={{
          display: 'inline-flex',
          gap: '20px',
          marginBottom: '20px',
          padding: '16px 24px',
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: '12px',
        }}
      >
        <div>
          <p style={{ fontSize: '12px', color: 'var(--muted)' }}>إجمالي المصاريف / Total</p>
          <p className="mono" style={{ fontSize: '22px', fontWeight: 700 }}>
            {formatMAD(total)}
          </p>
        </div>
        <div style={{ width: '1px', background: 'var(--border)' }} />
        <div>
          <p style={{ fontSize: '12px', color: 'var(--muted)' }}>عدد السجلات</p>
          <p style={{ fontSize: '22px', fontWeight: 700 }}>{expenses.length}</p>
        </div>
      </div>

      <div className="surface" style={{ overflow: 'hidden' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>التاريخ / Date</th>
              <th>الفئة / Catégorie</th>
              <th>الوصف / Description</th>
              <th>المبلغ / Montant</th>
            </tr>
          </thead>
          <tbody>
            {expenses.map((exp) => {
              const cat = CATEGORY_LABELS[exp.category]
              return (
                <tr key={exp.id}>
                  <td className="mono" style={{ color: 'var(--muted)', fontSize: '13px' }}>
                    {exp.expense_date}
                  </td>
                  <td>
                    <span
                      style={{
                        padding: '2px 10px',
                        borderRadius: '99px',
                        background: 'var(--bg)',
                        fontSize: '13px',
                        fontWeight: 500,
                      }}
                    >
                      {cat.ar} / {cat.fr}
                    </span>
                  </td>
                  <td>{exp.description}</td>
                  <td>
                    <span className="mono" style={{ fontWeight: 600, color: 'var(--danger)' }}>
                      {formatMAD(exp.amount)}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <Modal
        open={showAdd}
        onClose={() => setShowAdd(false)}
        title="إضافة مصروف"
        titleFr="Ajouter une dépense"
        footer={
          <>
            <Button onClick={handleAdd}>إضافة — Ajouter</Button>
            <Button variant="secondary" onClick={() => setShowAdd(false)}>إلغاء</Button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <Select label="الفئة" labelFr="Catégorie" value={category} onChange={(e) => setCategory(e.target.value as ExpenseCategory)}>
            {(Object.entries(CATEGORY_LABELS) as [ExpenseCategory, { ar: string; fr: string }][]).map(
              ([key, val]) => (
                <option key={key} value={key}>
                  {val.ar} / {val.fr}
                </option>
              ),
            )}
          </Select>
          <Input label="الوصف" labelFr="Description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="أدوات مكتبية..." />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <Input label="المبلغ (DH)" labelFr="Montant" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="500" />
            <Input label="التاريخ" labelFr="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
        </div>
      </Modal>
    </AppShell>
  )
}
