/** @type {import('next').NextConfig} */
const nextConfig = {
  // 启用静态导出（用于 GitHub Pages 部署）
  output: 'export',
  
  // 图片优化配置（静态导出时需要禁用）
  images: {
    unoptimized: true,
  },
  
  // 基础路径（如果部署到子路径，如 /omicsdb/）
  // basePath: '/omicsdb',
  
  // 严格模式
  reactStrictMode: true,
};

module.exports = nextConfig;
