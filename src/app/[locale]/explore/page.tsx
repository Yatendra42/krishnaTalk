import Link from 'next/link';
import Image from 'next/image';
import { dataService } from '@/services/dataService';
import { Header } from '@/app/components/Header';
import { Footer } from '@/app/components/Footer';
import { localePath } from '@/lib/locale';
import { pageMetadata } from '@/lib/pageMetadata';
import initTranslations from '@/i18n';
import { ChapterProgress, ContinueReading } from '@/app/components/ReadingProgress';

type Props = { params: Promise<{ locale: string }> };

export const generateMetadata = ({ params }: Props) => pageMetadata(params, 'meta.explore', 'explore.lead');

export default async function ExplorePage({ params }: Props) {
  const { locale } = await params;
  const [{ t }, chapters] = await Promise.all([
    initTranslations(locale, ['translation']),
    dataService.getChapters(locale),
  ]);

  return (
    <div className="explore-page">
      <Header />

      <main id="main-content" className="explore-main">
        <div className="explore-header">
          <h1 className="explore-title">
            {t('explore.title')}
          </h1>
          <p className="explore-description">
            {t('explore.lead')}
          </p>
        </div>

        <ContinueReading titles={chapters.map((chapter) => chapter.title)} />

        <div className="explore-grid">
          {chapters.map((chapter) => (
            <Link
              key={chapter.number}
              href={localePath(locale, `/chapter/${chapter.number}`)}
              className="explore-card"
            >
              <div className="explore-card__image">
                <Image
                  src={`/assets/images/chapter_bg_${chapter.number}.jpg?v=${Date.now()}`}
                  alt={t('chapter.image', { number: chapter.number })}
                  fill
                  unoptimized
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                />
              </div>

              <div className="explore-card__content">
                <div className="explore-card__badge">
                  {t('chapter.label', { number: chapter.number })}
                </div>
                <h2 className="explore-card__title">
                  {chapter.title}
                </h2>
                <p className="explore-card__subtitle" lang="sa">
                  {chapter.subtitle}
                </p>
                <div className="explore-card__meta">
                  {t('chapter.verses', { total: chapter.verseCount })}
                </div>
                <ChapterProgress chapter={chapter.number} />
              </div>
            </Link>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
