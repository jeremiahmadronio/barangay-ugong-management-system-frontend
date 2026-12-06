/** Standard page header with title, description, and optional action slot. */
import type { LucideIcon } from 'lucide-react'

export interface PageHeaderAction {
  /** Button label text */
  label: string
  /** Lucide icon component */
  icon?: LucideIcon
  /** Click handler */
  onClick: () => void
  /** Optional extra class overrides */
  className?: string
}

export interface PageHeaderProps {
  /** Main page title */
  title: string
  /** Optional short description below the title */
  description?: string
  /** Optional badge or status element next to title */
  badge?: React.ReactNode
  /** Optional action buttons rendered on the right */
  actions?: PageHeaderAction[]
  /** Optional extra wrapper class */
  className?: string
  /** Optional children elements */
  children?: React.ReactNode
}

/**
 * Reusable page header with optional action buttons.
 * Drop this at the top of any page content area for a consistent,
 * clean header layout.
 *
 * @example
 * <PageHeader
 *   title="Users Management"
 *   description="Manage accounts, roles, and department access."
 *   actions={[{ label: 'Create Account', icon: UserPlus, onClick: () => setOpen(true) }]}
 * />
 */
export function PageHeader({
  title,
  description,
  badge,
  actions = [],
  className = '',
  children,
}: PageHeaderProps) {
  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 ${className}`}
    >
      {/* Left: Title + Description */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap">
          <h1 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">
            {title}
          </h1>
          {badge}
        </div>
        {description && (
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5 leading-relaxed">
            {description}
          </p>
        )}
        {children}
      </div>

      {/* Right: Action Buttons */}
      {actions.length > 0 && (
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          {actions.map((action, idx) => {
            const Icon = action.icon
            return (
              <button
                key={idx}
                type="button"
                onClick={action.onClick}
                className={
                  action.className ??
                  'inline-flex items-center justify-center gap-2 rounded-xl sm:rounded-lg bg-blue-600 px-3.5 py-2 sm:px-4 sm:py-2.5 text-xs sm:text-sm font-semibold text-white shadow-xs shadow-blue-600/20 transition-all hover:bg-blue-700 hover:shadow-md cursor-pointer'
                }
              >
                {Icon && <Icon size={15} />}
                <span>{action.label}</span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
