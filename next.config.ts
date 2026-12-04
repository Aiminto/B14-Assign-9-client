import os from "node:os"

import type { NextConfig } from "next"

/**
 * Next.js 16 blocks dev-only resources — including the HMR WebSocket — from
 * any request whose `Origin` hostname is not `localhost` (or a `*.localhost`
 * subdomain). Opening the app at `127.0.0.1:3000`, `[::1]:3000` or the LAN
 * URL `next dev` prints therefore left the browser with a dead hot-reload
 * socket (the upgrade answered 403 "Unauthorized").
 *
 * Allow every address this machine can actually be reached on, so the socket
 * connects no matter which of those hosts is used. Production ignores this
 * option entirely — it only guards the dev server.
 */
function devOrigins(): string[] {
  const hosts = new Set<string>(["127.0.0.1", "[::1]"])

  for (const addresses of Object.values(os.networkInterfaces())) {
    for (const address of addresses ?? []) {
      if (address.internal) continue
      // An `Origin` hostname keeps the brackets around IPv6 literals.
      hosts.add(address.family === "IPv6" ? `[${address.address}]` : address.address)
    }
  }

  return [...hosts]
}

const nextConfig: NextConfig = {
  allowedDevOrigins: devOrigins(),
  images: {
    remotePatterns: [
      // ImgBB-hosted uploads (service images + profile pictures)
      { protocol: "https", hostname: "i.ibb.co" },
      { protocol: "https", hostname: "**.ibb.co" },
    ],
  },
}

export default nextConfig
