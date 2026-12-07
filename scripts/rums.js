/**
 * Loads the rum list for a language: the publish-time index first,
 * then the authored data sheet as a fallback (e.g. before anything is published).
 * @param {string} lang fr or en
 * @returns {Promise<Array<Object>>}
 */
export default async function loadRums(lang) {
  const sources = [`/${lang}/rums-index.json`, `/${lang}/rums-data.json`];
  for (const src of sources) {
    try {
      // eslint-disable-next-line no-await-in-loop
      const resp = await fetch(src);
      if (resp.ok) {
        // eslint-disable-next-line no-await-in-loop
        const { data } = await resp.json();
        if (data?.length) return data;
      }
    } catch { /* try next source */ }
  }
  return [];
}
