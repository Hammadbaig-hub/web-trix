# Webtrix website

Next.js 16 site and lead system for webtrix.pk.

## Run it
```bash
npm install
cp .env.example .env.local   # then set ADMIN_PASSWORD
npm run dev                  # http://localhost:3000
```

## Where to edit content
| What | File |
|---|---|
| Email, Instagram, WhatsApp, availability message, FAQs, terms | `src/data/site.ts` |
| The 7 services (scope, timelines, terms) and the finder quiz | `src/data/services.ts` |
| Case studies | `src/data/projects.ts` |
| Blog posts | `src/data/posts.ts` |
| Team members | `src/app/about/page.tsx` |

## Lead system
- Project briefs (`/contact`) and fix-plan requests (`/free-audit`) are saved to `data/leads.json`.
- Manage them at `/admin`: lead score (hot/warm/cool), status, private notes, and CSV export.
- Set `LEAD_WEBHOOK_URL` to get instant Slack, Discord, n8n, Make or Zapier alerts.
- **Before deploying to serverless hosting (for example Vercel)**, connect a database, because the disk there is read-only. Only `src/lib/store.ts` needs to change.
