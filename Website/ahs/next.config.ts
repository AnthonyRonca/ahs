import type { NextConfig } from "next";

const config: NextConfig = {
  async redirects() {
    return [{ source: "/get-joses-take", destination: "/get-started", permanent: true }];
  },
  devIndicators: false,
  poweredByHeader: false,
};
export default config;
