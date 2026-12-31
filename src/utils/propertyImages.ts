const mediaFiles = import.meta.glob(
  ['../media/**/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}', '!../media/**/originals/**'],
  {
  eager: true,
  query: '?url',
  import: 'default',
  },
) as Record<string, string>;

function normalizeName(value: string) {
  return value.toLocaleLowerCase().replace(/[^a-z0-9]/g, '');
}

/** Images are named after the property, with optional numbered suffixes. */
export function getPropertyImages(propertyName: string): string[] {
  const normalized = normalizeName(propertyName);
  const designatedCover = normalized === 'aspenstudio' ? 'IMG_4385.jpg' : undefined;
  const matches = Object.entries(mediaFiles)
    .map(([path, url]) => {
      const parts = path.split('/').map((part) => decodeURIComponent(part));
      const filename = parts.at(-1) ?? '';
      const stem = filename.replace(/\.[^.]+$/, '');
      const isNested = parts.length > 3;
      const groupName = isNested ? parts[2] : stem.replace(/\s+\(\d+\)$/, '');
      return {
        url,
        filename,
        isOptimized: parts.includes('optimized'),
        matches: normalizeName(groupName) === normalized,
      };
    })
    .filter((file) => file.matches)
    .sort((a, b) => {
      if (a.isOptimized !== b.isOptimized) return a.isOptimized ? -1 : 1;
      const aDesignatedRank = a.filename.toLowerCase() === designatedCover?.toLowerCase() ? -2 : 0;
      const bDesignatedRank = b.filename.toLowerCase() === designatedCover?.toLowerCase() ? -2 : 0;
      if (aDesignatedRank !== bDesignatedRank) return aDesignatedRank - bDesignatedRank;
      // “(1)” is the designated cover photo when present.
      const aCoverRank = /\(1\)(?=\.[^.]+$)/i.test(a.filename) ? -1 : 0;
      const bCoverRank = /\(1\)(?=\.[^.]+$)/i.test(b.filename) ? -1 : 0;
      return aCoverRank - bCoverRank || a.filename.localeCompare(b.filename, undefined, { numeric: true });
    });

  const optimized = matches.filter((file) => file.isOptimized);
  return (optimized.length ? optimized : matches).map(({ url }) => url);
}
