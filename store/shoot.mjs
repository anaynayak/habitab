// Store screenshots: loads Habitab into a throwaway Chrome for Testing profile, opens messy windows, groups, captures.
// Usage (macOS; the terminal needs Screen Recording permission):
//   npx @puppeteer/browsers install chrome@stable --path /tmp/cft && npm i --prefix /tmp/shots puppeteer-core
//   NODE_PATH=/tmp/shots/node_modules node store/shoot.mjs <Chrome for Testing binary> . /tmp/shots/out
// then frame the raw PNGs with store/frame.html (see store/listing.md).
import puppeteer from 'puppeteer-core';
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';

const [exe, ext, out] = process.argv.slice(2);
const X = 120, Y = 120, W = 1280, H = 800;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const grab = (name) => {
  execFileSync('osascript', ['-e', 'tell application "Google Chrome for Testing" to activate']);
  execFileSync('sleep', ['1']);
  execFileSync('screencapture', ['-x', `-R${X},${Y},${W},${H}`, `${out}/${name}-raw.png`]);
};

const browser = await puppeteer.launch({
  executablePath: exe, headless: false, defaultViewport: null, userDataDir: mkdtempSync('/tmp/habitab-profile-'),
  args: [`--disable-extensions-except=${ext}`, `--load-extension=${ext}`, `--window-position=${X},${Y}`, `--window-size=${W},${H}`,
    '--no-first-run', '--no-default-browser-check', '--hide-crash-restore-bubble', '--disable-features=Translate',
    '--host-resolver-rules=MAP *.doubleclick.net 0.0.0.0, MAP *.googlesyndication.com 0.0.0.0, MAP *.googleadservices.com 0.0.0.0, MAP *.adnxs.com 0.0.0.0, MAP *.amazon-adsystem.com 0.0.0.0, MAP *.taboola.com 0.0.0.0, MAP *.outbrain.com 0.0.0.0, MAP *.criteo.com 0.0.0.0'],
});
const sw = await (await browser.waitForTarget((t) => t.type() === 'service_worker' && t.url().endsWith('background.js'))).worker();
const extId = new URL(sw.url()).host;
await sleep(1500); // let the first-install options page open, then close it
for (const p of await browser.pages()) if (p.url().includes('options.html')) await p.close();

const main = [
  'https://www.bbc.com/news', 'https://en.wikipedia.org/wiki/Habitat', 'https://www.allrecipes.com/recipes/17562/dinner/',
  'https://www.theguardian.com/travel', 'https://www.bbc.com/sport', 'https://en.wikipedia.org/wiki/Coral_reef',
  'https://www.allrecipes.com/recipes/79/desserts/', 'https://www.nasa.gov/',
];
const others = [
  ['https://www.theguardian.com/food', 'https://en.wikipedia.org/wiki/Rainforest', 'https://www.bbc.com/travel',
    'https://www.imdb.com/chart/top/', 'https://www.timeanddate.com/weather/'],
  ['https://www.allrecipes.com/recipes/76/appetizers-and-snacks/', 'https://www.theguardian.com/world', 'https://www.lonelyplanet.com/japan',
    'https://www.metmuseum.org/'],
];
const mainId = await sw.evaluate(async (main, others, X, Y, W, H) => {
  const [win] = await chrome.windows.getAll({ windowTypes: ['normal'] });
  const first = (await chrome.tabs.query({ windowId: win.id }))[0];
  for (const url of main) await chrome.tabs.create({ windowId: win.id, url, active: false });
  if (first) await chrome.tabs.remove(first.id);
  for (const [i, urls] of others.entries()) {
    const w = await chrome.windows.create({ url: urls, focused: false });
    await chrome.windows.update(w.id, { state: 'normal', left: X + 360 + i * 140, top: Y + 110 + i * 100, width: 760, height: 520 });
  }
  await chrome.windows.update(win.id, { focused: true, left: X, top: Y, width: W, height: H });
  const tabs = await chrome.tabs.query({ windowId: win.id });
  await chrome.tabs.update(tabs[0].id, { active: true });
  // Messy "before": the other windows stacked on top of the main one.
  for (const w of await chrome.windows.getAll({ windowTypes: ['normal'] })) if (w.id !== win.id) await chrome.windows.update(w.id, { focused: true });
  return win.id;
}, main, others, X, Y, W, H);
await sleep(9000); // page loads, so titles and favicons are real

grab('1-before');
await sw.evaluate(async (mainId) => {
  await chrome.windows.update(mainId, { focused: true });
  const [t] = await chrome.tabs.query({ active: true, windowId: mainId });
  await groupTabs(t);
}, mainId);
await sleep(1500);
grab('2-after');

const opt = await browser.newPage();
await opt.setViewport({ width: 560, height: 1060, deviceScaleFactor: 2 });
await opt.goto(`chrome-extension://${extId}/options.html`);
await sleep(800);
await opt.screenshot({ path: `${out}/3-options-raw.png` });
await browser.close();
