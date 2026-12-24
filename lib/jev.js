import { MODEL, PARTS, YES, NO } from './checklist.js';

const ENDPOINT = 'https://api.typesafe.ai/v1/systemone';

export function buildRequest(prompt) {
  const questions = {};
  for (const part of PARTS) {
    for (const check of part.checks) {
      questions[check.id] = { type: 'noul', instructions: check.question };
      if (check.false) questions[check.id].criteria = { false: check.false };
    }
  }
  return { model: MODEL, state: { prompt }, questions };
}

const verdict = (p) => (p >= YES ? 'ticked' : p <= NO ? 'missing' : 'unclear');

// A part is ticked only if every check is, and missing if any check is.
export function grade(answers) {
  const parts = PARTS.map((part) => {
    const checks = part.checks.map(({ id, label, tip }) => {
      const probability = answers?.[id]?.noul;
      if (typeof probability !== 'number') throw new Error(`No answer for "${id}"`);
      return { id, label, tip, probability, status: verdict(probability) };
    });
    const statuses = checks.map((c) => c.status);
    const status = statuses.includes('missing')
      ? 'missing'
      : statuses.includes('unclear') ? 'unclear' : 'ticked';
    return { id: part.id, title: part.title, status, checks };
  });
  return { parts, ticked: parts.filter((p) => p.status === 'ticked').length, total: parts.length };
}

export async function checkPrompt(prompt, { apiKey, fetchImpl = fetch }) {
  const response = await fetchImpl(ENDPOINT, {
    method: 'POST',
    headers: { authorization: `Bearer ${apiKey}`, 'content-type': 'application/json' },
    body: JSON.stringify(buildRequest(prompt)),
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`TypeSafe returned HTTP ${response.status}`);
  const body = await response.json();
  return { ...grade(body.answers), usage: body.usage };
}
