import { Header } from '@/app/components/Header';
import { Footer } from '@/app/components/Footer';
import { LandingClient } from '@/app/components/LandingClient';
import { pageMetadata } from '@/lib/pageMetadata';
import { dataService } from '@/services/dataService';

type Props = { params: Promise<{ locale: string }> };

export const generateMetadata = ({ params }: Props) => pageMetadata(params, 'meta.home', 'meta.homeAbout');

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  // The page lists chapters only, so the verses stay on the server.
  const chapters = (await dataService.getChapters(locale)).map(({ verses, summary, ...chapter }) => chapter);

  return (
    <>
      <Header />
      <LandingClient chapters={chapters} />
      <Footer />
    </>
  );
}
