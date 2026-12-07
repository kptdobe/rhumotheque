const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const split = (s) => String(s || '').split(',').map((x) => x.trim()).filter(Boolean);

export function filterRums(rums, {
  query = '', type = '', country = '', maison = '', flavors = [],
} = {}) {
  const q = norm(query);
  return rums.filter((r) => (!q || norm(`${r.title} ${r.maison}`).includes(q))
    && (!type || r.type === type)
    && (!country || r.country === country)
    && (!maison || r.maison === maison)
    && flavors.every((f) => split(r.flavors).includes(f)));
}
