import { Header } from '@/components/Header';

export default function HowToPlay() {
  return (
    <div>
      <Header />
      <main className="mx-auto max-w-2xl px-6 py-12">
        <h1 className="font-serif text-3xl">How to play</h1>

        <div className="mt-8 space-y-8 text-lg leading-relaxed">
          <section>
            <h2 className="font-serif text-xl">The basics</h2>
            <p className="mt-2 text-muted">
              You see an AI-generated image. You write the prompt you think made it.
              An AI compares your words to the original words. The closer the meaning, the higher
              your score (0–100). There is no right or wrong wording — just closer or further.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl">Daily</h2>
            <p className="mt-2 text-muted">
              One puzzle, worldwide. You get one shot. Two-minute timer. The leaderboard resets
              at 00:00 UTC. A new image appears every day.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl">Duel</h2>
            <p className="mt-2 text-muted">
              Create a room, share the link. Once the round begins, everyone in the room has two
              minutes and can submit as many prompts as they want. Only your best score counts.
              At the end, the top two prompts get re-generated into real images so you can see
              how close you got.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl">Scoring tips</h2>
            <ul className="mt-2 space-y-2 text-muted">
              <li>• Name the subject clearly ("a cat" beats "a small animal").</li>
              <li>• Describe the medium ("oil painting", "photography", "3D render").</li>
              <li>• Mood and setting carry weight ("rainy Tokyo night", "golden hour").</li>
              <li>• Don't overfit — listing 30 details rarely beats 6 good ones.</li>
              <li>• Style references ("cyberpunk", "ghibli-style") help a lot.</li>
            </ul>
          </section>

          <section>
            <h2 className="font-serif text-xl">Why this is useful</h2>
            <p className="mt-2 text-muted">
              Mimic trains the muscle of describing what you see. That skill — compressing a vivid
              idea into tight, evocative language — is now the most valuable one in the room, for
              anyone working with AI.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
