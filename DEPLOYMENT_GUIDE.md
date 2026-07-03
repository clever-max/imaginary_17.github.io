# Imaginary_17 博客部署与评论系统方案比较分析

> 项目类型：Hexo 7.3.0 静态博客（Fluid 主题）
> 当前状态：部署于 GitHub Pages，评论使用 Waline（Vercel 后端）

---

## 一、当前架构问题

| 组件 | 现状 | 中国大陆可用性 |
|------|------|:---:|
| 博客托管 | GitHub Pages (`clever-max.github.io`) | 偶发性访问缓慢、间歇性阻断 |
| 评论后端 | Waline on Vercel (`*.vercel.app`) | Vercel 默认域名已被屏蔽 |
| CDN 资源 | jsDelivr (`cdn.jsdelivr.net`) | 不稳定，证书曾被盗用过 |

三个组件均有中国大陆访问障碍，需整体优化。

---

## 二、托管方案比较

### 2.1 方案总览

| 方案 | 年费（约） | 国内访问速度 | 备案要求 | 运维难度 | 推荐度 |
|------|:---:|:---:|:---:|:---:|:---:|
| **A. Cloudflare Pages** | ¥0 | ★★★☆ | 不需要 | 低 | ★★★★★ |
| **B. 腾讯云 COS + CDN** | ¥0~30 | ★★★★★ | 需要 | 中 | ★★★★★ |
| **C. 阿里云/腾讯云轻量服务器** | ¥68~200 | ★★★★★ | 需要 | 中 | ★★★★ |
| **D. 搬瓦工 VPS** | ¥350+ | ★★★ | 不需要 | 高 | ★★★ |
| **E. GitHub Pages（现方案）** | ¥0 | ★★ | 不需要 | 低 | ★★ |
| **F. Gitee Pages** | ¥0 | ★★★★★ | 实名认证 | 低 | ★★★ |

### 2.2 各方案详析

#### 方案 A：Cloudflare Pages（推荐 · 零成本）

```
费用：¥0
条件：域名的 NS 记录已接入 Cloudflare
```

- Cloudflare 在中国大陆有节点，通过合作伙伴（京东云）提供 CDN 加速
- 天然 HTTPS，全球 CDN，不限流量/请求数
- 支持 `hexo generate` 后直接上传，或通过 GitHub 集成自动部署
- 不用备案，合规性无问题（服务器在境外）
- **建议搭配自定义域名**使其走 Cloudflare 中国优化线路

```
部署方式：
1. 将网站代码推送到 GitHub 仓库
2. Cloudflare Dashboard → Workers & Pages → 绑定 GitHub 仓库
3. 构建命令: npm run build
4. 输出目录: public
```

#### 方案 B：腾讯云 COS 静态网站托管 + CDN（推荐 · 极低成本）

```
费用：COS 存储 ¥0.01/GB，CDN 流量 ¥0.20/GB
     小博客月流量 < 10GB 时 ≈ ¥2/月 ≈ ¥24/年
前提：域名已完成 ICP 备案
```

- 国内访问速度最快，延迟 < 50ms
- 可配合 CDN 全站加速
- 需提前在腾讯云完成域名 ICP 备案（约 20 个工作日）
- 支持命令行工具 `coscli` 一键部署

#### 方案 C：国内轻量应用服务器

```
腾讯云/阿里云轻量应用服务器（2核2G/50GB/300GB月流量）
年费：新用户 ¥68~150，老用户 ¥200~400
前提：域名已完成 ICP 备案
```

- 自由度最高，可同时部署博客 + 评论后端 + 其他服务
- 一键安装宝塔面板或直接 Nginx
- 适合当有一台服务器做多用途时选择

#### 方案 D：搬瓦工等海外 VPS

```
搬瓦工最便宜套餐 CN2 GT ≈ $49.99/年（≈ ¥360）
条件：无需备案（服务器在境外）
```

- 优点：无需备案，部署自由
- 缺点：美西延迟 150~200ms，晚高峰可能有波动；需自行维护服务器安全
- **纯静态博客用 VPS 杀鸡用牛刀**，除非你还要部署其他后端服务

#### 方案 E：Gitee Pages

```
费用：¥0
条件：Gitee 账号实名认证
```

- 国内访问极快
- 缺点：绑定自定义域名需付费（¥99/年）；免费版有广告/限制；Gitee Pages 审核机制可能导致更新延迟
- 已不如以前受欢迎

### 2.3 托管方案推荐排名

