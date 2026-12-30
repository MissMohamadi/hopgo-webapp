import { motion } from 'motion/react';
import {
  Activity,
  Dog,
  HeartPulse,
  Home,
  LogOut,
  PawPrint,
  Settings,
} from 'lucide-react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { BrandLogo } from '@/src/components/BrandLogo';
import { ThemeToggle } from '@/src/components/ThemeToggle';
import { useAuth } from '@/src/features/auth/AuthProvider';
import { useReducedMotionSafe } from '@/src/hooks/useReducedMotionSafe';
import { cn } from '@/src/utils/cn';
import { toPersianDigits } from '@/src/utils/format';

const SIDEBAR_ITEMS = [
  { to: '/app', label: 'خانه', icon: Home, end: true },
  { to: '/app/pets', label: 'حیوانات من', icon: PawPrint, end: false },
  { to: '/app/walks', label: 'هاپ‌گردی', icon: Dog, end: false },
  { to: '/app/activity', label: 'فعالیت', icon: Activity, end: false },
  { to: '/app/health', label: 'سلامت و مراقبت', icon: HeartPulse, end: false },
  { to: '/app/settings', label: 'تنظیمات', icon: Settings, end: false },
] as const;

const MOBILE_TABS = [
  { to: '/app', label: 'خانه', icon: Home, end: true },
  { to: '/app/pets', label: 'حیوانات', icon: PawPrint, end: false },
  { to: '/app/walks', label: 'هاپ‌گردی', icon: Dog, end: false },
  { to: '/app/activity', label: 'فعالیت', icon: Activity, end: false },
  { to: '/app/health', label: 'سلامت', icon: HeartPulse, end: false },
] as const;

const PAGE_TITLES: Array<{ match: (path: string) => boolean; title: string }> = [
  { match: (p) => p === '/app', title: 'خانه' },
  { match: (p) => p.startsWith('/app/pets'), title: 'حیوانات من' },
  { match: (p) => p.startsWith('/app/walks'), title: 'هاپ‌گردی' },
  { match: (p) => p.startsWith('/app/activity'), title: 'فعالیت' },
  { match: (p) => p.startsWith('/app/health'), title: 'سلامت و مراقبت' },
  { match: (p) => p.startsWith('/app/settings'), title: 'تنظیمات' },
];

