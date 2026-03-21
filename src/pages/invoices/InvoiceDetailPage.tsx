
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ArrowRight, ArrowLeft, Download, Eye, Send, Edit2, CheckCircle2, MessageSquare } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { useT } from '@/i18n'
import { ROUTES } from '@/router'
import { formatCurrency, formatDate, computeInvoiceTotals } from '@/lib/formatters'
import { useInvoiceDetails, useUpdateInvoiceStatus } from '@/store/invoicesStore'
import { usePdfDownloader } from '@/lib/pdf/usePdfDownloader'

import { PageHeader } from '@/components/ui/PageHeader'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'

export default function InvoiceDetailPage() {
  const { id } = useParams()
  const { t, i18n } = useT()
  const lang = i18n.language as 'ar' | 'fr'
  const { company } = useAuthStore()
  const navigate = useNavigate()
  
  const { data: invoice, isLoading } = useInvoiceDetails(id)
  const updateStatus = useUpdateInvoiceStatus()
  const { downloadPdf, openPdf } = usePdfDownloader()

  if (isLoading) {
    return <div className="p-8"><div className="w-12 h-12 rounded-full border-4 border-accent border-t-transparent animate-spin mx-auto"></div></div>
  }

  if (!invoice || !company) {
    return <div className="p-8 text-center text-danger font-bold">Invoice not found</div>
  }

  const handleStatusChange = async (newStatus: string) => {
    await updateStatus.mutateAsync({ id: invoice.id, status: newStatus, companyId: company.id })
  }

  const handleDownload = () => downloadPdf(invoice, company)
  const handlePreview = () => openPdf(invoice, company)

  const handleWhatsApp = () => {
    if (!invoice.client.phone) {
      alert(isAr(lang) ? 'رقم هاتف العميل غير متوفر' : 'Numéro de téléphone indisponible')
      return
    }
    const txt = isAr(lang) 
      ? `مرحباً ${invoice.client.name}،\nنرفق لكم تفاصيل الفاتورة رقم ${invoice.number} بمبلغ إجمالي قدره ${formatCurrency(invoice.total)}.\nشكراً لتعاملكم معنا!` 
      : `Bonjour ${invoice.client.name},\nVoici les détails de votre facture N° ${invoice.number} d'un montant total de ${formatCurrency(invoice.total)}.\nMerci pour votre confiance !`
    
    // Format Moroccan phone number for WhatsApp (replace starting 0 with 212)
    let phone = invoice.client.phone.replace(/\D/g, '')
    if (phone.startsWith('0')) phone = '212' + phone.substring(1)
      
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(txt)}`, '_blank')
  }

  // Recompute totals for breakdown display
  const itemsForCompute = invoice.items.map(item => ({
    qty: item.quantity,
    price: item.unit_price,
    tva: item.tva_rate
  }))
  const totals = computeInvoiceTotals(itemsForCompute)

  return (
    <div className="max-w-5xl mx-auto pb-12">
      <div className="mb-6">
        <Link to={ROUTES.invoices} className="text-sm font-medium text-muted hover:text-ink flex items-center gap-2 w-max">
          {lang === 'ar' ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
          {t('btn.back')}
        </Link>
      </div>

      <PageHeader 
        title={`${isAr(lang) ? 'فاتورة رقم' : 'Facture N°'} ${invoice.number}`}
        action={
          <div className="flex gap-2">
            {invoice.client.phone && company.plan !== 'trial' && company.plan !== 'starter' && (
              <Button variant="secondary" onClick={handleWhatsApp} className="gap-2 hidden sm:flex text-[#25D366] hover:bg-[#25D366]/10 border-[#25D366]/20">
                <MessageSquare className="w-4 h-4" />
                WhatsApp
              </Button>
            )}
            <Button variant="secondary" onClick={handlePreview} className="gap-2 hidden sm:flex">
              <Eye className="w-4 h-4" />
              {isAr(lang) ? 'معاينة' : 'Aperçu'}
            </Button>
            <Button onClick={handleDownload} className="gap-2">
              <Download className="w-4 h-4" />
              {isAr(lang) ? 'تحميل PDF' : 'Télécharger'}
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-border pb-6 mb-6">
              <div>
                <p className="text-sm text-muted mb-1">{isAr(lang) ? 'العميل' : 'Client'}</p>
                <h3 className="text-lg font-bold text-ink">{invoice.client.name}</h3>
                <p className="text-sm text-muted">{invoice.client.address}</p>
              </div>
              <div className="sm:text-right">
                <Badge status={invoice.status} className="mb-2 text-sm px-3 py-1" />
                <p className="text-sm font-medium text-ink">
                  {isAr(lang) ? 'تاريخ الإصدار' : 'Émise le'} : <span className="text-muted font-normal">{formatDate(invoice.date, lang)}</span>
                </p>
                <p className="text-sm font-medium text-ink mt-1">
                  {isAr(lang) ? 'تاريخ الاستحقاق' : 'Échéance'} : <span className="text-muted font-normal">{formatDate(invoice.due_date, lang)}</span>
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-muted pb-2">
                    <th className="text-start pb-3 font-medium">{isAr(lang) ? 'البيان' : 'Description'}</th>
                    <th className="text-center pb-3 font-medium">{isAr(lang) ? 'الكمية' : 'Qté'}</th>
                    <th className="text-end pb-3 font-medium">{isAr(lang) ? 'السعر (HT)' : 'Prix (HT)'}</th>
                    <th className="text-center pb-3 font-medium">TVA</th>
                    <th className="text-end pb-3 font-medium">{isAr(lang) ? 'المجموع (HT)' : 'Total (HT)'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {invoice.items.map((item, idx) => (
                    <tr key={idx} className="group">
                      <td className="py-4 pr-4">
                        <p className="font-bold text-ink">{item.description}</p>
                        {item.desc_fr && <p className="text-xs text-muted mt-1">{item.desc_fr}</p>}
                      </td>
                      <td className="py-4 text-center font-mono">{item.quantity}</td>
                      <td className="py-4 text-end font-mono ltr">{formatCurrency(item.unit_price)}</td>
                      <td className="py-4 text-center font-mono text-muted">{item.tva_rate}%</td>
                      <td className="py-4 text-end font-mono font-bold ltr">{formatCurrency(item.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {invoice.notes && (
            <Card className="p-6">
              <h4 className="text-sm font-bold text-ink mb-2">{isAr(lang) ? 'ملاحظات للعميل' : 'Notes'}</h4>
              <p className="text-sm text-muted whitespace-pre-line">{invoice.notes}</p>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card className="p-6 bg-accent-light/30 border-accent/20">
            <h3 className="text-lg font-bold text-ink mb-6">{isAr(lang) ? 'التفاصيل المالية' : 'Récapitulatif'}</h3>
            
            <div className="space-y-3 font-mono text-sm">
              <div className="flex justify-between items-center text-muted">
                <span className="font-sans">{isAr(lang) ? 'المجموع (HT)' : 'Total HT'}</span>
                <span>{formatCurrency(totals.subtotal)}</span>
              </div>
              
              {totals.tva_breakdown.map((tva: {rate: number, amount: number}, i: number) => (
                <div key={i} className="flex justify-between items-center text-muted">
                  <span className="font-sans">TVA ({tva.rate}%)</span>
                  <span>{formatCurrency(tva.amount)}</span>
                </div>
              ))}

              <div className="flex justify-between items-center text-muted border-b border-border/50 pb-3">
                <span className="font-sans">{isAr(lang) ? 'إجمالي الضريبة' : 'Total TVA'}</span>
                <span>{formatCurrency(totals.total_tva)}</span>
              </div>

              <div className="flex justify-between items-center text-ink text-xl font-bold pt-2">
                <span className="font-sans">{isAr(lang) ? 'المبلغ الإجمالي' : 'Total TTC'}</span>
                <span className="text-accent">{formatCurrency(totals.total)}</span>
              </div>
            </div>
          </Card>

          <Card className="p-6 space-y-3">
            <h4 className="font-bold text-ink mb-4">{isAr(lang) ? 'إدارة الفاتورة' : 'Gestion'}</h4>
            
            {invoice.status === 'draft' && (
              <Button 
                variant="primary" className="w-full gap-2 justify-center"
                onClick={() => handleStatusChange('sent')}
              >
                <Send className="w-4 h-4" />
                {isAr(lang) ? 'تأكيد وإرسال' : 'Valider & Envoyer'}
              </Button>
            )}

            {invoice.status === 'sent' && (
              <Button 
                className="w-full bg-success hover:bg-success/90 text-white gap-2 justify-center"
                onClick={() => handleStatusChange('paid')}
              >
                <CheckCircle2 className="w-4 h-4" />
                {isAr(lang) ? 'تأكيد الدفع' : 'Marquer comme payée'}
              </Button>
            )}

            <Button 
              variant="secondary" className="w-full gap-2 justify-center"
              onClick={() => navigate(ROUTES.invoiceEdit(invoice.id))}
            >
              <Edit2 className="w-4 h-4" />
              {isAr(lang) ? 'تعديل الفاتورة' : 'Modifier'}
            </Button>
          </Card>
        </div>
      </div>
    </div>
  )
}

function isAr(lang: string) {
  return lang === 'ar'
}
