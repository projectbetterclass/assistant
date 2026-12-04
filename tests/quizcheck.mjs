// a book chapter with questions (Atomic Habits): listen with the map, then answer 3 multiple-choice questions; the score is
// the grade (all right: nailed, back in about 10 days; any wrong: shaky, back in about 3), and the revisit asks them again.
// Every other book has questions too.
import { launch, openPage, check, summary, noHScroll } from "./harness.mjs";
import fs from "fs";
const QUIZ = JSON.parse(fs.readFileSync(new URL("../scripts/book-quiz.json", import.meta.url), "utf8"));
const browser = await launch();
const T = new Date(2026, 10, 27, 19, 30).getTime();
const txt = (p, s) => p.$eval(s, e => e.innerText.replace(/\s+/g, " ").trim()).catch(() => "");
const fire = async (page, action, gid, lid) => { await page.evaluate(({ action, gid, lid }) => { const b = document.createElement("button"); b.setAttribute("data-action", action); b.setAttribute("data-id", gid); b.setAttribute("data-lid", lid); document.getElementById("root").appendChild(b); b.click(); }, { action, gid, lid }); await page.clock.runFor(80); };
const pick = async (page, i, right, lid = "A01") => {   // pick question i's right answer, or the first wrong one, by its text
  const want = QUIZ[lid][i].o[0];
  const opts = await page.$$(`.qz-q:nth-child(${i + 1}) .qz-o`);
  for (const o of opts) { const t = (await o.innerText()).trim(); if ((t === want) === right) { await o.click(); await page.clock.runFor(40); return t; } }
};
const saved = page => page.evaluate(() => { const h = window.__pub[window.__pub.length - 1] || ""; const m = /<script id="app-state"[^>]*>([\s\S]*?)<\/script>/.exec(h); const s = m ? JSON.parse(m[1]) : null; return s && s.goals.find(g => g.id === "goal_read").curr; });

