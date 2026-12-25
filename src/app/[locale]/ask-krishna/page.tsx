import type { Metadata } from 'next';
import { Header } from '@/app/components/Header';
import { Footer } from '@/app/components/Footer';
import { HeroWithImage } from '@/app/components/HeroWithImage';
import { AskKrishnaPage } from '@/app/components/AskKrishna';
import initTranslations from '@/i18n';

export const metadata: Metadata = {
  title: 'Ask Krishna | Answers from the Bhagavad Gita',
  description: 'Write what is on your mind and read the verses of the Bhagavad Gita that speak to it.',
};

export default async function AskPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { t } = await initTranslations(locale, ['translation']);

  return (
    <div className="page-wrapper">
      <Header />
      <HeroWithImage chapterNumber={2} badge={t('ask.demo')} title={t('ask.title')} compact subtitle={t('ask.lead')} />
      <main id="main-content" className="main-content">
        <AskKrishnaPage />
      </main>
      <Footer />
    </div>
  );
}
