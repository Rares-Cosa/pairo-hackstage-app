# Scoupl — product

## One line
A web app that matches creators with businesses for brand partnerships: AI finds the best matches, explains why each one fits, and drafts the pitch.

## Who uses it
- **Creator:** influencers, artists, anyone with an online presence.
- **Business:** brands looking for creators to promote them.
- Small creators count: a tight 15k community can beat a big, cold audience for a local business.
- Later: more roles (videographers, editors).

## Two core use cases
1. **A business finds creators.** Local, national or international businesses look for social media collaborators.
   Example (fictional): a local sneaker shop finds a creator in the same city with 15k Instagram followers and a tight community, who wants to earn from partnerships.
2. **Instant recommendations from a brief.** Someone wants a clip in niche X: they describe the idea, what they need and the budget, and the platform instantly recommends who fits.

## The flow
1. Sign up and choose a role: creator or business.
2. Short click-based questionnaire:
   - creators: platforms + followers, niches (max 3), what they deliver + price from, city;
   - businesses: reach (local / national / international) + city, industry, goals, budget.
3. A business writes a **brief**: the idea, niche, deliverable (post, reel, video shoot…), platforms, budget.
4. Instant ranked matches, each with 2–3 reasons it fits and the creator's price.
5. One click drafts a partnership pitch for a chosen match.

The exact shapes are in `contract/domain.ts`.

## Features
The backlog lives in ClickUp → Features & Ideas → List, tagged `must have` (needed for the demo) or `nice to have`.
The team keeps the must haves and splits them in a 10-minute meeting.

## Team roles
- **Product + Backend + Pitch:** server, database, AI matching, final pitch.
- **Frontend:** pages, questionnaire screens, dashboard.
- **Design + Demo video:** look & feel, logo, screens, demo video.

## Hackathon rules
- No real people or companies in the data. Fictional test data only.
- Every AI tool and library we use is listed in [AI-TOOLS.md](AI-TOOLS.md) (we must disclose them).
- Push small, working changes often. Don't break `main`.

## Still open
- UI language (English assumed).
- The judging criteria, and how the demo hits each one.
- The exact demo script (≤ 3 minutes).
