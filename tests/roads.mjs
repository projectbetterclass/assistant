// the Goals tab as roads: each area's milestones beyond its course, in the Lessons tab's order and names. A stage is reached
// by a course, a plan step (Business), a count in a log, a sum from the trade journal (go / no-go) or your own tick.
import { launch, openPage, check, summary, noHScroll } from "./harness.mjs";
const browser = await launch();
const T = new Date(2026, 10, 30, 12, 30).getTime();
const txt = (p, s) => p.$eval(s, e => e.innerText.replace(/\s+/g, " ").trim()).catch(() => "");
const goals = async page => { await page.click('.tabbar [data-view="goals"]'); await page.clock.runFor(80); };
const road = async (page, id) => { await goals(page); await page.click(`.rm[data-id="${id}"]`); await page.clock.runFor(80); };
const saved = page => page.evaluate(() => { const h = window.__pub[window.__pub.length - 1] || ""; const m = /<script id="app-state"[^>]*>([\s\S]*?)<\/script>/.exec(h); return m ? JSON.parse(m[1]) : null; });
for (const w of [402, 1280]) {
  const { page, errors, ctx } = await openPage(browser, { width: w, time: T, view: "goals" });
  const ids = await page.$$eval(".rm", es => es.map(e => e.dataset.id));
  check(`${w} six roads, in the Lessons tab's order`, ids.join(",") === "goal_invest,goal_biz,goal_fire,goal_career,goal_trade,goal_read", ids.join(","));
  const names = await page.$$eval(".rm .rm-n", es => es.map(e => e.innerText.trim()));
  check(`${w} the Lessons tab's names`, names.join("|") === "Investing|Business|FIRE plan|Career|Trading|Reading", names.join("|"));
  check(`${w} one Business: the other two are gone`, !/Making money with AI|Building products/.test(await txt(page, ".view")));
  const inv = await txt(page, '.rm[data-id="goal_invest"]');
  check(`${w} a road: stage, track, the next stage, today's lesson`, /stage 1 of 5/.test(inv) && (await page.$$('.rm[data-id="goal_invest"] .rm-ms')).length === 5 && /Next: Value one firm/.test(inv) && /Now: L01/.test(inv) && /of 34 lessons/.test(inv), inv);
  check(`${w} Business: the tiers, next Pilot`, /Next: Pilot/.test(await txt(page, '.rm[data-id="goal_biz"]')) && (await page.$$('.rm[data-id="goal_biz"] .rm-ms')).length === 5);
  check(`${w} Reading: one stage per book`, (await page.$$('.rm[data-id="goal_read"] .rm-ms')).length === 8 && /Next: finish Atomic Habits/.test(await txt(page, '.rm[data-id="goal_read"]')));
  check(`${w} no sideways scroll (Goals)`, await noHScroll(page));
  for (const id of ids) {
    await road(page, id);
    const v = await txt(page, ".rdm");
    check(`${w} ${id}: its road opens, you are here`, /the road/.test(v) && /You are here/i.test(v) && (await page.$$(".rd-tier")).length >= 5, v.slice(0, 120));
    check(`${w} ${id}: no sideways scroll`, await noHScroll(page));
  }
  check(`${w} no errors`, errors.length === 0, errors.join(" | "));
  await ctx.close();
}
{ // logs fill the stages: roles, an application through interview to offer, holdings in %, demo trades, a tick
  const { page, errors, ctx } = await openPage(browser, { width: 402, time: T, view: "goals" });
  await road(page, "goal_career");
  for (const r of ["Supply chain analyst", "Planner", "Buyer"]) { await page.fill("#rl-x-roles", r); await page.click('.rl-f[data-log="roles"] button'); await page.clock.runFor(150); }
  check("three roles logged: 3 of 8", /Roles you could go for 3/.test(await txt(page, ".rdm")) && /3 of 8/.test(await txt(page, '.rm, .rdm')) || /3/.test(await txt(page, ".rl-h")));
  await page.fill("#rl-x-apps", "A company, analyst"); await page.click('.rl-f[data-log="apps"] button'); await page.clock.runFor(150);
  await page.click(".rl-st"); await page.clock.runFor(150);
  check("an application moved to interview: Interviews reached", /interview/.test(await txt(page, ".rl-st")) && /Interviews Reached ✓/i.test(await txt(page, ".rd-road")));
  await page.click(".rl-st"); await page.clock.runFor(150);
  check("then offer: Offer reached", /Offer Reached ✓/i.test(await txt(page, ".rd-road")));
  await page.click('.rd-tick'); await page.clock.runFor(150);
  check("a tick marks CV ready", /CV ready Reached ✓/i.test(await txt(page, ".rd-road")));
  await road(page, "goal_invest");
  await page.fill("#rl-x-hold", "World index fund"); await page.fill("#rl-v-hold", "70"); await page.click('.rl-f[data-log="hold"] button'); await page.clock.runFor(150);
  await page.fill("#rl-x-hold", "Bonds"); await page.fill("#rl-v-hold", "20"); await page.click('.rl-f[data-log="hold"] button'); await page.clock.runFor(150);
  check("holdings in %: they add up, and First buy is reached", /adds up to 90%/.test(await txt(page, ".rdm")) && /First buy Reached ✓/i.test(await txt(page, ".rd-road")), (await txt(page, ".rdm")).slice(-300));
  await road(page, "goal_trade");
  for (const v of ["1.5", "-1", "2"]) { await page.fill("#rl-x-trades", "EUR/USD breakout"); await page.fill("#rl-v-trades", v); await page.click('.rl-f[data-log="trades"] button'); await page.clock.runFor(150); }
  check("the trade journal: three trades, average 0.83 R", /3 · average 0.83 R/.test(await txt(page, ".rl-h")), await txt(page, ".rl-h"));
  const st = await saved(page), g = st && st.goals.find(x => x.id === "goal_career");
  check("saved on the goal: logs and the tick", g && g.logs.roles.length === 3 && g.logs.apps[0].st === "offer" && g.road && g.road.cv, JSON.stringify(g && { logs: g.logs, road: g.road }).slice(0, 300));
  await road(page, "goal_fire");
  check("FIRE: euro milestones are ticks, no amounts asked", (await page.$$(".rd-tick")).length >= 5 && !(await page.$(".rl-f")));
  check("no errors (logs)", errors.length === 0, errors.join(" | "));
  await ctx.close();
}
{ // the Business goal page: both shelves (the Hormozi videos and the research), and the idea board that came with Building products
  const { page, errors, ctx } = await openPage(browser, { width: 402, time: T, view: "goals" });
  await page.evaluate(() => { const b = document.createElement("button"); b.setAttribute("data-action", "goal-open"); b.setAttribute("data-id", "goal_biz"); document.getElementById("root").appendChild(b); b.click(); });
  await page.clock.runFor(100);
  const v = await txt(page, ".view");
  check("Business goal page: both shelves", (await page.$$('.rd-entry[data-action="rd-list"]')).length === 2 && /Alex & Leila Hormozi/.test(v) && /The research: making money with AI/.test(v), v.slice(0, 200));
  check("Business goal page: the idea board", /Your ideas/.test(v) && !!(await page.$("#ideas-sec")));
  check("no errors (Business goal page)", errors.length === 0, errors.join(" | "));
  await ctx.close();
}
await browser.close();
process.exit(summary("roads") ? 1 : 0);
