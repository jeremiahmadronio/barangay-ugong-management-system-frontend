/** Floating mobile bottom navigation bar and drawer for small screens. */
import { useState, useEffect } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { LayoutGrid, X, ChevronRight } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { getNavItemsForRole, type NavItem } from '@/config/navigation.config'

export function MobileNav() {
  const { currentRole } = useAuth()
  const location = useLocation()
  const [isSheetOpen, setIsSheetOpen] = useState(false)

  const navItems = getNavItemsForRole(currentRole)

  // Close sheet on route change
  useEffect(() => {
    setIsSheetOpen(false)
  }, [location.pathname])

  // Prevent background scroll when sheet is open
  useEffect(() => {
    if (isSheetOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isSheetOpen])

  const isPathActive = (targetPath: string) => {
    const [targetPathname] = targetPath.split('?')
    if (location.pathname === targetPathname) return true
    if (
      targetPathname !== '/' &&
      targetPathname !== '/blotter' &&
      targetPathname !== '/lupon' &&
      targetPathname !== '/vawc' &&
      targetPathname !== '/bcpc' &&
      targetPathname !== '/clearance' &&
      targetPathname !== '/ftjs' &&
      location.pathname.startsWith(targetPathname)
    ) {
      return true
    }
    return false
  }

  const isItemActive = (item: NavItem) => {
    if (isPathActive(item.path)) return true
    return Boolean(item.children?.some((child) => isPathActive(child.path)))
  }

  const visibleItems = navItems.slice(0, 4)
  const hasMore = navItems.length > 4

  return (
    <>
      {/* Floating Bottom Pill Bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-3 inset-x-0 z-40 md:hidden flex justify-center px-3 pointer-events-none"
      >
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 350, damping: 25 }}
          className="pointer-events-auto bg-white/95 backdrop-blur-md rounded-full shadow-lg shadow-slate-900/10 border border-slate-200/90 p-1.5 flex items-center justify-center gap-1.5 max-w-full font-sans"
        >
          {visibleItems.map((item) => {
            const active = isItemActive(item)
            const targetPath = item.children?.[0]?.path ?? item.path
            const Icon = item.icon

            return (
              <NavLink
                key={item.path || item.label}
                to={targetPath}
                aria-label={item.label}
                title={item.label}
                className={`relative w-11 h-11 shrink-0 rounded-full flex items-center justify-center transition-colors duration-200 ${
                  active ? 'text-white' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100/80'
                }`}
              >
                {active && (
                  <motion.div
                    layoutId="mobileNavActivePill"
                    className="absolute inset-0 bg-blue-600 rounded-full shadow-md shadow-blue-500/25"
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  />
                )}
                <Icon className="relative z-10 w-5 h-5" />
              </NavLink>
            )
          })}

          {hasMore && (
            <>
              <div className="w-px h-6 bg-slate-200 mx-0.5" />
              <button
                type="button"
                aria-label="All navigation"
                aria-expanded={isSheetOpen}
                onClick={() => setIsSheetOpen(true)}
                className={`w-11 h-11 shrink-0 rounded-full flex items-center justify-center transition-all duration-200 ${
                  isSheetOpen
                    ? 'bg-blue-50 text-blue-600 ring-2 ring-blue-500/20'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 active:scale-95'
                }`}
              >
                <LayoutGrid className="w-5 h-5" />
              </button>
            </>
          )}
        </motion.div>
      </nav>

      {/* Bottom Sheet Drawer */}
      <AnimatePresence>
        {isSheetOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSheetOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 md:hidden"
            />

            {/* Sheet */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              role="dialog"
              aria-modal="true"
              aria-label="All navigation"
              className="fixed bottom-0 inset-x-0 bg-white rounded-t-3xl z-50 md:hidden shadow-2xl max-h-[82vh] overflow-hidden flex flex-col font-sans border-t border-slate-200"
            >
              {/* Drag Pill Handle */}
              <div
                className="flex justify-center pt-3 pb-1 cursor-grab active:cursor-grabbing"
                onClick={() => setIsSheetOpen(false)}
              >
                <div className="w-12 h-1.5 bg-slate-300 rounded-full" />
              </div>

              {/* Sheet Header */}
              <div className="px-5 py-3.5 flex items-center justify-between border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                    <LayoutGrid className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 leading-none">
                      All Navigation
                    </h2>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Select any module to navigate
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close navigation"
                  onClick={() => setIsSheetOpen(false)}
                  className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:text-slate-900 hover:bg-slate-200 flex items-center justify-center transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Sheet Body: Grouped & Direct Navigation */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {navItems.map((item) => {
                  const hasChildren = !!item.children?.length
                  const Icon = item.icon
                  const active = isItemActive(item)

                  if (hasChildren) {
                    return (
                      <div
                        key={item.label}
                        className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-3 space-y-2"
                      >
                        <div className="flex items-center gap-2 px-1">
                          <Icon className="w-4 h-4 text-blue-600" />
                          <span className="text-xs font-bold text-slate-800 tracking-tight">
                            {item.label}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 gap-1">
                          {item.children!.map((child) => {
                            const childActive = isPathActive(child.path)
                            const ChildIcon = child.icon
                            return (
                              <NavLink
                                key={child.path}
                                to={child.path}
                                onClick={() => setIsSheetOpen(false)}
                                className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                                  childActive
                                    ? 'bg-blue-600 text-white font-semibold shadow-xs'
                                    : 'bg-white text-slate-700 hover:bg-slate-100/90 border border-slate-200/50'
                                }`}
                              >
                                <div className="flex items-center gap-2.5">
                                  <ChildIcon
                                    className={`w-4 h-4 ${
                                      childActive ? 'text-white' : 'text-slate-500'
                                    }`}
                                  />
                                  <span>{child.label}</span>
                                </div>
                                <ChevronRight
                                  className={`w-3.5 h-3.5 ${
                                    childActive ? 'text-blue-200' : 'text-slate-400'
                                  }`}
                                />
                              </NavLink>
                            )
                          })}
                        </div>
                      </div>
                    )
                  }

                  // Single item
                  return (
                    <NavLink
                      key={item.path || item.label}
                      to={item.path}
                      onClick={() => setIsSheetOpen(false)}
                      className={`flex items-center justify-between px-3.5 py-3 rounded-2xl border transition-all text-xs font-medium ${
                        active
                          ? 'bg-blue-50 border-blue-200 text-blue-700 font-semibold shadow-2xs'
                          : 'bg-white border-slate-200/80 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                            active
                              ? 'bg-blue-600 text-white shadow-xs'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className="text-xs font-semibold">{item.label}</span>
                      </div>
                      <ChevronRight
                        className={`w-4 h-4 ${
                          active ? 'text-blue-600' : 'text-slate-400'
                        }`}
                      />
                    </NavLink>
                  )
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
