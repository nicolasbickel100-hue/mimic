# Mimic

A browser game where you write prompts to recreate an AI-generated image. Closest prompt wins.

## What you need

Five accounts (all free to start):

1. [GitHub](https://github.com/signup) — to host the code
2. [Vercel](https://vercel.com/signup) — to deploy the site (sign in with GitHub)
3. [Supabase](https://supabase.com/dashboard) — database + realtime
4. [OpenAI](https://platform.openai.com/signup) — add **$5 credit** under Billing (powers prompt scoring)
5. [Replicate](https://replicate.com/signin) — add **$5 credit** under Billing (powers image reveal)

Total spend to launch: ~**10 USD** in API credits. That $10 serves thousands of plays.

## Deploy guide

Follow these exact steps when you have all 5 accounts. Do not skip any.

### 1. Create the GitHub repo

1. Go to [github.com/new](https://github.com/new)
2. Repository name: `mimic`
3. Set to **Public** (so Vercel's free tier can deploy it)
4. Check "Add a README file"
5. Click **Create repository**

### 2. Upload the code

1. In your new repo, click **Add file → Upload files**
2. Open this folder on your computer (where this README lives)
3. Drag all files and folders into the GitHub upload box — **except** `node_modules`, `.next`, and `.env` if they exist
4. At the bottom, click **Commit changes**

### 3. Set up Supabase

1. In [Supabase](https://supabase.com/dashboard), click **New project**
2. Name: `mimic`, region: `West EU (Zurich)` if available, otherwise Frankfurt
3. Set a strong database password and save it
4. Wait ~2 minutes for it to provision
5. Click **SQL Editor** in the left sidebar → **New query**
6. Open the file `supabase/schema.sql` in this project, paste the entire contents, click **Run**
7. Go to **Settings → API** and copy these two values to a notepad:
   - `Project URL`
   - `anon` `public` key
   - `service_role` `secret` key (click Reveal)

### 4. Get your OpenAI API key

1. Go to [platform.openai.com/api-keys](https://platform.openai.com/api-keys)
2. Click **Create new secret key**, name it `mimic`
3. Copy the key (starts with `sk-`) — you won't see it again

### 5. Get your Replicate API key

1. Go to [replicate.com/account/api-tokens](https://replicate.com/account/api-tokens)
2. Copy your default token (starts with `r8_`)

### 6. Deploy on Vercel

1. Go to [vercel.com/new](https://vercel.com/new)
2. Click **Import** next to your `mimic` repo
3. On the config screen, expand **Environment Variables** and add these (exact names):

    | Name | Value |
    |---|---|
    | `NEXT_PUBLIC_SUPABASE_URL` | your Supabase Project URL |
    | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | your Supabase anon key |
    | `SUPABASE_SERVICE_ROLE_KEY` | your Supabase service_role key |
    | `OPENAI_API_KEY` | your OpenAI key (`sk-…`) |
    | `REPLICATE_API_TOKEN` | your Replicate token (`r8_…`) |
    | `SEED_PASSWORD` | a password you'll type into /admin/seed — pick anything strong |

4. Click **Deploy**
5. Wait ~2 minutes. You'll get a URL like `mimic-xyz.vercel.app`

### 7. Seed the puzzle library

One-time task to populate the puzzle library with pre-generated targets.

1. Open `https://<your-vercel-url>/admin/seed` in your browser
2. Enter the seed password (default: `mimic-seed` — change it in code later)
3. Click **Generate 50 puzzles** — takes ~2 minutes, costs ~$0.15

Your site is live.

## Stack

- **Next.js 14** (App Router) hosted on Vercel
- **Supabase** for Postgres + realtime (1v1 duels)
- **OpenAI** `text-embedding-3-small` for prompt scoring
- **Replicate** `black-forest-labs/flux-schnell` for reveal images
- **Tailwind** for styling
- **Stripe** for the Pro unlock (added separately once basic app is live)

## Costs at scale

| Users/day | Daily mode cost | Duel cost | Total/day |
|---|---|---|---|
| 100 | ~$0 (text embeddings only) | $0.50 (150 images) | ~$0.50 |
| 1,000 | ~$0.20 | $5 (1,500 images) | ~$5 |
| 10,000 | ~$2 | $50 | ~$52 |

Break-even on the $5/Pro unlock at roughly 1% conversion.