```
小型博客（月 PV < 1万）：
  首选：方案 A（Cloudflare Pages）—— 零成本、免备案、自动部署
  次选：方案 B（腾讯云 COS）  —— 国内最快、成本极低

中型博客或需跑后端：
  首选：方案 C（国内轻量服务器）—— 一台机器搞定所有
```

---

## 三、评论系统比较

当前评论方案 **Waline on Vercel** 默认域名 `*.vercel.app` 被墙，需更换。

### 3.1 Hexo-Fluid 支持的评论系统

| 系统 | 类型 | 国内可用性 | 数据存储 | 免费方案 | 推荐度 |
|------|------|:---:|------|------|:---:|
| **Waline** | 自部署/Serverless | ★★★★ | 多种数据库 | 有 | ★★★★★ |
| **Twikoo** | 自部署/Serverless | ★★★★ | MongoDB | 有 | ★★★★★ |
| **Artalk** | 自建 | ★★★★★ | SQLite/MySQL | 自有服务器 | ★★★★ |
| **畅言** | SaaS | ★★★★★ | 搜狐云 | 免费但有广告 | ★★★ |
| **Valine** | LeanCloud | ★★★ | LeanCloud | 开发版免费 | ★★★ |
| **Gitalk** | GitHub Issues | ★★ | GitHub API | 免费 | ★★ |
| **Giscus** | GitHub Discussions | ★★ | GitHub API | 免费 | ★★ |
| **来必力(Livere)** | SaaS(韩国) | ★★★ | 来必力云 | 免费 | ★★★ |
| **Disqus** | SaaS(美国) | ✗ | Disqus 云 | 免费 | ✗ |

### 3.2 重点方案分析

#### Waline（首选保留，更换部署方式）

当前你已使用 Waline，切换到更好的部署方式即可：

```
方案 A：部署到腾讯云 CloudBase（国内免费额度）
  - 每月 5GB 存储 + 25万次调用 免费
  - 国内访问极快，免备案（使用腾讯云默认域名）
  - Waline 官方推荐，有详细文档
  年费：¥0~10

方案 B：部署到 Cloudflare Workers + D1
  - 10万次/天请求免费
  - 全球可用，Cloudflare 中国节点可访问
  年费：¥0

方案 C：部署到自有 VPS/轻量服务器
  - 与博客同机部署
  - 使用 Docker 一行命令启动
  年费：¥0（已有服务器时）
```

**结论：Waline 无需更换，只需把后端从 Vercel 迁移到腾讯云 CloudBase 或 Cloudflare Workers。**

#### Twikoo（Waline 的备选）

- 与 Waline 功能相近，同样支持腾讯云 CloudBase 免费部署
- 如果你觉得 Waline 不好用，可以无缝切换
- Hexo-Fluid 直接支持

### 3.3 评论方案推荐排名

```
已有 VPS/服务器：
  首选：Artalk —— 自建，数据完全掌控，不依赖第三方

无服务器：
  首选：Waline + 腾讯云 CloudBase —— 免费、国内快、你已有经验
  次选：Twikoo + 腾讯云 CloudBase —— 功能类似，备选
```

---

## 四、最佳组合方案推荐

### 组合一：极致省钱（年费 ¥0~50）

```
部署：  Cloudflare Pages                     ¥0
评论：  Waline → 迁移到腾讯云 CloudBase      ¥0（免费额度）
域名：  .com/.cn 域名                        ¥30~50/年
CDN：   Cloudflare 自带                      ¥0
SSL：   Cloudflare 自带                       ¥0
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
总计：  ¥30~50/年
```

- 免备案（Cloudflare Pages 节点在境外，CloudBase 用腾讯云默认域名）
- 中国大陆访问速度良好（Cloudflare 中国节点 + 腾讯云国内Serverless）
- 仅域名需要续费

### 组合二：全部走国内（年费 ¥30~150，需备案）

```
部署：  腾讯云 COS 静态托管 + CDN            ¥24~50/年
评论：  Waline → 腾讯云 CloudBase            ¥0（免费额度）
域名：  .cn 域名（备案用）                    ¥30/年
CDN+SSL：腾讯云自带                          ¥0（免费额度内）
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
总计：  ¥54~80/年
前提：  域名完成 ICP 备案（约 20 个工作日）
```

- 国内访问极致速度（全节点境内）
- 完全合规
- 成本仍然很低

### 组合三：一台服务器全搞定（年费 ¥68~200）

```
部署：  腾讯云轻量应用服务器（2核2G）        ¥68~150/年（新用户）
部署：  Nginx 托管博客 + Docker 跑 Artalk    ¥0
域名：  .cn/.com 域名                         ¥30/年
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
总计：  ¥98~180/年
前提：  域名完成 ICP 备案
```

