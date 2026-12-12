import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,

  async headers() {
    return [
      {
        // Unity wants application/wasm or it drops streaming compilation for the 21 MB
        // Ragdoll Archers build (it still works via ArrayBuffer fallback, but slower).
        source: "/games/ragdoll-archers/Build/d47cbbbcaabab6b66593391aec42e135.wasm.br",
        headers: [{ key: "Content-Type", value: "application/wasm" }],
      },
    ];
  },
};

export default nextConfig;