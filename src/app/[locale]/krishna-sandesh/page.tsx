import type { Metadata } from 'next';
import { Header } from '@/app/components/Header';
import { Footer } from '@/app/components/Footer';
import { KrishnaSandesh } from '@/app/components/KrishnaSandesh';

export const metadata: Metadata = {
  title: 'Krishna Sandesh | 52 Messages from the Bhagavad Gita',
  description: 'Shuffle 52 cards and receive one message from Krishna in the Bhagavad Gita, with its verse and a small practice for the day.',
};

export default function KrishnaSandeshPage() {
  return (
    <div className="page-wrapper">
      <Header />
      <KrishnaSandesh />
      <Footer />
    </div>
  );
}
