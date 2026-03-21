import React from 'react'
import { Plus, Search, Edit2, Trash2, PackageSearch } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { useT } from '@/i18n'
import { formatCurrency } from '@/lib/formatters'
import { PageHeader } from '@/components/ui/PageHeader'
import { Button } from '@/components/ui/Button'
import { Input, Select } from '@/components/ui/Input'
import { Table } from '@/components/ui/Table'
import { EmptyState } from '@/components/ui/EmptyState'
import { Badge } from '@/components/ui/Badge'
import { ProductForm } from '@/components/forms/ProductForm'
import { useProductsStore, useProducts, useDeleteProduct } from '@/store/productsStore'
import type { Product } from '@/types'

export default function ProductsPage() {
  const { t, i18n } = useT()
  const lang = i18n.language as 'ar' | 'fr'
  const { company } = useAuthStore()
  
  const { 
    searchQuery, setSearchQuery, 
    typeFilter, setTypeFilter, 
    openDrawer 
  } = useProductsStore()

  const { data: products = [], isLoading } = useProducts(company?.id, searchQuery)
  const deleteProduct = useDeleteProduct()

  // Apply extra client-side filter
  const filteredProducts = products.filter(p => {
    if (typeFilter === 'all') return true
    return p.category === typeFilter
  })

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (!company) return
    const msg = lang === 'ar' ? 'هل أنت متأكد من الحذف؟' : 'Êtes-vous sûr de vouloir supprimer ?'
    if (confirm(msg)) {
      await deleteProduct.mutateAsync({ id, companyId: company.id })
    }
  }

  const columns = [
    {
      header: lang === 'ar' ? 'الاسم' : 'Nom',
      accessor: (row: Product) => (
        <div>
          <p className="font-bold text-ink">{row.name}</p>
          {row.name_fr && <p className="text-xs text-muted">{row.name_fr}</p>}
        </div>
      )
    },
    {
      header: lang === 'ar' ? 'النوع' : 'Type',
      accessor: (row: Product) => (
        <Badge variant={row.category === 'product' ? 'blue' : 'yellow'}>
          {row.category === 'product' 
            ? (lang === 'ar' ? 'منتج' : 'Produit')
            : (lang === 'ar' ? 'خدمة' : 'Service')}
        </Badge>
      )
    },
    {
      header: lang === 'ar' ? 'السعر (بدون ضريبة)' : 'Prix (HT)',
      className: 'text-left ltr',
      accessor: (row: Product) => (
        <span className="font-mono">{formatCurrency(row.unit_price)}</span>
      )
    },
    {
      header: lang === 'ar' ? 'الضريبة' : 'TVA',
      className: 'text-center',
      accessor: (row: Product) => (
        <Badge variant="gray">{row.tva_rate}%</Badge>
      )
    },
    {
      header: lang === 'ar' ? 'الإجراءات' : 'Actions',
      className: 'w-[100px] text-center',
      accessor: (row: Product) => (
        <div className="flex items-center justify-center gap-2">
          <button 
            onClick={(e) => { e.stopPropagation(); openDrawer(row) }}
            className="p-1.5 text-muted hover:text-accent bg-bg hover:bg-accent-light rounded transition-colors"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button 
            onClick={(e) => handleDelete(row.id, e)}
            className="p-1.5 text-muted hover:text-danger bg-bg hover:bg-danger/10 rounded transition-colors"
            disabled={deleteProduct.isPending}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ]

  return (
    <>
      <PageHeader 
        title={t('nav.products')} 
        action={
          <Button onClick={() => openDrawer()} className="gap-2">
            <Plus className="w-5 h-5" />
            {t('products.addBtn', { defaultValue: 'إضافة جديد' })}
          </Button>
        }
      />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <Input 
            placeholder={t('misc.search')} 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pr-10" // Space for icon in RTL
          />
        </div>
        <div className="w-48">
          <Select 
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as any)}
          >
            <option value="all">{lang === 'ar' ? 'الكل' : 'Tous'}</option>
            <option value="product">{lang === 'ar' ? 'المنتجات فقط' : 'Produits'}</option>
            <option value="service">{lang === 'ar' ? 'الخدمات فقط' : 'Services'}</option>
          </Select>
        </div>
      </div>

      <Table 
        columns={columns} 
        data={filteredProducts} 
        isLoading={isLoading}
        onRowClick={(row) => openDrawer(row)}
        emptyState={
          <EmptyState 
            iconNode={<PackageSearch className="w-16 h-16 opacity-50 mx-auto mb-4" />}
            title={lang === 'ar' ? 'لا توجد منتجات' : 'Aucun produit'}
            description={lang === 'ar' 
              ? 'قم بإضافة وتسجيل منتجاتك وخدماتك لتسريع إنشاء الفواتير'
              : 'Ajoutez vos produits et services pour facturer plus rapidement'}
            action={
              <Button onClick={() => openDrawer()} variant="secondary" className="gap-2">
                <Plus className="w-4 h-4" />
                {t('products.addBtn', { defaultValue: 'إضافة جديد' })}
              </Button>
            }
          />
        }
      />

      <ProductForm />
    </>
  )
}
