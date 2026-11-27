import type { Metadata } from 'next';
import { Suspense } from 'react';
import { SyaratKetentuanPage } from '../../../views/SyaratKetentuanPage';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Syarat & Ketentuan | Akirovadigits',
  description:
    'Ketentuan penggunaan layanan Akirovadigits untuk pembelian produk digital dan pembayaran QRIS.',
};

export default function Page() {
  return (
    <Suspense fallback={null}>
      <SyaratKetentuanPage />
    </Suspense>
  );
}
