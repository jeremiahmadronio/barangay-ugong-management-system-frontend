/** Modal for choosing account type (Admin vs Officer/Staff) before creating a user. */
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight } from 'lucide-react'

interface AccountTypeSelectionModalProps {
  open: boolean
  onClose: () => void
  onSelectAdmin: () => void
  onSelectUser: () => void
}

/**
 * Ultra-clean, typography-first Account Type Selection Modal.
 * Pure minimalist design without decorative icon clutter.
 */
export function AccountTypeSelectionModal({
  open,
  onClose,
  onSelectAdmin,
  onSelectUser,
}: AccountTypeSelectionModalProps) {
  if (!open) return null

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {/* Backdrop */}
        <button
          type="button"
          aria-label="Close modal"
          onClick={onClose}
          className="absolute inset-0 cursor-default bg-slate-950/30 backdrop-blur-xs"
        />

        {/* Modal Window */}
        <motion.div
          role="dialog"
          aria-modal="true"
          initial={{ opacity: 0, scale: 0.98, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98, y: 8 }}
          transition={{ duration: 0.15, ease: 'easeOut' }}
          className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-xl"
        >
          {/* Header */}
          <div className="mb-5">
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">Create Account</h2>
            <p className="mt-1 text-xs text-slate-500">
              Select the type of account you want to configure
            </p>
          </div>

          {/* Clean Text-Driven Cards */}
          <div className="grid gap-3 sm:grid-cols-2">
            {/* Admin Account Option */}
            <button
              type="button"
              onClick={onSelectAdmin}
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-slate-400 hover:bg-slate-50/70 cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                    Admin Account
                  </h3>
                  <ArrowRight
                    size={14}
                    className="text-slate-300 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all"
                  />
                </div>
                <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                  Elevated privileges with access across multiple departments. All actions are audited.
                </p>
              </div>
            </button>

            {/* User Account Option */}
            <button
              type="button"
              onClick={onSelectUser}
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-slate-400 hover:bg-slate-50/70 cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                    User Account
                  </h3>
                  <ArrowRight
                    size={14}
                    className="text-slate-300 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all"
                  />
                </div>
                <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                  Staff or focal person with department-level access and assigned permissions.
                </p>
              </div>
            </button>
          </div>

          {/* Footer */}
          <div className="mt-6 flex justify-end border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
