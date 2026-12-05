const REALBOOK_SCORES_ORIGIN = 'https://realbook.site';

export function getRealBookScoreUrl(title: string, realBookSlug?: string): string | undefined {
  const manualSlug = realBookSlug?.trim();
  if (manualSlug)
    return `${REALBOOK_SCORES_ORIGIN}/scores/${encodeURIComponent(manualSlug)}`;

  const trimmedTitle = title.trim();
  if (!trimmedTitle)
    return undefined;

  const hasTrailingArticle = /,\s*the$/i.test(trimmedTitle);
  const titleWithoutArticle = trimmedTitle.replace(/,\s*the$/i, '');
  const normalizedTitle = hasTrailingArticle ? `The ${titleWithoutArticle}` : titleWithoutArticle;
  const slug = normalizedTitle
    .normalize('NFD')
    .replace(/[\u0300-\u036F]/g, '')
    .toLowerCase()
    .replace(/['’‘ʼ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  return slug ? `${REALBOOK_SCORES_ORIGIN}/scores/${slug}` : undefined;
}
