let enteredFullscreenByGame = false;

function lockLandscape(): void {
  const orientation = screen.orientation as
    | (ScreenOrientation & {
        lock?: (orientation: 'landscape') => Promise<void>;
      })
    | undefined;
  void orientation?.lock?.('landscape').catch(() => {
    // Orientation lock is only available in some installed/mobile browsers.
  });
}

export function enterGameplayImmersiveMode(): void {
  const isMobile =
    window.matchMedia('(pointer: coarse)').matches ||
    window.matchMedia('(max-width: 900px)').matches;
  if (!isMobile) return;

  const root = document.documentElement;
  if (document.fullscreenElement || !root.requestFullscreen) {
    lockLandscape();
    return;
  }

  void root
    .requestFullscreen()
    .then(() => {
      enteredFullscreenByGame = true;
      lockLandscape();
    })
    .catch(() => {
      // Keep gameplay available when fullscreen is unavailable or declined.
      lockLandscape();
    });
}

export function exitGameplayImmersiveMode(): void {
  screen.orientation?.unlock?.();
  if (enteredFullscreenByGame && document.fullscreenElement) {
    void document.exitFullscreen().catch(() => undefined);
  }
  enteredFullscreenByGame = false;
}
