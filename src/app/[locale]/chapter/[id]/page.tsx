import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { dataService } from '@/services/dataService';
import { Header } from '@/app/components/Header';
import { AudioPlayer } from '@/app/components/AudioPlayer';
import { Footer } from '@/app/components/Footer';
import { HeroWithImage } from '@/app/components/HeroWithImage';
import { VerseCard } from '@/app/components/VerseCard';
import { ChapterSidebar } from '@/app/components/ChapterSidebar';
import { SidebarWrapper } from '@/app/components/SidebarWrapper';
import { VerseNavigator } from '@/app/components/VerseNavigator';
import { ChapterQuiz } from '@/app/components/ChapterQuiz';
import { ChapterIntro } from '@/app/components/ChapterIntro';
import { loadQuestions, toLang } from '@/services/gitaContent';
import initTranslations from '@/i18n';
import { AudioProvider } from '@/contexts/AudioContext';

interface PageProps {
  params: Promise<{ id: string; locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id, locale } = await params;
  const chapterId = parseInt(id, 10);
  const [{ t }, chapter] = await Promise.all([
    initTranslations(locale, ['translation']),
    dataService.getChapterById(chapterId, locale),
  ]);

  if (!chapter) {
    return {
      title: t('meta.notFound'),
    };
  }

  return {
    title: `${t('chapter.label', { number: chapter.number })}: ${chapter.title} | ${t('meta.site')}`,
    description: chapter.summary.match(/^.*?[.।](?=\s)/)?.[0] ?? chapter.title,
  };
}

export default async function ChapterPage({ params }: PageProps) {
  const { id, locale } = await params;
  const chapterId = parseInt(id, 10);
  const chapter = await dataService.getChapterById(chapterId, locale);

  if (!chapter) {
    notFound();
  }

  const [{ t }, allChapters, questions] = await Promise.all([
    initTranslations(locale, ['translation']),
    dataService.getChapterSummaries(locale),
    loadQuestions(chapterId, toLang(locale)),
  ]);

  return (
    <AudioProvider>
      <div className="page-wrapper">
        <Header />

        <HeroWithImage
          chapterNumber={chapter.number}
          title={chapter.title}
          subtitle={chapter.subtitle}
          subtitleLang="sa"
          imageUrl={chapter.imageUrl}
        />

        <AudioPlayer
          verseNumber={`${chapter.number}.1`}
          label={t('audio.label')}
        />

        <main id="main-content" className="main-content">
          <div className="content-layout">


            <div className="content-primary">
              <div className="verse-list">
                <ChapterIntro text={chapter.summary} />

                {chapter.verses.map((verse, index) => (
                  <VerseCard
                    key={verse.id}
                    verse={verse}
                    isFirst={index === 0}
                    totalVerses={chapter.verseCount}
                  />
                ))}

                {chapter.verses.length < chapter.verseCount && (
                  <div className="load-more">
                    <p className="load-more__text">
                      {t('chapter.showing', { shown: chapter.verses.length, total: chapter.verseCount })}
                    </p>
                    <button className="load-more__button">
                      {t('chapter.more')}
                    </button>
                  </div>
                )}

                <ChapterQuiz chapter={chapter.number} questions={questions} nextTitle={allChapters[chapter.number]?.title} />
              </div>
            </div>

            <SidebarWrapper>
              <ChapterSidebar
                currentChapter={chapter.number}
                chapters={allChapters}
                locale={locale}
              />
              <VerseNavigator
                totalVerses={chapter.verseCount}
                chapterNumber={chapter.number}
              />
            </SidebarWrapper>

          </div>
        </main>

        <Footer />
      </div>
    </AudioProvider>
  );
}
