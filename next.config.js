/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'cf.geekdo-images.com' },
      { protocol: 'https', hostname: '*.geekdo-images.com' },
      { protocol: 'https', hostname: 'placehold.co' },
    ],
    // 외부 이미지 로드 실패 시 에러 대신 빈 화면 처리 (onError 사용)
    dangerouslyAllowSVG: false,
  },
};

module.exports = nextConfig;