{ // a sitting with one wrong answer: shaky
  const { page, errors, ctx } = await openPage(browser, { width: 402, time: T });
  const card = await txt(page, '.nowc-card[data-name="Reading"]');
  check("Lessons card: listen, then 3 questions, one sitting", /listen to the chapter with its map, then 3 quick questions/i.test(card) && /3 questions answered\. Nothing to write/.test(card) && /One sitting/.test(card), card);
  await fire(page, "cur-start", "goal_read", "A01");
  const brief = await txt(page, ".ses-brief");
  check("the brief: listen to the part, then 3 questions, nothing to write", /Listen to Intro–Ch\. 1 of the audiobook, with the map below in mind, then answer 3 quick questions\. Nothing to write\./.test(brief), brief);
  check("two steps: Listen, Questions", (await page.$$eval(".ses-quiz .ses-pill", es => es.map(e => e.innerText.trim()))).join("|") === "1 Listen|2 Questions");
  check("step 1: the chapter in real life, two examples with their videos", /In real life/i.test(await txt(page, ".ses-quiz .ex-box")) && (await page.$$(".ses-quiz .ex-i")).length === 2 && (await page.$$('.ses-quiz .ex-a[href^="https://www.youtube.com/watch?v="]')).length === 2, await txt(page, ".ses-quiz .ex-box"));
  check("step 1 has the chapter's map", /The map, before you press play/.test(await txt(page, ".ses-quiz")) && !(await page.$("#ses-guess")) && !(await page.$("#ses-answer")));
  await page.click('.qz-btns [data-action="ses-stage"][data-i="1"]'); await page.clock.runFor(40);
  check("3 questions, 3 options each", (await page.$$(".qz-q")).length === 3 && (await page.$$(".qz-q .qz-o")).length === 9);
  check("the first question is A01's", (await txt(page, ".qz-q:nth-child(1) .qz-t")) === QUIZ.A01[0].q);
  const wrong = await pick(page, 0, false);
  const q1 = await txt(page, ".qz-q:nth-child(1)");
  check("a wrong pick: marked, the right one shown, and why", /Not quite\./.test(q1) && q1.includes(QUIZ.A01[0].why) && (await page.$(".qz-q:nth-child(1) .qz-o.is-wrong")) && (await txt(page, ".qz-q:nth-child(1) .qz-o.is-right")) === QUIZ.A01[0].o[0], q1.slice(0, 200));
  check("the first pick counts: the options lock", await page.$eval(".qz-q:nth-child(1) .qz-o", e => e.disabled));
  check("2 to go", /2 to go/.test(await txt(page, ".ses-quiz")));
  await pick(page, 1, true); await pick(page, 2, true);
  check("right picks say so", /Right\./.test(await txt(page, ".qz-q:nth-child(2)")) && /Right\./.test(await txt(page, ".qz-q:nth-child(3)")));
  const end = await txt(page, ".qz-end");
  check("2 of 3: comes back in about 3 days", /2 of 3 right/.test(end) && /about 3 days/.test(end) && !!(await page.$('.qz-end [data-action="cur-shaky"]')), end);
  check("no sideways scroll", await noHScroll(page));
  await page.click(".qz-end .btn"); await page.clock.runFor(200);
  const c = await saved(page);
  check("finished: A01 done (heard, whatever the score), its revisit shaky", c && c.done && c.done.A01 && c.rev && c.rev.A01 && c.rev.A01.kind === "shaky", JSON.stringify(c && { done: c.done, rev: c.rev }));
  check("no action carried to the next sitting", !(c && c.carry && c.carry.lid === "A01"));
  check("no errors (shaky)", errors.length === 0, errors.join(" | "));
  await ctx.close();
}
{ // all right: nailed; then the revisit asks the same questions without the notes
  const { page, errors, ctx } = await openPage(browser, { width: 1280, time: T });
  await fire(page, "cur-start", "goal_read", "A01");
  await page.click('.qz-btns [data-action="ses-stage"][data-i="1"]'); await page.clock.runFor(40);
  for (const i of [0, 1, 2]) await pick(page, i, true);
  const end = await txt(page, ".qz-end");
  check("3 of 3: comes back in about 10 days", /3 of 3 right/.test(end) && /about 10 days/.test(end) && !!(await page.$('.qz-end [data-action="cur-nailed"]')), end);
  await page.click(".qz-end .btn"); await page.clock.runFor(200);
  const c = await saved(page);
  check("nailed, due in about 10 days", c && c.rev && c.rev.A01 && c.rev.A01.kind === "nailed" && Math.round((c.rev.A01.due - T) / 86400000) === 10, JSON.stringify(c && c.rev));
  await page.clock.fastForward(10 * 86400000);
  await fire(page, "rev-start", "goal_read", "A01");
  const rv = await txt(page, ".ses-quiz");
  check("the revisit: the same questions straight away, no map", /Revisit/.test(rv) && /The same 3 questions as last time, without the notes/.test(rv) && (await page.$$(".qz-q")).length === 3 && !(await page.$(".ses-quiz .ses-pill")), rv.slice(0, 200));
  for (const i of [0, 1, 2]) await pick(page, i, true);
  check("still there", /Still there/.test(await txt(page, ".qz-end")) && !!(await page.$('.qz-end [data-action="rev-nailed"]')));
  await page.click(".qz-end .btn"); await page.clock.runFor(200);
  const c2 = await saved(page);
  check("nailed twice: it's yours, no more revisits", c2 && !(c2.rev && c2.rev.A01) && c2.revPassed && c2.revPassed.A01, JSON.stringify(c2 && { rev: c2.rev, passed: c2.revPassed }));
  check("no errors (nailed and revisit)", errors.length === 0, errors.join(" | "));
  await ctx.close();
}
{ // Zero to One and the three Hormozi books: one chapter of each, all right, nailed
  const { page, errors, ctx } = await openPage(browser, { width: 402, time: T });
  for (const lid of ["Z03", "O04", "G07", "W05"]) {
    await fire(page, "cur-start", "goal_read", lid);
    const brief = await txt(page, ".ses-brief");
    check(`${lid}: listen, then 3 questions`, !!(await page.$(".ses-quiz")) && /then answer 3 quick questions\. Nothing to write\./.test(brief), brief.slice(0, 200));
    const exA = await page.$$eval(".ses-quiz .ex-a", es => es.map(e => [e.getAttribute("href"), e.innerText.trim()]));
    check(`${lid}: the chapter in real life, a video and a read`, exA.length >= 2 && exA.some(([h, t]) => h.startsWith("https://www.youtube.com/watch?v=") && t.startsWith("Watch:")) && exA.some(([h, t]) => !h.includes("youtube.com") && h.startsWith("https://") && t.startsWith("Read:")), JSON.stringify(exA));
    await page.click('.qz-btns [data-action="ses-stage"][data-i="1"]'); await page.clock.runFor(40);
    check(`${lid}: its own questions`, (await page.$$(".qz-q")).length === 3 && (await txt(page, ".qz-q:nth-child(1) .qz-t")) === QUIZ[lid][0].q);
    for (const i of [0, 1, 2]) await pick(page, i, true, lid);
    check(`${lid}: 3 of 3 right`, /3 of 3 right/.test(await txt(page, ".qz-end")));
    await page.click(".qz-end .btn"); await page.clock.runFor(200);
    const c = await saved(page);
    check(`${lid}: done, back in about 10 days`, c && c.done && c.done[lid] && c.rev && c.rev[lid] && c.rev[lid].kind === "nailed", JSON.stringify(c && c.rev));
  }
  check("no sideways scroll (other books)", await noHScroll(page));
  check("no errors (other books)", errors.length === 0, errors.join(" | "));
  await ctx.close();
}
{ // Eat That Frog!, Babylon and The Mom Test too: no book chapter guesses first or asks you to write any more
  const { page, errors, ctx } = await openPage(browser, { width: 402, time: T });
  for (const lid of ["E01", "Y04", "M05"]) {
    await fire(page, "cur-start", "goal_read", lid);
    check(`${lid}: listen, then 3 questions, nothing to write`, !!(await page.$(".ses-quiz")) && !(await page.$("#ses-guess")) && /Nothing to write/.test(await txt(page, ".ses-brief")));
    check(`${lid}: the chapter in real life`, /In real life/i.test(await txt(page, ".ses-quiz .ex-box")) && (await page.$$(".ses-quiz .ex-i")).length >= 1);
    await page.click('.qz-btns [data-action="ses-stage"][data-i="1"]'); await page.clock.runFor(40);
    check(`${lid}: its own questions`, (await txt(page, ".qz-q:nth-child(1) .qz-t")) === QUIZ[lid][0].q);
    await page.click('[data-action="ses-stop"]').catch(() => {}); await page.clock.runFor(60);
    if (await page.$(".ses-quiz")) { await page.click('.qz-btns [data-action="ses-stage"][data-i="0"]').catch(() => {}); await page.clock.runFor(40); await page.click('[data-action="ses-stop"]').catch(() => {}); await page.clock.runFor(60); }
  }
  check("no errors (round 2 books)", errors.length === 0, errors.join(" | "));
  await ctx.close();
}
await browser.close();
process.exit(summary("quiz sittings") ? 1 : 0);
