import { motion } from 'motion/react';
import {
  ArrowLeft,
  BellRing,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  Heart,
  HeartHandshake,
  Lock,
  MapPin,
  PawPrint,
  Route,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/src/components/Button';
import { RevealSection } from '@/src/components/RevealSection';
import { FaqAccordion } from '@/src/features/landing/FaqAccordion';
import { InteractiveAppMockup } from '@/src/features/landing/InteractiveAppMockup';
import { LandingFooter } from '@/src/features/landing/LandingFooter';
import { LandingHeader } from '@/src/features/landing/LandingHeader';
import { useReducedMotionSafe } from '@/src/hooks/useReducedMotionSafe';

const TRUST_HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: 'حریم خصوصی مرحله‌ای',
    description: 'آدرس دقیق و تماس فقط پس از تایید نهایی همیار نمایش داده می‌شوند.',
    accent: 'bg-mint-50 text-mint-700 dark:bg-mint/20 dark:text-mint-200',
  },
  {
    icon: Lock,
    title: 'مالکیت کامل داده‌ها',
    description: 'پشتیبان‌گیری، بازیابی و حذف کامل اطلاعات در تنظیمات حساب.',
    accent: 'bg-plum-50 text-plum-900 dark:bg-plum-800 dark:text-cream',
  },
  {
    icon: Route,
    title: 'ثبت مسیر با نقشه',
    description: 'امکان ثبت مسیر پیاده‌روی هنگام گردش و ارسال گزارش پایان.',
    accent: 'bg-coral-50 text-coral-700 dark:bg-coral/20 dark:text-coral-200',
  },
  {
    icon: Heart,
    title: 'ویژه سگ و گربه',
    description: 'پرونده‌ی سلامت، یادآور واکسن و دارو با تاریخ شمسی و ارقام فارسی.',
    accent: 'bg-mint-50 text-mint-700 dark:bg-mint/20 dark:text-mint-200',
  },
] as const;

const HOW_IT_WORKS_STEPS = [
  {
    number: '۱',
    icon: Search,
    title: 'جست‌وجو و انتخاب مسیر',
    description:
      'بدون نیاز به ورود، امکانات داگ اونر یا درخواست‌های باز داگ واکر را در محله‌ی خود بررسی کنید.',
    iconBg: 'bg-mint-50 text-mint-700 dark:bg-mint/20 dark:text-mint-200',
  },
  {
    number: '۲',
    icon: CalendarCheck,
    title: 'ثبت درخواست و هماهنگی',
    description:
      'روز شمسی، مدت گردش و محدوده‌ی تقریبی را مشخص کنید تا همیارها پیشنهاد خود را ارسال نمایند.',
    iconBg: 'bg-coral-50 text-coral-600 dark:bg-coral/20 dark:text-coral',
  },
  {
    number: '۳',
    icon: HeartHandshake,
    title: 'مراقبت با آرامش',
    description:
      'همیار را تایید کنید و پس از پایان پیاده‌روی، گزارش وضعیت و مسافت ثبت‌شده را در سابقه‌ی پت ببینید.',
    iconBg: 'bg-mint-50 text-mint-700 dark:bg-mint/20 dark:text-mint-200',
  },
] as const;

const WHY_HOPGO_ITEMS = [
  {
    icon: PawPrint,
    title: 'هماهنگی ساده با همیارهای محلی',
    description: 'مشاهده‌ی توضیحات و سابقه‌ی همیار پیش از انتخاب نهایی.',
  },
  {
    icon: BellRing,
    title: 'یادآورهای هوشمند واکسن و دارو',
    description: 'ثبت نوبت دامپزشک و تاریخ‌های شمسی برای فراموش‌نکردن هیچ مراقبتی.',
  },
  {
    icon: ClipboardCheck,
    title: 'گزارش شفاف پایان هر گردش',
    description: 'ثبت نکات رفتاری، زمان و مسیر برای آرامش خاطر صاحب پت.',
  },
  {
    icon: ShieldCheck,
    title: 'کنترل کامل بر اطلاعات خصوصی',
    description: 'آدرس و شماره‌ی تماس تا لحظه‌ی تایید دوطرفه پنهان باقی می‌مانند.',
  },
] as const;

