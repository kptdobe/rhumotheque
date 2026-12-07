import { createOptimizedPicture } from '../../scripts/aem.js';
import { getLanguage } from '../../scripts/scripts.js';
import { filterRums, split } from './filter.js';

const I18N = {
  fr: {
    search: 'Rechercher un rhum ou une maison…', type: 'Type', country: 'Pays', maison: 'Maison', flavors: 'Arômes', all: 'Tous', reset: 'Réinitialiser', count: (n) => `${n} rhum${n > 1 ? 's' : ''}`, none: 'Aucun rhum ne correspond à ces critères.',
  },
  en: {
    search: 'Search a rum or a house…', type: 'Type', country: 'Country', maison: 'House', flavors: 'Flavors', all: 'All', reset: 'Reset', count: (n) => `${n} rum${n > 1 ? 's' : ''}`, none: 'No rum matches these filters.',
  },
};

function select(name, label, values, t) {
  const wrap = document.createElement('label');
  wrap.innerHTML = `<span>${label}</span>`;
  const s = document.createElement('select');
  s.name = name;
  s.innerHTML = `<option value="">${t.all}</option>${values.map((v) => `<option>${v}</option>`).join('')}`;
  wrap.append(s);
  return wrap;
}

function card(r) {
  const li = document.createElement('li');
  const a = document.createElement('a');
  a.href = r.path;
  if (r.image) a.append(createOptimizedPicture(r.image, r.title, false, [{ width: '400' }]));
  const body = document.createElement('div');
  body.className = 'rum-catalog-body';
  body.innerHTML = '<h3></h3><p class="rum-catalog-meta"></p>';
  body.querySelector('h3').textContent = r.title;
  body.querySelector('p').textContent = [r.maison, r.country, r.type].filter(Boolean).join(' · ');
  a.append(body);
  li.append(a);
  return li;
}

export default async function decorate(block) {
  const t = I18N[getLanguage()] || I18N.en;
  const link = block.querySelector('a');
  const src = link ? new URL(link.href).pathname : `/${getLanguage()}/rums-index.json`;
  block.textContent = '';

  const resp = await fetch(src);
  const rums = resp.ok ? (await resp.json()).data : [];
  rums.sort((a, b) => a.title.localeCompare(b.title));
  const sorted = (arr) => [...new Set(arr.filter(Boolean))].sort((a, b) => a.localeCompare(b));
  const uniq = (k) => sorted(rums.map((r) => r[k]));
  const allFlavors = sorted(rums.flatMap((r) => split(r.flavors)));

  const form = document.createElement('form');
  form.className = 'rum-catalog-filters';
  form.innerHTML = `<input type="search" name="query" placeholder="${t.search}" aria-label="${t.search}">`;
  form.append(
    select('type', t.type, uniq('type'), t),
    select('country', t.country, uniq('country'), t),
    select('maison', t.maison, uniq('maison'), t),
  );
  const fl = document.createElement('fieldset');
  const chip = (f) => `<label class="rum-catalog-flavor"><input type="checkbox" name="flavors" value="${f}"><span>${f}</span></label>`;
  fl.innerHTML = `<legend>${t.flavors}</legend>${allFlavors.map(chip).join('')}`;
  form.append(fl);
  const reset = document.createElement('button');
  reset.type = 'reset';
  reset.textContent = t.reset;
  form.append(reset);

  const count = document.createElement('p');
  count.className = 'rum-catalog-count';
  const list = document.createElement('ul');
  list.className = 'rum-catalog-list';

  const render = () => {
    const fd = new FormData(form);
    const result = filterRums(rums, {
      query: fd.get('query'), type: fd.get('type'), country: fd.get('country'), maison: fd.get('maison'), flavors: fd.getAll('flavors'),
    });
    count.textContent = result.length ? t.count(result.length) : t.none;
    list.replaceChildren(...result.map(card));
  };
  form.addEventListener('input', render);
  form.addEventListener('reset', () => setTimeout(render));
  form.addEventListener('submit', (e) => e.preventDefault());

  block.append(form, count, list);
  render();
}
