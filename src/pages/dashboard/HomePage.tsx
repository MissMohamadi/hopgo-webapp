import { ArrowLeft, Bell, Check, Dog, HeartPulse, PawPrint, Plus } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/src/components/Button';
import { EmptyState } from '@/src/components/EmptyState';
import { CatCareIllustration } from '@/src/components/illustrations/CatCareIllustration';
import { DogWalkIllustration } from '@/src/components/illustrations/DogWalkIllustration';
import { PageLoader } from '@/src/components/PageLoader';
import { useAuth } from '@/src/features/auth/AuthProvider';
import { healthService, petService, walkService } from '@/src/services';
import type { CareReminder, Pet, WalkRequest } from '@/src/types';
import { cn } from '@/src/utils/cn';
import { formatJalaliDate, formatToman, toPersianDigits } from '@/src/utils/format';
import { formatJalaliCompact } from '@/src/utils/jalali';
import { formatPetAge } from '@/src/utils/petFormat';

const ACTIVE_WALK_STATUS_LABELS: Record<WalkRequest['status'], string> = {
  pending: 'در انتظار همیار',
  offered: 'دارای پیشنهاد',
  confirmed: 'تایید شده',
  in_progress: 'در حال گردش',
  completed: 'تمام شده',
  cancelled: 'لغو شده',
};

