import { Header } from '@/app/components/Header';
import { Footer } from '@/app/components/Footer';
import { KrishnaSandesh } from '@/app/components/KrishnaSandesh';
import { loadCards, toLang } from '@/services/gitaContent';
import { pageMetadata } from '@/lib/pageMetadata';

type Props = { params: Promise<{ locale: string }> };

export const generateMetadata = ({ params }: Props) => pageMetadata(params, 'cards.title', 'cards.lead');

export default async function KrishnaSandeshPage({ params }: Props) {
  const { locale } = await params;
  return (
    <div className="page-wrapper">
      <Header />
      <KrishnaSandesh cards={await loadCards(toLang(locale))} />
      <Footer />
    </div>
  );
}
