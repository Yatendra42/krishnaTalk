import { Header } from '@/app/components/Header';
import { Footer } from '@/app/components/Footer';
import { HeroWithImage } from '@/app/components/HeroWithImage';
import { MyJourney } from '@/app/components/MyJourney';
import { dataService } from '@/services/dataService';
import { loadCards, toLang } from '@/services/gitaContent';
import { pageMetadata } from '@/lib/pageMetadata';
import initTranslations from '@/i18n';

type Props = { params: Promise<{ locale: string }> };

export const generateMetadata = ({ params }: Props) => pageMetadata(params, 'journey.title', 'journey.lead');

export default async function JourneyPage({ params }: Props) {
  const { locale } = await params;
  const [{ t }, chapters, cards] = await Promise.all([
    initTranslations(locale, ['translation']),
    dataService.getChapterSummaries(locale),
    loadCards(toLang(locale)),
  ]);

  return (
    <div className="page-wrapper">
      <Header />
      <HeroWithImage chapterNumber={17} badge={null} title={t('journey.title')} compact subtitle={t('journey.lead')} />
      <MyJourney titles={chapters.map((c) => c.title)} cards={cards} />
      <Footer />
    </div>
  );
}
