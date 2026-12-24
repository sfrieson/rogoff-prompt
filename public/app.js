const $ = (id) => document.getElementById(id);
const MARKS = { ticked: '✓', unclear: '?', missing: '✗' };
const PLACEHOLDER = /\[[A-Z][A-Z ,']{2,}\]/;

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function render({ parts, ticked, total }) {
  $('summary').textContent = `${ticked} of ${total} parts ticked`;
  $('parts').replaceChildren(...parts.map((part) => {
    const item = el('li', '', part.status);
    item.append(el('h3', `${MARKS[part.status]} ${part.title} (${part.status})`));
    const list = el('ul');
    for (const check of part.checks) {
      const row = el('li', `${MARKS[check.status]} ${check.label}`, check.status);
      row.title = `Jev: ${Math.round(check.probability * 100)}% yes`;
      if (check.status !== 'ticked') row.append(el('p', check.tip, 'tip'));
      list.append(row);
    }
    item.append(list);
    return item;
  }));
  $('results').hidden = false;
  $('stale').hidden = true;
}

$('form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const prompt = $('prompt').value;
  if (PLACEHOLDER.test(prompt)) {
    $('message').textContent = 'Fill in the [BRACKETED] blanks first.';
    $('results').hidden = true;
    return;
  }
  $('check').disabled = true;
  $('message').textContent = 'Checking…';
  try {
    const response = await fetch('/api/check', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ prompt }),
    });
    const body = await response.json();
    if (!response.ok) throw new Error(body.error);
    render(body);
    $('stale').hidden = $('prompt').value === prompt;
    $('message').textContent = '';
  } catch (error) {
    $('results').hidden = true;
    $('message').textContent = error.message;
  } finally {
    $('check').disabled = false;
  }
});

$('prompt').addEventListener('input', () => { $('stale').hidden = false; });

$('copy').addEventListener('click', async () => {
  await navigator.clipboard.writeText($('template').textContent);
  $('message').textContent = 'Template copied.';
});
