/// <reference types="vite/client" />

interface Window {
  __TAURI__?: {
    window: {
      getCurrent: () => {
        minimize: () => Promise<void>;
        toggleMaximize: () => Promise<void>;
        close: () => Promise<void>;
      };
    };
  };
}
