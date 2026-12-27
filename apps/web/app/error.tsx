"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <div role="alert" className="p-6"><p>Halaman gagal dimuat. Periksa koneksi lalu coba lagi.</p><button className="mt-3 rounded-lg border border-[#E5E7EB] px-3 py-2" onClick={reset}>Muat ulang</button></div>;
}
