# DAIMS

静态前端使用 GitHub Pages，账号和社区数据使用 Supabase。本项目现有片库已运行 setup.sql，只需在 Supabase SQL Editor 执行 social.sql。新建空项目先执行 setup.sql，再执行 social.sql。两者均可重复执行。将最新 JS、CSS 和 HTML 一同发布，SQL 文件不会被浏览器自动执行。

## 管理员

在 Authentication → Users 检查指定站长邮箱。若还没有账号，使用 Add user → Create new user，设置初始密码，仅对本人拥有的邮箱手动确认。已有账号直接验证邮箱或重设密码。迁移依据已确认的邮箱摘要检查权限，普通用户无法通过编辑个人资料提权。不要将密码、数据库连接串或服务密钥提交到仓库。

登录后打开个人主页即可修改密码、添加作品、管理作品。下架会将 published 设为 false，公开片库不再显示。可在 Table Editor 恢复。管理员可在作品页删除评论，删除评论也会清除其投票。

## 规则

个人资料、关注关系、评分历史、评论和讨论公开。旧的本地文字记录不会自动发布。每个账号对每部作品有一条可编辑的评论，发布前需要评分并选择剧透状态。已有评论时，需先删除评论再取消评分。每人对他人每条评论可投一票，再点取消，反向改票。最热按票数总和降序，同票按时间倒序。全站讨论和作品讨论独立，进入话题后可回复。

## 投稿与邮箱验证

已安装 social.sql 的项目，在 Supabase SQL Editor 执行 moderation.sql。新项目按 setup.sql → social.sql → moderation.sql 的顺序执行。投稿入口在顶栏，自己的记录在个人主页 → 我的投稿，管理员在个人主页 → 管理投稿（#moderate）处理待审内容。

在 Supabase Authentication → Email Templates → Confirm signup 中，将正文替换为 confirm-signup.html 的全部内容，保留 Confirm email。URL Configuration 的 Site URL 和 Redirect URLs 均使用 https://itswakame.github.io/DAIMS/ 。用户点击邮件中的链接完成验证。未验证的用户可在登录后请求重发链接。公开注册需配置可对外发信的 SMTP。

## 作品来源复核

部署新版前端后，在已安装 social.sql 的 Supabase 项目运行 source-review.sql。该脚本限制公开查询，保留现有上下架状态和评分。仅管理员在“管理作品”中可复核存疑条目。公开目录依赖实时数据库，连接失败时不回退到初始化数据。

核对正片的片头片尾署名、原作者发布记录、制作说明及授权关系。抖音和红果的原作页可填写在来源栏。只有原作者或获授权方在 B 站、YouTube 发布的正片才填写播放地址，剧集填写第一集。其他平台的作品留空。封面应单独确认使用许可，不能根据视频上架或原创标签推断封面可自由使用。作品或发布账号存在争议时保留在待核实区。

本轮片单中，电影节作品按 Runway 官方放映室的署名和播放记录核对，独立投稿按作者制作说明和跨平台记录筛选。署名核对不等于获得转载许可。本站不得重新上传正片。
