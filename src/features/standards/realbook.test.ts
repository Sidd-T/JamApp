import { getRealBookScoreUrl } from './realbook';

describe('getRealBookScoreUrl', () => {
  it('converts song titles to lowercase hyphenated score paths', () => {
    expect(getRealBookScoreUrl('But Not for Me')).toBe('https://realbook.site/scores/but-not-for-me');
  });

  it('moves a trailing ", The" to the beginning of the slug', () => {
    expect(getRealBookScoreUrl('Best Things In Life Are Free, The')).toBe(
      'https://realbook.site/scores/the-best-things-in-life-are-free',
    );
  });

  it('uses an explicitly supplied score slug instead of deriving one from the title', () => {
    expect(getRealBookScoreUrl('African Queen, The', 'african-queen')).toBe(
      'https://realbook.site/scores/african-queen',
    );
  });

  it('normalizes punctuation and whitespace into single hyphens', () => {
    expect(getRealBookScoreUrl('Best Is Yet To Come (Page 1), The')).toBe(
      'https://realbook.site/scores/the-best-is-yet-to-come-page-1',
    );
  });

  it('removes apostrophes before slugging', () => {
    expect(getRealBookScoreUrl('A Sleepin\' Bee')).toBe(
      'https://realbook.site/scores/a-sleepin-bee',
    );
    expect(getRealBookScoreUrl('Don’t Explain')).toBe(
      'https://realbook.site/scores/dont-explain',
    );
  });

  it('returns no URL for an empty title', () => {
    expect(getRealBookScoreUrl('  ')).toBeUndefined();
  });
});
