import Link from 'next/link';
import Image from 'next/image';
import type { ChapterSummary } from '@/services/dataService';
import { localePath } from '@/lib/locale';
import initTranslations from '@/i18n';

interface ChapterSidebarProps {
  currentChapter: number;
  chapters: ChapterSummary[];
  locale: string;
}

export async function ChapterSidebar({ currentChapter, chapters, locale }: ChapterSidebarProps) {
  const { t } = await initTranslations(locale, ['translation']);

  return (
    <aside className="sidebar">
      <div className="sidebar__sticky" data-lenis-prevent>
        <h2 className="sidebar__title">{t('chapter.all')}</h2>

        <nav className="sidebar__list" aria-label={t('chapter.nav')}>
          {chapters.map((ch) => (
            <div key={ch.number} className="sidebar__item">
              <Link
                href={localePath(locale, `/chapter/${ch.number}`)}
                className={`sidebar__link ${ch.number === currentChapter ? 'sidebar__link--active' : ''
                  }`}
                aria-current={ch.number === currentChapter ? 'page' : undefined}
              >
                <Image
                  src={`/assets/images/chapter_bg_${ch.number}.jpg?v=${Date.now()}`}
                  alt=""
                  width={48}
                  height={48}
                  className="sidebar__image"
                  unoptimized
                />
                <div className="sidebar__info">
                  <div className="sidebar__number">
                    {t('chapter.label', { number: ch.number })}
                  </div>
                  <div className="sidebar__name">
                    {ch.title}
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </nav>
      </div>
    </aside>
  );
}