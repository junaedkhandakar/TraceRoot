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
  type LucideIcon,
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
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [listening, setListening] = useState(false);

  const toggleListening = () => {
    const next = !listening;
    setListening(next);
    showToast(next ? t('listening') : t('holdAndSpeak'));
  };

  const topics: {
    icon: LucideIcon;
    iconClass: string;
    title: string;
    note: string;
    to?: string;
    href?: string;
  }[] = [
    {
      icon: Store,
      iconClass: 'bg-primary-fixed text-on-primary-fixed',
      title: t('topicSellTitle'),
      note: t('topicSellNote'),
      to: '/marketplace',
    },
    {
      icon: Landmark,
      iconClass: 'bg-tertiary-fixed text-on-tertiary-fixed',
      title: t('topicLoanTitle'),
      note: t('topicLoanNote'),
      to: '/financing',
    },
    {
      icon: PhoneCall,
      iconClass: 'bg-secondary-fixed text-on-secondary-fixed',
      title: t('topicOfficerTitle'),
      note: t('topicOfficerNote'),
      href: `tel:${SUPPORT_PHONE}`,
    },
  ];

  const renderTopicContent = (topic: (typeof topics)[number]): ReactNode => (
    <>
      <div
        className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl ${topic.iconClass}`}
        aria-hidden="true"
      >
        <topic.icon className="h-7 w-7" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-lg leading-6 font-semibold text-on-surface">{topic.title}</p>
        <p className="truncate text-sm leading-5 text-on-surface-variant">{topic.note}</p>
      </div>
      {topic.href ? (
        <Phone className="h-5 w-5 shrink-0 text-on-surface-variant" aria-hidden="true" />
      ) : (
        <ChevronRight className="h-5 w-5 shrink-0 text-on-surface-variant" aria-hidden="true" />
      )}
    </>
  );

  return (
    <div className="flex flex-col gap-4">
      {/* Voice help hero */}
      <MobileCard className="flex flex-col items-center gap-4 p-6 text-center">
        <Pill tone="primary">
          <span
            className="h-2 w-2 animate-pulse rounded-full bg-primary"
            aria-hidden="true"
          />
          {t('voiceHelpBadge')}
        </Pill>

        <div className="relative my-2 flex items-center justify-center">
          <div
            className="absolute h-44 w-44 animate-ping rounded-full bg-primary/10 [animation-duration:2.6s]"
            aria-hidden="true"
          />
          <div className="absolute h-36 w-36 rounded-full bg-primary/15" aria-hidden="true" />
          <button
            type="button"
            onClick={toggleListening}
            aria-label={listening ? t('holdAndSpeak') : t('speakNow')}
            aria-pressed={listening}
            className={`relative flex h-32 w-32 flex-col items-center justify-center gap-2 rounded-full text-white shadow-float transition-transform active:scale-95 ${
              listening ? 'bg-primary-container' : 'bg-primary'
            }`}
          >
            {listening ? (
              <Loader2 className="h-12 w-12 animate-spin" aria-hidden="true" />
            ) : (
              <Mic className="h-12 w-12" aria-hidden="true" />
            )}
            <span className="text-lg leading-6 font-semibold">{t('speakNow')}</span>
          </button>
        </div>

        {/* Sound-wave indicator: decorative, the state is announced by the button label */}
        <div aria-hidden="true" className="flex h-8 items-center justify-center gap-1">
          {[12, 24, 32, 20, 28, 16].map((height, index) => (
            <span
              key={index}
              className={`w-1.5 rounded-full transition-all duration-200 ${
                listening ? 'bg-primary' : 'bg-primary/40'
              }`}
              style={{ height: listening ? height : Math.round(height * 0.6) }}
            />
          ))}
        </div>

        <p className="text-base leading-6 text-on-surface-variant">
          {listening ? t('listening') : t('listenHelpNote')}
        </p>
      </MobileCard>

      {/* Common topics */}
      <section className="flex flex-col gap-3">
        <h2 className="px-1 text-lg leading-6 font-semibold text-on-surface">{t('helpTopics')}</h2>

        {topics.map((topic) => {
          if (topic.href) {
            return (
              <a
                key={topic.title}
                href={topic.href}
                className="flex min-h-[84px] items-center gap-4 rounded-2xl border border-border bg-primary p-4 text-left shadow-raised transition-transform active:scale-[0.99]"
              >
                {renderTopicContent(topic)}
              </a>
            );
          }

          return (
            <Link
              key={topic.title}
              to={topic.to ?? '/dashboard'}
              className="flex min-h-[84px] items-center gap-4 rounded-2xl border border-border bg-surface-container-lowest p-4 text-left shadow-raised transition-transform active:scale-[0.99]"
            >
              {renderTopicContent(topic)}
            </Link>
          );
        })}
      </section>

      {/* Direct call card */}
      <a
        href={`tel:${SUPPORT_PHONE}`}
        className="flex min-h-[76px] items-center justify-between gap-3 rounded-2xl border border-tertiary-fixed-dim bg-tertiary-fixed p-4 shadow-raised transition-transform active:scale-[0.99]"
      >
        <div className="min-w-0">
          <p className="text-base leading-6 font-semibold text-on-tertiary-fixed">
            {t('callSupport')}
          </p>
          <p className="truncate text-sm leading-5 text-on-tertiary-fixed-variant">
            {t('callSupportNote')}
          </p>
        </div>
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-tertiary text-white">
          <PhoneCall className="h-6 w-6" aria-hidden="true" />
        </span>
      </a>
    </div>
  );
}
