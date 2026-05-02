export {};

declare global {
  interface Window {
    YaGames?: {
      init: () => Promise<YandexGamesSdk>;
    };
    __KRUK_FORCE_STARTUP_ERROR__?: boolean;
    __KRUK_TEST_API__?: {
      completeLevel?: () => void;
      failLevel?: () => void;
      getGameplayDebug?: () => {
        hookActive: boolean;
        hookTargetId?: string;
        playerY: number;
        playerX: number;
        cameraZoom: number;
        width: number;
        height: number;
        elapsedSeconds: number;
        collectedCoins: number;
      } | null;
      getMenuLayout?: () => {
        sloganBottom: number;
        playTop: number;
        width: number;
        height: number;
      } | null;
      getCourierLayout?: () => {
        width: number;
        height: number;
        activeKind: 'courier' | 'hook' | 'package';
        cards: Array<{
          id: string;
          left: number;
          right: number;
          top: number;
          bottom: number;
          width: number;
          height: number;
          imageBottom: number;
          titleTop: number;
          titleBottom: number;
          buttonTop: number;
          buttonBottom: number;
        }>;
      } | null;
      resetSave?: () => Promise<void>;
      grantCoins?: (amount: number) => Promise<void>;
      getSave?: () => unknown;
    };
  }

  type YandexGamesSdk = {
    environment?: {
      i18n?: {
        lang?: string;
      };
    };
    features?: {
      LoadingAPI?: {
        ready: () => void;
      };
      GameplayAPI?: {
        start: () => void;
        stop: () => void;
      };
    };
    adv?: {
      showFullscreenAdv: (callbacks?: {
        callbacks?: {
          onOpen?: () => void;
          onClose?: (wasShown: boolean) => void;
          onError?: (error: unknown) => void;
          onOffline?: () => void;
        };
      }) => Promise<void> | void;
    };
    getPlayer?: (options?: { scopes?: boolean }) => Promise<YandexGamesPlayer>;
  };

  type YandexGamesPlayer = {
    getData?: (keys?: string[]) => Promise<Record<string, unknown>>;
    setData?: (data: Record<string, unknown>, flush?: boolean) => Promise<void>;
  };
}
