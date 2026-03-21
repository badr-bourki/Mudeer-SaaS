import React from 'react'
import { Document, Page, Text, View, StyleSheet, Font, Image } from '@react-pdf/renderer'
import type { InvoiceWithDetails, Company } from '@/types'
import { formatCurrency, formatDate } from '@/lib/formatters'

// Register fonts
// We use public CDNs for Arabic support in React-PDF
Font.register({
  family: 'Tajawal',
  fonts: [
    { src: 'https://fonts.gstatic.com/s/tajawal/v9/Iura6YBj_oCad4k1nzSBC45I.ttf', fontWeight: 'bold' },
    { src: 'https://fonts.gstatic.com/s/tajawal/v9/IurT6YBj_oCad4k1l_yI.ttf', fontWeight: 'normal' },
  ],
})

Font.register({
  family: 'Syne',
  fonts: [
    { src: 'https://fonts.gstatic.com/s/syne/v22/8vIJ7w4LzqEulWwa01VmbwY.ttf', fontWeight: 'bold' }
  ],
})

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: 'Tajawal',
    fontSize: 10,
    color: '#1A1917',
    backgroundColor: '#FFFFFF',
    flexDirection: 'column',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 40,
  },
  logo: {
    width: 80,
    height: 80,
    objectFit: 'contain',
  },
  companyName: {
    fontFamily: 'Syne',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  companyDetails: {
    color: '#8A8680',
    fontSize: 9,
    lineHeight: 1.4,
  },
  titleBlock: {
    alignItems: 'flex-end',
  },
  invoiceTitle: {
    fontFamily: 'Syne',
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1B4FD8',
    marginBottom: 8,
  },
  metaGroup: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 4,
    gap: 8,
  },
  metaLabel: {
    color: '#8A8680',
    textAlign: 'right',
  },
  metaValue: {
    fontWeight: 'bold',
    minWidth: 80,
    textAlign: 'right',
  },
  clientsBlock: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 40,
    padding: 15,
    backgroundColor: '#F9F8F6',
    borderRadius: 6,
  },
  clientInfo: {
    width: '50%',
  },
  clientLabel: {
    color: '#8A8680',
    marginBottom: 4,
    fontSize: 9,
  },
  clientName: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  clientDetails: {
    fontSize: 10,
    lineHeight: 1.4,
  },
  table: {
    width: '100%',
    marginBottom: 30,
  },
  tableHeader: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E3DE',
    paddingBottom: 8,
    marginBottom: 8,
  },
  tableColDesc: { width: '45%' },
  tableColQty: { width: '10%', textAlign: 'center' },
  tableColPrice: { width: '15%', textAlign: 'right' },
  tableColTva: { width: '10%', textAlign: 'center' },
  tableColTotal: { width: '20%', textAlign: 'right' },
  tableHeaderItem: {
    color: '#8A8680',
    fontSize: 9,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#F9F8F6',
    paddingVertical: 8,
  },
  tableCellDescMain: {
    fontWeight: 'bold',
    marginBottom: 2,
  },
  tableCellDescSub: {
    color: '#8A8680',
    fontSize: 8,
  },
  summaryBlock: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 20,
  },
  summaryBox: {
    width: '40%',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  summaryLabel: {
    color: '#8A8680',
  },
  summaryValue: {
    fontFamily: 'Helvetica', // fallback for numbers
  },
  tvaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  tvaLabel: {
    fontSize: 9,
    color: '#8A8680',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 8,
    marginTop: 4,
    borderTopWidth: 1,
    borderTopColor: '#E5E3DE',
  },
  totalLabel: {
    fontWeight: 'bold',
    fontSize: 12,
  },
  totalValue: {
    fontWeight: 'bold',
    fontSize: 12,
    color: '#1B4FD8',
  },
  notesBox: {
    marginTop: 40,
    padding: 10,
    backgroundColor: '#F9F8F6',
    borderRadius: 4,
  },
  notesLabel: {
    fontSize: 9,
    color: '#8A8680',
    marginBottom: 4,
  },
  footer: {
    position: 'absolute',
    bottom: 40,
    left: 40,
    right: 40,
    borderTopWidth: 1,
    borderTopColor: '#E5E3DE',
    paddingTop: 10,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 8,
    color: '#8A8680',
    textAlign: 'center',
    lineHeight: 1.5,
  }
})

interface Props {
  invoice: InvoiceWithDetails
  company: Company
}

