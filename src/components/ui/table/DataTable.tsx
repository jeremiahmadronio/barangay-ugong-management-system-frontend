/** Reusable responsive data table with desktop table, mobile cards, and pagination. */
import React, { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import type { Column, RowAction } from './types'
import { TableActions } from './TableActions'
import { EmptyState } from './EmptyState'
import { Pagination } from './Pagination'

interface DataTableProps<T> {
  /** All rows to display (already filtered by the caller). */
  data: T[]
  /** Column definitions. */
  columns: Column<T>[]
  /** Unique key extractor for each row. */
  rowKey?: ((row: T) => string | number) | string
  keyExtractor?: (row: T) => string | number
  /** Optional per-row actions. Rendered in a trailing "Actions" column. */
  actions?: RowAction<T>[] | ((row: T) => RowAction<T>[])
  /** How row actions render. Defaults to 'menu'. */
  actionsVariant?: 'menu' | 'inline'
  /** Rows per page. Defaults to 7. */
  pageSize?: number
  /** Empty-state customization. */
  emptyTitle?: string
  emptyDescription?: string
  emptyImage?: string
  emptyAction?: React.ReactNode
  /** Optional card header (title/toolbar) rendered above the table. */
  header?: React.ReactNode
  /** Optional server-side pagination config. */
  serverPagination?: {
    page: number
    pageCount: number
    totalItems: number
    pageSize: number
    onPageChange: (page: number) => void
  }
  className?: string
}

const ALIGN: Record<'left' | 'center' | 'right', string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
}

/**
 * Config-driven data table with sticky-clean styling,
 * built-in client pagination (7 rows/page by default), framer-motion row animations,
 * an aesthetic empty state, and an optional per-row actions column.
 */
