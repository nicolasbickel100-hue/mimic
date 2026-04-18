# Mimic Launch Playbook

The goal: **1,000 CHF in week 1 of launch**. Here's how we get there.

## Math on the goal

- Pro unlock at $5 = needs ~200 buyers.
- Realistic conversion on a Reddit-driven viral post: 1–3%.
- That means we need 7,000–20,000 *people to play the game*, not just see the post.
- A hit r/InternetIsBeautiful post is 100k–500k views with ~5% clickthrough → 5k–25k players. One hit is enough.

Do not rely on one post. Plan for 8 posts across 8 subreddits over 4 days.

## Before you launch (Sunday prep)

1. Deploy the app on Vercel (README has the steps).
2. Seed 50 puzzles via `/admin/seed`.
3. Buy a domain. Short and memorable is ideal — `mimic.game`, `trymimic.com`, `mimic.lol`. Spend ≤$15.
4. Point the domain at Vercel (Vercel has a one-click guide).
5. Test the full flow on mobile (most Reddit traffic is mobile).
6. Play your own game 10 times. Fix anything that feels off.
7. Prepare three screenshots: target image, your attempt, the reveal with original prompt. These carry the posts.
8. Record a 10-second screen-record GIF of a full play. This is your #1 asset.
9. Before any launch post: comment and participate in each target subreddit for **3 days**. Unknown accounts get auto-removed.

## Subreddit targeting

Ordered by expected payoff per post.

| Subreddit | Subscribers | Why they'll care | Best time (UTC) |
|---|---|---|---|
| r/InternetIsBeautiful | 17M | Cool interactive things | Mon/Tue 13:00 |
| r/ChatGPT | 8M | Prompt engineering is *the* topic | Tue/Wed 14:00 |
| r/singularity | 3M | AI future / topical | Wed 14:00 |
| r/StableDiffusion | 700k | They know image gen intimately | Sat 15:00 |
| r/SideProject | 250k | Supportive builder community | Sun 14:00 |
| r/webdev | 2M | Technical angle + support | Mon 14:00 |
| r/somethingimade | 500k | Maker community | Fri 15:00 |
| r/OpenAI | 2M | Prompt-engineering community | Thu 14:00 |
| r/promptengineering | 120k | Exact target audience | Thu 14:00 |

Do not post the same title to two of these. Each needs a subreddit-specific angle (see `REDDIT-POSTS.md`).

## Day-by-day plan

### Day 0 (Sunday): soft launch
- Deploy + seed.
- Post in r/SideProject with the "I built X, here's what I learned" angle. Lowest stakes, gets real user feedback.
- Watch errors in Vercel logs. Fix any crash you see.

### Day 1 (Monday): big swing
- Post to r/InternetIsBeautiful mid-morning EST (14:00 UTC).
- Respond to every comment within 20 minutes for the first 6 hours.
- Post to r/webdev with the "tech stack behind a 2-day viral project" angle in parallel (different URL/framing).

### Day 2 (Tuesday): AI audiences
- r/ChatGPT — "A game that trains your prompting, test your skill"
- Be ready for AI-skeptics in comments. Engage, don't defend.

### Day 3 (Wednesday): momentum
- r/singularity — "Prompting is becoming a real skill, and this tests it"

### Day 4 (Thursday): specialist
- r/OpenAI + r/promptengineering

### Day 5 (Friday)
- r/somethingimade — maker angle

### Day 6 (Saturday): high-traffic
- r/StableDiffusion — they will critique but they will also love it

### Day 7 (Sunday): review
- Pull numbers. Write a "here's what happened" post on r/SideProject.
- Update pricing / features based on what people actually asked for.

## Beyond Reddit (free amplification)

- **X/Twitter thread** day 1. 5-tweet thread, 1 screenshot per tweet, link at end. Tag @OpenAI @replicate — they sometimes boost.
- **Hacker News** "Show HN" — post Tuesday 9am EST. Title: "Show HN: Mimic – guess the prompt that made this AI image".
- **Product Hunt** — list for Thursday. Requires a bit of prep; see producthunt.com/launches.
- **TikTok** — one 20-second "watch me try to guess the prompt" video can outperform all of the above if it hits.

## Pricing/monetization post-launch

Right now the game is free. Turn on Pro unlock once you have proof of demand:

- If you hit >1,000 plays in week 1, turn on Pro ($5 one-time) for: unlimited duels, "regenerate my prompt" on daily, stats page, archive access.
- If you hit >5,000 plays, add a Pro+ tier ($10/mo) for: private daily challenges, custom puzzle packs, early access to new modes.

Do NOT paywall at launch. Friction kills Reddit virality.

## What to say no to (week 1)

- Don't add new features people suggest until the core loop is solid.
- Don't spend money on ads. Reddit is free and higher-intent.
- Don't stress a perfect mobile experience if desktop works.
- Don't build login / accounts beyond the anonymous `localStorage` user. Zero friction > feature parity.
