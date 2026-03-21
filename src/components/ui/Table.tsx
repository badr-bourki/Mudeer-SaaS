import React from 'react'
import { Card } from './Card'
import { cn } from '@/lib/utils'

interface Column<T> {
  header: React.ReactNode
  accessor: (row: T) => React.ReactNode
  className?: string
}

interface TableProps<T> {
  columns: Column<T>[]
  data: T[]
  isLoading?: boolean
  onRowClick?: (row: T) => void
  emptyState?: React.ReactNode
}

export function Table<T extends { id: string | number }>({
  columns,
  data,
  isLoading,
  onRowClick,
  emptyState,
}: TableProps<T>) {
  if (isLoading) {
    return (
      <Card className="p-0 overflow-hidden">
        <table className="data-table">
          <thead>
            <tr>
              {columns.map((col, i) => (
                <th key={i}>{col.header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[...Array(5)].map((_, i) => (
              <tr key={i}>
                {columns.map((_, j) => (
                  <td key={j}>
                    <div className="h-4 bg-gray-200 rounded animate-pulse-soft w-2/3" />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    )
  }

  if (data.length === 0 && emptyState) {
    return <>{emptyState}</>
  }

  return (
    <Card className="p-0 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="data-table">
          <thead>
            <tr>
              {columns.map((col, i) => (
                <th key={i} className={col.className}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row) => (
              <tr
                key={row.id}
                onClick={() => onRowClick?.(row)}
                className={cn(onRowClick && 'cursor-pointer hover:bg-gray-50')}
              >
                {columns.map((col, i) => (
                  <td key={i} className={col.className}>
                    {col.accessor(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}
