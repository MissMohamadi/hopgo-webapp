import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { useReducedMotionSafe } from '@/src/hooks/useReducedMotionSafe';
import { cn } from '@/src/utils/cn';

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const DEFAULT_FAQ_ITEMS: FaqItem[] = [
  {
    id: 'how',
    question: 'هاپگو چگونه کار می‌کند؟',
    answer:
      'صاحبان پت درخواست هاپ‌گردی را با تاریخ شمسی، مدت زمان و محدوده‌ی محله ثبت می‌کنند. همیارها پیشنهاد خود را می‌فرستند و پس از تایید صاحب پت، هماهنگی نهایی و گزارش پایان گردش انجام می‌شود.',
  },
  {
    id: 'privacy-address',
    question: 'چه زمانی آدرس دقیق و شماره‌ی تماس نمایش داده می‌شود؟',
    answer:
      'تا پیش از اینکه صاحب پت یک همیار را از میان پیشنهادها انتخاب و تایید کند، فقط محله و محدوده‌ی تقریبی نشان داده می‌شود. آدرس دقیق و شماره‌ی تماس تنها بعد از تایید دوطرفه نمایش داده می‌شوند.',
  },
  {
    id: 'storage',
    question: 'اطلاعات من و حیوانات خانگی‌ام کجا ذخیره می‌شود؟',
    answer:
      'در نسخه‌ی فعلی، همه‌ی داده‌ها به‌صورت محلی و نسخه‌بندی‌شده داخل حافظه‌ی مرورگر روی دستگاه خودتان ذخیره می‌شوند. در تنظیمات می‌توانید فایل پشتیبان بگیرید یا داده‌ها را بازیابی و حذف کنید.',
  },
  {
    id: 'gps',
    question: 'ثبت مسیر گردش با موقعیت مکانی چطور کار می‌کند؟',
    answer:
      'همیار می‌تواند هنگام شروع هاپ‌گردی با اجازه‌ی مرورگر، ثبت مسیر را فعال کند. برای ثبت پیوسته‌ی مسیر در طول گردش لازم است صفحه‌ی اپلیکیشن باز بماند.',
  },
  {
    id: 'cats',
    question: 'آیا هاپگو فقط برای سگ‌هاست یا برای گربه هم کاربرد دارد؟',
    answer:
      'بله! برای گربه‌ها هم می‌توانید پرونده‌ی کامل بسازید، واکسن‌ها، دارو، نوبت دامپزشک، وزن، خواب و حال روزانه را ثبت و پیگیری کنید. سرویس هاپ‌گردی مخصوص سگ‌هاست.',
  },
  {
    id: 'booking',
    question: 'انتخاب همیار و هماهنگی مبلغ چطور انجام می‌شود؟',
    answer:
      'پس از ثبت درخواست با مبلغ پیشنهادی به تومان، همیارها پیشنهاد خود را ارسال می‌کنند و صاحب پت گزینه مناسب را آزادانه انتخاب و جزئیات را هماهنگ می‌کند.',
  },
];

interface FaqAccordionProps {
  items?: FaqItem[];
  columns?: 1 | 2;
}

export function FaqAccordion({ items = DEFAULT_FAQ_ITEMS, columns = 1 }: FaqAccordionProps) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);
  const prefersReduced = useReducedMotionSafe();

  if (columns === 2) {
    return (
      <div className="grid gap-3 md:grid-cols-2">
        {items.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div
              key={item.id}
              className="rounded-2xl border border-plum-800/10 bg-white px-5 shadow-[var(--shadow-soft)] dark:border-cream/12 dark:bg-plum-900/75"
            >
              <button
                type="button"
                id={`faq-btn-${item.id}`}
                aria-expanded={isOpen}
                aria-controls={`faq-panel-${item.id}`}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="flex min-h-[60px] w-full items-center justify-between gap-4 py-3.5 text-start text-[15px] font-bold text-plum-900 transition-colors hover:text-coral-700 dark:text-cream dark:hover:text-coral cursor-pointer"
              >
                <span>{item.question}</span>
                <ChevronDown
                  className={cn(
                    'h-5 w-5 shrink-0 text-mint-700 transition-transform duration-200 dark:text-mint-200',
                    isOpen && 'rotate-180 text-coral-600 dark:text-coral'
                  )}
                  aria-hidden="true"
                />
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={`faq-panel-${item.id}`}
                    role="region"
                    aria-labelledby={`faq-btn-${item.id}`}
                    initial={prefersReduced ? false : { opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={prefersReduced ? undefined : { opacity: 0, height: 0 }}
                    transition={{ duration: prefersReduced ? 0 : 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden"
                  >
                    <p className="pb-4 text-sm leading-7 text-plum-800/74 dark:text-cream/74">
                      {item.answer}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="divide-y divide-plum-800/10 rounded-3xl border border-plum-800/10 bg-white px-5 shadow-[var(--shadow-soft)] sm:px-7 dark:divide-cream/10 dark:border-cream/12 dark:bg-plum-900/75">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id}>
            <button
              type="button"
              id={`faq-btn-${item.id}`}
              aria-expanded={isOpen}
              aria-controls={`faq-panel-${item.id}`}
              onClick={() => setOpenId(isOpen ? null : item.id)}
              className="flex min-h-[60px] w-full items-center justify-between gap-4 py-4 text-start text-[15px] font-bold text-plum-900 transition-colors hover:text-coral-700 sm:text-base dark:text-cream dark:hover:text-coral cursor-pointer"
            >
              <span>{item.question}</span>
              <ChevronDown
                className={cn(
                  'h-5 w-5 shrink-0 text-mint-700 transition-transform duration-200 dark:text-mint-200',
                  isOpen && 'rotate-180 text-coral-600 dark:text-coral'
                )}
                aria-hidden="true"
              />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={`faq-panel-${item.id}`}
                  role="region"
                  aria-labelledby={`faq-btn-${item.id}`}
                  initial={prefersReduced ? false : { opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={prefersReduced ? undefined : { opacity: 0, height: 0 }}
                  transition={{ duration: prefersReduced ? 0 : 0.24, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <p className="pb-5 text-sm leading-8 text-plum-800/75 dark:text-cream/75">
                    {item.answer}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
