import {
  ArrowLeft,
  BellRing,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Lock,
  MapPin,
  PawPrint,
  Route,
  Search,
  ShieldCheck,
  Syringe,
  Umbrella,
  Utensils,
} from 'lucide-react';
import { type FormEvent, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/src/components/Button';
import { LazyOsmMap } from '@/src/components/map/LazyOsmMap';
import { RevealSection } from '@/src/components/RevealSection';
import { useAuth } from '@/src/features/auth/AuthProvider';
import { FaqAccordion, type FaqItem } from '@/src/features/landing/FaqAccordion';
import { InteractiveAppMockup } from '@/src/features/landing/InteractiveAppMockup';
import { LandingFooter } from '@/src/features/landing/LandingFooter';
import { LandingHeader } from '@/src/features/landing/LandingHeader';
import { DEFAULT_TEHRAN_CENTER } from '@/src/features/walks/WalkConstants';
import { petService } from '@/src/services';
import type { Pet } from '@/src/types';
import { cn } from '@/src/utils/cn';
import { toEnglishDigits, toPersianDigits } from '@/src/utils/format';

const OWNER_TRUST_PILLARS = [
  {
    icon: ShieldCheck,
    title: 'حریم خصوصی آدرس',
    description: 'تا پیش از تایید نهایی همیار، فقط محدوده‌ی محله نمایش داده می‌شود.',
  },
  {
    icon: Umbrella,
    title: 'اطلاعات رفتاری و ایمنی',
    description: 'ثبت حساسیت‌های غذایی و نکات قلاده پیش از شروع هر گردش.',
  },
  {
    icon: CalendarDays,
    title: 'رزرو آسان و منظم',
    description: 'انتخاب تاریخ شمسی، ساعت و مدت زمان دلخواه در چند ثانیه.',
  },
  {
    icon: BellRing,
    title: 'یادآورهای دامپزشکی',
    description: 'مدیریت تاریخ واکسن‌ها، داروها و نوبت‌های معاینه در یک مکان.',
  },
] as const;

const OWNER_STEPS = [
  {
    number: '۱',
    icon: Search,
    title: 'ثبت درخواست یا جست‌وجو',
    description: 'محله، تاریخ شمسی و مدت زمان پیاده‌روی مورد نظرتان را وارد کنید.',
    iconBg: 'bg-mint-50 text-mint-700 dark:bg-mint/20 dark:text-mint-200',
  },
  {
    number: '۲',
    icon: CalendarDays,
    title: 'بررسی پیشنهاد همیارها',
    description: 'پیشنهادهای دریافتی را با خیال راحت مقایسه کرده و بهترین گزینه را برگزینید.',
    iconBg: 'bg-coral-50 text-coral-600 dark:bg-coral/20 dark:text-coral',
  },
  {
    number: '۳',
    icon: ClipboardCheck,
    title: 'پیاده‌روی و گزارش پایان',
    description: 'مسیر ثبت‌شده و گزارش وضعیت سگ‌تان را پس از بازگشت مشاهده نمایید.',
    iconBg: 'bg-mint-50 text-mint-700 dark:bg-mint/20 dark:text-mint-200',
  },
] as const;

const OWNER_FAQS: FaqItem[] = [
  {
    id: 'owner-privacy',
    question: 'آیا آدرس دقیق خانه برای همه نمایش داده می‌شود؟',
    answer:
      'خیر. پیش از اینکه شما یک همیار را انتخاب و تایید کنید، تنها نام محله و یک محدوده‌ی تقریبی روی نقشه نمایش داده می‌شود.',
  },
  {
    id: 'owner-cats',
    question: 'آیا برای گربه هم می‌توان پرونده ساخت؟',
    answer:
      'بله؛ مدیریت پرونده، وزن، خواب، حال روزانه، واکسیناسیون، دارو و محاسبه‌گر وعده‌ی غذایی برای گربه‌ها هم کاملاً فعال است.',
  },
  {
    id: 'owner-cancel',
    question: 'آیا امکان ویرایش یا لغو درخواست وجود دارد؟',
    answer:
      'بله، در پنل کاربری می‌توانید درخواست‌های هاپ‌گردی در انتظار را مدیریت کنید یا پیش از شروع پیاده‌روی لغو نمایید.',
  },
  {
    id: 'owner-data',
    question: 'چگونه از اطلاعات حیواناتم پشتیبان بگیرم؟',
    answer:
      'در بخش تنظیمات می‌توانید در هر لحظه فایل پشتیبان کامل از پرونده‌ها و سابقه‌ی سلامت دریافت کنید.',
  },
];

export default function DogOwnerPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [pets, setPets] = useState<Pet[]>([]);
  const [mapCenter, setMapCenter] = useState<{ lat: number; lng: number }>(DEFAULT_TEHRAN_CENTER);

  // Floating hero search bar state
  const [searchArea, setSearchArea] = useState('');
  const [serviceType, setServiceType] = useState<'walk' | 'care'>('walk');
  const [durationChoice, setDurationChoice] = useState('45');

  // Interactive meal estimator usable without login
  const [species, setSpecies] = useState<'dog' | 'cat'>('dog');
  const [weightText, setWeightText] = useState('8');
  const [kcalText, setKcalText] = useState('350');
  const [activity, setActivity] = useState<'low' | 'normal' | 'high'>('normal');
  const [neutered, setNeutered] = useState(true);
  const [mealsPerDay, setMealsPerDay] = useState<2 | 3>(2);

  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.replace('#', '');
    const timer = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [location.hash]);

  useEffect(() => {
    if (!user) {
      setPets([]);
      return;
    }
    void petService.listByOwner(user.id).then((res) => {
      if (res.ok) setPets(res.data);
    });
  }, [user]);

  const handleFindWalker = (event: FormEvent) => {
    event.preventDefault();
    if (serviceType === 'care') {
      if (user) {
        navigate('/app/health');
      } else {
        document.getElementById('meal-calculator')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }
    const params = new URLSearchParams();
    if (searchArea.trim()) params.set('area', searchArea.trim());
    if (durationChoice) params.set('duration', durationChoice);
    navigate(`/walker${params.toString() ? `?${params.toString()}` : ''}#open-requests`);
  };

  const mealResult = useMemo(() => {
    const w = Number(toEnglishDigits(weightText).replace(/٫/g, '.'));
    const kcal100 = Number(toEnglishDigits(kcalText).replace(/[^\d.]/g, '')) || 350;
    if (Number.isNaN(w) || w <= 0) return null;

    const rer = 70 * Math.pow(w, 0.75);
    let factor = species === 'dog' ? (neutered ? 1.6 : 1.8) : neutered ? 1.2 : 1.4;
    if (activity === 'low') factor *= 0.85;
    if (activity === 'high') factor *= 1.25;

    const dailyKcal = Math.round(rer * factor);
    const dailyGrams = Math.round((dailyKcal / kcal100) * 100);
    return {
      dailyKcal,
      dailyGrams,
      perMealGrams: Math.round(dailyGrams / mealsPerDay),
    };
  }, [species, weightText, kcalText, activity, neutered, mealsPerDay]);

  const inputClass =
    'min-h-[48px] w-full rounded-2xl border border-plum-800/15 bg-white px-4 text-base text-plum-950 focus:border-coral focus:outline-none dark:border-cream/15 dark:bg-plum-950 dark:text-cream';

  return (
    <div className="min-h-[100dvh] bg-white text-plum-950 dark:bg-plum-950 dark:text-cream">
      <LandingHeader />

      <main>
        {/* HERO — matching pet_owner_517db605.png */}
        <section className="hopgo-mesh-light pt-8 pb-12 sm:pt-12 sm:pb-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-6 space-y-5">
                <p className="inline-flex items-center gap-2 text-sm font-bold text-mint-700 dark:text-mint-200">
                  <PawPrint className="h-4 w-4 text-coral" aria-hidden="true" />
                  <span>ویژه صاحبان سگ و گربه (داگ اونر)</span>
                </p>
                <h1 className="text-[clamp(2.1rem,4.5vw,3.25rem)] font-extrabold leading-[1.22] text-plum-900 dark:text-cream">
                  مراقب قابل اعتماد برای سگت،{' '}
                  <span className="text-coral-600 dark:text-coral">هر زمان</span> فقط چند دقیقه با
                  تو فاصله دارد.
                </h1>
                <p className="max-w-lg text-base leading-8 text-plum-800/76 dark:text-cream/76">
                  درخواست هاپ‌گردی ثبت کنید، پرونده‌ی سلامت سگ یا گربه‌ی خود را منظم نگه دارید و از
                  ابزارهای نقشه و محاسبه‌گر تغذیه همین‌جا بدون نیاز به ورود استفاده نمایید.
                </p>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={() => navigate('/walker#open-requests')}
                    className="w-full sm:w-auto"
                  >
                    <Search className="h-4.5 w-4.5" aria-hidden="true" />
                    <span>یافتن داگ واکر</span>
                  </Button>
                  <Button
                    variant="secondary"
                    size="lg"
                    onClick={() => navigate(user ? '/app/walks' : '/login')}
                    className="w-full sm:w-auto"
                  >
                    <CalendarDays className="h-4.5 w-4.5 text-mint-700 dark:text-mint-200" aria-hidden="true" />
                    <span>{user ? 'ثبت درخواست جدید' : 'ثبت اولین درخواست'}</span>
                  </Button>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="relative mx-auto max-w-[540px]">
                  <div className="overflow-hidden rounded-[32px] bg-cream-soft shadow-[var(--shadow-elevated)] ring-1 ring-plum-800/8 dark:ring-cream/12">
                    <img
                      src="/assets/aistudio/men-walking-with-dog.jpeg_0abf7d34.jpeg"
                      alt="مرد در حال پیاده‌روی با سگ گلدن رتریور در خیابان درخت‌کاری‌شده"
                      referrerPolicy="no-referrer"
                      className="aspect-[4/3] w-full object-cover object-top"
                    />
                  </div>

                  {/* Floating clean trust cards matching reference */}
                  <div className="hidden sm:flex items-center gap-2.5 rounded-2xl bg-white/95 px-4 py-3 shadow-[var(--shadow-elevated)] border border-plum-800/8 absolute top-5 end-4 dark:bg-plum-900/95 dark:border-cream/12">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-mint-50 text-mint-700 dark:bg-mint/20 dark:text-mint-200">
                      <Lock className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="leading-tight">
                      <p className="text-xs font-extrabold text-plum-900 dark:text-cream">حفاظت از آدرس</p>
                      <p className="text-[10px] text-plum-800/60 dark:text-cream/60">نمایش پس از تایید</p>
                    </div>
                  </div>

                  <div className="hidden sm:flex items-center gap-2.5 rounded-2xl bg-white/95 px-4 py-3 shadow-[var(--shadow-elevated)] border border-plum-800/8 absolute bottom-5 end-4 dark:bg-plum-900/95 dark:border-cream/12">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-coral-50 text-coral-600 dark:bg-coral/20 dark:text-coral">
                      <Route className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="leading-tight">
                      <p className="text-xs font-extrabold text-plum-900 dark:text-cream">گزارش مسیر گردش</p>
                      <p className="text-[10px] text-plum-800/60 dark:text-cream/60">با تاریخ شمسی</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating multi-field search bar matching pet_owner_517db605.png */}
            <form
              onSubmit={handleFindWalker}
              className="mt-8 grid gap-3 rounded-3xl border border-plum-800/10 bg-white p-3 shadow-[var(--shadow-elevated)] md:grid-cols-12 md:items-center md:rounded-full md:p-2 md:ps-5 dark:border-cream/15 dark:bg-plum-900"
            >
              <div className="flex items-center gap-2.5 md:col-span-4 px-2">
                <MapPin className="h-5 w-5 shrink-0 text-mint-700 dark:text-mint-200" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <label htmlFor="owner-search-area" className="block text-[10px] font-bold text-plum-800/55 dark:text-cream/55">
                    موقعیت مکانی
                  </label>
                  <input
                    id="owner-search-area"
                    type="text"
                    value={searchArea}
                    onChange={(e) => setSearchArea(e.target.value)}
                    placeholder="نام محله (مثلاً ونک)"
                    className="w-full bg-transparent text-sm font-bold text-plum-900 placeholder:text-plum-800/45 focus:outline-none dark:text-cream"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2.5 md:col-span-3 md:border-s md:border-plum-800/10 md:ps-4 px-2 dark:md:border-cream/10">
                <PawPrint className="h-5 w-5 shrink-0 text-coral-600 dark:text-coral" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <label htmlFor="owner-service" className="block text-[10px] font-bold text-plum-800/55 dark:text-cream/55">
                    نوع خدمات
                  </label>
                  <select
                    id="owner-service"
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value as 'walk' | 'care')}
                    className="w-full bg-transparent text-sm font-bold text-plum-900 focus:outline-none dark:text-cream dark:bg-plum-900"
                  >
                    <option value="walk">پیاده‌روی (هاپ‌گردی)</option>
                    <option value="care">پرونده و یادآور سلامت</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2.5 md:col-span-3 md:border-s md:border-plum-800/10 md:ps-4 px-2 dark:md:border-cream/10">
                <CalendarDays className="h-5 w-5 shrink-0 text-mint-700 dark:text-mint-200" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <label htmlFor="owner-duration" className="block text-[10px] font-bold text-plum-800/55 dark:text-cream/55">
                    مدت گردش
                  </label>
                  <select
                    id="owner-duration"
                    value={durationChoice}
                    onChange={(e) => setDurationChoice(e.target.value)}
                    className="w-full bg-transparent text-sm font-bold text-plum-900 focus:outline-none dark:text-cream dark:bg-plum-900"
                  >
                    <option value="30">{toPersianDigits(30)} دقیقه</option>
                    <option value="45">{toPersianDigits(45)} دقیقه</option>
                    <option value="60">{toPersianDigits(60)} دقیقه</option>
                  </select>
                </div>
              </div>

              <div className="md:col-span-2">
                <Button type="submit" variant="mint" className="w-full h-12">
                  پیدا کردن واکر
                </Button>
              </div>
            </form>
          </div>
        </section>

        {/* Signed-in quick banner */}
        {user && (
          <section className="py-5 bg-white dark:bg-plum-950">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <div className="flex flex-col gap-4 rounded-3xl border border-mint/35 bg-mint-50/70 p-5 sm:flex-row sm:items-center sm:justify-between dark:border-mint/25 dark:bg-plum-900/75">
                <div>
                  <h2 className="text-base font-extrabold text-plum-900 dark:text-cream">
                    شما وارد حساب کاربری شده‌اید
                  </h2>
                  <p className="mt-1 text-xs text-plum-800/72 dark:text-cream/72">
                    تعداد حیوانات ثبت‌شده‌ی شما: {toPersianDigits(pets.length)} مورد
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary" onClick={() => navigate('/app/pets')}>
                    حیوانات من
                  </Button>
                  <Button variant="mint" onClick={() => navigate('/app/health')}>
                    سلامت و یادآورها
                  </Button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* WHY SAFE — 4 circular sage icon row */}
        <section className="py-14 sm:py-18 bg-white dark:bg-plum-950">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <RevealSection className="text-center">
              <h2 className="text-[clamp(1.7rem,3.2vw,2.35rem)] font-extrabold text-plum-900 dark:text-cream">
                چرا هاپگو انتخاب مطمئنی است؟
              </h2>
            </RevealSection>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {OWNER_TRUST_PILLARS.map((feat, idx) => {
                const Icon = feat.icon;
                return (
                  <RevealSection key={feat.title} delay={0.05 * idx}>
                    <div className="flex flex-col items-center text-center">
                      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-mint-50 text-mint-700 shadow-xs dark:bg-plum-900 dark:text-mint-200">
                        <Icon className="h-7 w-7" aria-hidden="true" />
                      </span>
                      <h3 className="mt-4 text-base font-extrabold text-plum-900 dark:text-cream">
                        {feat.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-7 text-plum-800/72 dark:text-cream/72">
                        {feat.description}
                      </p>
                    </div>
                  </RevealSection>
                );
              })}
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="py-14 sm:py-18 bg-cream/65 dark:bg-plum-900/35">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <RevealSection className="text-center">
              <h2 className="text-[clamp(1.7rem,3.2vw,2.35rem)] font-extrabold text-plum-900 dark:text-cream">
                چگونه کار می‌کند؟
              </h2>
            </RevealSection>

            <div className="relative mt-12 grid gap-8 md:grid-cols-3 md:gap-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-11 start-[22%] end-[22%] hidden md:block hopgo-step-connector"
              />
              {OWNER_STEPS.map((step, idx) => {
                const Icon = step.icon;
                return (
                  <RevealSection key={step.title} delay={0.06 * idx}>
                    <div className="relative flex flex-col items-center text-center">
                      <div className={`relative z-10 flex h-22 w-22 items-center justify-center rounded-full border-4 border-cream shadow-[var(--shadow-soft)] dark:border-plum-950 ${step.iconBg}`}>
                        <Icon className="h-9 w-9" aria-hidden="true" />
                      </div>
                      <h3 className="mt-5 text-lg font-extrabold text-plum-900 dark:text-cream">
                        {step.number}. {step.title}
                      </h3>
                      <p className="mt-2 max-w-xs text-sm leading-7 text-plum-800/72 dark:text-cream/72">
                        {step.description}
                      </p>
                    </div>
                  </RevealSection>
                );
              })}
            </div>
          </div>
        </section>

        {/* CODE-BUILT PHONE MOCKUP SHOWCASE */}
        <section className="py-14 sm:py-20 bg-white dark:bg-plum-950">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid items-center gap-12 lg:grid-cols-12">
              <RevealSection className="order-2 lg:order-1 lg:col-span-5">
                <InteractiveAppMockup variant="owner" />
              </RevealSection>
              <RevealSection delay={0.06} className="order-1 lg:order-2 lg:col-span-7 space-y-5">
                <p className="text-sm font-bold text-coral-600 dark:text-coral">
                  طراحی‌شده برای آرامش خاطر شما
                </p>
                <h2 className="text-[clamp(1.7rem,3.4vw,2.45rem)] font-extrabold leading-[1.28] text-plum-900 dark:text-cream">
                  تجربه‌ای بهتر برای تو و سگت
                </h2>
                <p className="max-w-xl text-sm leading-8 text-plum-800/76 sm:text-[15px] dark:text-cream/76">
                  همه‌ی جزئیات درخواست، یادداشت‌های مراقبتی، محدوده‌ی نقشه و گزارش پایان گردش در یک
                  رابط کاربری ساده و مرتب کنار هم قرار دارند.
                </p>
                <ul className="space-y-3 pt-2">
                  {[
                    'ثبت نام، نژاد، وزن، حساسیت‌ها و نکات رفتاری سگ و گربه',
                    'پیش‌نمایش محدوده‌ی پیاده‌روی پیش از ارسال درخواست',
                    'برنامه‌ریزی منظم و انعطاف‌پذیر با تاریخ شمسی',
                    'امکان امتیازدهی ۱ تا ۵ و ثبت نظر پس از پایان گردش',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-[15px] font-medium text-plum-900 dark:text-cream">
                      <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-mint-700 dark:text-mint-200" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </RevealSection>
            </div>
          </div>
        </section>

        {/* INTERACTIVE MAP PICKER */}
        <section className="py-14 sm:py-18 bg-cream/65 dark:bg-plum-900/35">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-5 space-y-4">
                <p className="text-sm font-bold text-mint-700 dark:text-mint-200">انتخاب محدوده‌ی هاپ‌گردی</p>
                <h2 className="text-2xl font-extrabold text-plum-900 sm:text-3xl dark:text-cream">
                  نقطه‌ی شروع گردش را روی نقشه امتحان کنید
                </h2>
                <p className="text-sm leading-8 text-plum-800/76 dark:text-cream/76">
                  روی نقشه بزنید یا پین را جابه‌جا کنید. هنگام ثبت درخواست واقعی، این نقطه صرفاً
                  به‌صورت محدوده‌ی تقریبی نمایش داده می‌شود و آدرس دقیق شما محرمانه می‌ماند.
                </p>
                <p dir="ltr" className="text-start inline-flex items-center gap-1.5 text-xs font-bold tabular-nums text-plum-800/70 dark:text-cream/70">
                  <MapPin className="h-4 w-4 text-coral-600 dark:text-coral" aria-hidden="true" />
                  <span>
                    {mapCenter.lat.toFixed(4)}, {mapCenter.lng.toFixed(4)}
                  </span>
                </p>
              </div>

              <div className="lg:col-span-7 overflow-hidden rounded-3xl shadow-[var(--shadow-soft)] ring-1 ring-plum-800/10 dark:ring-cream/12">
                <LazyOsmMap
                  center={mapCenter}
                  selectable
                  onSelectLocation={setMapCenter}
                  heightClassName="h-72 sm:h-80"
                />
              </div>
            </div>
          </div>
        </section>

        {/* INTERACTIVE MEAL CALCULATOR */}
        <section id="meal-calculator" className="scroll-mt-20 py-14 sm:py-18 bg-white dark:bg-plum-950">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-8 flex flex-col gap-2">
              <p className="text-sm font-bold text-coral-600 dark:text-coral">ابزار آزاد داگ اونرها</p>
              <h2 className="text-2xl font-extrabold text-plum-900 sm:text-3xl dark:text-cream">
                محاسبه‌گر تقریبی وعده‌ی غذایی
              </h2>
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
              <div className="hopgo-card-surface rounded-3xl border border-plum-800/10 p-5 sm:p-6 space-y-4 lg:col-span-7 dark:border-cream/12">
                <div className="grid grid-cols-2 gap-2 rounded-full bg-cream-soft p-1 dark:bg-plum-950">
                  {([
                    { id: 'dog', label: 'سگ' },
                    { id: 'cat', label: 'گربه' },
                  ] as const).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSpecies(opt.id)}
                      className={cn(
                        'min-h-[44px] rounded-full text-sm font-bold transition-colors cursor-pointer',
                        species === opt.id
                          ? 'bg-plum-900 text-white dark:bg-coral dark:text-plum-950'
                          : 'text-plum-800/70 dark:text-cream/70'
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label htmlFor="owner-weight" className="block text-sm font-bold text-plum-900 dark:text-cream">
                      وزن (کیلوگرم)
                    </label>
                    <input
                      id="owner-weight"
                      type="text"
                      inputMode="decimal"
                      dir="ltr"
                      value={weightText}
                      onChange={(e) => setWeightText(e.target.value)}
                      className={cn(inputClass, 'text-start tabular-nums')}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="owner-kcal" className="block text-sm font-bold text-plum-900 dark:text-cream">
                      کالری در ۱۰۰ گرم
                    </label>
                    <input
                      id="owner-kcal"
                      type="text"
                      inputMode="numeric"
                      dir="ltr"
                      value={kcalText}
                      onChange={(e) => setKcalText(e.target.value)}
                      className={cn(inputClass, 'text-start tabular-nums')}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-1.5 rounded-full bg-cream-soft p-1 dark:bg-plum-950">
                  {([
                    { id: 'low', label: 'تحرک کم' },
                    { id: 'normal', label: 'معمولی' },
                    { id: 'high', label: 'پرتحرک' },
                  ] as const).map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => setActivity(a.id)}
                      className={cn(
                        'min-h-[44px] rounded-full text-xs font-bold transition-colors cursor-pointer',
                        activity === a.id
                          ? 'bg-white text-plum-900 shadow-xs dark:bg-plum-800 dark:text-cream'
                          : 'text-plum-800/65 dark:text-cream/65'
                      )}
                    >
                      {a.label}
                    </button>
                  ))}
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="flex min-h-[48px] cursor-pointer items-center justify-between rounded-2xl bg-cream-soft px-4 text-sm font-bold text-plum-900 dark:bg-plum-950 dark:text-cream">
                    <span>عقیم‌شده</span>
                    <input
                      type="checkbox"
                      checked={neutered}
                      onChange={(e) => setNeutered(e.target.checked)}
                      className="h-5 w-5 accent-mint-600"
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-1 rounded-full bg-cream-soft p-1 dark:bg-plum-950">
                    {([2, 3] as const).map((count) => (
                      <button
                        key={count}
                        type="button"
                        onClick={() => setMealsPerDay(count)}
                        className={cn(
                          'min-h-[44px] rounded-full text-xs font-bold transition-colors cursor-pointer',
                          mealsPerDay === count
                            ? 'bg-white text-plum-900 shadow-xs dark:bg-plum-800 dark:text-cream'
                            : 'text-plum-800/65 dark:text-cream/65'
                        )}
                      >
                        {toPersianDigits(count)} وعده
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="hopgo-card-surface rounded-3xl border border-plum-800/10 p-5 sm:p-6 space-y-4 lg:col-span-5 dark:border-cream/12">
                <div className="flex items-center gap-2">
                  <Utensils className="h-5 w-5 text-coral-600 dark:text-coral" aria-hidden="true" />
                  <h3 className="text-base font-extrabold text-plum-900 dark:text-cream">
                    نتیجه‌ی تقریبی ({species === 'dog' ? 'سگ' : 'گربه'})
                  </h3>
                </div>

                {mealResult ? (
                  <div className="space-y-3">
                    <div className="rounded-2xl bg-mint-50 p-4 dark:bg-mint/15">
                      <p className="text-xs text-plum-800/70 dark:text-cream/70">انرژی روزانه</p>
                      <p className="mt-1 text-2xl font-extrabold tabular-nums text-plum-900 dark:text-cream">
                        {toPersianDigits(mealResult.dailyKcal)}{' '}
                        <span className="text-sm font-bold">کیلوکالری</span>
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-2xl bg-cream-soft p-3.5 dark:bg-plum-950">
                        <p className="text-xs text-plum-800/65 dark:text-cream/65">مجموع روزانه</p>
                        <p className="mt-1 text-xl font-extrabold tabular-nums text-plum-900 dark:text-cream">
                          {toPersianDigits(mealResult.dailyGrams)} گرم
                        </p>
                      </div>
                      <div className="rounded-2xl bg-cream-soft p-3.5 dark:bg-plum-950">
                        <p className="text-xs text-plum-800/65 dark:text-cream/65">هر وعده</p>
                        <p className="mt-1 text-xl font-extrabold tabular-nums text-coral-700 dark:text-coral">
                          {toPersianDigits(mealResult.perMealGrams)} گرم
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-plum-800/65 dark:text-cream/65">
                    لطفاً وزن معتبری وارد کنید.
                  </p>
                )}

                <p className="rounded-2xl border border-coral/35 bg-coral-50/80 p-4 text-xs leading-7 text-plum-900 dark:border-coral/30 dark:bg-coral/12 dark:text-cream">
                  این محاسبه صرفاً برآورد اولیه است و جایگزین نظر یا تجویز دامپزشک نیست.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ 2-column grid matching pet_owner_517db605.png */}
        <section className="py-14 sm:py-16 bg-cream/65 dark:bg-plum-900/35">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <RevealSection className="text-center mb-8">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-plum-900 dark:text-cream">
                سوالات متداول
              </h2>
            </RevealSection>
            <FaqAccordion items={OWNER_FAQS} columns={2} />
          </div>
        </section>

        {/* BOTTOM CTA BANNER matching pet_owner_517db605.png */}
        <section className="py-14 bg-white dark:bg-plum-950">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="relative overflow-hidden rounded-[32px] bg-cream-soft border border-plum-800/8 p-6 sm:p-10 shadow-[var(--shadow-soft)] dark:bg-plum-900 dark:border-cream/12">
              <div className="grid items-center gap-6 md:grid-cols-12">
                <div className="md:col-span-3 flex justify-center">
                  <div className="h-36 w-36 overflow-hidden rounded-3xl bg-cream shadow-md sm:h-40 sm:w-40">
                    <img
                      src="/assets/aistudio/dog_gorgi.png_31041434.jpeg"
                      alt="سگ کورگی منتظر شروع مراقبت"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                </div>
                <div className="md:col-span-9 text-center md:text-start space-y-3">
                  <p className="inline-flex items-center gap-1.5 text-xs font-bold text-mint-700 dark:text-mint-200">
                    <Syringe className="h-4 w-4" aria-hidden="true" />
                    <span>ذخیره‌ی منظم پرونده و درخواست‌ها</span>
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-plum-900 dark:text-cream">
                    سگ تو بهترین مراقبت رو شایسته است.
                  </h2>
                  <p className="max-w-xl text-sm leading-7 text-plum-800/74 dark:text-cream/74">
                    همین حالا با شماره‌ی موبایل وارد شوید تا پرونده‌ی حیوانات خانگی، یادآورها و
                    درخواست‌های هاپ‌گردی شما همیشه در دسترس باشند.
                  </p>
                  <div className="pt-1">
                    <Link
                      to={user ? '/app/pets' : '/login'}
                      className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-coral-600 px-7 text-sm font-extrabold text-white shadow-[0_10px_24px_-10px_rgba(255,122,26,0.65)] hover:bg-coral-700 transition-colors"
                    >
                      <span>{user ? 'رفتن به حیوانات من' : 'همین حالا مراقب پیدا کن'}</span>
                      <ArrowLeft className="h-4.5 w-4.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
}
