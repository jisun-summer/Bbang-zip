/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string;
  readonly VITE_SUPABASE_ANON_KEY: string;
  readonly VITE_KAKAO_JS_KEY: string;
  readonly VITE_NAVER_MAPS_CLIENT_ID: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