- 自由度最高，未来可扩展其他服务
- 评论数据完全自控
- 国内延迟最低

---

## 五、备案说明

### 5.1 什么情况需要备案

| 场景 | 是否需要备案 |
|------|:---:|
| 服务器在中国大陆（阿里云/腾讯云等国内服务器） | **必须** |
| 使用中国大陆 CDN（腾讯云 CDN、阿里云 CDN） | **必须** |
| 使用海外服务器/VPS（搬瓦工、Vultr 等） | 不需要 |
| 使用 Cloudflare Pages / GitHub Pages / Netlify | 不需要 |
| 使用 Gitee Pages（免费版） | 不需要（但需实名认证） |
| 使用腾讯云 CloudBase / LeanCloud 默认域名 | 不需要 |

> 根据《互联网信息服务管理办法》，使用中国大陆服务器提供网站服务必须取得 ICP 备案号。境外服务器不受此限，但内容仍需遵守中国法律法规。

### 5.2 备案流程（如选择国内方案）

```
1. 购买域名（建议 .cn，速度快）
2. 购买国内服务器 ≥ 3个月（阿里云/腾讯云有备案服务号）
3. 在服务商备案系统提交信息
4. 服务商初审（1-2 天）
5. 管局审核（7-20 个工作日）
6. 取得 ICP 备案号，悬挂在网站底部
7. 公安备案（可选，法律要求但一般不主动查）
```

---

## 六、实施步骤（推荐组合一）

### 第一步：域名注册与 Cloudflare 接入

```bash
# 1. 在 Cloudflare 注册或转入域名
# 2. 将域名 NS 记录指向 Cloudflare
# 3. 在 DNS 设置中添加 CNAME 记录指向 Cloudflare Pages
```

### 第二步：修改 Hexo 配置

修改 `_config.yml`：

```yaml
url: https://yourdomain.com          # 改为你的域名
deploy:                               # 删除 git deploy 配置（将改用 cf pages）
  type: ''
```

### 第三步：部署到 Cloudflare Pages

```bash
# 本地执行
npm run build    # 生成 public/

# 通过 wrangler CLI 上传（或 GitHub 集成自动部署）
npx wrangler pages deploy public/ --project-name=your-project
```

### 第四步：迁移 Waline 到腾讯云 CloudBase

参考 Waline 官方文档：https://waline.js.org/guide/deploy/cloudbase.html

```bash
# 简要步骤：
# 1. 注册腾讯云，开通 CloudBase 环境
# 2. 一键部署 Waline 到 CloudBase
# 3. 获取新的 serverURL（如 https://xxx.ap-shanghai.tcb.qcloud.la）
# 4. 更新 _config.fluid.yml 中的 waline.serverURL
# 5. 迁移旧评论数据（使用 Waline 管理后台的数据导入导出功能）
```

### 第五步：验证

```bash
# 本地预览
npm run server

# 确认：
# - 所有页面正常加载
# - Waline 评论框正常显示
# - 登录与发评论功能正常
```

---

## 七、成本对比总结

```
┌─────────────────────┬──────────┬──────────┬──────────┐
│       方案          │  年费    │  备案    │  推荐度  │
├─────────────────────┼──────────┼──────────┼──────────┤
│ CF Pages + CloudBase│ ¥30~50   │  不需要  │ ★★★★★   │
│ 腾讯云 COS + CB     │ ¥54~80   │  需要    │ ★★★★    │
│ 国内轻量 + Artalk  │ ¥98~180  │  需要    │ ★★★★    │
│ 搬瓦工 VPS + Artalk │ ¥380+    │  不需要  │ ★★★     │
│ 现方案(GH+ Vercel) │ ¥30~50   │  不需要  │ ★★      │
└─────────────────────┴──────────┴──────────┴──────────┘

推荐：组合一（Cloudflare Pages + Waline on 腾讯云 CloudBase）
      年费不到 ¥50，免备案，国内访问速度可接受。
```

---

## 八、注意事项

1. **Waline 数据迁移**：从 Vercel 迁移到 CloudBase 时，先在旧 Waline 管理后台导出 JSON，再到新后台导入
2. **jsDelivr 替换**：Fluid 主题 CDN 配置中使用了 jsDelivr，建议在 `_config.fluid.yml` 中改为 `lib.baomitu.com`（国内 CDN）或 `unpkg.com`
3. **域名实名**：在中国注册的域名必须实名认证，否则会被暂停解析
4. **内容合规**：无论服务器在哪，网站内容均需遵守《网络安全法》等中国法律法规
