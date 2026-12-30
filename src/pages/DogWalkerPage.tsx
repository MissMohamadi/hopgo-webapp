import {
  ArrowLeft,
  Bell,
  Calculator,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  MapPin,
  Navigation,
  PawPrint,
  Route,
  Search,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { type FormEvent, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/src/components/Button';
import { EmptyState } from '@/src/components/EmptyState';
import { SafetyShieldIllustration } from '@/src/components/illustrations/SafetyShieldIllustration';
import { LazyOsmMap } from '@/src/components/map/LazyOsmMap';
import { RevealSection } from '@/src/components/RevealSection';
import { useAuth } from '@/src/features/auth/AuthProvider';
import { FaqAccordion, type FaqItem } from '@/src/features/landing/FaqAccordion';
import { InteractiveAppMockup } from '@/src/features/landing/InteractiveAppMockup';
import { LandingFooter } from '@/src/features/landing/LandingFooter';
import { LandingHeader } from '@/src/features/landing/LandingHeader';
import { walkService } from '@/src/services';
import type { WalkRequest } from '@/src/types';
import { cn } from '@/src/utils/cn';
import { formatToman, toPersianDigits } from '@/src/utils/format';

const WALKER_PILLARS = [
  {
    icon: Clock,
    title: 'زمان‌بندی کاملاً آزاد',
    description: 'روزها و ساعت‌های فعالیت خود را بر اساس برنامه‌ی شخصی انتخاب کنید.',
  },
  {
    icon: MapPin,
    title: 'انتخاب محله‌های نزدیک',
    description: 'درخواست‌های باز را بر اساس محله و مدت پیاده‌روی فیلتر نمایید.',
  },
  {
    icon: ShieldCheck,
    title: 'ایمنی و شفافیت',
    description: 'نکات رفتاری و حساسیت‌های سگ پیش از پذیرش درخواست در دسترس شماست.',
  },
  {
    icon: UserCheck,
    title: 'ساخت اعتبار با امتیاز',
    description: 'پس از ارسال گزارش پایان گردش، سابقه‌ی همکاری و امتیاز شما ثبت می‌شود.',
  },
] as const;

const WALKER_STEPS = [
  {
    number: '۱',
    icon: UserCheck,
    title: 'ثبت‌نام و پروفایل',
    description: 'محله‌های تحت پوشش و تجربه‌ی خود با سگ‌ها را در پروفایل همیاری وارد کنید.',
    iconBg: 'bg-mint-50 text-mint-700 dark:bg-mint/20 dark:text-mint-200',
  },
  {
    number: '۲',
    icon: CalendarDays,
    title: 'دریافت درخواست',
    description: 'درخواست‌های باز محله‌تان را ببینید و مبلغ پیشنهادی و پیام کوتاه بفرستید.',
    iconBg: 'bg-coral-50 text-coral-600 dark:bg-coral/20 dark:text-coral',
  },
  {
    number: '۳',
    icon: ClipboardCheck,
    title: 'پیاده‌روی و گزارش',
    description: 'پس از تایید صاحب پت، مسیر را ثبت کنید و گزارش کوتاه پایان گردش را بفرستید.',
    iconBg: 'bg-mint-50 text-mint-700 dark:bg-mint/20 dark:text-mint-200',
  },
] as const;

const WALKER_FAQS: FaqItem[] = [
  {
    id: 'walker-privacy',
    question: 'چه زمانی آدرس دقیق و تماس صاحب پت را می‌بینم؟',
    answer:
      'پس از اینکه صاحب پت پیشنهاد شما را بررسی و تایید کند، آدرس دقیق و شماره‌ی تماس برای هماهنگی نهایی نمایش داده می‌شوند.',
  },
  {
    id: 'walker-gps',
    question: 'آیا ثبت مسیر پیاده‌روی اجباری است؟',
    answer:
      'همیار می‌تواند با اجازه‌ی مرورگر، ثبت مسیر را هنگام شروع گردش فعال کند. برای ثبت پیوسته‌ی مسیر باید صفحه‌ی اپ باز بماند.',
  },
  {
    id: 'walker-schedule',
    question: 'آیا می‌توانم فقط در روزهای خاصی فعالیت کنم؟',
    answer:
      'بله؛ انتخاب درخواست‌ها کاملاً اختیاری است و فقط به درخواست‌هایی پیشنهاد می‌دهید که با زمان و محله‌ی شما هماهنگ باشند.',
  },
  {
    id: 'walker-start',
    question: 'چطور درخواست‌های باز محله‌ام را پیدا کنم؟',
    answer:
      'همین صفحه بدون نیاز به ورود امکان جست‌وجو و فیلتر درخواست‌های باز بر اساس محله و مدت گردش را در اختیارتان می‌گذارد.',
  },
];

export default function DogWalkerPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const [openWalks, setOpenWalks] = useState<WalkRequest[]>([]);
  const [areaFilter, setAreaFilter] = useState(() => searchParams.get('area') ?? '');
  const [maxDuration, setMaxDuration] = useState<number | undefined>(() => {
    const raw = Number(searchParams.get('duration'));
    return raw === 30 || raw === 45 || raw === 60 ? raw : undefined;
  });
  const [expandedMapId, setExpandedMapId] = useState<string | null>(null);

  // Interactive income estimator (pure math tool)
  const [walksPerDay, setWalksPerDay] = useState(2);
  const [daysPerWeek, setDaysPerWeek] = useState(5);
  const [ratePerWalk, setRatePerWalk] = useState(150000);

  useEffect(() => {
    const nextArea = searchParams.get('area');
    if (nextArea !== null) setAreaFilter(nextArea);
    const rawDuration = Number(searchParams.get('duration'));
    if (rawDuration === 30 || rawDuration === 45 || rawDuration === 60) {
      setMaxDuration(rawDuration);
    }
  }, [searchParams]);

  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.replace('#', '');
    const timer = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [location.hash]);

  useEffect(() => {
    void walkService.listOpenRequests().then((res) => {
      if (res.ok) setOpenWalks(res.data);
    });
  }, []);

  const filteredWalks = useMemo(() => {
    return openWalks
      .filter((w) => (areaFilter.trim() ? w.neighborhood.includes(areaFilter.trim()) : true))
      .filter((w) => (maxDuration ? w.durationMinutes <= maxDuration : true));
  }, [openWalks, areaFilter, maxDuration]);

  const weeklyToman = walksPerDay * daysPerWeek * ratePerWalk;
  const estimatedMonthlyToman = weeklyToman * 4;

  // Dynamic cumulative SVG chart points across 4 weeks
  const chartPoints = useMemo(() => {
    const maxVal = Math.max(estimatedMonthlyToman, 1);
    const coords = [1, 2, 3, 4].map((wk, idx) => {
      const val = weeklyToman * wk;
      const x = 16 + idx * 72;
      const y = 96 - (val / maxVal) * 70;
      return { x, y, wk };
    });
    const linePath = coords.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x} ${p.y}`).join(' ');
    const areaPath = `${linePath} L${coords[3].x} 102 L${coords[0].x} 102 Z`;
    return { coords, linePath, areaPath };
  }, [weeklyToman, estimatedMonthlyToman]);

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    const target = document.getElementById('open-requests');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-[100dvh] bg-white text-plum-950 dark:bg-plum-950 dark:text-cream">
      <LandingHeader />

      <main>
        {/* HERO — matching pet_walker_abb68904.png */}
        <section className="hopgo-mesh-light pt-8 pb-12 sm:pt-12 sm:pb-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-6 space-y-5">
                <p className="inline-flex items-center gap-2 text-sm font-bold text-mint-700 dark:text-mint-200">
                  <PawPrint className="h-4 w-4 text-coral" aria-hidden="true" />
                  <span>ویژه همیارهای پیاده‌روی (داگ واکر)</span>
                </p>
                <h1 className="text-[clamp(2.1rem,4.5vw,3.25rem)] font-extrabold leading-[1.22] text-plum-900 dark:text-cream">
                  مراقبت از سگ‌ها را به یک{' '}
                  <span className="text-coral-600 dark:text-coral">درآمد منعطف</span> تبدیل کن.
                </h1>
                <p className="max-w-lg text-base leading-8 text-plum-800/76 dark:text-cream/76">
                  برنامه‌ی کاری خودت را انتخاب کن، درخواست‌های باز محله‌ات را ببین و با ثبت پروفایل
                  همیاری به جمع داگ واکرهای هاپگو بپیوند.
                </p>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={() => navigate(user ? '/app/walks' : '/login?role=helper')}
                    className="w-full sm:w-auto"
                  >
                    <PawPrint className="h-4.5 w-4.5" aria-hidden="true" />
                    <span>{user ? 'ورود به پنل هاپ‌گردی' : 'ثبت‌نام به عنوان داگ واکر'}</span>
                  </Button>
                  <Button
                    variant="secondary"
                    size="lg"
                    onClick={() => navigate('/owner')}
                    className="w-full sm:w-auto"
                  >
                    مشاهده‌ی صفحه‌ی داگ اونر
                  </Button>
                </div>

                <p className="text-xs font-medium text-plum-800/62 dark:text-cream/62">
                  مشاهده‌ی آزاد درخواست‌ها · برنامه‌ریزی اختیاری · کنترل کامل بر زمان و محله
                </p>
              </div>

              <div className="lg:col-span-6">
                <div className="relative mx-auto max-w-[540px]">
                  <div className="overflow-hidden rounded-[32px] bg-cream-soft shadow-[var(--shadow-elevated)] ring-1 ring-plum-800/8 dark:ring-cream/12">
                    <img
                      src="/assets/aistudio/ec96f157-11f3-439b-9b86-32a9d3d709c6.png_3823f677.jpeg"
                      alt="همیار پیاده‌روی همراه دو سگ در پارک سرسبز"
                      referrerPolicy="no-referrer"
                      className="aspect-[4/3] w-full object-cover object-top"
                    />
                  </div>

                  {/* Floating clean highlight cards */}
                  <div className="hidden sm:flex items-center gap-2.5 rounded-2xl bg-white/95 px-4 py-3 shadow-[var(--shadow-elevated)] border border-plum-800/8 absolute top-5 end-4 dark:bg-plum-900/95 dark:border-cream/12">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-mint-50 text-mint-700 dark:bg-mint/20 dark:text-mint-200">
                      <Calculator className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="leading-tight">
                      <p className="text-[10px] text-plum-800/60 dark:text-cream/60">برآورد هفتگی شما</p>
                      <p className="text-xs font-extrabold tabular-nums text-plum-900 dark:text-cream">
                        {formatToman(weeklyToman)}
                      </p>
                    </div>
                  </div>

                  <div className="hidden sm:flex items-center gap-2.5 rounded-2xl bg-white/95 px-4 py-3 shadow-[var(--shadow-elevated)] border border-plum-800/8 absolute bottom-5 end-4 dark:bg-plum-900/95 dark:border-cream/12">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-coral-50 text-coral-600 dark:bg-coral/20 dark:text-coral">
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="leading-tight">
                      <p className="text-xs font-extrabold text-plum-900 dark:text-cream">هماهنگی شفاف</p>
                      <p className="text-[10px] text-plum-800/60 dark:text-cream/60">انتخاب آزاد درخواست</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating filter bar wired live to open requests below */}
            <form
              onSubmit={handleSearchSubmit}
              className="mt-8 grid gap-3 rounded-3xl border border-plum-800/10 bg-white p-3 shadow-[var(--shadow-elevated)] md:grid-cols-12 md:items-center md:rounded-full md:p-2 md:ps-5 dark:border-cream/15 dark:bg-plum-900"
            >
              <div className="flex items-center gap-2.5 md:col-span-6 px-2">
                <MapPin className="h-5 w-5 shrink-0 text-mint-700 dark:text-mint-200" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <label htmlFor="walker-hero-area" className="block text-[10px] font-bold text-plum-800/55 dark:text-cream/55">
                    موقعیت مکانی
                  </label>
                  <input
                    id="walker-hero-area"
                    type="text"
                    value={areaFilter}
                    onChange={(e) => setAreaFilter(e.target.value)}
                    placeholder="نام محله را جست‌وجو کنید..."
                    className="w-full bg-transparent text-sm font-bold text-plum-900 placeholder:text-plum-800/45 focus:outline-none dark:text-cream"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2.5 md:col-span-4 md:border-s md:border-plum-800/10 md:ps-4 px-2 dark:md:border-cream/10">
                <Clock className="h-5 w-5 shrink-0 text-coral-600 dark:text-coral" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <label htmlFor="walker-hero-duration" className="block text-[10px] font-bold text-plum-800/55 dark:text-cream/55">
                    حداکثر مدت گردش
                  </label>
                  <select
                    id="walker-hero-duration"
                    value={maxDuration ?? ''}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setMaxDuration(val === 30 || val === 45 || val === 60 ? val : undefined);
                    }}
                    className="w-full bg-transparent text-sm font-bold text-plum-900 focus:outline-none dark:text-cream dark:bg-plum-900"
                  >
                    <option value="">همه‌ی مدت‌ها</option>
                    <option value="30">تا {toPersianDigits(30)} دقیقه</option>
                    <option value="45">تا {toPersianDigits(45)} دقیقه</option>
                    <option value="60">تا {toPersianDigits(60)} دقیقه</option>
                  </select>
                </div>
              </div>

              <div className="md:col-span-2">
                <Button type="submit" variant="mint" className="w-full h-12">
                  <Search className="h-4 w-4" aria-hidden="true" />
                  <span>جست‌وجو</span>
                </Button>
              </div>
            </form>
          </div>
        </section>

        {/* WHY HOPGO — 4 circular sage icon row */}
        <section className="py-14 sm:py-18 bg-white dark:bg-plum-950">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <RevealSection className="text-center">
              <h2 className="text-[clamp(1.7rem,3.2vw,2.35rem)] font-extrabold text-plum-900 dark:text-cream">
                چرا هاپگو؟
              </h2>
            </RevealSection>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {WALKER_PILLARS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <RevealSection key={item.title} delay={0.05 * idx}>
                    <div className="flex flex-col items-center text-center">
                      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-mint-50 text-mint-700 shadow-xs dark:bg-plum-900 dark:text-mint-200">
                        <Icon className="h-7 w-7" aria-hidden="true" />
                      </span>
                      <h3 className="mt-4 text-base font-extrabold text-plum-900 dark:text-cream">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-7 text-plum-800/72 dark:text-cream/72">
                        {item.description}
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
              {WALKER_STEPS.map((step, idx) => {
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

        {/* 3-COLUMN HIGHLIGHT ROW matching pet_walker_abb68904.png: Income Chart + Benefits + App Mockup */}
        <section id="income-estimator" className="scroll-mt-20 py-14 sm:py-20 bg-white dark:bg-plum-950">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
              {/* Col 1: Interactive Income Estimator + Bespoke SVG Chart */}
              <div className="lg:col-span-5 hopgo-card-surface rounded-[28px] border border-plum-800/10 p-6 space-y-5 dark:border-cream/12">
                <div>
                  <h2 className="text-xl font-extrabold text-plum-900 dark:text-cream">
                    درآمد شما، در دستان شما
                  </h2>
                  <p className="mt-1 text-xs text-plum-800/65 dark:text-cream/65">
                    ابزار برنامه‌ریزی شخصی بر اساس تعداد گردش در روز و هفته
                  </p>
                </div>

                <div className="rounded-2xl bg-cream/70 p-4 dark:bg-plum-950">
                  <p className="text-xs font-bold text-mint-700 dark:text-mint-200">
                    برآورد تقریبی ماهانه
                  </p>
                  <p className="mt-1 text-2xl sm:text-3xl font-extrabold tabular-nums text-plum-900 dark:text-cream">
                    {formatToman(estimatedMonthlyToman)}
                  </p>

                  {/* Dynamic cumulative 4-week SVG area chart */}
                  <div dir="ltr" className="mt-3">
                    <svg viewBox="0 0 260 116" className="h-28 w-full" aria-label="نمودار برآورد درآمد ۴ هفته">
                      <defs>
                        <linearGradient id="walker-income-fill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#738D6E" stopOpacity="0.32" />
                          <stop offset="100%" stopColor="#738D6E" stopOpacity="0.02" />
                        </linearGradient>
                      </defs>
                      <line x1="12" y1="102" x2="248" y2="102" stroke="rgba(10,59,46,0.12)" strokeWidth="1" />
                      <path d={chartPoints.areaPath} fill="url(#walker-income-fill)" />
                      <path
                        d={chartPoints.linePath}
                        stroke="#5B7456"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        fill="none"
                      />
                      {chartPoints.coords.map((p) => (
                        <g key={p.wk}>
                          <circle cx={p.x} cy={p.y} r="4.5" fill="#FF7A1A" stroke="#FFFFFF" strokeWidth="2" />
                          <text
                            x={p.x}
                            y="113"
                            textAnchor="middle"
                            fontSize="9"
                            className="fill-plum-800/60 dark:fill-cream/60"
                          >
                            W{p.wk}
                          </text>
                        </g>
                      ))}
                    </svg>
                  </div>
                </div>

                <div className="space-y-3.5">
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-bold text-plum-900 dark:text-cream">
                      <label htmlFor="walks-day">تعداد هاپ‌گردی در روز</label>
                      <span className="tabular-nums text-coral-700 dark:text-coral">
                        {toPersianDigits(walksPerDay)} گردش
                      </span>
                    </div>
                    <input
                      id="walks-day"
                      type="range"
                      min={1}
                      max={6}
                      value={walksPerDay}
                      onChange={(e) => setWalksPerDay(Number(e.target.value))}
                      className="w-full accent-coral-600"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-bold text-plum-900 dark:text-cream">
                      <label htmlFor="days-week">روزهای فعالیت در هفته</label>
                      <span className="tabular-nums text-coral-700 dark:text-coral">
                        {toPersianDigits(daysPerWeek)} روز
                      </span>
                    </div>
                    <input
                      id="days-week"
                      type="range"
                      min={1}
                      max={7}
                      value={daysPerWeek}
                      onChange={(e) => setDaysPerWeek(Number(e.target.value))}
                      className="w-full accent-mint-600"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-bold text-plum-900 dark:text-cream">
                      <label htmlFor="rate-walk">مبلغ پیشنهادی هر گردش</label>
                      <span className="tabular-nums text-coral-700 dark:text-coral">
                        {formatToman(ratePerWalk)}
                      </span>
                    </div>
                    <input
                      id="rate-walk"
                      type="range"
                      min={80000}
                      max={400000}
                      step={10000}
                      value={ratePerWalk}
                      onChange={(e) => setRatePerWalk(Number(e.target.value))}
                      className="w-full accent-plum-900 dark:accent-coral"
                    />
                  </div>
                </div>

                <p className="text-[11px] leading-6 text-plum-800/60 dark:text-cream/60">
                  محاسبه‌ی ریاضی ساده برای {toPersianDigits(walksPerDay * daysPerWeek * 4)} گردش در
                  ماه؛ میزان واقعی به تعداد درخواست‌ها و توافق با صاحبان پت بستگی دارد.
                </p>
              </div>

              {/* Col 2: Walker Benefits Checklist */}
              <div className="lg:col-span-3 space-y-5 pt-2">
                <h2 className="text-xl font-extrabold text-plum-900 dark:text-cream">
                  مزایای هاپگو برای شما
                </h2>
                <ul className="space-y-3.5 text-sm text-plum-800/82 dark:text-cream/82">
                  {[
                    'برنامه‌ی کاری کاملاً منعطف',
                    'انتخاب آزاد درخواست‌ها و محله‌ها',
                    'مشاهده‌ی نکات رفتاری سگ پیش از شروع',
                    'ساخت اعتبار و دریافت امتیاز از صاحبان پت',
                    'ابزارهای مرتب مدیریت گردش و گزارش',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-mint-700 dark:text-mint-200" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-2 space-y-2.5 border-t border-plum-800/8 dark:border-cream/10">
                  <p className="text-xs font-extrabold text-plum-900 dark:text-cream">
                    امکانات اپلیکیشن همیارها
                  </p>
                  {[
                    { icon: CalendarDays, label: 'مدیریت درخواست‌ها' },
                    { icon: Route, label: 'ثبت مسیر روی نقشه' },
                    { icon: Bell, label: 'اعلان‌های داخل اپلیکیشن' },
                  ].map((f) => {
                    const Icon = f.icon;
                    return (
                      <div key={f.label} className="flex items-center gap-2.5 text-xs font-bold text-plum-800/75 dark:text-cream/75">
                        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-mint-50 text-mint-700 dark:bg-plum-900 dark:text-mint-200">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span>{f.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Col 3: Code-built Walker Mobile App Mockup matching 3d01a4d5 */}
              <div className="lg:col-span-4">
                <InteractiveAppMockup variant="walker" />
              </div>
            </div>
          </div>
        </section>

        {/* REAL OPEN WALK REQUESTS (PUBLIC READ-ONLY PREVIEW, PRIVACY SEALED) */}
        <section id="open-requests" className="scroll-mt-20 py-14 sm:py-18 bg-cream/65 dark:bg-plum-900/35">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-6">
            <RevealSection>
              <p className="text-sm font-bold text-mint-700 dark:text-mint-200">درخواست‌های ثبت‌شده</p>
              <h2 className="mt-1.5 text-[clamp(1.6rem,3.2vw,2.3rem)] font-extrabold text-plum-900 dark:text-cream">
                هاپ‌گردی‌های باز برای ارسال پیشنهاد
              </h2>
              <p className="mt-2 text-sm text-plum-800/72 dark:text-cream/72">
                مشاهده‌ی درخواست‌ها بدون نیاز به ورود امکان‌پذیر است؛ برای ارسال پیشنهاد وارد حساب
                کاربری شوید.
              </p>
            </RevealSection>

            <div className="grid gap-3 sm:grid-cols-12">
              <input
                type="text"
                aria-label="فیلتر بر اساس محله"
                placeholder="جست‌وجو در نام محله..."
                value={areaFilter}
                onChange={(event) => setAreaFilter(event.target.value)}
                className="min-h-[48px] rounded-full border border-plum-800/15 bg-white px-5 text-base text-plum-950 focus:border-coral focus:outline-none sm:col-span-6 dark:border-cream/15 dark:bg-plum-900 dark:text-cream"
              />
              <div className="grid grid-cols-4 gap-1 rounded-full bg-white p-1 border border-plum-800/10 sm:col-span-6 dark:bg-plum-900 dark:border-cream/12">
                {([
                  { value: undefined, label: 'همه' },
                  { value: 30, label: '۳۰د' },
                  { value: 45, label: '۴۵د' },
                  { value: 60, label: '۶۰د' },
                ] as const).map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => setMaxDuration(opt.value)}
                    className={cn(
                      'min-h-[44px] rounded-full text-xs font-bold transition-colors cursor-pointer',
                      maxDuration === opt.value
                        ? 'bg-plum-900 text-white shadow-xs dark:bg-coral dark:text-plum-950'
                        : 'text-plum-800/65 dark:text-cream/65'
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredWalks.length === 0 ? (
              <EmptyState
                illustration={<SafetyShieldIllustration className="h-auto w-32" />}
                title="در حال حاضر درخواست بازی در این محدوده وجود ندارد"
                description="برای شروع فعالیت می‌توانید پروفایل همیاری خود را ثبت کنید یا از صفحه‌ی داگ اونر یک درخواست جدید بسازید."
                action={
                  <div className="flex flex-wrap justify-center gap-2">
                    <Button
                      variant="primary"
                      onClick={() => navigate(user ? '/app/walks' : '/login?role=helper')}
                    >
                      {user ? 'مدیریت پروفایل همیار' : 'ورود / ثبت‌نام همیار'}
                    </Button>
                    <Button variant="secondary" onClick={() => navigate('/owner')}>
                      صفحه‌ی داگ اونر
                    </Button>
                  </div>
                }
              />
            ) : (
              <div className="grid gap-4 lg:grid-cols-2">
                {filteredWalks.map((walk) => {
                  const mapOpen = expandedMapId === walk.id;
                  return (
                    <article
                      key={walk.id}
                      className="hopgo-card-surface rounded-3xl border border-plum-800/10 p-5 space-y-3 dark:border-cream/12"
                    >
                      <div className="flex items-start justify-between gap-3">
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
                        <MapPin className="h-3.5 w-3.5 text-mint-700 dark:text-mint-200" aria-hidden="true" />
                        <span>محدوده‌ی محله: {walk.neighborhood}</span>
                      </p>

                      {mapOpen && (
                        <div className="overflow-hidden rounded-2xl">
                          <LazyOsmMap
                            center={walk.location}
                            approximateRadiusMeters={350}
                            zoom={14}
                            heightClassName="h-44"
                          />
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-plum-800/8 dark:border-cream/10">
                        <Button
                          variant="primary"
                          onClick={() => navigate(user ? '/app/walks' : '/login?role=helper')}
                        >
                          {user ? 'ارسال پیشنهاد در پنل' : 'ورود برای ارسال پیشنهاد'}
                        </Button>
                        <Button
                          variant="ghost"
                          onClick={() => setExpandedMapId(mapOpen ? null : walk.id)}
                        >
                          {mapOpen ? 'بستن نقشه' : 'مشاهده‌ی محدوده'}
                        </Button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* SAFETY NOTE */}
        <section className="py-12 bg-white dark:bg-plum-950">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="rounded-3xl border border-plum-800/10 bg-cream-soft/65 p-6 sm:p-8 dark:border-cream/12 dark:bg-plum-900/70">
              <div className="grid items-center gap-6 md:grid-cols-12">
                <div className="md:col-span-3 flex justify-center">
                  <SafetyShieldIllustration className="h-auto w-36 sm:w-44" />
                </div>
                <div className="md:col-span-9 space-y-3">
                  <h2 className="text-xl sm:text-2xl font-extrabold text-plum-900 dark:text-cream">
                    نکات مهم و ایمنی برای همیارها
                  </h2>
                  <ul className="space-y-2 text-sm leading-7 text-plum-800/80 dark:text-cream/80">
                    <li className="flex items-start gap-2.5">
                      <ShieldCheck className="mt-1 h-4.5 w-4.5 shrink-0 text-mint-700 dark:text-mint-200" aria-hidden="true" />
                      <span>پیش از شروع، نکات رفتاری و حساسیت‌های سگ را با دقت بررسی کنید.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Navigation className="mt-1 h-4.5 w-4.5 shrink-0 text-coral-600 dark:text-coral" aria-hidden="true" />
                      <span>برای ثبت پیوسته‌ی مسیر با مرورگر، صفحه باید در طول گردش باز بماند.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <UserCheck className="mt-1 h-4.5 w-4.5 shrink-0 text-plum-900 dark:text-mint-200" aria-hidden="true" />
                      <span>همیشه پس از بازگشت، گزارش کوتاه وضعیت سگ را ارسال نمایید.</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ 2-column grid matching pet_walker_abb68904.png */}
        <section className="py-12 sm:py-16 bg-cream/65 dark:bg-plum-900/35">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <RevealSection className="text-center mb-8">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-plum-900 dark:text-cream">
                سوالات متداول
              </h2>
            </RevealSection>
            <FaqAccordion items={WALKER_FAQS} columns={2} />
          </div>
        </section>

        {/* BOTTOM ORANGE CTA BANNER matching pet_walker_abb68904.png */}
        <section className="py-14 bg-white dark:bg-plum-950">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="hopgo-orange-banner relative overflow-hidden rounded-[32px] px-6 py-8 text-white shadow-[var(--shadow-elevated)] sm:px-10 sm:py-10">
              <div className="grid items-center gap-6 md:grid-cols-12">
                <div className="md:col-span-3 flex justify-center">
                  <div className="h-36 w-36 overflow-hidden rounded-3xl border-4 border-white/40 bg-cream shadow-lg sm:h-40 sm:w-40">
                    <img
                      src="/assets/aistudio/dog_gorgi.png_31041434.jpeg"
                      alt="سگ کورگی خوشحال در کنار بنر ثبت‌نام داگ واکر"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                </div>
                <div className="md:col-span-6 text-center md:text-start">
                  <h2 className="text-2xl font-extrabold leading-snug text-white sm:text-3xl">
                    سگ‌ها شایسته‌ی بهترین مراقبت هستند.
                  </h2>
                  <p className="mt-2.5 text-sm leading-7 text-white/92 sm:text-[15px]">
                    همین حالا به جمع همیارهای هاپگو بپیوندید و با زمان‌بندی دلخواه فعالیت کنید.
                  </p>
                </div>
                <div className="md:col-span-3 flex justify-center md:justify-end">
                  <Link
                    to={user ? '/app/walks' : '/login?role=helper'}
                    className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-white px-7 text-sm font-extrabold text-coral-700 shadow-md hover:bg-cream transition-colors whitespace-nowrap"
                  >
                    <span>{user ? 'رفتن به پنل همیار' : 'ثبت‌نام رایگان'}</span>
                    <ArrowLeft className="h-4.5 w-4.5" aria-hidden="true" />
                  </Link>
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
