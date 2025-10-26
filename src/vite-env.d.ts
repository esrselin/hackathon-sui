/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUINOVA_PACKAGE_ID: string
  // more env variables...
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
