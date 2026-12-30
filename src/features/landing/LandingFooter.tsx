import { Link } from 'react-router-dom';
import { BrandLogo } from '@/src/components/BrandLogo';
import { PWAInstallButton } from '@/src/components/PWAInstallButton';

export function LandingFooter() {
  return (
    <footer className="border-t border-plum-800/8 bg-cream-soft pt-14 pb-8 pb-safe dark:border-cream/10 dark:bg-plum-950">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4 space-y-4">
            <BrandLogo size="md" />
            <p className="max-w-xs text-sm leading-8 text-plum-800/72 dark:text-cream/72">
              هاپگو پلتفرمی برای ارتباط مطمئن صاحبان سگ و گربه با مراقبین و داگ واکرها؛ با تجربه‌ی
              فارسی، سریع و حریم خصوصی شفاف.
            </p>
            <div className="pt-1">
              <PWAInstallButton label="نصب نسخه‌ی موبایل" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-8 md:justify-items-end">
            <div>
              <h3 className="text-sm font-extrabold text-plum-900 dark:text-cream">صفحات اصلی</h3>
              <ul className="mt-3 space-y-1">
                <li>
                  <Link
                    to="/"
                    className="inline-flex min-h-[40px] items-center text-sm text-plum-800/72 hover:text-coral-700 dark:text-cream/72 dark:hover:text-coral"
                  >
                    صفحه اصلی
                  </Link>
                </li>
                <li>
                  <Link
                    to="/owner"
                    className="inline-flex min-h-[40px] items-center text-sm text-plum-800/72 hover:text-coral-700 dark:text-cream/72 dark:hover:text-coral"
                  >
                    صفحه‌ی داگ اونر
                  </Link>
                </li>
                <li>
                  <Link
                    to="/walker"
                    className="inline-flex min-h-[40px] items-center text-sm text-plum-800/72 hover:text-coral-700 dark:text-cream/72 dark:hover:text-coral"
                  >
                    صفحه‌ی داگ واکر
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-extrabold text-plum-900 dark:text-cream">ابزارها</h3>
              <ul className="mt-3 space-y-1">
                <li>
                  <Link
                    to="/owner#meal-calculator"
                    className="inline-flex min-h-[40px] items-center text-sm text-plum-800/72 hover:text-coral-700 dark:text-cream/72 dark:hover:text-coral"
                  >
                    محاسبه‌گر غذا
                  </Link>
                </li>
                <li>
                  <Link
                    to="/walker#income-estimator"
                    className="inline-flex min-h-[40px] items-center text-sm text-plum-800/72 hover:text-coral-700 dark:text-cream/72 dark:hover:text-coral"
                  >
                    برآورد درآمد همیار
                  </Link>
                </li>
                <li>
                  <Link
                    to="/walker#open-requests"
                    className="inline-flex min-h-[40px] items-center text-sm text-plum-800/72 hover:text-coral-700 dark:text-cream/72 dark:hover:text-coral"
                  >
                    درخواست‌های باز
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-extrabold text-plum-900 dark:text-cream">قوانین و حساب</h3>
              <ul className="mt-3 space-y-1">
                <li>
                  <Link
                    to="/terms"
                    className="inline-flex min-h-[40px] items-center text-sm text-plum-800/72 hover:text-coral-700 dark:text-cream/72 dark:hover:text-coral"
                  >
                    قوانین و مقررات
                  </Link>
                </li>
                <li>
                  <Link
                    to="/privacy"
                    className="inline-flex min-h-[40px] items-center text-sm text-plum-800/72 hover:text-coral-700 dark:text-cream/72 dark:hover:text-coral"
                  >
                    حریم خصوصی
                  </Link>
                </li>
                <li>
                  <Link
                    to="/login"
                    className="inline-flex min-h-[40px] items-center text-sm text-plum-800/72 hover:text-coral-700 dark:text-cream/72 dark:hover:text-coral"
                  >
                    ورود / ثبت‌نام
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-plum-800/10 pt-6 text-xs text-plum-800/60 sm:flex-row sm:items-center sm:justify-between dark:border-cream/10 dark:text-cream/60">
          <p>© ۱۴۰۵ هاپگو. تمامی حقوق محفوظ است.</p>
          <p>مراقبت مطمئن و انسانی از سگ و گربه</p>
        </div>
      </div>
    </footer>
  );
}
