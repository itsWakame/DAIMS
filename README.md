# DAIMS · 全球 AI 影像志

双击 index.html 即可本地预览。纯静态 HTML、CSS 和 JavaScript，无需安装依赖、数据库、密钥或构建步骤。

## GitHub Pages

1. 将解压后的 index.html、style.css、app.js、data.js、art 文件夹和 README.md 放在仓库根目录并提交到 main。保留目录结构和大小写。
2. 仓库 Settings → Pages → Build and deployment → Deploy from a branch，选择 main 和 / (root)，保存。
3. 部署完成后访问 Pages 提供的网址。页面使用哈希路由，支持仓库子路径和详情页刷新。

## 维护

- data.js 的 films 数组是片库。复制对象并分配新的唯一数字 id，保持原有 id 稳定。img 使用相对路径。无图片时自动生成文字封面。source 是来源，watchUrl 为可选播放地址。award 仅用于电影节条目，year 对这些作品指电影节年份。
- app.js 顶部 order 控制展示顺序，新增条目请加入 order。heroes 控制首页轮播。get 和 save 是个人记录读写入口。style.css 包含响应式样式。
- 评分、片单和短评保存在当前浏览器 localStorage 的 aims1，短评需点击保存。切换域名、浏览器或从本地文件转到线上时不会同步。当前没有账号、投稿、后台、社区统计和跨设备同步。
- 首批 20 部短片来自 [Runway AI Festival](https://aiff.runwayml.com/screening-room)，配图原始地址见 credit，另两部资料来源见各自 source。图片版权归相关方所有，未核实公开再发布许可，公开托管前请取得授权或移除 art 并清空对应 img 字段。中文简介为编辑概述，题材属编辑分类。外部观看链接可能受地区限制。


右上角可切换中英文与深浅主题，默认中文深色，设置保存在当前浏览器。locale.js 管理英文词典和按作品 ID 排列的英文简介。

## Supabase
在目标项目 SQL Editor 运行 setup.sql，初始化 22 条公开片目。重复运行跳过已有 ID。只允许前端读取已发布的片目，写入请用后台。catalog.js 通过发布密钥读取，浏览器检查 document.documentElement.dataset.catalog 可见 supabase 或 local。未建表、网络失败或首页精选不完整时回退本地数据。公开仓库的 data.js 和 setup.sql 只应包含公开资料。评分、片单与短评仍在本地。
