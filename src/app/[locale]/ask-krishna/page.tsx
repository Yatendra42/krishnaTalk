import { Header } from '@/app/components/Header';
import { Footer } from '@/app/components/Footer';
import { HeroWithImage } from '@/app/components/HeroWithImage';
import { AskKrishnaPage } from '@/app/components/AskKrishna';
import { loadTopics, toLang } from '@/services/gitaContent';
import { pageMetadata } from '@/lib/pageMetadata';
import initTranslations from '@/i18n';

type Props = { params: Promise<{ locale: string }> };

export const generateMetadata = ({ params }: Props) => pageMetadata(params, 'ask.title', 'ask.lead');

export default async function AskPage({ params }: Props) {
  const { locale } = await params;
  const { t } = await initTranslations(locale, ['translation']);

  return (
    <div className="page-wrapper">
      <Header />
      <HeroWithImage chapterNumber={2} badge={t('ask.demo')} title={t('ask.title')} compact subtitle={t('ask.lead')} />
      <main id="main-content" className="main-content">
        <AskKrishnaPage topics={(await loadTopics(toLang(locale))).map(({ id, label }) => ({ id, label }))} />
      </main>
      <Footer />
    </div>
  );
}
