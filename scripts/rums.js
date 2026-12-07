async function fetchData(src) {
  try {
    const resp = await fetch(src);
    if (!resp.ok) return [];
    const { data } = await resp.json();
    return data || [];
  } catch {
    return [];
  }
}

/**
 * Loads the rum list for a language: the publish-time index first,
 * then the authored data sheet as a fallback (e.g. before anything is published).
 * @param {string} lang fr or en
 * @returns {Promise<Array<Object>>}
 */
export default async function loadRums(lang) {
  const index = await fetchData(`/${lang}/rums-index.json`);
  if (index.length) return index;
  return fetchData(`/${lang}/rums-data.json`);
}
