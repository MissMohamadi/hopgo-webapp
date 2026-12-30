import { ArrowLeft, Menu, User } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { BottomSheet } from '@/src/components/BottomSheet';
import { BrandLogo } from '@/src/components/BrandLogo';
import { Button } from '@/src/components/Button';
import { PWAInstallButton } from '@/src/components/PWAInstallButton';
import { ThemeToggle } from '@/src/components/ThemeToggle';
import { useAuth } from '@/src/features/auth/AuthProvider';
import { cn } from '@/src/utils/cn';

const PAGE_LINKS = [
  { to: '/', label: 'صفحه اصلی', end: true },
  { to: '/owner', label: 'داگ اونر', end: false },
  { to: '/walker', label: 'داگ واکر', end: false },
] as const;

export function LandingHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-30 h-[72px] w-full border-b border-plum-800/8 bg-white/92 backdrop-blur-md pt-safe dark:border-cream/10 dark:bg-plum-950/90">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:gap-8">
        {/* Zone 1: Brand mark & Persian wordmark */}
        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center rounded-xl focus-visible:outline-offset-4 whitespace-nowrap shrink-0"
          aria-label="صفحه‌ی اصلی هاپگو"
        >
          <BrandLogo size="sm" />
        </Link>

        {/* Zone 2: Clean centered single-line nav links */}
        <nav aria-label="منوی اصلی" className="hidden md:flex items-center gap-7">
          {PAGE_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'inline-flex min-h-[44px] items-center text-[15px] font-bold transition-colors whitespace-nowrap shrink-0 border-b-2',
                  isActive
                    ? 'border-coral text-plum-900 dark:text-cream'
                    : 'border-transparent text-plum-800/72 hover:text-plum-900 hover:border-sage/50 dark:text-cream/72 dark:hover:text-cream'
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Theme toggle + Login / Register pills matching reference headers */}
        <div className="flex items-center gap-2.5 shrink-0">
          <ThemeToggle />
          {user ? (
            <Button
              variant="mint"
              onClick={() => navigate('/app')}
              className="hidden sm:inline-flex"
            >
              <User className="h-4 w-4" aria-hidden="true" />
              <span>داشبورد من</span>
            </Button>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Button
                variant="secondary"
                onClick={() => navigate('/login')}
                className="px-5"
              >
                ورود
              </Button>
              <Button
                variant="mint"
                onClick={() => navigate('/login')}
                className="px-5"
              >
                ثبت‌نام
              </Button>
            </div>
          )}
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="باز کردن منو"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-plum-800/12 bg-white text-plum-900 md:hidden dark:border-cream/15 dark:bg-plum-900/70 dark:text-cream cursor-pointer"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <BottomSheet
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        title="منوی هاپگو"
        description="دسترسی مستقیم به هر سه صفحه‌ی اصلی بدون نیاز به ورود"
      >
        <nav aria-label="منوی موبایل" className="flex flex-col gap-1.5">
          {PAGE_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex min-h-[48px] w-full items-center justify-between rounded-2xl px-4 text-base font-bold transition-colors',
                  isActive
                    ? 'bg-plum-900 text-white dark:bg-coral dark:text-plum-950'
                    : 'text-plum-900 hover:bg-plum-50 dark:text-cream dark:hover:bg-plum-800'
                )
              }
            >
              <span>{item.label}</span>
              <ArrowLeft className="h-4 w-4 opacity-60" aria-hidden="true" />
            </NavLink>
          ))}
        </nav>
        <div className="mt-5 flex flex-col gap-3">
          {user ? (
            <Button
              variant="primary"
              size="lg"
              className="w-full"
              onClick={() => {
                setMenuOpen(false);
                navigate('/app');
              }}
            >
              <User className="h-4 w-4" aria-hidden="true" />
              <span>ورود به داشبورد من</span>
            </Button>
          ) : (
            <Button
              variant="primary"
              size="lg"
              className="w-full"
              onClick={() => {
                setMenuOpen(false);
                navigate('/login');
              }}
            >
              <span>ورود / ثبت‌نام</span>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Button>
          )}
          <PWAInstallButton className="w-full" />
        </div>
      </BottomSheet>
    </header>
  );
}
