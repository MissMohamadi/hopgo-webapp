import {
  MapPin,
  Phone,
  Plus,
  Route,
  Star,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BottomSheet } from '@/src/components/BottomSheet';
import { Button } from '@/src/components/Button';
import { EmptyState } from '@/src/components/EmptyState';
import { DogWalkIllustration } from '@/src/components/illustrations/DogWalkIllustration';
import { LazyOsmMap } from '@/src/components/map/LazyOsmMap';
import { PageLoader } from '@/src/components/PageLoader';
import { useAuth } from '@/src/features/auth/AuthProvider';
import { ActiveWalkTrackerSheet } from '@/src/features/walks/ActiveWalkTrackerSheet';
import { HelperProfileSheet } from '@/src/features/walks/HelperProfileSheet';
import {
  RateWalkSheet,
  ReviewOffersSheet,
  SubmitOfferSheet,
} from '@/src/features/walks/OfferAndRatingSheets';
import {
  isActiveWalkStatus,
  WALK_STATUS_META,
} from '@/src/features/walks/WalkConstants';
import {
  WalkRequestSheet,
  type WalkRequestDraft,
} from '@/src/features/walks/WalkRequestSheet';
import { helperService, petService, walkService } from '@/src/services';
import type {
  HelperProfile,
  Pet,
  WalkOffer,
  WalkReport,
  WalkRequest,
} from '@/src/types';
import { cn } from '@/src/utils/cn';
import { formatToman, toPersianDigits } from '@/src/utils/format';
import { formatDistancePersian } from '@/src/utils/geo';

type OwnerFilter = 'all' | 'active' | 'completed' | 'cancelled';
type HelperSubTab = 'open' | 'mine';

