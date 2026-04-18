import Link from 'next/link';

export default function Landing() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <header className="flex items-baseline justify-between border-b border-line pb-6">
        <h1 className="font-serif text-3xl tracking-tight">Mimic</h1>
        <nav className="text-sm text-muted space-x-6">
          <Link href="/daily" className="hover:text-ink">Daily</Link>
          <Link href="/duel" className="hover:text-ink">1v1 Duel</Link>
          <Link href="/how" className="hover:text-ink">How to play</Link>
        </nav>
      </header>

      <section className="py-20">
        <p className="font-serif text-5xl leading-tight md:text-6xl">
          See the image. <br />
          <span className="text-muted">Write the prompt.</span>
        </p>
        <p className="mt-8 max-w-xl text-lg leading-relaxed text-muted">
          Mimic is a daily puzzle and 1v1 duel that trains your prompting skill.
          An AI-generated image appears. You have two minutes to write the prompt that could have
          produced it. The closer your prompt, the higher your score.
        </p>

        <div className="mt-12 flex flex-wrap gap-4">
          <Link
            href="/daily"
            className="inline-flex items-center rounded-md bg-ink px-6 py-3 font-medium text-paper hover:bg-accent transition-colors"
          >
            Play today's puzzle
          </Link>
          <Link
            href="/duel"
            className="inline-flex items-center rounded-md border border-ink px-6 py-3 font-medium hover:bg-ink hover:text-paper transition-colors"
          >
            Duel a friend
          </Link>
        </div>
      </section>

      <section className="grid gap-8 border-t border-line py-12 md:grid-cols-3">
        <Feature title="Daily at 00:00 UTC" body="One puzzle, everyone gets the same one. Shareable score." />
        <Feature title="1v1 link duels" body="Create a room, send a link, race your friend for two minutes." />
        <Feature title="Image reveal" body="The top two prompts get re-generated so you can see how close you got." />
      </section>

      <footer className="mt-20 border-t border-line pt-6 text-sm text-muted">
        Built in public. Follow the launch for updates.
      </footer>
    </main>
  );
}

function Feature({ title, body }: { title: string; body: string }) {
  return (
    <div>
      <h3 className="font-serif text-xl">{title}</h3>
      <p className="mt-2 text-muted leading-relaxed">{body}</p>
    </div>
  );
}
