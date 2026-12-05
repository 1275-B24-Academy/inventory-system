/// <reference types="vite/client" />

interface ImportMetaEnv {
  // URL gốc của API khi client và server khác domain. Không đặt thì gọi /api cùng domain.
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
