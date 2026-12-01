import { useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  Mic,
  Store,
  Landmark,
  PhoneCall,
  ChevronRight,
  Loader2,
  Phone,
} from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/contexts/ToastContext';
import { MobileCard, Pill } from '@/components/ui/MobileCard';

const SUPPORT_PHONE = '+8801700000000';

/**
 * Mobile-first help screen. Mirrors the TraceRoot "Verdant Ledger" reference:
 * a large push-to-talk voice button with a sound-wave indicator, followed by
 * common topic shortcuts and a direct call card.
 */
export function HelpPage() {
  const { lang, t } = useLanguage();
  const { showToast } = useToast();
  const [listening, setListening] = useState(false);

  const toggleListening = () => {
    setListening((prev) => {
      const next = !prev;
      showToast(
        next
          ? lang === 'bn'
            ? 'শুনছি... এখন বাংলায় বলুন'
            : 'Listening... speak now.'
          : lang === 'bn'
            ? 'চাপ দিয়ে ধরে আপনার প্রশ্ন বলুন'
            : 'Hold and speak your question.',
      );
      return next;
    });
  };

  const topics: {
    icon: ReactNode;
    iconClass: string;
    title: string;
    note: string;
    to?: string;
    href?: string;
  }[] = [
    {
      icon: <Store className="h-7 w-7" />,
      iconClass: 'bg-[#A3F69C] text-[#002204]',
      title: lang === 'bn' ? 'কীভাবে ফসল বিক্রি করবেন?' : 'How do I sell my produce?',
      note: lang === 'bn' ? 'সহজ ধাপে ন্যায্য মূল্যে বিক্রি' : 'Sell at fair price in simple steps',
      to: '/marketplace',
    },
    {
      icon: <Landmark className="h-7 w-7" />,
      iconClass: 'bg-[#FFDCC3] text-[#2F1500]',
      title: lang === 'bn' ? 'ঋণ পাওয়ার নিয়ম' : 'How to get a loan',
      note: lang === 'bn' ? 'কম সুদে কৃষি ঋণের তথ্য' : 'Low-interest agri loan details',
      to: '/financing',
    },
    {
      icon: <PhoneCall className="h-7 w-7" />,
      iconClass: 'bg-[#FFDBCE] text-[#2B160F]',
      title: lang === 'bn' ? 'মাঠকর্মীর সাথে কথা বলুন' : 'Talk to a field officer',
      note: lang === 'bn' ? 'সরাসরি ফোন করে সাহায্য নিন' : 'Get help directly over the phone',
      href: `tel:${SUPPORT_PHONE}`,
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      {/* Voice help hero */}
      <MobileCard className="flex flex-col items-center gap-4 p-6 text-center">
        <Pill tone="primary">
          <span className="h-2 w-2 animate-pulse rounded-full bg-[#0D631B]" />
          {lang === 'bn' ? 'সহজ বাংলা ভয়েস সাহায্য' : 'Simple Bangla Voice Help'}
        </Pill>

        <div className="relative my-2 flex items-center justify-center">
          <div className="absolute h-44 w-44 animate-ping rounded-full bg-[#0D631B]/10 [animation-duration:2.6s]" />
          <div className="absolute h-36 w-36 rounded-full bg-[#0D631B]/15" />
          <button
            type="button"
            onClick={toggleListening}
            aria-pressed={listening}
            className={`relative flex h-32 w-32 flex-col items-center justify-center gap-2 rounded-full text-white shadow-xl transition-transform active:scale-95 ${
              listening ? 'bg-[#2E7D32]' : 'bg-[#0D631B]'
            }`}
          >
            {listening ? (
              <Loader2 className="h-12 w-12 animate-spin" />
            ) : (
              <Mic className="h-12 w-12" />
            )}
            <span className="text-lg leading-6 font-semibold">
              {lang === 'bn' ? 'কথা বলুন' : 'Speak'}
            </span>
          </button>
        </div>

        <div aria-hidden="true" className="flex h-8 items-center justify-center gap-1">
          {[12, 24, 32, 20, 28, 16].map((height, index) => (
            <span
              key={index}
              className={`w-1.5 rounded-full transition-all duration-200 ${
                listening ? 'bg-[#0D631B]' : 'bg-[#0D631B]/40'
              }`}
              style={{ height: listening ? height : Math.round(height * 0.6) }}
            />
          ))}
        </div>

        <p className="text-base leading-6 text-[#40493D]">
          {listening ? t('listening') : t('listenHelpNote')}
        </p>
      </MobileCard>

      {/* Common topics */}
      <section className="flex flex-col gap-3">
        <h2 className="px-1 text-lg leading-6 font-semibold text-[#121C2A]">
          {t('helpTopics')}
        </h2>

        {topics.map((topic) => {
          const content = (
            <>
              <div
                className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl ${topic.iconClass}`}
              >
                {topic.icon}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-lg leading-6 font-semibold text-[#121C2A]">{topic.title}</p>
                <p className="truncate text-sm leading-5 text-[#40493D]">{topic.note}</p>
              </div>
              {topic.href ? (
                <Phone className="h-5 w-5 shrink-0 text-[#40493D]" />
              ) : (
                <ChevronRight className="h-5 w-5 shrink-0 text-[#40493D]" />
              )}
            </>
          );

          if (topic.href) {
            return (
              <a
                key={topic.title}
                href={topic.href}
                className="flex min-h-[84px] items-center gap-4 rounded-xl bg-[#2E7D32] p-4 text-left shadow-md transition-transform active:scale-[0.99]"
              >
                {content}
              </a>
            );
          }

          return (
            <Link
              key={topic.title}
              to={topic.to ?? '/dashboard'}
              className="flex min-h-[84px] items-center gap-4 rounded-xl bg-[#FFFFFF] p-4 text-left shadow-[0_1px_3px_rgba(31,41,55,0.10)] transition-transform active:scale-[0.99]"
            >
              {content}
            </Link>
          );
        })}
      </section>
    </div>
  );
}
