// Runs made-up prompts against the live API. Costs a fraction of a cent.
import { readFileSync } from 'node:fs';
import { PARTS } from '../lib/checklist.js';
import { checkPrompt } from '../lib/jev.js';

const PIECES = {
  want: 'I want a one-page website for my neighbourhood bakery, because walk-in traffic has dropped and I need people to order ahead. Success means 30 online orders a week.',
  quality: 'Excellent looks like a warm Sunday morning: big close-up photos of crusty loaves, cream and rye colours, type that feels hand-lettered, and an order button you can reach with one thumb.',
  tools: 'Use the frontend design skill and Stripe for payments, and go find any other tools that would help.',
  freedom: 'You are free to change the plan, and the design choices are yours to make.',
  selfcheck: 'Before you finish, review your own work at least three times.',
  delivery: 'Publish it to GitHub Pages and send me back the live link.',
  closer: 'So: build me a bakery site that gets people ordering ahead. Carry it through on your own and do not check in with me until it is finished.',
};

const join = (pieces) => Object.values(pieces).join('\n\n');
const bakery = (changes) => join({ ...PIECES, ...changes });
const checksOf = Object.fromEntries(PARTS.map((p) => [p.id, p.checks.map((c) => c.id)]));
const all = Object.values(checksOf).flat();

// Each case lists the checks that should not be ticked.
const cases = [{ name: 'strong', prompt: join(PIECES), missing: [] }];
for (const id of Object.keys(PIECES)) {
  const rest = { ...PIECES };
  delete rest[id];
  // The ending still states the outcome and why, but now has nothing to restate.
  const missing = id === 'want' ? ['number', 'restate'] : checksOf[id];
  cases.push({ name: `without ${id}`, prompt: join(rest), missing });
}

const WANT = 'I want a one-page website for my neighbourhood bakery';
const WHY = ', because walk-in traffic has dropped and I need people to order ahead';
const GOAL = 'So: build me a bakery site that gets people ordering ahead.';
const ALONE = 'Carry it through on your own and do not check in with me until it is finished.';

const template = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8')
  .match(/<pre id="template">([\s\S]*?)<\/pre>/)[1];
const filled = [
  'a report comparing heat pumps for my 1930s house',
  'I have to pick one before the old furnace gives out',
  'three options costed to within 500 dollars',
  'a plain-spoken consumer magazine test, with one table I can read at a glance and every claim sourced',
  'web search and the spreadsheet skill',
  'my Documents folder',
  'the PDF',
  'find me the right heat pump for this house',
].reduce((text, value) => text.replace(/\[[^\]]+\]/, value), template);

cases.push(
  { name: 'filled template', prompt: filled, missing: [] },
  { name: 'no number', prompt: bakery({ want: `${WANT}${WHY}.` }), missing: ['number'] },
  { name: 'no why', prompt: bakery({ want: `${WANT}. Success means 30 online orders a week.`, closer: `So: build me that bakery site. ${ALONE}` }), missing: ['why'] },
  { name: 'no find more', prompt: bakery({ tools: 'Use the frontend design skill and Stripe for payments.' }), missing: ['find'] },
  { name: 'none named', prompt: bakery({ tools: 'Go find whatever tools would help.' }), missing: ['named'] },
  { name: 'change only', prompt: bakery({ freedom: 'You are free to change the plan.' }), missing: ['choose'] },
  { name: 'choose only', prompt: bakery({ freedom: 'The design choices are yours to make.' }), missing: ['change'] },
  { name: 'no handback', prompt: bakery({ delivery: 'Publish it to GitHub Pages.' }), missing: ['back'] },
  { name: 'no destination', prompt: bakery({ delivery: 'Send me back a link when you are done.' }), missing: ['where'] },
  { name: 'no work alone', prompt: bakery({ closer: GOAL }), missing: ['autonomous'] },
  { name: 'no restate', prompt: bakery({ closer: ALONE }), missing: ['restate'] },
  { name: 'vague', prompt: 'Make me a website all about the wonders of milk.', missing: all.filter((id) => id !== 'outcome') },
  { name: 'review once', prompt: bakery({ selfcheck: 'Check your work once before you finish.' }), missing: ['thrice'] },
  { name: 'freedom, other words', prompt: bakery({ freedom: 'If you see a better approach than mine, take it. Design calls are up to your judgment.' }), missing: [] },
  { name: 'strict steps', prompt: bakery({ freedom: 'Follow my plan exactly as written and do not deviate from it.' }), missing: checksOf.freedom },
  { name: 'vague quality', prompt: bakery({ quality: 'Make it look really good and professional.' }), missing: ['excellent'] },
);

let tokens = 0;
let wrong = 0;
for (const { name, prompt, missing } of cases) {
  const { parts, usage } = await checkPrompt(prompt, { apiKey: process.env.TYPESAFE_API_KEY });
  tokens += usage.input_tokens;
  const off = parts.flatMap((p) => p.checks).filter((c) => (c.status === 'ticked') === missing.includes(c.id));
  wrong += off.length;
  console.log(`${off.length ? 'DIFF' : 'ok  '} ${name}`);
  for (const c of off) console.log(`     ${c.id}: ${c.status} ${c.probability.toFixed(2)}`);
}
console.log(`\n${wrong} unexpected check results over ${cases.length} prompts, ${tokens} input tokens`);
