import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 개발 배지(N)가 좌하단 메뉴/햄버거를 가리지 않도록 우상단으로 이동
  devIndicators: { position: "top-right" },
};

export default nextConfig;
