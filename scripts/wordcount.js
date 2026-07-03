'use strict';

/**
 * 覆盖 Fluid 主题默认的 wordcount / min2read / wordtotal helper
 *
 * 问题：Fluid 原始实现用 stripHTML(post.content).length 统计字数，
 *   不排除 <style> 块（CSS）、<script> 块、HTML 注释和代码块，
 *   导致含大量内联 CSS / 代码的文章字数严重虚高，阅读时长失真。
 *
 * 修复：
 *   1. 排除 <style> / <script> / HTML 注释
 *   2. 代码块（<figure class="highlight"> / <pre>）单独统计
 *   3. 正文与代码使用不同阅读速度
 *
 * 实现方式：用 before_generate 过滤器在所有脚本加载后覆盖 helper.store，
 *   确保覆盖 Fluid 主题的实现（主题脚本可能在项目脚本之后加载）。
 *
 * 阅读速度参考：
 *   - 中文技术文章正文：约 300 字/分钟
 *   - 代码：约 200 字符/分钟（含理解时间）
 */

const { stripHTML } = require('hexo-util');

const PROSE_WPM = 300; // 正文字/分钟
const CODE_CPM = 200;  // 代码字符/分钟

/**
 * 分析文章内容，分离正文与代码
 */
const analyzeContent = (post) => {
  if (post._wordcountAnalyzed) {
    return post._wordcountAnalyzed;
  }

  let html = post.origin || post.content || '';

  // 1. 移除 <style> 块（CSS 不应计入字数）
  html = html.replace(/<style[\s\S]*?<\/style>/gi, '');

  // 2. 移除 <script> 块
  html = html.replace(/<script[\s\S]*?<\/script>/gi, '');

  // 3. 移除 HTML 注释
  html = html.replace(/<!--[\s\S]*?-->/g, '');

  // 4. 提取并移除代码块，单独统计字符数
  let codeCharCount = 0;

  // Hexo highlight 渲染为 <figure class="highlight lang">
  html = html.replace(
    /<figure[^>]*class="[^"]*highlight[^"]*"[^>]*>[\s\S]*?<\/figure>/gi,
    (match) => {
      codeCharCount += stripHTML(match).replace(/[\s\r\n]/g, '').length;
      return '';
    }
  );

  // 独立的 <pre> 块（原生 HTML 的 <pre>，非 highlight 形式）
  html = html.replace(/<pre[^>]*>[\s\S]*?<\/pre>/gi, (match) => {
    codeCharCount += stripHTML(match).replace(/[\s\r\n]/g, '').length;
    return '';
  });

  // 5. 统计正文字数（去掉 HTML 标签和空白后的纯文本字符数）
  const proseCount = stripHTML(html).replace(/[\s\r\n]/g, '').length;

  const result = { proseCount, codeCharCount };
  post._wordcountAnalyzed = result;
  return result;
};

const symbolsCount = (count) => {
  if (count > 9999) {
    return Math.round(count / 1000) + 'k';
  } else if (count > 999) {
    return (Math.round(count / 100) / 10) + 'k';
  }
  return count;
};

// 用 before_generate 过滤器确保在 Fluid 主题脚本之后覆盖
hexo.extend.filter.register('before_generate', () => {
  hexo.extend.helper.store.wordcount = (post) => {
    return symbolsCount(analyzeContent(post).proseCount);
  };

  hexo.extend.helper.store.min2read = (post) => {
    const { proseCount, codeCharCount } = analyzeContent(post);
    return Math.floor(proseCount / PROSE_WPM + codeCharCount / CODE_CPM) + 1;
  };

  hexo.extend.helper.store.wordtotal = (site) => {
    let count = 0;
    site.posts.forEach((post) => {
      count += analyzeContent(post).proseCount;
    });
    return symbolsCount(count);
  };

  hexo.log.info('[wordcount] helper 已覆盖');
});
