import { Download, LogOut, Trash2, Upload } from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BottomSheet } from '@/src/components/BottomSheet';
import { Button } from '@/src/components/Button';
import { PWAInstallButton } from '@/src/components/PWAInstallButton';
import { useAuth } from '@/src/features/auth/AuthProvider';
import { useTheme } from '@/src/features/theme/ThemeProvider';
import { backupService } from '@/src/services';
import type { HopGoDatabaseV1 } from '@/src/types';
import { cn } from '@/src/utils/cn';
import { toPersianDigits } from '@/src/utils/format';

export default function SettingsPage() {
  const { user, updateProfile, signOut, refreshUser } = useAuth();
  const { mode, setMode } = useTheme();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [displayName, setDisplayName] = useState(user?.displayName ?? '');
  const [city, setCity] = useState(user?.city ?? 'تهران');
  const [neighborhood, setNeighborhood] = useState(user?.neighborhood ?? '');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);
  const [wipeSheetOpen, setWipeSheetOpen] = useState(false);
  const [wiping, setWiping] = useState(false);

  useEffect(() => {
    if (!user) return;
    setDisplayName(user.displayName);
    setCity(user.city);
    setNeighborhood(user.neighborhood);
  }, [user]);

  const handleSaveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setFeedback(null);
    const res = await updateProfile({
      displayName: displayName.trim(),
      city: city.trim() || 'تهران',
      neighborhood: neighborhood.trim(),
    });
    setSaving(false);
    if (res.ok) {
      setFeedback({ kind: 'success', text: 'اطلاعات پروفایل با موفقیت ذخیره شد.' });
    } else {
      setFeedback({ kind: 'error', text: res.message });
    }
  };

  const handleExport = async () => {
    setFeedback(null);
    const res = await backupService.exportDatabase();
    if (!res.ok) {
      setFeedback({ kind: 'error', text: res.message });
      return;
    }
    const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `hopgo-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setFeedback({ kind: 'success', text: 'فایل پشتیبان با موفقیت دانلود شد.' });
  };

  const handleImportChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setFeedback(null);

    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      const res = await backupService.importDatabase(parsed as HopGoDatabaseV1);
      if (!res.ok) {
        setFeedback({ kind: 'error', text: res.message });
        return;
      }
      await refreshUser();
      setFeedback({ kind: 'success', text: 'فایل پشتیبان بازیابی شد.' });
    } catch {
      setFeedback({ kind: 'error', text: 'خواندن فایل پشتیبان ممکن نبود. لطفاً یک فایل JSON معتبر انتخاب کنید.' });
    }
  };

  const handleWipeAll = async () => {
    setWiping(true);
    const res = await backupService.wipeAllData();
    setWiping(false);
    setWipeSheetOpen(false);
    if (res.ok) {
      await refreshUser();
      navigate('/', { replace: true });
    } else {
      setFeedback({ kind: 'error', text: res.message });
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/', { replace: true });
  };

  const inputClass =
    'min-h-[48px] w-full rounded-2xl border border-plum-800/15 bg-white px-4 text-base text-plum-950 focus:border-coral focus:outline-none dark:border-cream/15 dark:bg-plum-950 dark:text-cream';

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-plum-900 sm:text-3xl dark:text-cream">
          تنظیمات
        </h1>
        <p className="mt-1 text-sm text-plum-800/70 dark:text-cream/70">
          مدیریت پروفایل، تم نمایشی، پشتیبان‌گیری و کنترل کامل داده‌های محلی
        </p>
      </div>

      {feedback && (
        <p
          role={feedback.kind === 'error' ? 'alert' : 'status'}
          className={cn(
            'rounded-2xl border px-4 py-3 text-sm font-medium',
            feedback.kind === 'success'
              ? 'border-mint/40 bg-mint-50 text-mint-700 dark:bg-mint/15 dark:text-mint'
              : 'border-coral-600/35 bg-coral-50 text-coral-700 dark:bg-coral/15 dark:text-coral-200'
          )}
        >
          {feedback.text}
        </p>
      )}

      {/* Profile */}
      <form
        onSubmit={(event) => void handleSaveProfile(event)}
        className="hopgo-card-surface rounded-3xl border border-plum-800/10 p-5 sm:p-6 space-y-4 dark:border-cream/12"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-extrabold text-plum-900 dark:text-cream">پروفایل من</h2>
          {user && (
            <span dir="ltr" className="text-xs font-bold tabular-nums text-plum-800/65 dark:text-cream/65">
              {toPersianDigits(user.phone)}
            </span>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="prof-name" className="block text-sm font-bold text-plum-900 dark:text-cream">
            نام نمایشی
          </label>
          <input
            id="prof-name"
            type="text"
            placeholder="نام شما برای نمایش در هاپ‌گردی"
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            className={inputClass}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="prof-city" className="block text-sm font-bold text-plum-900 dark:text-cream">
              شهر
            </label>
            <input
              id="prof-city"
              type="text"
              value={city}
              onChange={(event) => setCity(event.target.value)}
              className={inputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prof-neighborhood" className="block text-sm font-bold text-plum-900 dark:text-cream">
              محله‌ی پیش‌فرض
            </label>
            <input
              id="prof-neighborhood"
              type="text"
              placeholder="مثلاً ونک، امیرآباد..."
              value={neighborhood}
              onChange={(event) => setNeighborhood(event.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <Button type="submit" variant="plum" disabled={saving}>
          {saving ? 'در حال ذخیره...' : 'ذخیره‌ی پروفایل'}
        </Button>
      </form>

      {/* Theme & PWA */}
      <section className="hopgo-card-surface rounded-3xl border border-plum-800/10 p-5 sm:p-6 space-y-4 dark:border-cream/12">
        <h2 className="text-base font-extrabold text-plum-900 dark:text-cream">ظاهر و نصب</h2>
        <div className="grid grid-cols-3 gap-2 rounded-2xl bg-cream-soft p-1 dark:bg-plum-950">
          {([
            { id: 'light', label: 'روشن' },
            { id: 'dark', label: 'تاریک' },
            { id: 'system', label: 'سیستم' },
          ] as const).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setMode(opt.id)}
              className={cn(
                'min-h-[44px] rounded-xl text-sm font-bold transition-colors cursor-pointer',
                mode === opt.id
                  ? 'bg-white text-plum-900 shadow-xs dark:bg-plum-800 dark:text-cream'
                  : 'text-plum-800/65 dark:text-cream/65'
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <PWAInstallButton />
      </section>

      {/* Backup & Restore */}
      <section className="hopgo-card-surface rounded-3xl border border-plum-800/10 p-5 sm:p-6 space-y-4 dark:border-cream/12">
        <div>
          <h2 className="text-base font-extrabold text-plum-900 dark:text-cream">پشتیبان‌گیری و بازیابی</h2>
          <p className="mt-1 text-xs leading-6 text-plum-800/72 dark:text-cream/72">
            داده‌های شما فقط روی این مرورگر ذخیره می‌شوند (نسخه‌ی ساختار ۱). برای جابه‌جایی یا اطمینان،
            فایل پشتیبان تهیه کنید.
          </p>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          onChange={(event) => void handleImportChange(event)}
          className="sr-only"
        />

        <div className="flex flex-col gap-2.5 sm:flex-row">
          <Button variant="mint" onClick={() => void handleExport()} className="w-full sm:w-auto">
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>خروجی فایل پشتیبان</span>
          </Button>
          <Button variant="secondary" onClick={() => fileInputRef.current?.click()} className="w-full sm:w-auto">
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>بازیابی از فایل</span>
          </Button>
        </div>
      </section>

      {/* Legal links & danger actions */}
      <section className="hopgo-card-surface rounded-3xl border border-plum-800/10 p-5 sm:p-6 space-y-4 dark:border-cream/12">
        <div className="flex flex-wrap items-center gap-4 text-sm font-bold text-plum-800 dark:text-cream">
          <Link to="/terms" className="underline underline-offset-4 decoration-coral">
            قوانین و مقررات
          </Link>
          <Link to="/privacy" className="underline underline-offset-4 decoration-mint">
            حریم خصوصی
          </Link>
        </div>

        <div className="flex flex-col gap-2.5 pt-2 sm:flex-row">
          <Button variant="secondary" onClick={() => void handleSignOut()} className="w-full sm:w-auto">
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>خروج از حساب</span>
          </Button>
          <Button
            variant="ghost"
            onClick={() => setWipeSheetOpen(true)}
            className="w-full sm:w-auto text-coral-700 hover:bg-coral-50 dark:text-coral dark:hover:bg-coral/15"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>حذف همه‌ی داده‌ها</span>
          </Button>
        </div>
      </section>

      <BottomSheet
        open={wipeSheetOpen}
        onClose={() => setWipeSheetOpen(false)}
        title="حذف کامل همه‌ی داده‌ها"
        description="با تایید این گزینه، تمامی اطلاعات حساب، حیوانات، درخواست‌های هاپ‌گردی، یادآورها و سوابق سلامت از این مرورگر پاک می‌شوند."
      >
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => setWipeSheetOpen(false)} className="w-full sm:w-auto">
            انصراف
          </Button>
          <Button
            variant="primary"
            disabled={wiping}
            onClick={() => void handleWipeAll()}
            className="w-full sm:w-auto"
          >
            {wiping ? 'در حال حذف...' : 'بله، همه را پاک کن'}
          </Button>
        </div>
      </BottomSheet>
    </div>
  );
}