export function InvoiceDocument({ invoice, company }: Props) {
  const isAr = invoice.lang === 'ar'

  // Pre-calculate TVA Breakdown
  const tvaMap: Record<string, number> = {}
  invoice.items.forEach(item => {
    const tvaAmount = item.total * (item.tva_rate / 100)
    if (!tvaMap[item.tva_rate]) tvaMap[item.tva_rate] = 0
    tvaMap[item.tva_rate] += tvaAmount
  })
  const tvaBreakdown = Object.entries(tvaMap)
    .map(([rate, amount]) => ({ rate: Number(rate), amount }))
    .filter(t => t.amount > 0)

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        
        {/* Header Region */}
        <View style={styles.header}>
          <View>
            {company.logo_url ? (
               <Image style={styles.logo} src={company.logo_url} />
            ) : (
               <Text style={styles.companyName}>{company.name}</Text>
            )}
            <Text style={styles.companyDetails}>{company.address}</Text>
            <Text style={styles.companyDetails}>{company.city}</Text>
            <Text style={styles.companyDetails}>{company.email} | {company.phone}</Text>
          </View>
          
          <View style={styles.titleBlock}>
            <Text style={styles.invoiceTitle}>
              {isAr ? 'فاتورة' : 'FACTURE'}
            </Text>
            <View style={styles.metaGroup}>
              <Text style={styles.metaLabel}>{isAr ? 'Nº Facture / رقم' : 'Numéro'}</Text>
              <Text style={styles.metaValue}>{invoice.number}</Text>
            </View>
            <View style={styles.metaGroup}>
              <Text style={styles.metaLabel}>{isAr ? 'Date / التاريخ' : 'Date d\'émission'}</Text>
              <Text style={styles.metaValue}>{formatDate(invoice.date, invoice.lang)}</Text>
            </View>
            <View style={styles.metaGroup}>
              <Text style={styles.metaLabel}>{isAr ? 'Échéance / الاستحقاق' : 'Date d\'échéance'}</Text>
              <Text style={styles.metaValue}>{formatDate(invoice.due_date, invoice.lang)}</Text>
            </View>
          </View>
        </View>

        {/* Client & Legal Block */}
        <View style={styles.clientsBlock}>
          <View style={styles.clientInfo}>
            <Text style={styles.clientLabel}>
              {isAr ? 'إلى العميل / Émis à' : 'Facturé à'}
            </Text>
            <Text style={styles.clientName}>{invoice.client.name}</Text>
            <Text style={styles.clientDetails}>{invoice.client.address || ''}</Text>
            <Text style={styles.clientDetails}>{invoice.client.ice ? `ICE: ${invoice.client.ice}` : ''}</Text>
          </View>
          
          <View style={styles.clientInfo}>
             <Text style={styles.clientLabel}>
              {isAr ? 'المعلومات القانونية / Infos légales' : 'Informations légales'}
            </Text>
            <Text style={styles.clientDetails}>ICE: {company.ice}</Text>
            <Text style={styles.clientDetails}>RC: {company.rc}</Text>
            <Text style={styles.clientDetails}>IF: {company.if_num}</Text>
            {company.patente && <Text style={styles.clientDetails}>Patente: {company.patente}</Text>}
          </View>
        </View>

        {/* Table items */}
        <View style={styles.table}>
          <View style={styles.tableHeader}>
             <Text style={[styles.tableColDesc, styles.tableHeaderItem]}>{isAr ? 'البيان / Description' : 'Description'}</Text>
             <Text style={[styles.tableColQty, styles.tableHeaderItem]}>{isAr ? 'الكمية / Qté' : 'Qté'}</Text>
             <Text style={[styles.tableColPrice, styles.tableHeaderItem]}>{isAr ? 'السعر / Prix Unitaire' : 'Prix HT'}</Text>
             <Text style={[styles.tableColTva, styles.tableHeaderItem]}>TVA</Text>
             <Text style={[styles.tableColTotal, styles.tableHeaderItem]}>{isAr ? 'المجموع / Total HT' : 'Total HT'}</Text>
          </View>

          {invoice.items.map((item, idx) => (
            <View style={styles.tableRow} key={idx}>
              <View style={styles.tableColDesc}>
                <Text style={styles.tableCellDescMain}>{item.description}</Text>
                {item.desc_fr && <Text style={styles.tableCellDescSub}>{item.desc_fr}</Text>}
              </View>
              <Text style={styles.tableColQty}>{item.quantity}</Text>
              <Text style={styles.tableColPrice}>{formatCurrency(item.unit_price).replace('DH', '')}</Text>
              <Text style={styles.tableColTva}>{item.tva_rate}%</Text>
              <Text style={styles.tableColTotal}>{formatCurrency(item.total).replace('DH', '')}</Text>
            </View>
          ))}
        </View>

        {/* Totals Summary */}
        <View style={styles.summaryBlock}>
          <View style={styles.summaryBox}>
             <View style={styles.summaryRow}>
               <Text style={styles.summaryLabel}>{isAr ? 'المجموع بدون ضريبة / Total HT' : 'Total HT'}</Text>
               <Text style={styles.summaryValue}>{formatCurrency(invoice.subtotal)}</Text>
             </View>
             
             {tvaBreakdown.map((tva, i) => (
               <View style={styles.tvaRow} key={i}>
                 <Text style={styles.tvaLabel}>TVA ({tva.rate}%)</Text>
                 <Text style={styles.summaryValue}>{formatCurrency(tva.amount)}</Text>
               </View>
             ))}

             <View style={styles.totalRow}>
               <Text style={styles.totalLabel}>{isAr ? 'المبلغ الإجمالي / Total TTC' : 'Total TTC'}</Text>
               <Text style={styles.totalValue}>{formatCurrency(invoice.total)}</Text>
             </View>
          </View>
        </View>

        {/* Notes */}
        {invoice.notes && (
          <View style={styles.notesBox}>
            <Text style={styles.notesLabel}>{isAr ? 'ملاحظات / Notes complémentaires' : 'Notes complémentaires'}</Text>
            <Text style={{ fontSize: 10, lineHeight: 1.5 }}>{invoice.notes}</Text>
          </View>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            {isAr ? 'نشكركم على ثقتكم في خدماتنا. ' : 'Merci pour votre confiance. '}
            {company.bank_name ? `Banque: ${company.bank_name} ` : ''}
            {company.iban ? `| RIB/IBAN: ${company.iban}` : ''}
          </Text>
          <Text style={[styles.footerText, { marginTop: 4, color: '#C9C6BE' }]}>
            Généré par Mudeer.
          </Text>
        </View>

      </Page>
    </Document>
  )
}
