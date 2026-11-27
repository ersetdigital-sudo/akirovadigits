import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PanduanPage } from '../../../views/PanduanPage';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Panduan Pembayaran QRIS | Akirovadigits',
  description:
    'Panduan lengkap melakukan pembayaran produk digital Akirovadigits menggunakan QRIS.',
};

export default function Page() {
  return (
    <Suspense fallback={null}>
      <PanduanPage />
    </Suspense>
  );
}
