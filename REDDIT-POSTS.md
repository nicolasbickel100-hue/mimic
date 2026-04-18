# Reddit launch posts — drafts

One for each target subreddit. Copy/paste, edit the link. Each has a distinct angle to avoid cross-pollination bans.

**Universal rules:**
- Upload the GIF/screenshot directly when possible; put the link in the body, not the title.
- Don't put your URL in the title — Reddit auto-ranks those lower.
- Respond to every comment in the first 6 hours. Be a person, not a founder.
- If you have <50 karma in a sub, comment on other posts for 2-3 days first.

---

## r/InternetIsBeautiful

**Title:** I made a browser game where you see an AI image and have to guess the prompt that made it

**Body:**
```
An image shows up. You have two minutes to write the prompt you think created it.
The closer your wording, the higher your score. At the end, two prompts get
re-generated into real images so you can see how close you got.

There's a daily puzzle (everyone gets the same one) and 1v1 link duels.

No login, no download. Free.

[mimic.game]

Built it over a weekend — would love feedback and high scores.
```

---

## r/ChatGPT

**Title:** A game that scores how good your prompting is — I got 82 on the first try, hard mode is brutal

**Body:**
```
Made this after realising I couldn't tell whether I was actually getting better
at prompting or just writing longer prompts.

The game shows you an AI-generated image. You have 2 minutes to write the prompt
that could have made it. Your prompt gets scored against the original via
embeddings — closer meaning = higher score. 0 to 100.

Tried to describe "a lone red umbrella in a sea of black umbrellas" as
"one red umbrella among many black umbrellas in rain". Got 71. The real trick
seems to be mood and style words.

Free. No login. [link]
```

---

## r/singularity

**Title:** Prompting is becoming a real skill. I built a game to test how good yours is.

**Body:**
```
Five years ago "writing a good Google query" was a soft skill. Now it's a
promotable one. I think "prompting" is on the same curve.

So I built Mimic. You see an AI-generated image. You get two minutes to write
the prompt that produced it. Your prompt is compared to the original using text
embeddings. The closer the semantic meaning, the higher your score.

It's weirdly humbling. I thought I was decent at this.

Daily puzzle resets at 00:00 UTC. 1v1 link duels too. No login.

[link]
```

---

## r/StableDiffusion

**Title:** Built a tool to benchmark your prompt intuition vs. a target image. It judges you.

**Body:**
```
Hey SD folks — wanted to share something I made for this community specifically.

You see an AI-generated image. Two-minute timer. Write the prompt that made it.
Embedding similarity scores you 0–100. At reveal, it generates your prompt into
an image too so you can see what you would have made.

Would love your feedback — you all are the harshest and best critics on this.
Images are Flux Schnell-generated from a curated prompt library so you'll
recognise a lot of the styles.

[link]
```

---

## r/SideProject

**Title:** Built Mimic in a weekend — guess the prompt behind an AI image, 1v1 or daily

**Body:**
```
**What it is:** browser game where you see an AI image and try to write the
prompt that made it. Closer prompt = higher score. Daily puzzle + 1v1 duels.

**Stack:** Next.js on Vercel, Supabase for realtime duels, OpenAI embeddings
for scoring, Replicate Flux Schnell for the reveal images.

**Why:** I wanted to build something fast and ship, with a sane cost model.
Text embeddings are basically free, image gen only happens at the reveal so
the duel economics work ($0.006 per 1v1 match).

**Open to feedback on:**
- scoring curve — right now 0.55 cosine = 60%, feels rewarding but maybe too
  generous on weak prompts
- onboarding — no login by design, but returning users get lost
- the daily puzzle pool — curated prompts, ~50 so far

[link]
```

---

## r/webdev

**Title:** Built a real-time multiplayer browser game with Supabase realtime — here's what worked