export function DataTable<T>({
  data,
  columns,
  rowKey,
  keyExtractor,
  actions,
  actionsVariant = 'menu',
  pageSize = 7,
  emptyTitle,
  emptyDescription,
  emptyImage,
  emptyAction,
  header,
  serverPagination,
  className = '',
}: DataTableProps<T>) {
  const [page, setPage] = useState(1)
  const isServerPaginated = Boolean(serverPagination)

  const resolveRowKey = (item: T, idx: number): string | number => {
    if (typeof rowKey === 'function') {
      try {
        return rowKey(item)
      } catch {
        return idx
      }
    }
    if (typeof keyExtractor === 'function') {
      try {
        return keyExtractor(item)
      } catch {
        return idx
      }
    }
    if (typeof rowKey === 'string' && item && (item as Record<string, unknown>)[rowKey] != null) {
      return (item as Record<string, unknown>)[rowKey] as string | number
    }
    if (item && typeof (item as Record<string, unknown>).id !== 'undefined') {
      return (item as Record<string, unknown>).id as string | number
    }
    return idx
  }

  const clientPageCount = Math.max(1, Math.ceil(data.length / pageSize))
  const safePage = Math.min(page, clientPageCount)

  // Reset to page 1 whenever the dataset shrinks below the current page.
  if (!isServerPaginated && page !== safePage) setPage(safePage)

  const pageRows = useMemo(
    () => (isServerPaginated ? data : data.slice((safePage - 1) * pageSize, safePage * pageSize)),
    [data, isServerPaginated, safePage, pageSize],
  )

  const totalCols = columns.length + (actions ? 1 : 0)
  const rawPage = serverPagination?.page ?? safePage
  const paginationPage = typeof rawPage === 'number' && !Number.isNaN(rawPage) ? Math.max(1, rawPage) : 1

  const rawPageCount = serverPagination?.pageCount ?? clientPageCount
  const paginationPageCount = typeof rawPageCount === 'number' && !Number.isNaN(rawPageCount) ? Math.max(1, rawPageCount) : 1

  const rawTotal = serverPagination?.totalItems ?? data.length
  const paginationTotalItems = typeof rawTotal === 'number' && !Number.isNaN(rawTotal) ? Math.max(0, rawTotal) : 0

  const rawPageSize = serverPagination?.pageSize ?? pageSize
  const paginationPageSize = typeof rawPageSize === 'number' && !Number.isNaN(rawPageSize) ? Math.max(1, rawPageSize) : 7

  const rawChange = serverPagination?.onPageChange ?? setPage
  const handlePageChange = (targetPage: number) => {
    if (typeof targetPage === 'number' && !Number.isNaN(targetPage) && targetPage >= 1 && targetPage <= paginationPageCount) {
      rawChange(targetPage)
    }
  }

  return (
    <div
      className={`overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs ${className}`}
    >
      {header && (
        <div className="border-b border-slate-100 px-5 py-3.5">{header}</div>
      )}

      {/* Mobile Card / Box View (Visible on < md) */}
      <div className="md:hidden p-3 space-y-3 bg-slate-50/50">
        {pageRows.length === 0 ? (
          <EmptyState
            title={emptyTitle}
            description={emptyDescription}
            image={emptyImage}
            action={emptyAction}
          />
        ) : (
          pageRows.map((row, i) => {
            // Find a profile / name column to prioritize in the header if available
            const profileColIdx = columns.findIndex(
              (c) =>
                /name|profile|resident|user|complainant|respondent|title/i.test(c.key) ||
                /name|profile|resident|user|complainant|respondent|title/i.test(String(c.header))
            )

            // Header column: use profile column if found and not too far down, else columns[0]
            const headerCol = profileColIdx >= 0 && profileColIdx <= 2 ? columns[profileColIdx] : columns[0]
            // ID column: if headerCol is not columns[0], columns[0] might be an ID/reference number
            const subHeaderCol = headerCol !== columns[0] ? columns[0] : null
            // Remaining columns: all columns except headerCol and subHeaderCol
            const remainingCols = columns.filter((c) => c !== headerCol && c !== subHeaderCol)

            return (
              <motion.div
                key={`mobile-${resolveRowKey(row, i)}-${i}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: Math.min(i * 0.025, 0.15) }}
                className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-2xs space-y-2.5"
              >
                {/* Card Header: Primary Identity + Sub-badge + Actions */}
                <div className="flex items-start justify-between gap-2.5 pb-2 border-b border-slate-100">
                  <div className="min-w-0 flex-1">
                    {subHeaderCol && (
                      <div className="mb-1.5 flex items-center gap-1.5">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200/80 font-mono">
                          {subHeaderCol.render
                            ? subHeaderCol.render(row)
                            : String((row as Record<string, unknown>)[subHeaderCol.key] ?? '—')}
                        </span>
                      </div>
                    )}
                    {headerCol && (
                      <div>
                        {headerCol.render ? (
                          headerCol.render(row)
                        ) : (
                          <div>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                              {typeof headerCol.header === 'string' ? headerCol.header : ''}
                            </span>
                            <span className="text-sm font-semibold text-slate-900 break-words">
                              {String((row as Record<string, unknown>)[headerCol.key] ?? '—')}
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  {actions && (
                    <div className="shrink-0 pt-0.5">
                      <TableActions
                        row={row}
                        actions={actions}
                        variant={actionsVariant}
                      />
                    </div>
                  )}
                </div>

                {/* Card Fields: Remaining Columns as Key-Value Rows */}
                {remainingCols.length > 0 && (
                  <div className="space-y-1.5 pt-0.5">
                    {remainingCols.map((col) => (
                      <div
                        key={col.key}
                        className="flex items-start justify-between gap-3 text-xs py-1 border-t border-slate-100/70 first:border-0"
                      >
                        <span className="text-slate-400 font-medium shrink-0 text-[11px] pt-0.5">
                          {col.header}
                        </span>
                        <div className="text-slate-800 text-right font-medium flex justify-end flex-wrap min-w-0">
                          {col.render
                            ? col.render(row)
                            : String((row as Record<string, unknown>)[col.key] ?? '—')}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )
          })
        )}
      </div>

      {/* Desktop Table View (Visible on md+) */}
      <div className="hidden md:block overflow-x-auto min-h-[200px]">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/60">
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={`px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500 whitespace-nowrap ${
                    ALIGN[col.align ?? 'left']
                  } ${col.hideOnMobile ? 'hidden md:table-cell' : ''} ${
                    col.className ?? ''
                  }`}
                >
                  {col.header}
                </th>
              ))}
              {actions && (
                <th
                  scope="col"
                  className="px-5 py-2.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-500 whitespace-nowrap"
                >
                  Actions
                </th>
              )}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {pageRows.length === 0 ? (
              <tr>
                <td colSpan={totalCols}>
                  <EmptyState
                    title={emptyTitle}
                    description={emptyDescription}
                    image={emptyImage}
                    action={emptyAction}
                  />
                </td>
              </tr>
            ) : (
              pageRows.map((row, i) => (
                <motion.tr
                  key={`${resolveRowKey(row, i)}-${i}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: Math.min(i * 0.025, 0.15) }}
                  className="group transition-colors hover:bg-slate-50/70"
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`px-5 py-2.5 text-sm text-slate-700 whitespace-nowrap ${
                        ALIGN[col.align ?? 'left']
                      } ${col.hideOnMobile ? 'hidden md:table-cell' : ''} ${
                        col.className ?? ''
                      }`}
                    >
                      {col.render
                        ? col.render(row)
                        : String((row as Record<string, unknown>)[col.key] ?? '—')}
                    </td>
                  ))}
                  {actions && (
                    <td className="px-5 py-2.5">
                      <TableActions
                        row={row}
                        actions={actions}
                        variant={actionsVariant}
                      />
                    </td>
                  )}
                </motion.tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        page={paginationPage}
        pageCount={paginationPageCount}
        totalItems={paginationTotalItems}
        pageSize={paginationPageSize}
        onPageChange={handlePageChange}
      />
    </div>
  )
}
