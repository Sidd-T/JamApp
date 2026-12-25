import { useState } from 'react';
import { Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { FocusAwareStatusBar } from '@/components/ui';
import { RealBookScreenControls } from '@/features/standards/components/realbook-screen-controls';
import { useRealBookScreen } from '@/features/standards/use-realbook-screen';

function createRealBookWebViewScript(targetKey: string) {
  return `
(async () => {
  const targetKey = ${JSON.stringify(targetKey)};
  const isMinor = /m(?:in(?:or)?)?$/i.test(targetKey.trim());
  let stage = 'waiting for score controls';
  const delay = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds));

  const waitFor = async (
    getValue,
    timeoutMessage = 'Timed out waiting for score controls',
    timeoutMs = 30000,
  ) => {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      const value = getValue();
      if (value !== null && value !== undefined) return value;
      await delay(100);
    }
    throw new Error(timeoutMessage);
  };

  const parsePitchClass = (key) => {
    const normalizedKey = key.normalize('NFKC').replace(/♯/g, '#').replace(/♭/g, 'b').replace(/\\s+/g, '');
    const match = /^([A-G])([#b]?)(?:m(?:in(?:or)?)?|maj(?:or)?)?$/i.exec(normalizedKey);
    if (!match) return null;

    const naturalPitchClasses = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
    const pitchClass = naturalPitchClasses[match[1].toUpperCase()];
    const accidental = match[2] === '#' ? 1 : match[2] === 'b' ? -1 : 0;
    return (pitchClass + accidental + 12) % 12;
  };

  const readCurrentPitchClass = () => {
    const text = document.querySelector('.rb-keybar-key')?.textContent ?? '';
    const keyParts = text.split('/');
    const keyText = isMinor ? keyParts[1] : keyParts[0];
    return keyText ? parsePitchClass(keyText.trim()) : null;
  };

  const isolateViewport = (viewport) => {
    let element = viewport;
    while (element && element !== document.body) {
      const parent = element.parentElement;
      if (!parent) break;

      for (const sibling of parent.children) {
        if (sibling !== element && !sibling.matches('.rb-pagenav')) {
          sibling.style.setProperty('display', 'none', 'important');
        }
      }

      if (element !== viewport) {
        element.style.setProperty('width', '100%', 'important');
        element.style.setProperty('height', '100%', 'important');
        element.style.setProperty('max-width', 'none', 'important');
        element.style.setProperty('margin', '0', 'important');
        element.style.setProperty('padding', '0', 'important');
      }

      element = parent;
    }

    document.documentElement.style.setProperty('height', '100%', 'important');
    document.body.style.setProperty('width', '100%', 'important');
    document.body.style.setProperty('height', '100%', 'important');
    document.body.style.setProperty('margin', '0', 'important');
    document.body.style.setProperty('padding', '0', 'important');
    viewport.style.setProperty('width', '100%', 'important');
    viewport.style.setProperty('height', '100%', 'important');
    viewport.style.setProperty('min-height', '100vh', 'important');
    viewport.style.setProperty('max-width', 'none', 'important');
    viewport.style.setProperty('margin', '0', 'important');
  };

  try {
    stage = 'waiting for score viewport';
    const viewport = await waitFor(
      () => document.querySelector('.rb-viewport'),
      'Timed out waiting for the score viewport',
    );
    const targetPitchClass = parsePitchClass(targetKey);
    let keyMatchWarning = false;

    try {
      if (targetPitchClass === null) {
        throw new Error('Invalid target key');
      }

    stage = 'starting the score editor';
    const editorRoot = await waitFor(
      () => {
        const root = document.querySelector('.realbook-editor-root');
        return root?.__rbEditor ? root : null;
      },
      'Timed out waiting for the score editor',
      10000,
    );
    if (!editorRoot.__rbEditor.tk) {
      editorRoot.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    }

      stage = 'reading the score key';
      let currentPitchClass = await waitFor(
        readCurrentPitchClass,
        'Timed out waiting for the score key label',
        30000,
      );
      stage = 'transposing the score';
      let steps = 0;
      while (currentPitchClass !== targetPitchClass && steps < 12) {
        const currentText = document.querySelector('.rb-keybar-key')?.textContent?.trim();
        const upDistance = (targetPitchClass - currentPitchClass + 12) % 12;
        const direction = upDistance <= 6 ? 'up' : 'down';
        const button = document.querySelector(direction === 'up' ? '.rb-keybar-up' : '.rb-keybar-down');
        if (!button) {
          throw new Error('Could not find score transpose button');
        }

        button.click();
        currentPitchClass = await waitFor(() => {
          const updatedText = document.querySelector('.rb-keybar-key')?.textContent?.trim();
          if (!updatedText || updatedText === currentText) return null;
          const updatedPitchClass = readCurrentPitchClass();
          return updatedPitchClass !== null && updatedPitchClass !== currentPitchClass
            ? updatedPitchClass
            : null;
        }, 'Timed out waiting for the transposed score key', 10000);
        steps++;
      }

      if (currentPitchClass !== targetPitchClass) {
        throw new Error('Could not transpose to the requested key');
      }
    }
    catch (error) {
      keyMatchWarning = true;
      console.warn('Could not match the score key; displaying the score without automatic transposition', error);
    }

    stage = 'isolating the score viewport';
    isolateViewport(viewport);
    const keyLabel = document.querySelector('.rb-keybar-key')?.textContent?.trim().replace(/\s+/g, ' ').slice(0, 80) ?? '';
    window.ReactNativeWebView?.postMessage(
      keyMatchWarning ? 'score-ready:key-warning:' + keyLabel : 'score-ready',
    );
  }
  catch (error) {
    console.error('Could not prepare the Real Book score', error);
    const detail = error instanceof Error ? error.message : String(error);
    window.ReactNativeWebView?.postMessage('score-error:' + stage + ': ' + detail);
  }
})();
true;
`;
}

export default function RealBookRoute() {
  const { title, currentKey, scoreUrl, isFullscreen, toggleFullscreen, close } = useRealBookScreen();
  const [scoreStatus, setScoreStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [scoreError, setScoreError] = useState('');
  const [keyMatchWarning, setKeyMatchWarning] = useState('');

  return (
    <View className="flex-1 bg-white dark:bg-black">
      <FocusAwareStatusBar hidden={isFullscreen} />
      <RealBookScreenControls
        title={title}
        isFullscreen={isFullscreen}
        onClose={close}
        onToggleFullscreen={toggleFullscreen}
      />
      {scoreUrl
        ? (
            <View className="flex-1">
              <WebView
                source={{ uri: scoreUrl }}
                injectedJavaScript={createRealBookWebViewScript(currentKey)}
                onMessage={(event) => {
                  if (event.nativeEvent.data === 'score-ready') {
                    setScoreStatus('ready');
                  }
                  else if (event.nativeEvent.data.startsWith('score-ready:key-warning:')) {
                    const keyLabel = event.nativeEvent.data.slice('score-ready:key-warning:'.length);
                    setKeyMatchWarning(
                      keyLabel
                        ? `Score loaded, but the site key label "${keyLabel}" could not be matched automatically.`
                        : 'Score loaded, but the site did not provide a readable key label.',
                    );
                    setScoreStatus('ready');
                  }
                  else if (event.nativeEvent.data.startsWith('score-error:')) {
                    setScoreError(event.nativeEvent.data.slice('score-error:'.length));
                    setScoreStatus('error');
                  }
                }}
                style={{ flex: 1 }}
              />
              {scoreStatus !== 'ready' && (
                <View className="absolute inset-0 z-10 items-center justify-center bg-white dark:bg-neutral-950">
                  <Text className="text-center text-base text-neutral-600 dark:text-neutral-400">
                    {scoreStatus === 'loading' ? 'Loading score…' : `Could not prepare score:${scoreError}`}
                  </Text>
                </View>
              )}
              {scoreStatus === 'ready' && keyMatchWarning && (
                <View className="absolute inset-x-4 bottom-4 z-10 rounded-md bg-amber-100 px-3 py-2 dark:bg-amber-950">
                  <Text className="text-center text-sm text-amber-900 dark:text-amber-100">
                    {keyMatchWarning}
                  </Text>
                </View>
              )}
            </View>
          )
        : (
            <View className="flex-1 items-center justify-center px-6">
              <Text className="text-center text-base text-neutral-600 dark:text-neutral-400">
                Score unavailable
              </Text>
            </View>
          )}
    </View>
  );
}
