import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { useImmersiveMode } from '@/lib/hooks/use-is-immersive';
import { normalizeKey } from './helpers/music-keys';
import { getRealBookScoreUrl } from './realbook';

export function useRealBookScreen() {
  const params = useLocalSearchParams<{
    title?: string;
    currentKey?: string;
    realBookSlug?: string;
  }>();
  const title = String(params.title ?? '');
  const currentKey = normalizeKey(String(params.currentKey ?? 'C'));
  const realBookSlug = String(params.realBookSlug ?? '');
  const router = useRouter();
  const isFullscreen = useImmersiveMode(state => state.isImmersive);
  const toggleFullscreen = useImmersiveMode(state => state.toggle);
  const showAppChrome = useImmersiveMode(state => state.show);
  const scoreUrl = getRealBookScoreUrl(title, realBookSlug);

  useFocusEffect(
    useCallback(() => {
      showAppChrome();
      return showAppChrome;
    }, [showAppChrome]),
  );

  return {
    title,
    currentKey,
    scoreUrl,
    isFullscreen,
    toggleFullscreen,
    close: () => router.back(),
  };
}
