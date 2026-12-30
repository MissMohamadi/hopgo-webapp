import { Pencil, PawPrint, Plus, Syringe, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BottomSheet } from '@/src/components/BottomSheet';
import { Button } from '@/src/components/Button';
import { EmptyState } from '@/src/components/EmptyState';
import { CatCareIllustration } from '@/src/components/illustrations/CatCareIllustration';
import { PageLoader } from '@/src/components/PageLoader';
import { useAuth } from '@/src/features/auth/AuthProvider';
import { PetFormSheet, type PetFormValues } from '@/src/features/pets/PetFormSheet';
import { petService } from '@/src/services';
import type { Pet } from '@/src/types';
import { toPersianDigits } from '@/src/utils/format';
import { formatJalaliCompact } from '@/src/utils/jalali';
import { formatPetAge, formatWeightKg } from '@/src/utils/petFormat';

export default function PetsPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingPet, setEditingPet] = useState<Pet | null>(null);
  const [deletingPet, setDeletingPet] = useState<Pet | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);

  const isOnboarding = searchParams.get('onboarding') === '1';

  const loadPets = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    const res = await petService.listByOwner(user.id);
    if (res.ok) {
      setPets(res.data);
    } else {
      setError(res.message);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    void loadPets();
  }, [loadPets]);

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setEditingPet(null);
      setSheetOpen(true);
      const next = new URLSearchParams(searchParams);
      next.delete('new');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const handleOpenCreate = () => {
    setEditingPet(null);
    setSheetOpen(true);
  };

  const handleOpenEdit = (pet: Pet) => {
    setEditingPet(pet);
    setSheetOpen(true);
  };

  const handleSubmit = async (values: PetFormValues): Promise<string | null> => {
    if (!user) return 'ابتدا وارد حساب شوید.';

    if (editingPet) {
      const res = await petService.update(editingPet.id, values);
      if (!res.ok) return res.message;
      setPets((prev) => prev.map((item) => (item.id === editingPet.id ? res.data : item)));
      return null;
    }

    const res = await petService.create({ ...values, ownerId: user.id });
    if (!res.ok) return res.message;
    setPets((prev) => [res.data, ...prev]);

    if (isOnboarding) {
      const next = new URLSearchParams(searchParams);
      next.delete('onboarding');
      setSearchParams(next, { replace: true });
    }
    return null;
  };

  const handleConfirmDelete = async () => {
    if (!deletingPet) return;
    setDeletingBusy(true);
    const res = await petService.remove(deletingPet.id);
    setDeletingBusy(false);
    if (!res.ok) {
      setError(res.message);
      setDeletingPet(null);
      return;
    }
    setPets((prev) => prev.filter((item) => item.id !== deletingPet.id));
    setDeletingPet(null);
  };

  if (loading) {
    return <PageLoader />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-plum-900 sm:text-3xl dark:text-cream">
            حیوانات من
          </h1>
          <p className="mt-1 text-sm text-plum-800/70 dark:text-cream/70">
            مدیریت پرونده‌ی سگ و گربه، نکات رفتاری و سوابق واکسیناسیون
          </p>
        </div>

        <Button variant="primary" onClick={handleOpenCreate} className="w-full sm:w-auto">
          <Plus className="h-4.5 w-4.5" aria-hidden="true" />
          <span>افزودن حیوان</span>
        </Button>
      </div>

      {/* Onboarding welcome banner */}
      {isOnboarding && pets.length === 0 && (
        <div className="hopgo-mesh-plum rounded-3xl p-6 text-cream shadow-[var(--shadow-soft)]">
          <h2 className="text-lg font-extrabold">خوش آمدید به هاپگو</h2>
          <p className="mt-1.5 text-sm leading-7 text-cream/85">
            برای شروع، اولین سگ یا گربه‌ی خود را ثبت کنید. هر زمان خواستید می‌توانید عکس، نکات
            رفتاری و واکسن‌ها را ویرایش نمایید.
          </p>
          <div className="mt-4">
            <Button variant="primary" onClick={handleOpenCreate}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>ثبت اولین حیوان خانگی</span>
            </Button>
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-coral-600/35 bg-coral-50 px-4 py-3 text-sm font-medium text-coral-700 dark:border-coral/40 dark:bg-coral/15 dark:text-coral-200"
        >
          {error}
        </div>
      )}

      {pets.length === 0 ? (
        <EmptyState
          illustration={<CatCareIllustration className="h-auto w-full" />}
          title="پرونده‌ی حیوان خانگی ثبت نشده است"
          description="با ثبت نام، گونه، نژاد، سن، وزن، عکس فشرده‌شده و واکسن‌ها، پرونده‌ی اختصاصی پت خود را همیشه همراه داشته باشید."
          action={
            <Button variant="primary" size="lg" onClick={handleOpenCreate}>
              <Plus className="h-5 w-5" aria-hidden="true" />
              <span>افزودن اولین حیوان</span>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {pets.map((pet) => (
            <article
              key={pet.id}
              className="hopgo-card-surface flex h-full flex-col rounded-3xl border border-plum-800/10 p-5 sm:p-6 dark:border-cream/12"
            >
              <div className="flex items-start gap-4">
                {pet.photoDataUrl ? (
                  <img
                    src={pet.photoDataUrl}
                    alt={pet.name}
                    className="h-20 w-20 shrink-0 rounded-2xl object-cover border border-plum-800/12 dark:border-cream/15"
                  />
                ) : (
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-plum-50 text-plum-800 dark:bg-plum-800 dark:text-mint">
                    <PawPrint className="h-9 w-9" aria-hidden="true" />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="truncate text-xl font-extrabold text-plum-900 dark:text-cream">
                        {pet.name}
                      </h2>
                      <p className="mt-0.5 text-sm font-medium text-plum-800/70 dark:text-cream/70">
                        {pet.species === 'dog' ? 'سگ' : 'گربه'}
                        {pet.breed ? ` · ${pet.breed}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(pet)}
                        aria-label={`ویرایش ${pet.name}`}
                        className="inline-flex h-11 w-11 items-center justify-center rounded-2xl text-plum-800 hover:bg-plum-50 dark:text-cream dark:hover:bg-plum-800 cursor-pointer"
                      >
                        <Pencil className="h-4.5 w-4.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingPet(pet)}
                        aria-label={`حذف ${pet.name}`}
                        className="inline-flex h-11 w-11 items-center justify-center rounded-2xl text-coral-700 hover:bg-coral-50 dark:text-coral dark:hover:bg-coral/15 cursor-pointer"
                      >
                        <Trash2 className="h-4.5 w-4.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <p className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold text-plum-800/65 dark:text-cream/65">
                    <span>سن: {formatPetAge(pet.ageMonths)}</span>
                    <span aria-hidden="true">·</span>
                    <span>وزن: {formatWeightKg(pet.weightKg)}</span>
                  </p>
                </div>
              </div>

              {pet.behaviorNotes && (
                <div className="mt-4 rounded-2xl bg-cream-soft/80 p-3.5 text-sm leading-7 text-plum-900/85 dark:bg-plum-950/60 dark:text-cream/85">
                  {pet.behaviorNotes}
                </div>
              )}

              <div className="mt-4 pt-4 border-t border-plum-800/8 dark:border-cream/10">
                <div className="flex items-center gap-1.5 text-xs font-bold text-plum-900 dark:text-cream">
                  <Syringe className="h-4 w-4 text-mint-700 dark:text-mint" aria-hidden="true" />
                  <span>
                    واکسیناسیون ({toPersianDigits(pet.vaccinations.length)})
                  </span>
                </div>
                {pet.vaccinations.length === 0 ? (
                  <p className="mt-1.5 text-xs text-plum-800/60 dark:text-cream/60">
                    هنوز واکسنی ثبت نشده است.
                  </p>
                ) : (
                  <ul className="mt-2 space-y-1.5">
                    {pet.vaccinations.map((vac) => (
                      <li
                        key={vac.id}
                        className="flex flex-wrap items-center justify-between gap-2 text-xs text-plum-800/78 dark:text-cream/78"
                      >
                        <span className="font-bold text-plum-900 dark:text-cream">{vac.title}</span>
                        <span>
                          {formatJalaliCompact(vac.administeredDate)}
                          {vac.nextDueDate ? ` · بعدی: ${formatJalaliCompact(vac.nextDueDate)}` : ''}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <PetFormSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        editingPet={editingPet}
        onSubmit={handleSubmit}
      />

      <BottomSheet
        open={Boolean(deletingPet)}
        onClose={() => setDeletingPet(null)}
        title="حذف حیوان خانگی"
        description={
          deletingPet
            ? `آیا از حذف «${deletingPet.name}» و سوابق وابسته به آن مطمئن هستید؟ این عمل قابل بازگشت نیست.`
            : undefined
        }
      >
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => setDeletingPet(null)} className="w-full sm:w-auto">
            انصراف
          </Button>
          <Button
            variant="primary"
            disabled={deletingBusy}
            onClick={() => void handleConfirmDelete()}
            className="w-full sm:w-auto"
          >
            {deletingBusy ? 'در حال حذف...' : 'بله، حذف شود'}
          </Button>
        </div>
      </BottomSheet>
    </div>
  );
}
