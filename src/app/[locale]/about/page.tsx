import { Header } from '@/app/components/Header';
import { Footer } from '@/app/components/Footer';
import { pageMetadata } from '@/lib/pageMetadata';
import initTranslations from '@/i18n';

type Props = { params: Promise<{ locale: string }> };

export const generateMetadata = ({ params }: Props) => pageMetadata(params, 'meta.about', 'about.what1');

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  const { t } = await initTranslations(locale, ['translation']);

  return (
    <div className="about-page">
      <Header />

      <main id="main-content" className="about-main">
        <h1 className="about-title">{t('about.title')}</h1>

        <div className="about-content">
          <section className="about-section">
            <h2 className="about-section__title">{t('about.what')}</h2>
            <p className="about-section__paragraph">{t('about.what1')}</p>
            <p className="about-section__paragraph">{t('about.what2')}</p>
          </section>

          <section className="about-section">
            <h2 className="about-section__title">{t('about.key')}</h2>
            <ul className="about-list">
              {['karma', 'bhakti', 'jnana', 'dharma'].map((key) => (
                <li key={key} className="about-list__item">
                  <strong>{t(`about.${key}`)}</strong> {t(`about.${key}Text`)}
                </li>
              ))}
            </ul>
          </section>

          <section className="about-section">
            <h2 className="about-section__title">{t('about.structure')}</h2>
            <p className="about-section__paragraph">{t('about.structureText')}</p>
          </section>

          <section className="about-section">
            <h2 className="about-section__title">{t('about.relevance')}</h2>
            <p className="about-section__paragraph">{t('about.relevanceText')}</p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