export default function HomePage() {
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();

  const [pets, setPets] = useState<Pet[]>([]);
  const [walks, setWalks] = useState<WalkRequest[]>([]);
  const [reminders, setReminders] = useState<CareReminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSummary = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);

    const [petsRes, walksRes, remindersRes] = await Promise.all([
      petService.listByOwner(user.id),
      walkService.listForOwner(user.id),
      healthService.listReminders(),
    ]);

    if (!petsRes.ok) {
      setError(petsRes.message);
      setLoading(false);
      return;
    }
    if (!walksRes.ok) {
      setError(walksRes.message);
      setLoading(false);
      return;
    }
    if (!remindersRes.ok) {
      setError(remindersRes.message);
      setLoading(false);
      return;
    }

    const userPetIds = new Set(petsRes.data.map((p) => p.id));
    setPets(petsRes.data);
    setWalks(walksRes.data);
    setReminders(remindersRes.data.filter((item) => userPetIds.has(item.petId)));
    setLoading(false);
  }, [user]);

  useEffect(() => {
    void loadSummary();
  }, [loadSummary]);

  const handleToggleReminder = async (reminder: CareReminder) => {
    const res = await healthService.toggleReminder(reminder.id, !reminder.isCompleted);
    if (res.ok) {
      setReminders((prev) => prev.map((item) => (item.id === reminder.id ? res.data : item)));
    }
  };

  if (loading) {
    return <PageLoader />;
  }

  const activeWalks = walks.filter((w) =>
    ['pending', 'offered', 'confirmed', 'in_progress'].includes(w.status)
  );
  const openReminders = reminders.filter((r) => !r.isCompleted);
  const todayLabel = formatJalaliDate(new Date(), {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="space-y-6">
      {/* Header & quick action */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold text-coral-700 dark:text-coral">{todayLabel}</p>
          <h1 className="mt-1 text-2xl font-extrabold text-plum-900 sm:text-3xl dark:text-cream">
            {user?.displayName ? `سلام ${user.displayName}` : 'خلاصه‌ی امروز'}
          </h1>
          <p className="mt-1 text-sm text-plum-800/70 dark:text-cream/70">
            حالت فعلی:{' '}
            <strong className="text-plum-900 dark:text-cream">
              {user?.activeMode === 'helper' ? 'همیار هاپ‌گردی' : 'صاحب پت'}
            </strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            onClick={() => {
              if (!user) return;
              void updateProfile({
                activeMode: user.activeMode === 'owner' ? 'helper' : 'owner',
              });
            }}
            className="lg:hidden"
          >
            جابه‌جایی به {user?.activeMode === 'helper' ? 'صاحب پت' : 'همیار'}
          </Button>
          <Button variant="primary" onClick={() => navigate('/app/pets?new=1')}>
            <Plus className="h-4.5 w-4.5" aria-hidden="true" />
            <span>افزودن حیوان</span>
          </Button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-coral-600/35 bg-coral-50 px-4 py-3 text-sm font-medium text-coral-700 dark:border-coral/40 dark:bg-coral/15 dark:text-coral-200"
        >
          {error}
        </div>
      )}

      {/* Today's Summary Cards */}
      <section aria-label="آمار امروز" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Link
          to="/app/pets"
          className="hopgo-card-surface rounded-3xl border border-plum-800/8 p-5 transition-transform active:scale-[0.99] dark:border-cream/10"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-plum-800/75 dark:text-cream/75">
              حیوانات ثبت‌شده
            </span>
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-plum-50 text-plum-800 dark:bg-plum-800 dark:text-cream">
              <PawPrint className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-extrabold tabular-nums text-plum-900 dark:text-cream">
            {toPersianDigits(pets.length)}
          </p>
        </Link>

        <Link
          to="/app/walks"
          className="hopgo-card-surface rounded-3xl border border-plum-800/8 p-5 transition-transform active:scale-[0.99] dark:border-cream/10"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-plum-800/75 dark:text-cream/75">
              هاپ‌گردی فعال
            </span>
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-coral-50 text-coral-700 dark:bg-coral/20 dark:text-coral">
              <Dog className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-extrabold tabular-nums text-plum-900 dark:text-cream">
            {toPersianDigits(activeWalks.length)}
          </p>
        </Link>

        <Link
          to="/app/health"
          className="hopgo-card-surface rounded-3xl border border-plum-800/8 p-5 transition-transform active:scale-[0.99] dark:border-cream/10"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-plum-800/75 dark:text-cream/75">
              یادآورهای باز
            </span>
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-mint-50 text-mint-700 dark:bg-mint/20 dark:text-mint">
              <Bell className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-extrabold tabular-nums text-plum-900 dark:text-cream">
            {toPersianDigits(openReminders.length)}
          </p>
        </Link>
      </section>

      {/* Main 2-column Bento layout */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Active Walks */}
        <section className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-plum-900 dark:text-cream">
              درخواست‌های فعال هاپ‌گردی
            </h2>
            <Link
              to="/app/walks"
              className="inline-flex min-h-[40px] items-center gap-1 text-xs font-bold text-coral-700 hover:underline dark:text-coral"
            >
              <span>مشاهده‌ی همه</span>
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {activeWalks.length === 0 ? (
            <EmptyState
              illustration={<DogWalkIllustration className="h-auto w-full" />}
              title="هنوز درخواست فعالی ثبت نشده است"
              description={
                pets.some((p) => p.species === 'dog')
                  ? 'بخش کامل ثبت درخواست و حالت همیار در مرحله‌ی ۳ فعال می‌شود.'
                  : 'ابتدا سگ خود را در بخش حیوانات من اضافه کنید تا برای ثبت هاپ‌گردی آماده باشید.'
              }
              action={
                <Button
                  variant="plum"
                  onClick={() =>
                    navigate(pets.some((p) => p.species === 'dog') ? '/app/walks' : '/app/pets?new=1')
                  }
                >
                  {pets.some((p) => p.species === 'dog') ? 'رفتن به هاپ‌گردی' : 'ثبت اولین حیوان'}
                </Button>
              }
            />
          ) : (
            <div className="space-y-3">
              {activeWalks.slice(0, 3).map((walk) => (
                <article
                  key={walk.id}
                  className="hopgo-card-surface rounded-3xl border border-plum-800/8 p-5 dark:border-cream/10"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-extrabold text-plum-900 dark:text-cream">
                        {walk.petName}
                      </h3>
                      <p className="mt-1 text-xs text-plum-800/65 dark:text-cream/65">
                        {walk.neighborhood} · {walk.dateJalali} · {toPersianDigits(walk.durationMinutes)} دقیقه
                      </p>
                    </div>
                    <span className="text-xs font-bold text-coral-700 dark:text-coral shrink-0">
                      {ACTIVE_WALK_STATUS_LABELS[walk.status]}
                    </span>
                  </div>
                  <p className="mt-3 text-sm font-bold tabular-nums text-plum-900 dark:text-cream">
                    {formatToman(walk.suggestedPriceToman)}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Reminders */}
        <section className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-plum-900 dark:text-cream">یادآورها</h2>
            <Link
              to="/app/health"
              className="inline-flex min-h-[40px] items-center gap-1 text-xs font-bold text-mint-700 hover:underline dark:text-mint"
            >
              <span>سلامت و مراقبت</span>
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {openReminders.length === 0 ? (
            <EmptyState
              illustration={<HeartPulse className="mx-auto h-10 w-10 text-mint-700 dark:text-mint" aria-hidden="true" />}
              title="یادآوری در انتظار ندارید"
              description="نوبت دامپزشک، دارو و واکسن‌ها در بخش سلامت و مراقبت مدیریت می‌شوند."
              action={
                <Button variant="secondary" onClick={() => navigate('/app/health')}>
                  مشاهده‌ی بخش سلامت
                </Button>
              }
            />
          ) : (
            <div className="space-y-2.5">
              {openReminders.slice(0, 4).map((reminder) => (
                <div
                  key={reminder.id}
                  className="hopgo-card-surface flex items-center gap-3 rounded-3xl border border-plum-800/8 p-4 dark:border-cream/10"
                >
                  <button
                    type="button"
                    onClick={() => void handleToggleReminder(reminder)}
                    aria-label={`تکمیل یادآور ${reminder.title}`}
                    className={cn(
                      'flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-2 transition-colors cursor-pointer',
                      reminder.isCompleted
                        ? 'border-mint bg-mint text-plum-950'
                        : 'border-plum-800/20 hover:border-mint dark:border-cream/25'
                    )}
                  >
                    {reminder.isCompleted && <Check className="h-5 w-5" aria-hidden="true" />}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-plum-900 dark:text-cream">
                      {reminder.title}
                    </p>
                    <p className="mt-0.5 text-xs text-plum-800/65 dark:text-cream/65">
                      {formatJalaliCompact(reminder.dueDateIso)}
                      {reminder.dueTime ? ` · ساعت ${toPersianDigits(reminder.dueTime)}` : ''}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Pets preview row */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-plum-900 dark:text-cream">حیوانات من</h2>
          <Link
            to="/app/pets"
            className="inline-flex min-h-[40px] items-center gap-1 text-xs font-bold text-plum-800 hover:underline dark:text-cream"
          >
            <span>مدیریت همه</span>
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {pets.length === 0 ? (
          <EmptyState
            illustration={<CatCareIllustration className="h-auto w-full" />}
            title="هنوز حیوان خانگی ثبت نکرده‌اید"
            description="پروفایل سگ یا گربه‌ی خود را با نام، نژاد، سن، وزن، نکات رفتاری و تاریخچه‌ی واکسیناسیون بسازید."
            action={
              <Button variant="primary" onClick={() => navigate('/app/pets?new=1')}>
                <Plus className="h-4.5 w-4.5" aria-hidden="true" />
                <span>افزودن اولین حیوان</span>
              </Button>
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {pets.slice(0, 3).map((pet) => (
              <Link
                key={pet.id}
                to="/app/pets"
                className="hopgo-card-surface flex items-center gap-4 rounded-3xl border border-plum-800/8 p-4 transition-transform active:scale-[0.99] dark:border-cream/10"
              >
                {pet.photoDataUrl ? (
                  <img
                    src={pet.photoDataUrl}
                    alt={pet.name}
                    className="h-16 w-16 shrink-0 rounded-2xl object-cover border border-plum-800/10 dark:border-cream/15"
                  />
                ) : (
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-plum-50 text-plum-800 dark:bg-plum-800 dark:text-mint">
                    <PawPrint className="h-7 w-7" aria-hidden="true" />
                  </div>
                )}
                <div className="min-w-0">
                  <h3 className="truncate text-base font-extrabold text-plum-900 dark:text-cream">
                    {pet.name}
                  </h3>
                  <p className="mt-0.5 truncate text-xs text-plum-800/68 dark:text-cream/68">
                    {pet.species === 'dog' ? 'سگ' : 'گربه'}
                    {pet.breed ? ` · ${pet.breed}` : ''}
                  </p>
                  <p className="mt-1 text-xs font-medium text-plum-800/58 dark:text-cream/58">
                    {formatPetAge(pet.ageMonths)} · {toPersianDigits(pet.vaccinations.length)} واکسن ثبت‌شده
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
