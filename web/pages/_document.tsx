/**
 * Next.js 文档配置
 * 
 * 本文件用于自定义 HTML 文档结构，包括：
 * - <html> 标签属性
 * - <head> 中的元数据
 * - <body> 标签属性
 */

import { Html, Head, Main, NextScript } from 'next/document';

export default function Document() {
  return (
    <Html lang="zh-CN">
      <Head>
        {/* 网站图标 */}
        <link rel="icon" href="/favicon.ico" />
        
        {/* 网站描述（SEO） */}
        <meta name="description" content="OmicsDB - 多组学数据集整理平台，整理已发表文献中的多组学数据集，支持检索、筛选与分享" />
        
        {/* Open Graph 元数据（社交分享） */}
        <meta property="og:title" content="OmicsDB - 多组学数据集整理平台" />
        <meta property="og:description" content="OmicsDB - 整理已发表文献中的多组学数据集，支持检索、筛选与分享" />
        <meta property="og:type" content="website" />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
