---
id: ai-13
channel: Your video library
shelf: ai
n: 13
title: Selling AI-built tools to local businesses: what your video library says
checked: 2026-11-29
charts: false
---
**The short version.** Sell to local businesses that already pay for customers, sell them more calls and bookings rather than "AI", charge a small monthly fee with little to deliver (or a lot, but not the middle), and win the first ones in person with the work already partly done.

**How this was made (29 Nov 2026).** scripts/biz-index.py read all 2,070 transcripts from the business channels in full: Alex and Leila Hormozi, Greg Isenberg, Starter Story, Riley Brown, Business With Brian, Chris Raroque and The Diary Of A CEO, about 10.9 million words. For each video it counted mentions of local businesses, the services sold to them, prices and ways of finding clients. It then ranked every video by how closely it reads like the best matches, so videos that use different words still come up. The 12 most useful videos were read in depth.

**The spot check:** 20 randomly picked videos from below rank 300 were read too. None of them added anything about local businesses; two had general points already covered in the books.

**Rebuild the index:** run scripts/biz-index.py on the library. It takes about 30 seconds, and the next part of this shelf is its top 40.

**A warning on the numbers:** nearly every source is American, so the prices are dollars paid by US businesses. Treat them as a ceiling and a shape, not as a Dutch price list.

## 1. Who to sell to

- **Businesses that already pay for customers.** Sell to established main-street businesses, not to start-ups or solo founders who can't pay. In the US that means firms making $2–20 million a year. The best ones already spend on ads or an agency, so they understand return on money. The pitch is "turn the traffic you already pay for into more calls and booked jobs", not "AI will make you ten times more efficient". (1)
- **Skip the crowded niches.** On YouTube and X everyone is selling to the same trades, such as plumbers, HVAC and pool cleaners, and those markets have funded competitors. (2)
- **Use Google Maps to find a gap:**
  - many reviews coming in, which shows there is demand;
  - unhappy reviews, which means the work isn't being done well;
  - missing hours, for example nobody open in the evening;
  - how many businesses compete in the area. (2)
- **Pick one type of business and one service.** Agencies making very large sums do one thing for one trade, for example recruiting staff for bakeries or finding clients for lawyers. Build it once, sell it many times. (3)

## 2. What they buy

| Service | What it does | Price heard (US) | Source |
|---|---|---|---|
| A website that turns visits into calls | Fixes the "leak" between paid traffic and booked jobs | A set-up fee, then monthly | (1) |
| Local search pages | One page per service and per town, plus technical fixes (speed, schema markup, sitemap). A mobile diesel-repair site was rebuilt in about 4 hours with Claude Code, ranked in Google's top three within a day, and the mechanics were booked out | Agencies charge a lot for this | (4) |
| Google Maps listing | Getting into the top three on the map: reviews, the right keywords in the listing, photos of the premises, the same details on directory sites | $2–3K a month (med spas); $400–500 a month at the low end | (5), (6) |
| Review management | Asking for reviews and answering them | $300–400 a month; clients stay 30–40 months | (6) |
| Booking widget | Shows the services visually, takes bookings and enquiries outside opening hours, and links to Google's "Book online" button. Built for trades and mechanics | One firm makes A$85K a month | (7) |
| Phone or voice agent | Answers 24/7, asks how urgent it is, offers the earliest slot, takes a deposit, writes the job ticket | $500–1,500 a month | (8) |
| A subscription for their own customers | For example unlimited car washes for $40 a month. Most people still come once or twice a month | (the business's own revenue) | (9) |

## 3. How to price it

- **For small businesses the middle price is a trap.** At $1,500–3,000 a month, small clients leave after 4–6 months. Two shapes work (6):
  - **Low:** a small monthly fee with almost nothing to deliver, which clients keep paying for years. One example is a website-as-a-service firm making $20 million a year at about $450 a month per client, every client found by cold calling.
  - **High:** a bigger client paying for more.
- **A set-up fee plus a small monthly fee**: build it once, then charge for hosting, updates, reviews and reports. (1)
- **Show them the money in their own numbers.** For example: 100 leads a month at $129 each is about $13K a month. A page that loses 20% of them wastes $2,600 a month. One job worth $1,714 pays for 13 of those leads, so winning back a few jobs pays for you. (1)

## 4. How they found their first clients

- **Show it in person.** The booking-widget founders went door to door with an iPad that showed the widget in the business's own branding. Their line: "You can't take bookings outside opening hours. This fixes that." (7)
- **Do some of the work first.** Instead of asking for a call, send a message with the problem found, a piece of the fix already done in their branding, and the offer. (1)
- **Cold calling.** The website-as-a-service firm grew this way alone. (6)
- **Sell before you build.** If they ask "how much?" and are ready to pay, it's real. (7)
- **Referrals:**
  - Give clients gift cards worth one unit of your service, at least 90% off, two per client, for a limited time.
  - Ask for an introduction at the moment they've just seen the result. (10)

## 5. How to deliver it with AI

- **A "leveraged agency".** Do the boring task by hand for 3–6 months and write down every edge case. Then let AI agents do the steps, keep the price the same, and double the margin. (11)
- **Use Claude Code for the site and the SEO audit.** Ask it to find every technical and on-page problem, then to fix them. Good classic SEO is also how a business shows up in ChatGPT's answers; there is no separate trick. (4)

## 6. Warnings

- **Crowded niches** full of funded competitors. (2)
- **The middle-price trap.** (6)
- **Owners will build their own sites.** AI makes simple sites easy for owners, so sell the result (calls, bookings, reviews), not "a website". (6)
- **Fake urgency or hard selling** loses trust. Both $100M Offers and The Mom Test say the same.

## The videos

1. [Greg Isenberg, The $1,000/hour 1-person AI business](https://www.youtube.com/watch?v=HKNpCwG3nlc)
2. [Greg Isenberg, My AI agents scrape Google Maps to make $$ in BORING businesses](https://www.youtube.com/watch?v=A8uAl1wiJBA)
3. [Greg Isenberg, How agencies are printing $1M/Month using this AI Funnel](https://www.youtube.com/watch?v=AxQ7dMbEgmw)
4. [Greg Isenberg, How Claude Code Ranked Me FIRST on Google](https://www.youtube.com/watch?v=gWNFna6fgS8)
5. [Greg Isenberg, The 6 Best AI Agency Niches to Make $50K/mo](https://www.youtube.com/watch?v=6FSih5a5aIA)
6. [Alex Hormozi, Watch This If You Have a Service Business](https://www.youtube.com/watch?v=jqo0lVveh98)
7. [Starter Story, I Make $50K/Month From This One Widget (Avenue)](https://www.youtube.com/watch?v=mr4YV-9MY0Q)
8. [Greg Isenberg, Making $$$ with Voice AI agents and SaaS](https://www.youtube.com/watch?v=pYsK9dfUnYA)
9. [Greg Isenberg, Side Hustle King: 6 $60K/Mo Businesses Nobody's Doing](https://www.youtube.com/watch?v=loNrCpi5dkw)
10. [Alex Hormozi, 7 Ways To Get Customers for Free](https://www.youtube.com/watch?v=qpQvdBFW_yI)
11. [Greg Isenberg, The Most Overlooked $12.5K/mo AI Agent Business Anyone Can Start](https://www.youtube.com/watch?v=jEUHvkhUD_w)