**Body:**
```
Shipped Mimic this weekend — it's a prompt-guessing game (see an AI image,
write the prompt that made it). 1v1 rooms use Supabase realtime to sync
timers and submissions. Felt obligated to share the architecture because
Supabase realtime *almost* worked out of the box and there were three gotchas
I didn't see documented anywhere.

[link to the game]

The three gotchas:
1. postgres_changes only fires for the event type you register. I was using
   `INSERT` and wondering why `UPDATE` wasn't arriving.
2. RLS blocks realtime subscriptions silently. If you aren't getting events,
   check your policies before debugging channels.
3. Vercel Edge Runtime doesn't play well with the @supabase/supabase-js client
   for realtime — I had to pin everything to node runtime.

Curious how others have handled anonymous auth for party-game style apps —
right now I'm just using localStorage UUIDs.
```

---

## r/OpenAI

**Title:** Made a game that uses OpenAI embeddings to score your prompting — it's surprisingly unforgiving

**Body:**
```
You see an AI-generated image. Two minutes to write the prompt that created it.
Your prompt is compared to the original using text-embedding-3-small. Cosine
similarity gets mapped to a 0-100 score.

What surprised me building this:
- Adding more words doesn't help much unless they're *different* concepts
- Style tokens ("oil painting", "cyberpunk") weight heavily
- Synonyms work way better than I expected — you don't need the exact words

Daily puzzle + 1v1 duels. No login, free.

[link]
```

---

## r/promptengineering

**Title:** I built a tool that benchmarks prompt intuition — might be useful for teaching

**Body:**
```
Built this mostly because I'm teaching an intro-to-prompting session and
wanted something interactive.

Mechanic: show an AI image, player writes the prompt they think made it,
score them via embedding similarity.

What it actually measures: your intuition for compressing visual concepts into
dense language. Which is basically the underlying skill.

Daily leaderboard + shareable scores. Multiplayer rooms for team exercises.
Free, no login.

[link]

Feedback welcome — especially if you teach this stuff. Would love to know what
categories you'd want in the puzzle library.
```

---

## Twitter/X launch thread

```
1/ I built a browser game that scores how good you are at prompting.

You see an AI image. Two minutes. Write the prompt you think made it.
Closer wording = higher score.

Free, no login. Daily puzzle + 1v1 duels.

[link]

2/ [SCREENSHOT: the target image]

Your first instinct: just describe what you see. That's how I scored 54 on my
first try. Turns out that's not enough.

3/ [SCREENSHOT: the score screen showing 71]

What moves the score:
- Naming the medium (photography / painting / 3D / watercolor)
- Style tokens (cyberpunk / ghibli / noir)
- Mood and lighting
- Subject specificity

Fluff does nothing.

4/ [SCREENSHOT: reveal with original prompt]

The reveal shows the original prompt so you can see exactly what you missed.
This is the loop that made the game stick for me. You learn by being wrong
in specific ways.

5/ Built on Next.js + Supabase + OpenAI embeddings + Replicate Flux Schnell.
Total API spend so far: $4.

Going to keep building. Daily challenges, team mode, prompt packs by theme.
If you try it, tell me your score.

[link]
```

---

## Hacker News — Show HN

**Title:** Show HN: Mimic – guess the prompt behind an AI-generated image

**Body:**
```
Hi HN — built Mimic this weekend.

You're shown an AI-generated image. You have two minutes to write the prompt
that could have produced it. Your prompt is scored against the original using
OpenAI text-embedding-3-small cosine similarity, remapped piecewise to a
0-100 display score.

There's a daily puzzle mode (one image, everyone worldwide) and 1v1 duel rooms
(share a link, two-minute round, top two prompts get re-generated at reveal).

Stack: Next.js on Vercel, Supabase (Postgres + Realtime), Replicate's Flux
Schnell for reveal image generation.

Economics per play: daily mode is ~free (just an embedding call). 1v1 duel is
~$0.006 per match (two reveal images at $0.003 each).

Curious about feedback on the scoring curve — the challenge is making the
score feel rewarding without making it too generous. I currently use piecewise
linear bands from the raw cosine.

[link]
```
