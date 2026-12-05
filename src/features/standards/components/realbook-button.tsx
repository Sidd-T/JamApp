import type { ExternalPathString } from 'expo-router';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui';
import { MusicFile } from '@/components/ui/icons';
import { getRealBookScoreUrl } from '../realbook';

type RealBookButtonProps = {
  title: string;
  currentKey: string;
  realBookSlug?: string;
  className?: string;
};

export function RealBookButton({ title, currentKey, realBookSlug, className }: RealBookButtonProps) {
  const router = useRouter();
  const scoreUrl = getRealBookScoreUrl(title, realBookSlug);
  const routePath = title.trim() ? '/standards/realbook' as ExternalPathString : undefined;

  if (!routePath || !scoreUrl)
    return null;

  return (
    <Button
      accessibilityRole="button"
      accessibilityLabel="Open Real Book page"
      variant="secondary"
      size="icon"
      hitSlop={{ top: 12, bottom: 12, left: 4, right: 12 }}
      className={`my-0 size-7 ${className ?? ''}`}
      onPress={(event) => {
        event.stopPropagation();
        router.push({
          pathname: routePath,
          params: { title, currentKey, realBookSlug },
        });
      }}
    >
      <MusicFile color="#fff" width={20} height={20} />
    </Button>
  );
}
