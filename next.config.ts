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
        source: "/games/ragdoll-archers/Build/d47cbbbcaabab6b66593391aec42e135.wasm.bin",
        headers: [{ key: "Content-Type", value: "application/wasm" }],
      },
      {
        // Escape Road's Unity loader does NOT decompress .gz itself — CrazyGames' CDN serves
        // them with Content-Encoding so the browser decodes transparently. Without this the
        // loader tries to parse gzip bytes ("Unable to parse framework.js.gz").
        source: "/games/escape-road/Build/escape-road-crazy-games-v25072401.data.gz",
        headers: [{ key: "Content-Encoding", value: "gzip" }],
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
      {
        // Snow Rider 3D's loader (v5.0.6) also relies on browser-side decoding — its own error
        // strings demand Content-Encoding: br. Same pattern as Escape Road's .gz.
        source: "/games/snow-rider-3d/Build/snow-rider-3d_cg_v5_0_6_6.data.br",
        headers: [{ key: "Content-Encoding", value: "br" }],
      },
      {
        source: "/games/snow-rider-3d/Build/snow-rider-3d_cg_v5_0_6_6.framework.js.br",
        headers: [{ key: "Content-Encoding", value: "br" }],
      },
      {
        source: "/games/snow-rider-3d/Build/snow-rider-3d_cg_v5_0_6_6.wasm.br",
        headers: [
          { key: "Content-Encoding", value: "br" },
          { key: "Content-Type", value: "application/wasm" },
        ],
      },
      // Ragdoll Archers' loader (build 42) decompresses brotli itself, so its .bin Build files
      // deliberately get NO Content-Encoding header. Vercel only auto-encodes names ending in .br.
    ];
  },
};

export default nextConfig;