/** Panel displaying and managing department/custom user permissions. */
interface DetailPermissionPanelProps {
  role: string
  permissions: string[]
  title?: string
  emptyMessage?: string
}

/**
 * Dedicated permission list panel component.
 * Clean 2-column card layout matching the Activity list card styling exactly,
 * without decorative icon clutter.
 */
export function DetailPermissionPanel({
  role,
  permissions,
  title = 'Assigned Permissions',
  emptyMessage = 'No specific permissions are assigned to this account.',
}: DetailPermissionPanelProps) {
  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-2xs">
        <div>
          <h3 className="text-sm font-medium text-slate-800">{title}</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Active permissions granted under the <span className="text-slate-600">{role}</span> role
          </p>
        </div>
        {permissions.length > 0 && (
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600 font-normal">
            {permissions.length} {permissions.length === 1 ? 'permission' : 'permissions'}
          </span>
        )}
      </div>

      {/* Permissions Grid: 2 clean columns matching activity list card shape */}
      {permissions.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-8 text-center">
          <p className="text-sm font-normal text-slate-500">{emptyMessage}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {permissions.map((permission) => (
            <div
              key={permission}
              className="rounded-xl border border-slate-200/70 bg-white p-3.5 transition-colors hover:border-slate-300 hover:shadow-2xs space-y-1"
            >
              <p className="text-sm font-medium text-slate-800 leading-tight">
                {permission}
              </p>
              <p className="text-xs text-slate-400 font-normal">
                Granted through {role} role
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
