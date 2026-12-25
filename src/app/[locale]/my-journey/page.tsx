import type { Metadata } from 'next';
import { Header } from '@/app/components/Header';
import { Footer } from '@/app/components/Footer';
import { HeroWithImage } from '@/app/components/HeroWithImage';
import { MyJourney } from '@/app/components/MyJourney';
import { dataService } from '@/services/dataService';
import initTranslations from '@/i18n';

export const metadata: Metadata = {
  title: 'My Journey | Bhagavad Gita',
  description: 'The verses you have read, the messages you have received and the lamps you have lit.',
};

export default async function JourneyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const [{ t }, chapters] = await Promise.all([
    initTranslations(locale, ['translation']),
    dataService.getChapterSummaries(locale),
  ]);

  return (
    <div className="page-wrapper">
      <Header />
      <HeroWithImage chapterNumber={17} badge={null} title={t('journey.title')} compact subtitle={t('journey.lead')} />
      <MyJourney titles={chapters.map((c) => c.title)} />
      <Footer />
    </div>
  );
}