export default function LandingPage() {
  const navigate = useNavigate();
  const prefersReduced = useReducedMotionSafe();
  const [searchArea, setSearchArea] = useState('');

  const handleHeroSearch = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = searchArea.trim();
    navigate(
      trimmed ? `/walker?area=${encodeURIComponent(trimmed)}#open-requests` : '/walker#open-requests'
    );
  };

  return (
    <div id="top" className="min-h-[100dvh] w-full overflow-x-clip bg-white text-plum-950 dark:bg-plum-950 dark:text-cream">
      <LandingHeader />

      <main>
        {/* HERO — matching index_74994c44.png airy composition */}
        <section className="hopgo-mesh-light relative overflow-hidden pt-8 pb-12 sm:pt-12 sm:pb-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-6">
                <motion.div
                  initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
                >
                  <p className="inline-flex items-center gap-2 text-sm font-bold text-mint-700 dark:text-mint-200">
                    <Sparkles className="h-4 w-4 text-coral" aria-hidden="true" />
                    <span>همراه مطمئن صاحبان سگ و گربه و داگ واکرها</span>
                  </p>

                  <h1 className="mt-4 text-[clamp(2.2rem,4.8vw,3.5rem)] font-extrabold leading-[1.2] tracking-tight text-plum-900 dark:text-cream">
                    مراقبتی مطمئن برای سگت،{' '}
                    <span className="text-coral-600 dark:text-coral">هر زمان</span> که نیاز داری
                  </h1>

                  <p className="mt-5 max-w-lg text-base leading-8 text-plum-800/76 sm:text-[17px] dark:text-cream/76">
                    با هاپگو به‌راحتی درخواست هاپ‌گردی ثبت کنید، پرونده‌ی سلامت سگ و گربه‌ی خود را
                    مدیریت نمایید یا به‌عنوان داگ واکر به صاحبان پت در محله‌تان کمک کنید.
                  </p>

                  <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <Button
                      variant="primary"
                      size="lg"
                      onClick={() => navigate('/owner')}
                      className="w-full sm:w-auto"
                    >
                      <span>پیدا کردن مراقب</span>
                      <ArrowLeft className="h-4.5 w-4.5" aria-hidden="true" />
                    </Button>
                    <Button
                      variant="secondary"
                      size="lg"
                      onClick={() => navigate('/walker')}
                      className="w-full sm:w-auto"
                    >
                      <PawPrint className="h-4.5 w-4.5 text-mint-700 dark:text-mint-200" aria-hidden="true" />
                      <span>همین حالا مراقب شو</span>
                    </Button>
                  </div>

                  {/* Floating location search bar matching index design */}
                  <form
                    onSubmit={handleHeroSearch}
                    className="mt-7 flex max-w-md items-center gap-2 rounded-full border border-plum-800/10 bg-white p-1.5 ps-4 shadow-[var(--shadow-elevated)] dark:border-cream/15 dark:bg-plum-900"
                  >
                    <MapPin className="h-5 w-5 shrink-0 text-mint-700 dark:text-mint-200" aria-hidden="true" />
                    <input
                      type="text"
                      value={searchArea}
                      onChange={(e) => setSearchArea(e.target.value)}
                      placeholder="کجا به مراقبت نیاز داری؟ (نام محله)"
                      aria-label="جست‌وجوی محله برای هاپ‌گردی"
                      className="min-h-[44px] w-full bg-transparent text-sm text-plum-950 placeholder:text-plum-800/48 focus:outline-none dark:text-cream dark:placeholder:text-cream/50"
                    />
                    <button
                      type="submit"
                      aria-label="جست‌وجو در درخواست‌های هاپ‌گردی"
                      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-mint-600 text-white hover:bg-mint-700 transition-colors cursor-pointer dark:bg-mint dark:text-plum-950"
                    >
                      <Search className="h-4.5 w-4.5" aria-hidden="true" />
                    </button>
                  </form>
                </motion.div>
              </div>

              <motion.div
                initial={prefersReduced ? false : { opacity: 0, scale: 0.97, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.58, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-6"
              >
                <div className="relative mx-auto max-w-[560px]">
                  <div className="overflow-hidden rounded-[32px] bg-cream-soft shadow-[var(--shadow-elevated)] ring-1 ring-plum-800/8 dark:ring-cream/12">
                    <img
                      src="/assets/aistudio/woman_walking_with_dog.png_b38c5cc8.jpeg"
                      alt="خانم در حال پیاده‌روی با سگ گلدن رتریور در خیابان آفتابی"
                      referrerPolicy="no-referrer"
                      className="aspect-[4/3] w-full object-cover object-top"
                    />
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* 4 TRUST HIGHLIGHT CARDS (clean white elevated cards below hero) */}
        <section className="relative z-10 -mt-4 pb-12 sm:-mt-6 sm:pb-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {TRUST_HIGHLIGHTS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <RevealSection key={item.title} delay={0.04 * idx}>
                    <article className="hopgo-card-surface flex h-full items-start gap-3.5 rounded-3xl border border-plum-800/8 p-5 dark:border-cream/10">
                      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${item.accent}`}>
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <h2 className="text-[15px] font-extrabold text-plum-900 dark:text-cream">
                          {item.title}
                        </h2>
                        <p className="mt-1 text-xs leading-6 text-plum-800/70 dark:text-cream/70">
                          {item.description}
                        </p>
                      </div>
                    </article>
                  </RevealSection>
                );
              })}
            </div>
          </div>
        </section>

        {/* HOW IT WORKS — 3-step horizontal flow with dashed arrows */}
        <section id="how-it-works" className="scroll-mt-20 py-14 sm:py-20 bg-white dark:bg-plum-950">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <RevealSection className="text-center">
              <h2 className="text-[clamp(1.75rem,3.4vw,2.4rem)] font-extrabold text-plum-900 dark:text-cream">
                چطور کار می‌کند؟
              </h2>
              <p className="mx-auto mt-2.5 max-w-xl text-sm leading-7 text-plum-800/70 dark:text-cream/70">
                فقط در سه مرحله‌ی ساده از ثبت درخواست یا بررسی محله تا گزارش پایان گردش
              </p>
            </RevealSection>

            <div className="relative mt-12 grid gap-8 md:grid-cols-3 md:gap-6">
              {/* Horizontal dashed connectors on desktop */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-11 start-[22%] end-[22%] hidden md:block hopgo-step-connector"
              />
              {HOW_IT_WORKS_STEPS.map((step, idx) => {
                const Icon = step.icon;
                return (
                  <RevealSection key={step.title} delay={0.07 * idx}>
                    <div className="relative flex flex-col items-center text-center">
                      <div
                        className={`relative z-10 flex h-22 w-22 items-center justify-center rounded-full border-4 border-white shadow-[var(--shadow-soft)] dark:border-plum-950 ${step.iconBg}`}
                      >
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

        {/* WHY HOPGO — Asymmetric Lifestyle Photo Collage + Benefits */}
        <section className="py-14 sm:py-20 bg-cream/65 dark:bg-plum-900/35">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid items-center gap-12 lg:grid-cols-12">
              <RevealSection className="lg:col-span-6">
                <div className="space-y-4">
                  <h2 className="text-[clamp(1.75rem,3.4vw,2.45rem)] font-extrabold leading-[1.28] text-plum-900 dark:text-cream">
                    چرا هاپگو؟
                  </h2>
                  <p className="max-w-lg text-sm leading-8 text-plum-800/76 sm:text-[15px] dark:text-cream/76">
                    ما سادگی ابزارهای دیجیتال را با توجه انسانی به حیوانات خانگی ترکیب کرده‌ایم تا
                    تجربه‌ای امن، شفاف و لذت‌بخش برای صاحبان سگ و گربه و همیارها بسازیم.
                  </p>
                </div>

                <div className="mt-7 space-y-4">
                  {WHY_HOPGO_ITEMS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div key={item.title} className="flex items-start gap-3.5">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-mint-700 shadow-xs ring-1 ring-plum-800/8 dark:bg-plum-900 dark:text-mint-200 dark:ring-cream/10">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div>
                          <h3 className="text-[15px] font-extrabold text-plum-900 dark:text-cream">
                            {item.title}
                          </h3>
                          <p className="mt-0.5 text-sm leading-6 text-plum-800/70 dark:text-cream/70">
                            {item.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </RevealSection>

              {/* Asymmetric 4-photo collage matching index_74994c44.png */}
              <RevealSection delay={0.08} className="lg:col-span-6">
                <div className="relative grid grid-cols-12 gap-3.5">
                  <div className="col-span-7 overflow-hidden rounded-3xl bg-cream-soft shadow-[var(--shadow-soft)]">
                    <img
                      src="/assets/aistudio/Caretaker_with_a_puppy.png_8fa32841.jpeg"
                      alt="مراقب در حال در آغوش گرفتن سگ کوچولو"
                      referrerPolicy="no-referrer"
                      className="h-56 sm:h-64 w-full object-cover object-top"
                    />
                  </div>
                  <div className="col-span-5 overflow-hidden rounded-3xl bg-cream-soft shadow-[var(--shadow-soft)]">
                    <img
                      src="/assets/aistudio/men-walking-with-dog.jpeg_0abf7d34.jpeg"
                      alt="پیاده‌روی روزانه با سگ در پارک"
                      referrerPolicy="no-referrer"
                      className="h-56 sm:h-64 w-full object-cover object-center"
                    />
                  </div>
                  <div className="col-span-5 overflow-hidden rounded-3xl bg-cream-soft shadow-[var(--shadow-soft)]">
                    <img
                      src="/assets/aistudio/women_aside_dog.png_fc7afc68.jpeg"
                      alt="لحظه‌ای آرام در خانه کنار سگ"
                      referrerPolicy="no-referrer"
                      className="h-44 sm:h-52 w-full object-cover object-top"
                    />
                  </div>
                  <div className="col-span-7 overflow-hidden rounded-3xl bg-cream-soft shadow-[var(--shadow-soft)]">
                    <img
                      src="/assets/aistudio/e666f5a8-2354-4162-aa65-5a53aab4272b.png_0d52afb7.jpeg"
                      alt="مراقبت و نوازش سگ در محیط خانه"
                      referrerPolicy="no-referrer"
                      className="h-44 sm:h-52 w-full object-cover object-top"
                    />
                  </div>

                  {/* Subtle floating report pill */}
                  <div className="absolute bottom-3 start-3 rounded-2xl bg-white/95 px-4 py-2.5 shadow-[var(--shadow-elevated)] backdrop-blur-sm border border-plum-800/8 dark:bg-plum-900/95 dark:border-cream/12">
                    <p className="flex items-center gap-2 text-xs font-extrabold text-plum-900 dark:text-cream">
                      <ClipboardCheck className="h-4 w-4 text-coral-600 dark:text-coral" aria-hidden="true" />
                      <span>گزارش شفاف پس از هر گردش</span>
                    </p>
                  </div>
                </div>
              </RevealSection>
            </div>
          </div>
        </section>

        {/* DUAL SPLIT CARDS: FOR OWNERS & FOR WALKERS */}
        <section className="py-14 sm:py-20 bg-white dark:bg-plum-950">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <RevealSection>
                <article className="group grid h-full overflow-hidden rounded-[28px] border border-plum-800/8 bg-cream-soft/80 shadow-[var(--shadow-soft)] sm:grid-cols-12 dark:border-cream/12 dark:bg-plum-900/75">
                  <div className="p-6 sm:col-span-7 sm:p-7 flex flex-col justify-between">
                    <div>
                      <h2 className="text-2xl font-extrabold text-plum-900 dark:text-cream">
                        برای صاحبان سگ و گربه
                      </h2>
                      <ul className="mt-4 space-y-2.5 text-sm text-plum-800/80 dark:text-cream/80">
                        {[
                          'پرونده‌ی کامل واکسیناسیون و سلامت',
                          'ثبت درخواست هاپ‌گردی در چند ثانیه',
                          'حفاظت از آدرس و شماره‌ی تماس',
                          'محاسبه‌گر تقریبی وعده‌ی غذایی',
                        ].map((bullet) => (
                          <li key={bullet} className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-mint-700 dark:text-mint-200" aria-hidden="true" />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="mt-6">
                      <Link
                        to="/owner"
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-plum-900 px-5 text-sm font-bold text-white hover:bg-plum-800 transition-colors dark:bg-coral dark:text-plum-950"
                      >
                        <span>مشاهده‌ی صفحه‌ی داگ اونر</span>
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                  <div className="sm:col-span-5 bg-cream">
                    <img
                      src="/assets/aistudio/dog_gorgi.png_31041434.jpeg"
                      alt="سگ کورگی خوشحال"
                      referrerPolicy="no-referrer"
                      className="h-56 w-full object-cover object-top sm:h-full"
                    />
                  </div>
                </article>
              </RevealSection>

              <RevealSection delay={0.07}>
                <article className="group grid h-full overflow-hidden rounded-[28px] border border-plum-800/8 bg-cream-soft/80 shadow-[var(--shadow-soft)] sm:grid-cols-12 dark:border-cream/12 dark:bg-plum-900/75">
                  <div className="p-6 sm:col-span-7 sm:p-7 flex flex-col justify-between">
                    <div>
                      <h2 className="text-2xl font-extrabold text-plum-900 dark:text-cream">
                        برای مراقبین و داگ واکرها
                      </h2>
                      <ul className="mt-4 space-y-2.5 text-sm text-plum-800/80 dark:text-cream/80">
                        {[
                          'زمان‌بندی آزاد و انتخاب محله‌ی فعالیت',
                          'مشاهده‌ی درخواست‌های باز بدون ورود',
                          'ابزار برآورد درآمد ماهانه',
                          'ثبت مسیر گردش و گزارش پایان',
                        ].map((bullet) => (
                          <li key={bullet} className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-coral-600 dark:text-coral" aria-hidden="true" />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="mt-6">
                      <Link
                        to="/walker"
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-mint-600 px-5 text-sm font-bold text-white hover:bg-mint-700 transition-colors dark:bg-mint dark:text-plum-950"
                      >
                        <span>مشاهده‌ی صفحه‌ی داگ واکر</span>
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                  <div className="sm:col-span-5 bg-cream">
                    <img
                      src="/assets/aistudio/Caretaker_with_a_puppy.png_8fa32841.jpeg"
                      alt="مراقب در کنار سگ خانگی"
                      referrerPolicy="no-referrer"
                      className="h-56 w-full object-cover object-top sm:h-full"
                    />
                  </div>
                </article>
              </RevealSection>
            </div>
          </div>
        </section>

        {/* APP PREVIEW SECTION (Code-built mobile UI matching 57fc525a) */}
        <section className="py-14 sm:py-20 bg-cream/65 dark:bg-plum-900/35">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid items-center gap-12 lg:grid-cols-12">
              <RevealSection className="order-2 lg:order-1 lg:col-span-5">
                <InteractiveAppMockup variant="home" />
              </RevealSection>
              <RevealSection delay={0.07} className="order-1 lg:order-2 lg:col-span-7 space-y-5">
                <p className="text-sm font-bold text-coral-600 dark:text-coral">
                  تجربه‌ی موبایل‌محور و روان
                </p>
                <h2 className="text-[clamp(1.7rem,3.4vw,2.45rem)] font-extrabold leading-[1.28] text-plum-900 dark:text-cream">
                  همه‌ی ابزارهای مراقبت از پت، یک‌جا در جیب شما
                </h2>
                <p className="max-w-xl text-sm leading-8 text-plum-800/76 sm:text-[15px] dark:text-cream/76">
                  آیکون‌های داخل پیش‌نمایش را لمس کنید تا نگاه سریعی به امکانات هاپ‌گردی، ایمنی،
                  حریم خصوصی و هماهنگی با همیارها داشته باشید.
                </p>
                <div className="grid gap-3 sm:grid-cols-2 pt-2">
                  {[
                    'راه‌اندازی سریع روی مرورگر موبایل (PWA)',
                    'پشتیبانی از حالت روشن و تاریک',
                    'تاریخ شمسی و واحد تومان در تمام بخش‌ها',
                    'پشتیبان‌گیری و بازیابی کامل اطلاعات',
                  ].map((item) => (
                    <div
                      key={item}
                      className="flex items-center gap-2.5 rounded-2xl bg-white p-3.5 shadow-[var(--shadow-soft)] border border-plum-800/6 dark:bg-plum-900/75 dark:border-cream/10"
                    >
                      <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-mint-700 dark:text-mint-200" aria-hidden="true" />
                      <span className="text-sm font-bold text-plum-900 dark:text-cream">{item}</span>
                    </div>
                  ))}
                </div>
              </RevealSection>
            </div>
          </div>
        </section>

        {/* FAQ WITH CORGI SIDE CARD — matching index_74994c44.png */}
        <section id="faq" className="scroll-mt-20 py-14 sm:py-20 bg-white dark:bg-plum-950">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid items-start gap-8 lg:grid-cols-12">
              <RevealSection className="lg:col-span-5">
                <div className="rounded-[28px] bg-cream-soft/80 p-6 text-center shadow-[var(--shadow-soft)] dark:bg-plum-900/70">
                  <div className="mx-auto w-48 overflow-hidden rounded-3xl bg-cream">
                    <img
                      src="/assets/aistudio/dog_gorgi.png_31041434.jpeg"
                      alt="سگ کورگی منتظر پاسخ به سوالات شما"
                      referrerPolicy="no-referrer"
                      className="h-48 w-full object-cover object-top"
                    />
                  </div>
                  <h2 className="mt-5 text-2xl font-extrabold text-plum-900 dark:text-cream">
                    هنوز سوالی دارید؟
                  </h2>
                  <p className="mt-2 text-sm leading-7 text-plum-800/72 dark:text-cream/72">
                    پاسخ پرسش‌های رایج درباره‌ی حریم خصوصی، ثبت درخواست و مراقبت از پت را اینجا
                    ببینید.
                  </p>
                  <div className="mt-5 flex justify-center">
                    <Button variant="secondary" onClick={() => navigate('/login')}>
                      ورود / ثبت‌نام
                    </Button>
                  </div>
                </div>
              </RevealSection>

              <RevealSection delay={0.07} className="lg:col-span-7">
                <h3 className="mb-5 text-2xl font-extrabold text-plum-900 dark:text-cream">
                  سوالات متداول
                </h3>
                <FaqAccordion columns={1} />
              </RevealSection>
            </div>
          </div>
        </section>

        {/* FULL-WIDTH WARM ORANGE CTA BANNER — matching index_74994c44.png */}
        <section className="pb-16 pt-2 bg-white dark:bg-plum-950">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="hopgo-orange-banner relative overflow-hidden rounded-[32px] px-6 py-8 text-white shadow-[var(--shadow-elevated)] sm:px-10 sm:py-10">
              <div className="grid items-center gap-6 md:grid-cols-12">
                <div className="md:col-span-3 flex justify-center">
                  <div className="h-36 w-36 overflow-hidden rounded-3xl border-4 border-white/40 bg-cream shadow-lg sm:h-40 sm:w-40">
                    <img
                      src="/assets/aistudio/dog_gorgi.png_31041434.jpeg"
                      alt="سگ کورگی خوشحال در کنار بنر دعوت به اقدام هاپگو"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                </div>
                <div className="md:col-span-6 text-center md:text-start">
                  <h2 className="text-2xl font-extrabold leading-snug text-white sm:text-3xl">
                    آماده‌اید بهترین مراقبت را تجربه کنید؟
                  </h2>
                  <p className="mt-2.5 text-sm leading-7 text-white/92 sm:text-[15px]">
                    همین حالا به‌عنوان صاحب پت یا داگ واکر به هاپگو بپیوندید و مراقبت روزانه را
                    منظم‌تر کنید.
                  </p>
                </div>
                <div className="md:col-span-3 flex justify-center md:justify-end">
                  <Link
                    to="/login"
                    className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-white px-7 text-sm font-extrabold text-coral-700 shadow-md hover:bg-cream transition-colors whitespace-nowrap"
                  >
                    <span>ورود / ثبت‌نام</span>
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
