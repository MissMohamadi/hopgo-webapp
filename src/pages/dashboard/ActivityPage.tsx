import { Footprints, Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { BottomSheet } from '@/src/components/BottomSheet';
import { Button } from '@/src/components/Button';
import { ActivityBarChart } from '@/src/components/charts/ActivityBarChart';
import { EmptyState } from '@/src/components/EmptyState';
import { DogWalkIllustration } from '@/src/components/illustrations/DogWalkIllustration';
import { JalaliDateInput } from '@/src/components/JalaliDateInput';
import { PageLoader } from '@/src/components/PageLoader';
import { useAuth } from '@/src/features/auth/AuthProvider';
import { activityService, petService, walkService } from '@/src/services';
import type { ManualWalkLog, Pet, WalkRequest } from '@/src/types';
import { cn } from '@/src/utils/cn';
import { toEnglishDigits, toPersianDigits } from '@/src/utils/format';
import { formatDistancePersian } from '@/src/utils/geo';
import { formatJalaliCompact, todayIsoDate } from '@/src/utils/jalali';

interface UnifiedActivityItem {
  id: string;
  source: 'hopgo' | 'manual';
  petId: string;
  petName: string;
  dateIso: string;
  durationMinutes: number;
  distanceMeters: number;
  notes?: string;
}

export default function ActivityPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [pets, setPets] = useState<Pet[]>([]);
  const [completedWalks, setCompletedWalks] = useState<WalkRequest[]>([]);
  const [manualWalks, setManualWalks] = useState<ManualWalkLog[]>([]);
  const [selectedPetId, setSelectedPetId] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Manual walk BottomSheet form
  const [sheetOpen, setSheetOpen] = useState(false);
  const [formPetId, setFormPetId] = useState('');
  const [formDateIso, setFormDateIso] = useState(todayIsoDate);
  const [formMinutes, setFormMinutes] = useState('30');
  const [formDistance, setFormDistance] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);

    const [petsRes, walksRes, manualRes] = await Promise.all([
      petService.listByOwner(user.id),
      walkService.listForOwner(user.id),
      activityService.listManualWalks(),
    ]);

    if (!petsRes.ok || !walksRes.ok || !manualRes.ok) {
      setError('بارگذاری تاریخچه‌ی فعالیت انجام نشد.');
      setLoading(false);
      return;
    }

    const userPetIds = new Set(petsRes.data.map((p) => p.id));
    setPets(petsRes.data);
    setCompletedWalks(walksRes.data.filter((w) => w.status === 'completed'));
    setManualWalks(manualRes.data.filter((m) => userPetIds.has(m.petId)));
    setLoading(false);
  }, [user]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const petMap = useMemo(() => new Map(pets.map((p) => [p.id, p.name])), [pets]);

  const items = useMemo<UnifiedActivityItem[]>(() => {
    const fromHopGo: UnifiedActivityItem[] = completedWalks.map((w) => ({
      id: w.id,
      source: 'hopgo',
      petId: w.petId,
      petName: w.petName,
      dateIso: w.dateIso,
      durationMinutes: w.report?.durationMinutes ?? w.durationMinutes,
      distanceMeters: w.report?.distanceMeters ?? 0,
      notes: w.report?.summary,
    }));

    const fromManual: UnifiedActivityItem[] = manualWalks.map((m) => ({
      id: m.id,
      source: 'manual',
      petId: m.petId,
      petName: petMap.get(m.petId) ?? 'حیوان خانگی',
      dateIso: m.dateIso,
      durationMinutes: m.durationMinutes,
      distanceMeters: m.distanceMeters ?? 0,
      notes: m.notes,
    }));

    return [...fromHopGo, ...fromManual]
      .filter((item) => (selectedPetId === 'all' ? true : item.petId === selectedPetId))
      .sort((a, b) => b.dateIso.localeCompare(a.dateIso));
  }, [completedWalks, manualWalks, petMap, selectedPetId]);

  const totalMinutes = items.reduce((sum, item) => sum + item.durationMinutes, 0);
  const totalDistance = items.reduce((sum, item) => sum + item.distanceMeters, 0);

  const chartData = useMemo(() => {
    const buckets = new Map<string, number>();
    items.forEach((item) => {
      buckets.set(item.dateIso, (buckets.get(item.dateIso) ?? 0) + item.durationMinutes);
    });
    return Array.from(buckets.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-7)
      .map(([iso, mins]) => ({
        key: iso,
        label: formatJalaliCompact(iso).split(' ').slice(0, 2).join(' '),
        value: mins,
      }));
  }, [items]);

  const openManualSheet = () => {
    if (pets.length === 0) {
      navigate('/app/pets?new=1');
      return;
    }
    setFormPetId(selectedPetId !== 'all' ? selectedPetId : (pets[0]?.id ?? ''));
    setFormDateIso(todayIsoDate());
    setFormMinutes('30');
    setFormDistance('');
    setFormNotes('');
    setFormError(null);
    setSheetOpen(true);
  };

  const handleAddManual = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const mins = Number(toEnglishDigits(formMinutes).replace(/[^\d]/g, ''));
    const dist = formDistance.trim()
      ? Number(toEnglishDigits(formDistance).replace(/[^\d]/g, ''))
      : undefined;

    if (!formPetId) {
      setFormError('لطفاً حیوان خانگی را انتخاب کنید.');
      return;
    }
    if (!mins || mins < 1) {
      setFormError('مدت پیاده‌روی باید حداقل ۱ دقیقه باشد.');
      return;
    }

    setSaving(true);
    const res = await activityService.addManualWalk({
      petId: formPetId,
      dateIso: formDateIso,
      durationMinutes: mins,
      distanceMeters: dist && dist > 0 ? dist : undefined,
      notes: formNotes.trim() || undefined,
    });
    setSaving(false);

    if (!res.ok) {
      setFormError(res.message);
      return;
    }
    setSheetOpen(false);
    await loadData();
  };

  const handleDeleteManual = async (id: string) => {
    const res = await activityService.removeManualWalk(id);
    if (res.ok) {
      setManualWalks((prev) => prev.filter((item) => item.id !== id));
    }
  };

  if (loading) {
    return <PageLoader />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-plum-900 sm:text-3xl dark:text-cream">
            فعالیت
          </h1>
          <p className="mt-1 text-sm text-plum-800/70 dark:text-cream/70">
            تاریخچه و آمار گردش‌های هاپ‌گردی و پیاده‌روی‌های ثبت‌شده‌ی دستی
          </p>
        </div>

        <Button variant="primary" onClick={openManualSheet} className="w-full sm:w-auto">
          <Plus className="h-4.5 w-4.5" aria-hidden="true" />
          <span>ثبت دستی پیاده‌روی</span>
        </Button>
      </div>

      {pets.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedPetId('all')}
            className={cn(
              'min-h-[40px] rounded-xl border px-3.5 text-xs font-bold transition-colors cursor-pointer',
              selectedPetId === 'all'
                ? 'border-plum-800 bg-plum-800 text-cream dark:border-coral dark:bg-coral dark:text-plum-950'
                : 'border-plum-800/12 bg-white text-plum-800 dark:border-cream/15 dark:bg-plum-900 dark:text-cream'
            )}
          >
            همه‌ی حیوانات
          </button>
          {pets.map((pet) => (
            <button
              key={pet.id}
              type="button"
              onClick={() => setSelectedPetId(pet.id)}
              className={cn(
                'min-h-[40px] rounded-xl border px-3.5 text-xs font-bold transition-colors cursor-pointer',
                selectedPetId === pet.id
                  ? 'border-plum-800 bg-plum-800 text-cream dark:border-coral dark:bg-coral dark:text-plum-950'
                  : 'border-plum-800/12 bg-white text-plum-800 dark:border-cream/15 dark:bg-plum-900 dark:text-cream'
              )}
            >
              {pet.name}
            </button>
          ))}
        </div>
      )}

      {error && (
        <p role="alert" className="rounded-2xl border border-coral-600/35 bg-coral-50 px-4 py-3 text-sm text-coral-700 dark:border-coral/40 dark:bg-coral/15 dark:text-coral-200">
          {error}
        </p>
      )}

      {/* Real Stats Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="hopgo-card-surface rounded-3xl border border-plum-800/8 p-5 dark:border-cream/10">
          <p className="text-xs font-bold text-plum-800/68 dark:text-cream/68">تعداد گردش‌ها</p>
          <p className="mt-2 text-3xl font-extrabold tabular-nums text-plum-900 dark:text-cream">
            {toPersianDigits(items.length)}
          </p>
        </div>
        <div className="hopgo-card-surface rounded-3xl border border-plum-800/8 p-5 dark:border-cream/10">
          <p className="text-xs font-bold text-plum-800/68 dark:text-cream/68">مجموع زمان</p>
          <p className="mt-2 text-3xl font-extrabold tabular-nums text-plum-900 dark:text-cream">
            {toPersianDigits(totalMinutes)} <span className="text-sm font-bold">دقیقه</span>
          </p>
        </div>
        <div className="hopgo-card-surface rounded-3xl border border-plum-800/8 p-5 dark:border-cream/10">
          <p className="text-xs font-bold text-plum-800/68 dark:text-cream/68">مجموع مسافت ثبت‌شده</p>
          <p className="mt-2 text-2xl font-extrabold tabular-nums text-plum-900 dark:text-cream">
            {formatDistancePersian(totalDistance)}
          </p>
        </div>
      </div>

      <ActivityBarChart
        title="نمودار مدت پیاده‌روی (روزهای اخیر)"
        unit="دقیقه"
        data={chartData}
      />

      {items.length === 0 ? (
        <EmptyState
          illustration={<DogWalkIllustration className="h-auto w-full" />}
          title="هنوز فعالیتی ثبت نشده است"
          description="پس از پایان یک هاپ‌گردی یا با ثبت دستی پیاده‌روی، آمار و تاریخچه اینجا نمایش داده می‌شود."
          action={
            <Button variant="primary" onClick={openManualSheet}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>ثبت اولین پیاده‌روی</span>
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <article
              key={`${item.source}-${item.id}`}
              className="hopgo-card-surface flex items-start justify-between gap-4 rounded-3xl border border-plum-800/8 p-4 sm:p-5 dark:border-cream/10"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-mint-50 text-mint-700 dark:bg-mint/15 dark:text-mint">
                  <Footprints className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-extrabold text-plum-900 dark:text-cream">
                    {item.petName}
                  </h3>
                  <p className="mt-0.5 text-xs text-plum-800/68 dark:text-cream/68">
                    {formatJalaliCompact(item.dateIso)} · {toPersianDigits(item.durationMinutes)} دقیقه
                    {item.distanceMeters > 0 ? ` · ${formatDistancePersian(item.distanceMeters)}` : ''}
                    {' · '}
                    {item.source === 'hopgo' ? 'هاپ‌گردی' : 'ثبت دستی'}
                  </p>
                  {item.notes && (
                    <p className="mt-1.5 text-xs leading-6 text-plum-800/80 dark:text-cream/80">
                      {item.notes}
                    </p>
                  )}
                </div>
              </div>

              {item.source === 'manual' && (
                <button
                  type="button"
                  onClick={() => void handleDeleteManual(item.id)}
                  aria-label="حذف این پیاده‌روی"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-coral-700 hover:bg-coral-50 dark:text-coral dark:hover:bg-coral/15 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </article>
          ))}
        </div>
      )}

      <BottomSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="ثبت دستی پیاده‌روی"
        description="پیاده‌روی‌های روزانه‌ی خودتان را در سابقه‌ی فعالیت پت ثبت کنید."
      >
        <form onSubmit={(event) => void handleAddManual(event)} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="manual-pet" className="block text-sm font-bold text-plum-900 dark:text-cream">
              حیوان خانگی
            </label>
            <select
              id="manual-pet"
              value={formPetId}
              onChange={(event) => setFormPetId(event.target.value)}
              className="min-h-[48px] w-full rounded-2xl border border-plum-800/15 bg-white px-4 text-base text-plum-950 focus:border-coral focus:outline-none dark:border-cream/15 dark:bg-plum-950 dark:text-cream"
            >
              {pets.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <JalaliDateInput
            id="manual-date"
            label="تاریخ (شمسی)"
            valueIso={formDateIso}
            onChangeIso={setFormDateIso}
          />

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="manual-mins" className="block text-sm font-bold text-plum-900 dark:text-cream">
                مدت (دقیقه)
              </label>
              <input
                id="manual-mins"
                type="text"
                inputMode="numeric"
                dir="ltr"
                value={formMinutes}
                onChange={(event) => setFormMinutes(event.target.value)}
                className="min-h-[48px] w-full rounded-2xl border border-plum-800/15 bg-white px-4 text-start text-base tabular-nums text-plum-950 focus:border-coral focus:outline-none dark:border-cream/15 dark:bg-plum-950 dark:text-cream"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="manual-dist" className="block text-sm font-bold text-plum-900 dark:text-cream">
                مسافت (متر، اختیاری)
              </label>
              <input
                id="manual-dist"
                type="text"
                inputMode="numeric"
                dir="ltr"
                placeholder="مثلاً 1800"
                value={formDistance}
                onChange={(event) => setFormDistance(event.target.value)}
                className="min-h-[48px] w-full rounded-2xl border border-plum-800/15 bg-white px-4 text-start text-base tabular-nums text-plum-950 focus:border-coral focus:outline-none dark:border-cream/15 dark:bg-plum-950 dark:text-cream"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="manual-notes" className="block text-sm font-bold text-plum-900 dark:text-cream">
              توضیحات (اختیاری)
            </label>
            <textarea
              id="manual-notes"
              rows={2}
              value={formNotes}
              onChange={(event) => setFormNotes(event.target.value)}
              className="w-full rounded-2xl border border-plum-800/15 bg-white p-3.5 text-base text-plum-950 focus:border-coral focus:outline-none dark:border-cream/15 dark:bg-plum-950 dark:text-cream"
            />
          </div>

          {formError && (
            <p role="alert" className="rounded-2xl border border-coral-600/35 bg-coral-50 px-4 py-3 text-sm text-coral-700 dark:border-coral/40 dark:bg-coral/15 dark:text-coral-200">
              {formError}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={() => setSheetOpen(false)} className="w-full sm:w-auto">
              انصراف
            </Button>
            <Button type="submit" variant="primary" disabled={saving} className="w-full sm:w-auto">
              {saving ? 'در حال ثبت...' : 'ذخیره‌ی پیاده‌روی'}
            </Button>
          </div>
        </form>
      </BottomSheet>
    </div>
  );
}