export default function WalksPage() {
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();

  const [dogs, setDogs] = useState<Pet[]>([]);
  const [ownerWalks, setOwnerWalks] = useState<WalkRequest[]>([]);
  const [openWalks, setOpenWalks] = useState<WalkRequest[]>([]);
  const [helperWalks, setHelperWalks] = useState<WalkRequest[]>([]);
  const [helperProfile, setHelperProfile] = useState<HelperProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [ownerFilter, setOwnerFilter] = useState<OwnerFilter>('all');
  const [helperSubTab, setHelperSubTab] = useState<HelperSubTab>('open');
  const [areaFilter, setAreaFilter] = useState('');
  const [maxDurationFilter, setMaxDurationFilter] = useState<number | undefined>(undefined);

  // Interactive sheets & map expanders
  const [requestSheetOpen, setRequestSheetOpen] = useState(false);
  const [helperSheetOpen, setHelperSheetOpen] = useState(false);
  const [offerTargetWalk, setOfferTargetWalk] = useState<WalkRequest | null>(null);
  const [reviewTargetWalk, setReviewTargetWalk] = useState<WalkRequest | null>(null);
  const [trackerTargetWalk, setTrackerTargetWalk] = useState<WalkRequest | null>(null);
  const [rateTargetWalk, setRateTargetWalk] = useState<WalkRequest | null>(null);
  const [cancelTargetWalk, setCancelTargetWalk] = useState<WalkRequest | null>(null);
  const [expandedMapId, setExpandedMapId] = useState<string | null>(null);

  const isHelperMode = user?.activeMode === 'helper';

  const loadData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);

    const [petsRes, ownerRes, openRes, helperWalksRes, helperProfRes] = await Promise.all([
      petService.listByOwner(user.id),
      walkService.listForOwner(user.id),
      walkService.listOpenRequests(),
      walkService.listForHelper(user.id),
      helperService.getProfile(user.id),
    ]);

    if (!petsRes.ok) {
      setError(petsRes.message);
      setLoading(false);
      return;
    }
    if (!ownerRes.ok || !openRes.ok || !helperWalksRes.ok || !helperProfRes.ok) {
      setError('بارگذاری اطلاعات هاپ‌گردی با خطا روبه‌رو شد.');
      setLoading(false);
      return;
    }

    setDogs(petsRes.data.filter((pet) => pet.species === 'dog'));
    setOwnerWalks(ownerRes.data);
    setOpenWalks(openRes.data);
    setHelperWalks(helperWalksRes.data);
    setHelperProfile(helperProfRes.data);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filteredOwnerWalks = useMemo(() => {
    if (ownerFilter === 'all') return ownerWalks;
    if (ownerFilter === 'active') return ownerWalks.filter((w) => isActiveWalkStatus(w.status));
    return ownerWalks.filter((w) => w.status === ownerFilter);
  }, [ownerWalks, ownerFilter]);

  const filteredOpenWalks = useMemo(() => {
    return openWalks
      .filter((w) =>
        areaFilter.trim() ? w.neighborhood.includes(areaFilter.trim()) : true
      )
      .filter((w) => (maxDurationFilter ? w.durationMinutes <= maxDurationFilter : true));
  }, [openWalks, areaFilter, maxDurationFilter]);

  const handleModeSwitch = async (mode: 'owner' | 'helper') => {
    if (!user || user.activeMode === mode) return;
    await updateProfile({ activeMode: mode });
  };

  const handleCreateRequest = async (draft: WalkRequestDraft): Promise<string | null> => {
    if (!user) return 'ابتدا وارد حساب شوید.';
    const chosenDog = dogs.find((d) => d.id === draft.petId);
    if (!chosenDog) return 'سگ انتخاب‌شده پیدا نشد.';

    const res = await walkService.createRequest({
      ownerId: user.id,
      ownerName: user.displayName || 'صاحب پت',
      ownerPhone: user.phone,
      petId: chosenDog.id,
      petName: chosenDog.name,
      petBreed: chosenDog.breed,
      dateJalali: draft.dateJalali,
      dateIso: draft.dateIso,
      timeSlot: draft.timeSlot,
      durationMinutes: draft.durationMinutes,
      neighborhood: draft.neighborhood,
      location: draft.location,
      exactAddress: draft.exactAddress,
      notes: draft.notes,
      suggestedPriceToman: draft.suggestedPriceToman,
    });

    if (!res.ok) return res.message;
    await loadData();
    return null;
  };

  const handleSaveHelperProfile = async (
    profile: Omit<HelperProfile, 'updatedAt'>
  ): Promise<string | null> => {
    const res = await helperService.upsertProfile(profile);
    if (!res.ok) return res.message;
    setHelperProfile(res.data);
    return null;
  };

  const handleSubmitOffer = async (
    walkId: string,
    priceToman: number,
    message: string
  ): Promise<string | null> => {
    if (!user) return 'ابتدا وارد حساب شوید.';
    const res = await walkService.submitOffer(walkId, {
      helperId: user.id,
      helperName: user.displayName || 'همیار هاپگو',
      proposedPriceToman: priceToman,
      message,
    });
    if (!res.ok) return res.message;
    await loadData();
    setHelperSubTab('mine');
    return null;
  };

  const handleSelectOffer = async (walkId: string, offer: WalkOffer) => {
    const res = await walkService.selectHelper(walkId, offer.id);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    await loadData();
  };

  const handleStartWalk = async (walk: WalkRequest) => {
    if (walk.status === 'confirmed') {
      const res = await walkService.updateStatus(walk.id, 'in_progress');
      if (!res.ok) {
        setError(res.message);
        return;
      }
      await loadData();
      setTrackerTargetWalk(res.data);
      return;
    }
    setTrackerTargetWalk(walk);
  };

  const handleCompleteWalk = async (walkId: string, report: WalkReport): Promise<string | null> => {
    const res = await walkService.completeWalk(walkId, report);
    if (!res.ok) return res.message;
    if (user && helperProfile) {
      await helperService.upsertProfile({
        ...helperProfile,
        completedWalksCount: helperProfile.completedWalksCount + 1,
      });
    }
    await loadData();
    return null;
  };

  const handleRateWalk = async (
    walkId: string,
    rating: 1 | 2 | 3 | 4 | 5,
    note: string
  ): Promise<string | null> => {
    const res = await walkService.rateWalk(walkId, rating, note);
    if (!res.ok) return res.message;
    await loadData();
    return null;
  };

  const handleConfirmCancel = async () => {
    if (!cancelTargetWalk) return;
    const res = await walkService.updateStatus(cancelTargetWalk.id, 'cancelled');
    setCancelTargetWalk(null);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    await loadData();
  };

  if (loading) {
    return <PageLoader />;
  }

  return (
    <div className="space-y-6">
      {/* Header + Mode switch */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-plum-900 sm:text-3xl dark:text-cream">
            هاپ‌گردی
          </h1>
          <p className="mt-1 text-sm text-plum-800/70 dark:text-cream/70">
            ثبت درخواست، دریافت پیشنهاد از همیارها و مدیریت کامل پیاده‌روی‌های سگ شما
          </p>
        </div>

        <div
          role="group"
          aria-label="حالت هاپ‌گردی"
          className="grid grid-cols-2 gap-1 rounded-2xl bg-cream-soft p-1 sm:w-56 dark:bg-plum-900"
        >
          <button
            type="button"
            onClick={() => void handleModeSwitch('owner')}
            className={cn(
              'min-h-[44px] rounded-xl text-sm font-bold transition-colors cursor-pointer',
              !isHelperMode
                ? 'bg-white text-plum-900 shadow-xs dark:bg-plum-800 dark:text-cream'
                : 'text-plum-800/65 dark:text-cream/65'
            )}
          >
            صاحب پت
          </button>
          <button
            type="button"
            onClick={() => void handleModeSwitch('helper')}
            className={cn(
              'min-h-[44px] rounded-xl text-sm font-bold transition-colors cursor-pointer',
              isHelperMode
                ? 'bg-mint text-plum-950 shadow-xs'
                : 'text-plum-800/65 dark:text-cream/65'
            )}
          >
            همیار
          </button>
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

      {/* OWNER VIEW */}
      {!isHelperMode ? (
        <div className="space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-1.5 rounded-2xl bg-cream-soft p-1 dark:bg-plum-900">
              {([
                { id: 'all', label: 'همه' },
                { id: 'active', label: 'فعال' },
                { id: 'completed', label: 'تمام شده' },
                { id: 'cancelled', label: 'لغو شده' },
              ] as const).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setOwnerFilter(tab.id)}
                  className={cn(
                    'min-h-[44px] rounded-xl px-3 text-xs font-bold transition-colors cursor-pointer',
                    ownerFilter === tab.id
                      ? 'bg-white text-plum-900 shadow-xs dark:bg-plum-800 dark:text-cream'
                      : 'text-plum-800/65 dark:text-cream/65'
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <Button
              variant="primary"
              onClick={() => {
                if (dogs.length === 0) {
                  navigate('/app/pets?new=1');
                  return;
                }
                setRequestSheetOpen(true);
              }}
              className="w-full sm:w-auto"
            >
              <Plus className="h-4.5 w-4.5" aria-hidden="true" />
              <span>{dogs.length === 0 ? 'ابتدا سگ را ثبت کنید' : 'درخواست جدید'}</span>
            </Button>
          </div>

          {filteredOwnerWalks.length === 0 ? (
            <EmptyState
              illustration={<DogWalkIllustration className="h-auto w-full" />}
              title="درخواست هاپ‌گردی ثبت نشده است"
              description={
                dogs.length === 0
                  ? 'برای ثبت درخواست هاپ‌گردی، ابتدا اطلاعات سگ خود را در بخش حیوانات من وارد کنید.'
                  : 'با ثبت زمان، محله و مبلغ پیشنهادی، درخواست خود را برای همیارها منتشر کنید.'
              }
              action={
                <Button
                  variant="primary"
                  onClick={() => {
                    if (dogs.length === 0) navigate('/app/pets?new=1');
                    else setRequestSheetOpen(true);
                  }}
                >
                  {dogs.length === 0 ? 'ثبت اولین سگ' : 'ثبت اولین درخواست'}
                </Button>
              }
            />
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {filteredOwnerWalks.map((walk) => {
                const statusMeta = WALK_STATUS_META[walk.status];
                const isConfirmedOrLater =
                  walk.status === 'confirmed' ||
                  walk.status === 'in_progress' ||
                  walk.status === 'completed';
                const mapOpen = expandedMapId === walk.id;

                return (
                  <article
                    key={walk.id}
                    className="hopgo-card-surface flex flex-col justify-between rounded-3xl border border-plum-800/10 p-5 space-y-4 dark:border-cream/12"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h2 className="text-lg font-extrabold text-plum-900 dark:text-cream">
                            {walk.petName}
                            {walk.petBreed ? ` · ${walk.petBreed}` : ''}
                          </h2>
                          <p className="mt-1 text-xs font-medium text-plum-800/68 dark:text-cream/68">
                            {walk.dateJalali} · ساعت {walk.timeSlot} · {toPersianDigits(walk.durationMinutes)} دقیقه
                          </p>
                        </div>
                        <span className={cn('text-xs font-extrabold shrink-0', statusMeta.textClass)}>
                          {statusMeta.label}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-plum-800/75 dark:text-cream/75">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-coral" aria-hidden="true" />
                          <span>محله: {walk.neighborhood}</span>
                        </span>
                        <span className="font-extrabold tabular-nums text-plum-900 dark:text-cream">
                          {formatToman(walk.suggestedPriceToman)}
                        </span>
                      </div>

                      {walk.notes && (
                        <p className="rounded-2xl bg-cream-soft/80 p-3 text-xs leading-6 text-plum-900/80 dark:bg-plum-950/60 dark:text-cream/80">
                          {walk.notes}
                        </p>
                      )}

                      {isConfirmedOrLater && walk.selectedHelperName && (
                        <div className="rounded-2xl border border-mint/35 bg-mint-50/70 p-3 text-xs space-y-1 dark:border-mint/25 dark:bg-mint/10">
                          <p className="font-bold text-plum-900 dark:text-cream">
                            همیار انتخاب‌شده: {walk.selectedHelperName}
                          </p>
                          {walk.selectedHelperPhone && (
                            <p dir="ltr" className="text-start inline-flex items-center gap-1.5 font-bold tabular-nums text-plum-800 dark:text-cream">
                              <Phone className="h-3.5 w-3.5 text-mint-700 dark:text-mint" aria-hidden="true" />
                              <span>{toPersianDigits(walk.selectedHelperPhone)}</span>
                            </p>
                          )}
                        </div>
                      )}

                      {walk.report && (
                        <div className="rounded-2xl bg-plum-50/75 p-3.5 text-xs space-y-1.5 dark:bg-plum-950/70">
                          <p className="font-extrabold text-plum-900 dark:text-cream">
                            گزارش پایان گردش
                          </p>
                          <p className="leading-6 text-plum-800/80 dark:text-cream/80">
                            {walk.report.summary}
                          </p>
                          <p className="font-medium text-plum-800/65 dark:text-cream/65">
                            مدت: {toPersianDigits(walk.report.durationMinutes)} دقیقه · مسافت:{' '}
                            {formatDistancePersian(walk.report.distanceMeters)}
                          </p>
                          {walk.report.rating && (
                            <p className="inline-flex items-center gap-1 font-bold text-coral-700 dark:text-coral">
                              <Star className="h-3.5 w-3.5 fill-coral text-coral" aria-hidden="true" />
                              <span>امتیاز شما: {toPersianDigits(walk.report.rating)} از ۵</span>
                            </p>
                          )}
                        </div>
                      )}

                      {mapOpen && (
                        <LazyOsmMap
                          center={walk.report?.routePoints[0] ?? walk.location}
                          routePoints={walk.report?.routePoints}
                          heightClassName="h-44"
                        />
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-plum-800/8 dark:border-cream/10">
                      {(walk.status === 'pending' || walk.status === 'offered') && (
                        <Button
                          variant={walk.offers.length > 0 ? 'mint' : 'secondary'}
                          onClick={() => setReviewTargetWalk(walk)}
                        >
                          <UserCheck className="h-4 w-4" aria-hidden="true" />
                          <span>
                            پیشنهادها ({toPersianDigits(walk.offers.length)})
                          </span>
                        </Button>
                      )}

                      {walk.status === 'completed' && (
                        <Button variant="primary" onClick={() => setRateTargetWalk(walk)}>
                          <Star className="h-4 w-4" aria-hidden="true" />
                          <span>{walk.report?.rating ? 'ویرایش امتیاز' : 'امتیازدهی'}</span>
                        </Button>
                      )}

                      <Button
                        variant="ghost"
                        onClick={() => setExpandedMapId(mapOpen ? null : walk.id)}
                      >
                        <Route className="h-4 w-4" aria-hidden="true" />
                        <span>{mapOpen ? 'بستن نقشه' : walk.report?.routePoints.length ? 'مشاهده‌ی مسیر' : 'نقشه'}</span>
                      </Button>

                      {(walk.status === 'pending' || walk.status === 'offered' || walk.status === 'confirmed') && (
                        <Button variant="ghost" onClick={() => setCancelTargetWalk(walk)}>
                          <XCircle className="h-4 w-4 text-coral-700 dark:text-coral" aria-hidden="true" />
                          <span className="text-coral-700 dark:text-coral">لغو</span>
                        </Button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* HELPER VIEW */
        <div className="space-y-5">
          {/* Helper Profile Card */}
          <div className="hopgo-card-surface flex flex-col gap-4 rounded-3xl border border-plum-800/10 p-5 sm:flex-row sm:items-center sm:justify-between dark:border-cream/12">
            <div>
              <h2 className="text-base font-extrabold text-plum-900 dark:text-cream">
                {helperProfile ? 'پروفایل همیار شما فعال است' : 'پروفایل همیار خود را تکمیل کنید'}
              </h2>
              <p className="mt-1 text-xs leading-6 text-plum-800/72 dark:text-cream/72">
                {helperProfile
                  ? `محله‌ها: ${helperProfile.serviceAreas.join('، ')} · ${toPersianDigits(helperProfile.completedWalksCount)} گردش تکمیل‌شده`
                  : 'پیش از ارسال پیشنهاد به صاحبان پت، معرفی کوتاه و محله‌های تحت پوشش خود را ثبت کنید.'}
              </p>
            </div>
            <Button variant="plum" onClick={() => setHelperSheetOpen(true)} className="w-full sm:w-auto">
              {helperProfile ? 'ویرایش پروفایل همیار' : 'تکمیل پروفایل'}
            </Button>
          </div>

          {/* Sub tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="grid grid-cols-2 gap-1 rounded-2xl bg-cream-soft p-1 w-full sm:w-72 dark:bg-plum-900">
              <button
                type="button"
                onClick={() => setHelperSubTab('open')}
                className={cn(
                  'min-h-[42px] rounded-xl text-xs font-bold transition-colors cursor-pointer',
                  helperSubTab === 'open'
                    ? 'bg-white text-plum-900 shadow-xs dark:bg-plum-800 dark:text-cream'
                    : 'text-plum-800/65 dark:text-cream/65'
                )}
              >
                درخواست‌های باز ({toPersianDigits(openWalks.length)})
              </button>
              <button
                type="button"
                onClick={() => setHelperSubTab('mine')}
                className={cn(
                  'min-h-[42px] rounded-xl text-xs font-bold transition-colors cursor-pointer',
                  helperSubTab === 'mine'
                    ? 'bg-white text-plum-900 shadow-xs dark:bg-plum-800 dark:text-cream'
                    : 'text-plum-800/65 dark:text-cream/65'
                )}
              >
                هاپ‌گردی‌های من ({toPersianDigits(helperWalks.length)})
              </button>
            </div>
          </div>

          {helperSubTab === 'open' ? (
            <div className="space-y-4">
              {/* Filters */}
              <div className="grid gap-3 sm:grid-cols-12">
                <input
                  type="text"
                  aria-label="فیلتر بر اساس محله"
                  placeholder="جست‌وجو در نام محله..."
                  value={areaFilter}
                  onChange={(event) => setAreaFilter(event.target.value)}
                  className="min-h-[46px] rounded-2xl border border-plum-800/15 bg-white px-4 text-sm text-plum-950 focus:border-coral focus:outline-none sm:col-span-6 dark:border-cream/15 dark:bg-plum-900 dark:text-cream"
                />
                <div className="grid grid-cols-4 gap-1 rounded-2xl bg-cream-soft p-1 sm:col-span-6 dark:bg-plum-900">
                  {([
                    { value: undefined, label: 'همه' },
                    { value: 30, label: '۳۰د' },
                    { value: 45, label: '۴۵د' },
                    { value: 60, label: '۶۰د' },
                  ] as const).map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => setMaxDurationFilter(opt.value)}
                      className={cn(
                        'min-h-[44px] rounded-xl text-xs font-bold transition-colors cursor-pointer',
                        maxDurationFilter === opt.value
                          ? 'bg-white text-plum-900 shadow-xs dark:bg-plum-800 dark:text-cream'
                          : 'text-plum-800/65 dark:text-cream/65'
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredOpenWalks.length === 0 ? (
                <EmptyState
                  illustration={<DogWalkIllustration className="h-auto w-full" />}
                  title="درخواست بازی با این فیلتر پیدا نشد"
                  description="به‌محض اینکه صاحب سگی در این محدوده درخواست ثبت کند، اینجا نمایش داده می‌شود."
                />
              ) : (
                <div className="grid gap-4 lg:grid-cols-2">
                  {filteredOpenWalks.map((walk) => {
                    const alreadyOffered = walk.offers.some((o) => o.helperId === user?.id);
                    const mapOpen = expandedMapId === `open_${walk.id}`;

                    return (
                      <article
                        key={walk.id}
                        className="hopgo-card-surface rounded-3xl border border-plum-800/10 p-5 space-y-3 dark:border-cream/12"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="text-lg font-extrabold text-plum-900 dark:text-cream">
                              {walk.petName}
                              {walk.petBreed ? ` · ${walk.petBreed}` : ''}
                            </h3>
                            <p className="mt-1 text-xs text-plum-800/68 dark:text-cream/68">
                              {walk.dateJalali} · ساعت {walk.timeSlot} · {toPersianDigits(walk.durationMinutes)} دقیقه
                            </p>
                          </div>
                          <span className="text-sm font-extrabold tabular-nums text-coral-700 dark:text-coral shrink-0">
                            {formatToman(walk.suggestedPriceToman)}
                          </span>
                        </div>

                        <p className="flex items-center gap-1.5 text-xs font-semibold text-plum-800/75 dark:text-cream/75">
                          <MapPin className="h-3.5 w-3.5 text-mint-700 dark:text-mint" aria-hidden="true" />
                          <span>محدوده‌ی محله: {walk.neighborhood} (آدرس دقیق پس از تایید)</span>
                        </p>

                        {walk.notes && (
                          <p className="rounded-2xl bg-cream-soft/80 p-3 text-xs leading-6 text-plum-900/80 dark:bg-plum-950/60 dark:text-cream/80">
                            {walk.notes}
                          </p>
                        )}

                        {mapOpen && (
                          <LazyOsmMap
                            center={walk.location}
                            approximateRadiusMeters={350}
                            zoom={14}
                            heightClassName="h-44"
                          />
                        )}

                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-plum-800/8 dark:border-cream/10">
                          <Button
                            variant="primary"
                            onClick={() => {
                              if (!helperProfile) {
                                setHelperSheetOpen(true);
                                return;
                              }
                              setOfferTargetWalk(walk);
                            }}
                          >
                            {alreadyOffered ? 'ویرایش پیشنهاد' : 'ارسال پیشنهاد'}
                          </Button>
                          <Button
                            variant="ghost"
                            onClick={() => setExpandedMapId(mapOpen ? null : `open_${walk.id}`)}
                          >
                            {mapOpen ? 'بستن نقشه' : 'نمایش محدوده'}
                          </Button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          ) : helperWalks.length === 0 ? (
            <EmptyState
              illustration={<DogWalkIllustration className="h-auto w-full" />}
              title="هنوز پیشنهادی ارسال نکرده‌اید"
              description="از تب درخواست‌های باز، یک هاپ‌گردی مناسب پیدا کنید و پیشنهاد خود را بفرستید."
              action={
                <Button variant="plum" onClick={() => setHelperSubTab('open')}>
                  مشاهده‌ی درخواست‌های باز
                </Button>
              }
            />
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {helperWalks.map((walk) => {
                const isAssignedToMe = walk.selectedHelperId === user?.id;
                const statusMeta = WALK_STATUS_META[walk.status];

                return (
                  <article
                    key={walk.id}
                    className="hopgo-card-surface rounded-3xl border border-plum-800/10 p-5 space-y-3 dark:border-cream/12"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-lg font-extrabold text-plum-900 dark:text-cream">
                          {walk.petName}
                        </h3>
                        <p className="mt-1 text-xs text-plum-800/68 dark:text-cream/68">
                          {walk.dateJalali} · ساعت {walk.timeSlot} · {walk.neighborhood}
                        </p>
                      </div>
                      <span className={cn('text-xs font-extrabold shrink-0', statusMeta.textClass)}>
                        {statusMeta.label}
                      </span>
                    </div>

                    {isAssignedToMe ? (
                      <div className="rounded-2xl border border-mint/35 bg-mint-50/75 p-3.5 text-xs space-y-1.5 dark:border-mint/25 dark:bg-mint/10">
                        <p className="font-bold text-plum-900 dark:text-cream">
                          آدرس دقیق: {walk.exactAddress}
                        </p>
                        <p dir="ltr" className="text-start inline-flex items-center gap-1.5 font-bold tabular-nums text-plum-800 dark:text-cream">
                          <Phone className="h-3.5 w-3.5 text-mint-700 dark:text-mint" aria-hidden="true" />
                          <span>{toPersianDigits(walk.ownerPhone)}</span>
                        </p>
                      </div>
                    ) : (
                      <p className="text-xs text-plum-800/65 dark:text-cream/65">
                        در انتظار تایید صاحب پت. آدرس دقیق و شماره‌ی تماس پس از تایید نمایش داده می‌شوند.
                      </p>
                    )}

                    {isAssignedToMe && (walk.status === 'confirmed' || walk.status === 'in_progress') && (
                      <Button
                        variant="primary"
                        onClick={() => void handleStartWalk(walk)}
                        className="w-full"
                      >
                        {walk.status === 'in_progress'
                          ? 'ادامه‌ی گردش و ثبت گزارش'
                          : 'شروع گردش و ثبت مسیر'}
                      </Button>
                    )}

                    {walk.report && (
                      <p className="text-xs text-plum-800/72 dark:text-cream/72">
                        گزارش ثبت شد · مسافت: {formatDistancePersian(walk.report.distanceMeters)}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Sheets */}
      <WalkRequestSheet
        open={requestSheetOpen}
        onClose={() => setRequestSheetOpen(false)}
        dogs={dogs}
        defaultNeighborhood={user?.neighborhood}
        onSubmit={handleCreateRequest}
      />

      {user && (
        <HelperProfileSheet
          open={helperSheetOpen}
          onClose={() => setHelperSheetOpen(false)}
          userId={user.id}
          existing={helperProfile}
          onSave={handleSaveHelperProfile}
        />
      )}

      <SubmitOfferSheet
        walk={offerTargetWalk}
        onClose={() => setOfferTargetWalk(null)}
        onSubmit={handleSubmitOffer}
      />

      <ReviewOffersSheet
        walk={reviewTargetWalk}
        onClose={() => setReviewTargetWalk(null)}
        onSelectOffer={handleSelectOffer}
      />

      <ActiveWalkTrackerSheet
        walk={trackerTargetWalk}
        onClose={() => setTrackerTargetWalk(null)}
        onComplete={handleCompleteWalk}
      />

      <RateWalkSheet
        walk={rateTargetWalk}
        onClose={() => setRateTargetWalk(null)}
        onRate={handleRateWalk}
      />

      <BottomSheet
        open={Boolean(cancelTargetWalk)}
        onClose={() => setCancelTargetWalk(null)}
        title="لغو درخواست هاپ‌گردی"
        description={
          cancelTargetWalk
            ? `آیا از لغو درخواست هاپ‌گردی «${cancelTargetWalk.petName}» مطمئن هستید؟`
            : undefined
        }
      >
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => setCancelTargetWalk(null)} className="w-full sm:w-auto">
            انصراف
          </Button>
          <Button variant="primary" onClick={() => void handleConfirmCancel()} className="w-full sm:w-auto">
            بله، لغو شود
          </Button>
        </div>
      </BottomSheet>
    </div>
  );
}
