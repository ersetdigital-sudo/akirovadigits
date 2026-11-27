import type { Metadata } from 'next';
import { Suspense } from 'react';
import { KebijakanPrivasiPage } from '../../../views/KebijakanPrivasiPage';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Kebijakan Privasi | Akirovadigits',
  description:
    'Bagaimana Akirovadigits mengumpulkan, menggunakan, dan melindungi data transaksi pengguna.',
};

export default function Page() {
  return (
    <Suspense fallback={null}>
      <KebijakanPrivasiPage />
    </Suspense>
  );
}
