import { pdf } from '@react-pdf/renderer'
import { InvoiceDocument } from './InvoiceDocument'
import type { InvoiceWithDetails, Company } from '@/types'

export const usePdfDownloader = () => {
  const downloadPdf = async (invoice: InvoiceWithDetails, company: Company) => {
    const asPdf = pdf(<InvoiceDocument invoice={invoice} company={company} />)
    
    const blob = await asPdf.toBlob()
    const url = URL.createObjectURL(blob)
    
    const link = document.createElement('a')
    link.href = url
    link.download = `Facture-${invoice.number}.pdf`
    link.click()
    
    URL.revokeObjectURL(url)
  }

  const openPdf = async (invoice: InvoiceWithDetails, company: Company) => {
    const asPdf = pdf(<InvoiceDocument invoice={invoice} company={company} />)
    
    const blob = await asPdf.toBlob()
    const url = URL.createObjectURL(blob)
    window.open(url, '_blank')
    // don't revoke immediately or window.open might fail
  }

  return { downloadPdf, openPdf }
}
