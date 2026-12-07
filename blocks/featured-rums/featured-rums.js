import { createOptimizedPicture } from '../../scripts/aem.js';
import { getLanguage } from '../../scripts/scripts.js';

export default async function decorate(block) {
  const items = [...block.children].map((row) => {
    const a = row.querySelector('a');
    const cells = [...row.children];
    const reason = cells.find((c) => !c.querySelector('a')) || cells[1];
    const picture = row.querySelector('picture');
    const textCells = cells.filter((c) => !c.querySelector('picture'));
    const reasonCell = textCells.find((c) => !c.querySelector('a')) || reason;
    return {
      path: a ? new URL(a.href).pathname : '', title: a?.textContent.trim(), reason: reasonCell, picture,
    };
  }).filter((i) => i.path);

  let index = [];
  try {
    const resp = await fetch(`/${getLanguage()}/rums-index.json`);
    if (resp.ok) index = (await resp.json()).data;
  } catch { /* index is optional */ }

  const ul = document.createElement('ul');
  items.forEach((item) => {
    const rum = index.find((r) => r.path === item.path) || {};
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = item.path;
    if (item.picture) a.append(item.picture);
    else if (rum.image) a.append(createOptimizedPicture(rum.image, item.title, false, [{ width: '600' }]));
    const body = document.createElement('div');
    body.className = 'featured-rums-body';
    const h3 = document.createElement('h3');
    h3.textContent = item.title;
    const meta = document.createElement('p');
    meta.className = 'featured-rums-meta';
    meta.textContent = [rum.maison, rum.country].filter(Boolean).join(' · ');
    body.append(h3, meta);
    if (item.reason && item.reason !== item.picture?.closest('div')) body.append(...item.reason.childNodes);
    a.append(body);
    li.append(a);
    ul.append(li);
  });
  block.replaceChildren(ul);
}
