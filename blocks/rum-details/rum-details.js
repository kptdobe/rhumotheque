import { getLanguage } from '../../scripts/scripts.js';

const LABELS = {
  fr: {
    maison: 'Maison', distillery: 'Distillerie', country: 'Pays', type: 'Type', age: 'Âge', vintage: 'Millésime', abv: 'Degré', volume: 'Volume', cask: 'Fût', flavors: 'Arômes', intensity: 'Intensité', sweetness: 'Douceur',
  },
  en: {
    maison: 'House', distillery: 'Distillery', country: 'Country', type: 'Type', age: 'Age', vintage: 'Vintage', abv: 'ABV', volume: 'Volume', cask: 'Cask', flavors: 'Flavors', intensity: 'Intensity', sweetness: 'Sweetness',
  },
};

function meter(value) {
  const n = Math.max(0, Math.min(5, parseInt(value, 10) || 0));
  const span = document.createElement('span');
  span.className = 'rum-details-meter';
  span.setAttribute('aria-label', `${n} / 5`);
  span.innerHTML = Array.from({ length: 5 }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('');
  return span;
}

export default function decorate(block) {
  const labels = LABELS[getLanguage()] || LABELS.en;
  const dl = document.createElement('dl');
  [...block.children].forEach((row) => {
    const [k, v] = [...row.children].map((c) => c.textContent.trim());
    if (!k || !v) return;
    const key = k.toLowerCase();
    const dt = document.createElement('dt');
    dt.textContent = labels[key] || k;
    const dd = document.createElement('dd');
    dd.dataset.key = key;
    if (key === 'intensity' || key === 'sweetness') dd.append(meter(v));
    else if (key === 'flavors') {
      v.split(',').map((f) => f.trim()).filter(Boolean).forEach((f) => {
        const chip = document.createElement('span');
        chip.className = 'rum-details-chip';
        chip.textContent = f;
        dd.append(chip);
      });
    } else dd.textContent = v;
    dl.append(dt, dd);
  });
  block.replaceChildren(dl);
}
