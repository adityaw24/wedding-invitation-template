"use client";

export default function ErrorPage() {
  return (
    <main className="grid min-h-svh content-center justify-items-start gap-4 px-6 sm:px-16">
      <h1 className="font-display text-4xl text-burgundy">Halaman belum bisa dibuka</h1>
      <p className="max-w-md text-muted">Ada gangguan sementara. Coba muat ulang halaman ini.</p>
      <button type="button" className="btn btn-solid" onClick={() => location.reload()}>
        Muat ulang
      </button>
    </main>
  );
}
