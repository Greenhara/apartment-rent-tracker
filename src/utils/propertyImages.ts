const mediaFiles = import.meta.glob('../media/*', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

function normalizeName(value: string) {
  return value.trim().toLocaleLowerCase().replace(/\s+/g, ' ');
}

/** Images are named after the property, with optional numbered suffixes. */
export function getPropertyImages(propertyName: string): string[] {
  const normalized = normalizeName(propertyName);
  const matches = Object.entries(mediaFiles)
    .map(([path, url]) => {
      const filename = decodeURIComponent(path.split('/').pop() ?? '').replace(/\.[^.]+$/, '');
      const base = filename.replace(/\s+\(\d+\)$/, '');
      const suffix = filename.match(/\((\d+)\)$/);
      return { url, matches: normalizeName(base) === normalized, number: suffix ? Number(suffix[1]) : 0 };
    })
    .filter((file) => file.matches)
    .sort((a, b) => {
      // “(1)” is the designated cover photo when present.
      const aRank = a.number === 1 ? -1 : a.number === 0 ? 0 : a.number;
      const bRank = b.number === 1 ? -1 : b.number === 0 ? 0 : b.number;
      return aRank - bRank;
    });

  return matches.map(({ url }) => url);
}
