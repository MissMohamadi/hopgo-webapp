import { ArrowRight, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '@/src/components/BrandLogo';
import { ThemeToggle } from '@/src/components/ThemeToggle';
import { PRIVACY_POLICY, TERMS_OF_USE } from '@/src/content/legal';

interface LegalPageProps {
  kind: 'terms' | 'privacy';
}

export default function LegalPage({ kind }: LegalPageProps) {
  const doc = kind === 'terms' ? TERMS_OF_USE : PRIVACY_POLICY;
  const otherLink = kind === 'terms' ? { to: '/privacy', label: 'مشاهده‌ی حریم خصوصی' } : { to: '/terms', label: 'مشاهده‌ی قوانین و مقررات' };

  return (
    <div className="min-h-[100dvh] bg-cream text-plum-950 dark:bg-plum-950 dark:text-cream">
      <header className="sticky top-0 z-30 h-16 border-b border-plum-800/10 bg-cream/85 backdrop-blur-md dark:border-cream/10 dark:bg-plum-950/85">
        <div className="mx-auto flex h-full max-w-4xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" aria-label="بازگشت به صفحه‌ی اصلی هاپگو">
            <BrandLogo size="sm" />
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-plum-800/12 bg-white px-4 text-sm font-bold text-plum-900 hover:bg-plum-50 dark:border-cream/15 dark:bg-plum-900 dark:text-cream dark:hover:bg-plum-800"
            >
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
              <span>بازگشت</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="rounded-3xl border border-plum-800/10 bg-white/90 p-6 shadow-[var(--shadow-soft)] sm:p-10 dark:border-cream/12 dark:bg-plum-900/75">
          <div className="flex items-center gap-2 text-xs font-semibold text-coral-700 dark:text-coral">
            <FileText className="h-4 w-4" aria-hidden="true" />
            <span>پیش‌نویس قابل ویرایش</span>
            <span aria-hidden="true">·</span>
            <span>آخرین به‌روزرسانی: {doc.lastUpdatedJalali}</span>
          </div>

          <h1 className="mt-3 text-2xl font-extrabold text-plum-900 sm:text-3xl dark:text-cream">
            {doc.title}
          </h1>
          <p className="mt-2 text-sm text-plum-800/70 dark:text-cream/70">{doc.subtitle}</p>

          <div className="mt-6 rounded-2xl border border-coral/35 bg-coral-50/70 p-4 text-sm leading-7 text-plum-900 dark:border-coral/30 dark:bg-coral/12 dark:text-cream">
            {doc.draftNotice}
          </div>

          <div className="mt-8 space-y-8">
            {doc.sections.map((section) => (
              <section key={section.id} id={section.id} className="space-y-2.5">
                <h2 className="text-lg font-extrabold text-plum-900 dark:text-cream">
                  {section.heading}
                </h2>
                {section.paragraphs.map((paragraph, idx) => (
                  <p
                    key={idx}
                    className="text-sm leading-8 text-plum-800/80 sm:text-[15px] dark:text-cream/80"
                  >
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-plum-800/10 pt-6 dark:border-cream/10">
            <Link
              to={otherLink.to}
              className="inline-flex min-h-[44px] items-center text-sm font-bold text-plum-800 underline underline-offset-4 decoration-mint hover:text-mint-700 dark:text-cream dark:hover:text-mint"
            >
              {otherLink.label}
            </Link>
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center text-sm font-bold text-plum-800/75 hover:text-plum-900 dark:text-cream/75 dark:hover:text-cream"
            >
              صفحه‌ی اصلی
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
