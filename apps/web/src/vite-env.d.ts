/** Vite `import.meta.env` (no dependency on `vite/client` types package). */
interface ImportMetaEnv {
  readonly BASE_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
