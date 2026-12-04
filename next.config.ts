import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 必须加上这一行，为了 CloudBase 云托管部署
  output: 'standalone',
  
  /* 其他配置 */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
};

export default nextConfig;