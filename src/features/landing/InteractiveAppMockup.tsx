import { AnimatePresence, motion } from 'motion/react';
import {
  Bell,
  CalendarDays,
  Clock,
  FileText,
  Home,
  Lock,
  MapPin,
  MessageCircle,
  Navigation,
  PawPrint,
  ShieldCheck,
  User,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { useReducedMotionSafe } from '@/src/hooks/useReducedMotionSafe';
import { cn } from '@/src/utils/cn';
import { toPersianDigits } from '@/src/utils/format';

export type AppMockupVariant = 'home' | 'owner' | 'walker';

interface InteractiveAppMockupProps {
  variant?: AppMockupVariant;
  className?: string;
}

function PhoneFrame({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('mx-auto w-full max-w-[330px]', className)}>
      <div className="rounded-[40px] border-[7px] border-plum-950 bg-plum-950 p-1 shadow-[var(--shadow-elevated)] dark:border-plum-800">
        <div className="relative overflow-hidden rounded-[32px] bg-white text-plum-950 dark:bg-plum-950 dark:text-cream">
          {/* Dynamic notch bar */}
          <div className="flex items-center justify-between px-5 pt-2.5 pb-1 text-[10px] font-bold text-plum-900/75 dark:text-cream/75" dir="ltr">
            <span>9:41</span>
            <span className="h-4 w-20 rounded-full bg-plum-950 dark:bg-plum-800" aria-hidden="true" />
            <span className="inline-flex items-center gap-1" aria-hidden="true">
              <span className="h-2 w-3 rounded-[2px] border border-current" />
            </span>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

function HomeVariant() {
  const [selectedTile, setSelectedTile] = useState<'walk' | 'safety' | 'privacy' | 'helpers'>('walk');

  const tiles = [
    { id: 'walk' as const, icon: PawPrint, label: 'هاپ‌گردی', activeClass: 'bg-coral-50 text-coral-600' },
    { id: 'safety' as const, icon: ShieldCheck, label: 'ایمنی', activeClass: 'bg-mint-50 text-mint-700' },
    { id: 'privacy' as const, icon: Lock, label: 'حریم', activeClass: 'bg-mint-50 text-mint-700' },
    { id: 'helpers' as const, icon: Users, label: 'همیارها', activeClass: 'bg-mint-50 text-mint-700' },
  ];

  const photoMap = {
    walk: {
      src: '/assets/aistudio/men-walking-with-dog.jpeg_0abf7d34.jpeg',
      title: 'پیاده‌روی منظم و امن در پارک محله',
      sub: 'ثبت مسیر و گزارش پایان گردش',
    },
    safety: {
      src: '/assets/aistudio/Caretaker_with_a_puppy.png_8fa32841.jpeg',
      title: 'نکات رفتاری و حساسیت‌ها پیش از شروع',
      sub: 'بررسی دقیق پروفایل پت و همیار',
    },
    privacy: {
      src: '/assets/aistudio/women_aside_dog.png_fc7afc68.jpeg',
      title: 'نمایش مرحله‌ای آدرس و شماره تماس',
      sub: 'فقط پس از تایید نهایی توسط صاحب پت',
    },
    helpers: {
      src: '/assets/aistudio/e666f5a8-2354-4162-aa65-5a53aab4272b.png_0d52afb7.jpeg',
      title: 'انتخاب آزادانه از میان پیشنهادها',
      sub: 'هماهنگی شفاف با همیارهای محله',
    },
  }[selectedTile];

  return (
    <div className="flex flex-col">
      {/* Top profile & bell */}
      <div className="flex items-center justify-between px-4 pt-2 pb-3">
        <div className="flex items-center gap-2.5">
          <img
            src="/assets/aistudio/men-walking-with-dog.jpeg_0abf7d34.jpeg"
            alt="تصویر پروفایل کاربر"
            referrerPolicy="no-referrer"
            className="h-9 w-9 rounded-full object-cover object-top ring-2 ring-coral/40 bg-mint-50"
          />
          <div className="leading-tight">
            <p className="text-[11px] font-extrabold text-plum-900 dark:text-cream">فضای کاربری هاپگو</p>
            <p className="text-[10px] text-plum-800/60 dark:text-cream/60">همه‌ی ابزارهای نگهداری</p>
          </div>
        </div>
        <span className="relative flex h-9 w-9 items-center justify-center rounded-2xl bg-cream text-plum-800 dark:bg-plum-900 dark:text-cream">
          <Bell className="h-4 w-4" aria-hidden="true" />
          <span className="absolute top-1.5 end-1.5 h-2 w-2 rounded-full bg-coral" aria-hidden="true" />
        </span>
      </div>

      {/* 4 rounded icon squares */}
      <div className="grid grid-cols-4 gap-2 px-4">
        {tiles.map((t) => {
          const Icon = t.icon;
          const active = selectedTile === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSelectedTile(t.id)}
              aria-label={t.label}
              className={cn(
                'flex flex-col items-center justify-center gap-1 rounded-2xl py-2.5 transition-all cursor-pointer border',
                active
                  ? `${t.activeClass} border-coral/35 shadow-xs dark:bg-plum-800 dark:text-coral`
                  : 'bg-cream/80 text-mint-700 border-transparent hover:bg-mint-50 dark:bg-plum-900/60 dark:text-mint-200'
              )}
            >
              <Icon className="h-4.5 w-4.5" aria-hidden="true" />
              <span className="text-[9px] font-bold">{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Featured photo card */}
      <div className="px-4 pt-3">
        <div className="relative overflow-hidden rounded-3xl bg-cream shadow-xs dark:bg-plum-900">
          <img
            src={photoMap.src}
            alt={photoMap.title}
            referrerPolicy="no-referrer"
            className="h-40 w-full object-cover object-top"
          />
          <div className="p-3">
            <p className="text-xs font-extrabold text-plum-900 dark:text-cream">{photoMap.title}</p>
            <p className="mt-0.5 text-[10px] text-plum-800/65 dark:text-cream/65">{photoMap.sub}</p>
          </div>
        </div>
      </div>

      {/* Wide orange paw button */}
      <div className="px-4 pt-3">
        <div className="flex h-10 w-full items-center justify-center gap-2 rounded-full bg-coral text-white font-bold text-xs shadow-[0_8px_18px_-8px_rgba(255,122,26,0.65)]">
          <PawPrint className="h-4 w-4" aria-hidden="true" />
          <span>شروع هاپ‌گردی جدید</span>
        </div>
      </div>

      {/* 3 mini photo cards */}
      <div className="grid grid-cols-3 gap-2 px-4 pt-3 pb-3">
        {[
          { src: '/assets/aistudio/dog_gorgi.png_31041434.jpeg', label: 'پرونده پت', icon: CalendarDays },
          { src: '/assets/aistudio/Caretaker_with_a_puppy.png_8fa32841.jpeg', label: 'مسیر نقشه', icon: MapPin },
          { src: '/assets/aistudio/women_aside_dog.png_fc7afc68.jpeg', label: 'ایمنی', icon: ShieldCheck },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="overflow-hidden rounded-2xl bg-cream dark:bg-plum-900">
              <img
                src={card.src}
                alt={card.label}
                referrerPolicy="no-referrer"
                className="h-16 w-full object-cover"
              />
              <div className="flex items-center gap-1 px-1.5 py-1.5">
                <Icon className="h-3 w-3 shrink-0 text-coral-600 dark:text-coral" aria-hidden="true" />
                <span className="truncate text-[9px] font-bold text-plum-900 dark:text-cream">
                  {card.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom nav bar */}
      <div className="grid grid-cols-4 border-t border-plum-800/8 bg-white px-2 py-2.5 text-center dark:border-cream/10 dark:bg-plum-900">
        <span className="flex flex-col items-center gap-0.5 text-[9px] font-bold text-coral-600 dark:text-coral">
          <Home className="h-4 w-4" aria-hidden="true" />
          <span>خانه</span>
        </span>
        <span className="flex flex-col items-center gap-0.5 text-[9px] font-bold text-plum-800/50 dark:text-cream/55">
          <PawPrint className="h-4 w-4" aria-hidden="true" />
          <span>حیوانات</span>
        </span>
        <span className="flex flex-col items-center gap-0.5 text-[9px] font-bold text-plum-800/50 dark:text-cream/55">
          <CalendarDays className="h-4 w-4" aria-hidden="true" />
          <span>هاپ‌گردی</span>
        </span>
        <span className="flex flex-col items-center gap-0.5 text-[9px] font-bold text-plum-800/50 dark:text-cream/55">
          <User className="h-4 w-4" aria-hidden="true" />
          <span>حساب</span>
        </span>
      </div>
    </div>
  );
}

function OwnerVariant() {
  const [tab, setTab] = useState<'details' | 'route'>('details');
  const prefersReduced = useReducedMotionSafe();

  return (
    <div className="flex flex-col">
      {/* Header matching aa659e71 mockup */}
      <div className="flex items-center justify-between px-4 pt-2 pb-2 border-b border-plum-800/6 dark:border-cream/10">
        <Bell className="h-4 w-4 text-plum-800/70 dark:text-cream/70" aria-hidden="true" />
        <span className="text-sm font-extrabold text-coral-600 dark:text-coral">هاپگو</span>
        <span className="text-[10px] font-bold text-plum-800/60 dark:text-cream/60">داگ اونر</span>
      </div>

      <div className="px-4 pt-3 pb-2 text-start">
        <p className="text-sm font-extrabold text-plum-900 dark:text-cream">جزئیات درخواست گردش</p>
        <p className="text-[10px] text-plum-800/60 dark:text-cream/60">
          اطلاعات و محدوده‌ی پیاده‌روی قبل از ارسال
        </p>
      </div>

      {/* Tabs */}
      <div className="px-4">
        <div className="grid grid-cols-2 gap-1 rounded-full bg-cream-soft p-1 dark:bg-plum-900">
          <button
            type="button"
            onClick={() => setTab('details')}
            className={cn(
              'min-h-[32px] rounded-full text-[11px] font-bold transition-colors cursor-pointer',
              tab === 'details'
                ? 'bg-white text-plum-900 shadow-xs dark:bg-plum-800 dark:text-cream'
                : 'text-plum-800/65 dark:text-cream/65'
            )}
          >
            مشخصات پت
          </button>
          <button
            type="button"
            onClick={() => setTab('route')}
            className={cn(
              'min-h-[32px] rounded-full text-[11px] font-bold transition-colors cursor-pointer',
              tab === 'route'
                ? 'bg-white text-plum-900 shadow-xs dark:bg-plum-800 dark:text-cream'
                : 'text-plum-800/65 dark:text-cream/65'
            )}
          >
            نقشه و مسیر
          </button>
        </div>
      </div>

      <div className="min-h-[268px] p-4">
        <AnimatePresence mode="wait">
          {tab === 'details' ? (
            <motion.div
              key="details"
              initial={prefersReduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="space-y-3"
            >
              <div className="grid grid-cols-12 gap-2.5">
                <div className="col-span-5 overflow-hidden rounded-2xl bg-cream">
                  <img
                    src="/assets/aistudio/dog_gorgi.png_31041434.jpeg"
                    alt="پرونده‌ی سگ در درخواست هاپ‌گردی"
                    referrerPolicy="no-referrer"
                    className="h-full min-h-[168px] w-full object-cover"
                  />
                </div>
                <div className="col-span-7 space-y-2 rounded-2xl bg-cream/70 p-2.5 dark:bg-plum-900/70">
                  {[
                    { icon: PawPrint, label: 'نوع سرویس', value: 'پیاده‌روی' },
                    { icon: CalendarDays, label: 'تاریخ شمسی', value: 'انتخاب روز دلخواه' },
                    { icon: Clock, label: 'مدت گردش', value: `${toPersianDigits(45)} دقیقه` },
                    { icon: FileText, label: 'یادداشت صاحب پت', value: 'نکات آب و قلاده' },
                  ].map((row) => {
                    const Icon = row.icon;
                    return (
                      <div key={row.label} className="flex items-center gap-2">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-coral text-white">
                          <Icon className="h-3 w-3" aria-hidden="true" />
                        </span>
                        <div className="min-w-0 leading-tight">
                          <p className="text-[9px] text-plum-800/60 dark:text-cream/60">{row.label}</p>
                          <p className="truncate text-[10px] font-bold text-plum-900 dark:text-cream">
                            {row.value}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Mini pickup preview card */}
              <div className="flex items-center gap-2.5 rounded-2xl border border-plum-800/8 bg-cream/55 p-2.5 dark:border-cream/10 dark:bg-plum-900/60">
                <div className="flex h-11 w-20 shrink-0 items-center justify-center rounded-xl bg-mint-50 dark:bg-plum-800">
                  <MapPin className="h-5 w-5 text-coral-600 dark:text-coral" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] text-plum-800/60 dark:text-cream/60">محل دریافت پت</p>
                  <p className="truncate text-[11px] font-bold text-plum-900 dark:text-cream">
                    محدوده‌ی محله‌ی انتخابی شما
                  </p>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="route"
              initial={prefersReduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="space-y-3"
            >
              <div className="rounded-2xl bg-mint-50 p-3 dark:bg-plum-900">
                <div className="flex items-center justify-between text-[10px] font-bold text-plum-900 dark:text-cream">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="relative flex h-2 w-2" aria-hidden="true">
                      <span className="hopgo-pulse-ring absolute inline-flex h-full w-full rounded-full bg-coral opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-coral" />
                    </span>
                    پیش‌نمایش مسیر گردش
                  </span>
                  <Navigation className="h-3.5 w-3.5 text-mint-700 dark:text-mint-200" aria-hidden="true" />
                </div>
                <svg viewBox="0 0 260 96" className="mt-2 w-full h-24" aria-hidden="true">
                  <rect width="260" height="96" rx="12" fill="rgba(115,141,110,0.08)" />
                  <path
                    d="M22 72 C68 18, 122 86, 174 36 C204 14, 224 44, 240 28"
                    stroke="#FF7A1A"
                    strokeWidth="3.5"
                    strokeDasharray="6 6"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <circle cx="22" cy="72" r="6" fill="#FF7A1A" stroke="#FFFFFF" strokeWidth="2.5" />
                  <circle cx="240" cy="28" r="6" fill="#5B7456" stroke="#FFFFFF" strokeWidth="2.5" />
                </svg>
              </div>
              <div className="rounded-2xl border border-plum-800/8 bg-white p-3 text-[11px] leading-6 text-plum-800/75 dark:border-cream/10 dark:bg-plum-900 dark:text-cream/75">
                آدرس دقیق و شماره‌ی تماس تنها پس از تایید همیار توسط شما نمایان می‌شود.
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Rounded orange CTA */}
      <div className="px-4 pb-4">
        <div className="flex h-10 w-full items-center justify-center rounded-full bg-coral text-xs font-extrabold text-white shadow-[0_8px_18px_-8px_rgba(255,122,26,0.65)]">
          شروع جست‌وجوی مراقب
        </div>
      </div>
    </div>
  );
}

function WalkerVariant() {
  const requests = [
    {
      name: 'هاپ‌گردی عصرگاهی',
      service: 'پیاده‌روی',
      duration: `${toPersianDigits(45)} دقیقه`,
      img: '/assets/aistudio/dog_gorgi.png_31041434.jpeg',
    },
    {
      name: 'گردش پارک محله',
      service: 'پیاده‌روی',
      duration: `${toPersianDigits(60)} دقیقه`,
      img: '/assets/aistudio/Caretaker_with_a_puppy.png_8fa32841.jpeg',
    },
    {
      name: 'پیاده‌روی صبح',
      service: 'پیاده‌روی',
      duration: `${toPersianDigits(30)} دقیقه`,
      img: '/assets/aistudio/e666f5a8-2354-4162-aa65-5a53aab4272b.png_0d52afb7.jpeg',
    },
  ];

  return (
    <div className="flex flex-col bg-cream/60 dark:bg-plum-950">
      {/* Curved orange banner header matching 3d01a4d5 mockup */}
      <div className="bg-gradient-to-b from-coral to-coral-600 px-4 pt-3 pb-5 text-white rounded-b-[26px]">
        <div className="flex items-center justify-between">
          <Bell className="h-4 w-4 opacity-90" aria-hidden="true" />
          <span className="text-sm font-extrabold">هاپگو</span>
          <span className="w-4" aria-hidden="true" />
        </div>
        <p className="mt-2 text-center text-sm font-extrabold">درخواست‌های جدید</p>
      </div>

      {/* Horizontal request cards */}
      <div className="space-y-2.5 px-3 py-3 -mt-2">
        {requests.map((req) => (
          <div
            key={req.name}
            className="flex gap-2.5 rounded-2xl bg-white p-2.5 shadow-[var(--shadow-soft)] dark:bg-plum-900"
          >
            <img
              src={req.img}
              alt={req.name}
              referrerPolicy="no-referrer"
              className="h-20 w-18 shrink-0 rounded-xl object-cover bg-cream"
            />
            <div className="flex min-w-0 flex-1 flex-col justify-between">
              <div>
                <p className="truncate text-[11px] font-extrabold text-plum-900 dark:text-cream">
                  {req.name}
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-[9px] text-plum-800/65 dark:text-cream/65">
                  <PawPrint className="h-3 w-3 text-coral-600 dark:text-coral" aria-hidden="true" />
                  <span>{req.service} · {req.duration}</span>
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-[9px] text-plum-800/60 dark:text-cream/60">
                  <MapPin className="h-3 w-3 text-mint-700 dark:text-mint-200" aria-hidden="true" />
                  <span>محدوده‌ی تقریبی محله</span>
                </p>
              </div>
              <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                <span className="rounded-lg bg-coral-600 py-1 text-center text-[9px] font-bold text-white">
                  ارسال پیشنهاد
                </span>
                <span className="rounded-lg border border-coral/50 py-1 text-center text-[9px] font-bold text-coral-700 dark:text-coral">
                  جزئیات
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom nav */}
      <div className="grid grid-cols-4 border-t border-plum-800/8 bg-white px-2 py-2 text-center dark:border-cream/10 dark:bg-plum-900">
        <span className="flex flex-col items-center gap-0.5 text-[9px] font-bold text-plum-800/50 dark:text-cream/55">
          <Home className="h-4 w-4" aria-hidden="true" />
          <span>خانه</span>
        </span>
        <span className="flex flex-col items-center gap-0.5 text-[9px] font-bold text-coral-600 dark:text-coral">
          <PawPrint className="h-4 w-4" aria-hidden="true" />
          <span>درخواست‌ها</span>
        </span>
        <span className="flex flex-col items-center gap-0.5 text-[9px] font-bold text-plum-800/50 dark:text-cream/55">
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          <span>گزارش</span>
        </span>
        <span className="flex flex-col items-center gap-0.5 text-[9px] font-bold text-plum-800/50 dark:text-cream/55">
          <User className="h-4 w-4" aria-hidden="true" />
          <span>حساب</span>
        </span>
      </div>
    </div>
  );
}

export function InteractiveAppMockup({ variant = 'home', className }: InteractiveAppMockupProps) {
  return (
    <PhoneFrame className={className}>
      {variant === 'home' && <HomeVariant />}
      {variant === 'owner' && <OwnerVariant />}
      {variant === 'walker' && <WalkerVariant />}
    </PhoneFrame>
  );
}