export function DashboardLayout() {
  const { user, signOut, updateProfile } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const prefersReduced = useReducedMotionSafe();

  const currentTitle =
    PAGE_TITLES.find((entry) => entry.match(location.pathname))?.title ?? 'داشبورد';

  const handleSignOut = async () => {
    await signOut();
    navigate('/', { replace: true });
  };

  const handleToggleMode = async () => {
    if (!user) return;
    await updateProfile({
      activeMode: user.activeMode === 'owner' ? 'helper' : 'owner',
    });
  };

  return (
    <div className="min-h-[100dvh] bg-cream text-plum-950 dark:bg-plum-950 dark:text-cream">
      {/* Desktop Right Sidebar (start side in RTL) */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:start-0 lg:flex lg:w-64 lg:flex-col lg:border-e lg:border-plum-800/10 lg:bg-white/88 lg:backdrop-blur-md dark:lg:border-cream/10 dark:lg:bg-plum-900/75">
        <div className="flex h-16 items-center px-5 border-b border-plum-800/8 dark:border-cream/10">
          <Link to="/app" aria-label="داشبورد هاپگو">
            <BrandLogo size="sm" />
          </Link>
        </div>

        {/* Role switch */}
        {user && (
          <div className="px-4 pt-4">
            <div
              role="group"
              aria-label="جابه‌جایی حالت کاربری"
              className="grid grid-cols-2 gap-1 rounded-2xl bg-cream-soft p-1 dark:bg-plum-950"
            >
              <button
                type="button"
                onClick={() => {
                  if (user.activeMode !== 'owner') void handleToggleMode();
                }}
                className={cn(
                  'min-h-[40px] rounded-xl text-xs font-bold transition-colors cursor-pointer',
                  user.activeMode === 'owner'
                    ? 'bg-white text-plum-900 shadow-xs dark:bg-plum-800 dark:text-cream'
                    : 'text-plum-800/65 hover:text-plum-900 dark:text-cream/65 dark:hover:text-cream'
                )}
              >
                صاحب پت
              </button>
              <button
                type="button"
                onClick={() => {
                  if (user.activeMode !== 'helper') void handleToggleMode();
                }}
                className={cn(
                  'min-h-[40px] rounded-xl text-xs font-bold transition-colors cursor-pointer',
                  user.activeMode === 'helper'
                    ? 'bg-mint-600 text-white shadow-xs dark:bg-mint dark:text-plum-950'
                    : 'text-plum-800/65 hover:text-plum-900 dark:text-cream/65 dark:hover:text-cream'
                )}
              >
                همیار
              </button>
            </div>
          </div>
        )}

        <nav aria-label="ناوبری داشبورد" className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-[46px] items-center gap-3 rounded-2xl px-3.5 text-sm font-bold transition-colors',
                    isActive
                      ? 'bg-plum-900 text-white shadow-xs dark:bg-coral dark:text-plum-950'
                      : 'text-plum-800/75 hover:bg-plum-50 hover:text-plum-900 dark:text-cream/75 dark:hover:bg-plum-800/70 dark:hover:text-cream'
                  )
                }
              >
                <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-plum-800/8 p-4 space-y-3 dark:border-cream/10">
          {user && (
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-plum-900 dark:text-cream">
                  {user.displayName || 'کاربر هاپگو'}
                </p>
                <p
                  dir="ltr"
                  className="text-start text-xs font-medium tabular-nums text-plum-800/60 dark:text-cream/60"
                >
                  {toPersianDigits(user.phone)}
                </p>
              </div>
              <ThemeToggle />
            </div>
          )}

          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-plum-800/12 text-sm font-bold text-plum-800 transition-colors hover:bg-coral-50 hover:text-coral-700 hover:border-coral/35 dark:border-cream/12 dark:text-cream dark:hover:bg-coral/15 dark:hover:text-coral cursor-pointer"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>خروج از حساب</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="lg:ps-64 flex min-h-[100dvh] flex-col">
        {/* Compact Mobile Top App Bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-plum-800/8 bg-white/92 px-4 backdrop-blur-md lg:hidden pt-safe dark:border-cream/10 dark:bg-plum-950/90">
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandLogo size="sm" showWordmark={false} />
            <h1 className="truncate text-base font-extrabold text-plum-900 dark:text-cream">
              {currentTitle}
            </h1>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <ThemeToggle className="h-10 w-10 rounded-xl" />
            <Link
              to="/app/settings"
              aria-label="تنظیمات"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-plum-800/12 bg-white/80 text-plum-800 dark:border-cream/15 dark:bg-plum-900/70 dark:text-cream"
            >
              <Settings className="h-4.5 w-4.5" aria-hidden="true" />
            </Link>
          </div>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-5 pb-24 sm:px-6 lg:py-8 lg:pb-10">
          <motion.div
            key={location.pathname}
            initial={prefersReduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>

      {/* Fixed Mobile Bottom Tab Bar */}
      <nav
        aria-label="ناوبری پایین موبایل"
        className="fixed bottom-0 start-0 end-0 z-30 border-t border-plum-800/10 bg-white/95 backdrop-blur-md pb-safe lg:hidden dark:border-cream/10 dark:bg-plum-900/95"
      >
        <div className="grid grid-cols-5 items-center h-16 px-1">
          {MOBILE_TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <NavLink
                key={tab.to}
                to={tab.to}
                end={tab.end}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-bold transition-colors',
                    isActive
                      ? 'text-coral-700 dark:text-coral'
                      : 'text-plum-800/58 hover:text-plum-900 dark:text-cream/60 dark:hover:text-cream'
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={cn('h-5 w-5', isActive && 'stroke-[2.5]')}
                      aria-hidden="true"
                    />
                    <span className="truncate">{tab.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
