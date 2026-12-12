import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,

  async headers() {
    return [
      {
        // Unity wants application/wasm or it drops streaming compilation (it still boots via
        // ArrayBuffer fallback, but slower). Wildcard sources don't match public/ files here,
        // so every path is listed.
        source: "/games/ragdoll-archers/Build/d47cbbbcaabab6b66593391aec42e135.wasm.br",
        headers: [{ key: "Content-Type", value: "application/wasm" }],
      },
      {
        // Escape Road's Unity loader does NOT decompress .gz itself — CrazyGames' CDN serves
        // them with Content-Encoding so the browser decodes transparently. Without this the
        // loader tries to parse gzip bytes ("Unable to parse framework.js.gz").
        source: "/games/escape-road/Build/escape-road-crazy-games-v25072401.data.gz",
        headers: [
          { key: "X-Config-Test", value: "yes" },
          { key: "Content-Encoding", value: "gzip" },
        ],
      },
      {
        source: "/games/escape-road/Build/escape-road-crazy-games-v25072401.framework.js.gz",
        headers: [{ key: "Content-Encoding", value: "gzip" }],
      },
      {
        source: "/games/escape-road/Build/escape-road-crazy-games-v25072401.wasm.gz",
        headers: [
          { key: "Content-Encoding", value: "gzip" },
          { key: "Content-Type", value: "application/wasm" },
        ],
      },
      // Ragdoll Archers' newer loader decompresses .br itself (verified: it boots from raw
      // bytes), so its Build files deliberately get NO Content-Encoding header.
    ];
  },
};

export default nextConfig;