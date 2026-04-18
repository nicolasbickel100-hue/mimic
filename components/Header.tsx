import Link from 'next/link';

export function Header() {
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-4xl items-baseline justify-between px-6 py-4">
        <Link href="/" className="font-serif text-xl tracking-tight hover:text-accent">
          Mimic
        </Link>
        <nav className="space-x-6 text-sm text-muted">
          <Link href="/daily" className="hover:text-ink">Daily</Link>
          <Link href="/duel" className="hover:text-ink">Duel</Link>
          <Link href="/how" className="hover:text-ink">How</Link>
        </nav>
      </div>
    </header>
  );
}
