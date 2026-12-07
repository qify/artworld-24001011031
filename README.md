<!--
姓名：齐方圆 | 学号：24001011031 | 时间：2026-11-19 | 大模型：Trae 专有大模型
-->

# 画世界 · 网页设计课程作业

- **学号：** 24001011031
- **姓名：** 齐方圆
- **项目类别：** 模仿 + 自选
- **GitHub 仓库：** https://github.com/qify/artworld-24001011031

## 项目简介

以绘画社区「画世界」为主题的课程作业项目，采用前后端分离架构：前端使用原生 HTML / CSS / JavaScript（移动端 480px 复刻 5 个主页面），后端使用 Node.js + Express，数据库使用 MySQL；并接入大模型实现 AI 陪画助手、绘画知识库（RAG）、作品识别与语音提问。

## 目录结构

```
vibe coding/
├── frontend/              # 前端（原生 HTML/CSS/JS）
│   ├── index.html         # 首页
│   ├── css/               # 样式
│   ├── js/                # 脚本
│   ├── fonts/             # iconfont 图标文件
│   └── images/            # 图片资源
├── backend/               # 后端（Node.js + Express + MySQL）
│   ├── app.js             # 服务入口（端口 8031）
│   ├── controllers/       # 控制器
│   ├── models/            # 数据模型
│   ├── routes/            # 路由
│   ├── middleware/        # 登录与管理员鉴权
│   ├── utils/             # token、密码哈希、知识库解析
│   ├── .env               # 数据库凭据（不提交）
│   ├── qfy_interface.md   # 接口变更记录
│   └── qfy_database.md    # 数据库变更记录
├── AGENTS.md              # 项目开发规范
├── qifangyuan_prompt.md   # 开发指令记录
└── README.md
```

## 快速开始

### 演示账号

| 账号 | 密码 | 角色 | 说明 |
|---|---|---|---|
| admin | 123456 | 管理员 | 登录后进入 `admin.html` 后台管理 |
| qingwu | 123456 | 普通用户 | 登录后返回个人中心 |

### 1. 安装后端依赖

```bash
cd backend
npm config set registry https://registry.npmmirror.com
npm install
```

### 2. 配置数据库

编辑 `backend/.env`，确认数据库凭据（默认 root / 123456），并在 MySQL 中创建对应的数据库（库名见 .env 的 DB_NAME）。

### 3. 启动服务

```bash
cd backend
npm start
```

启动后访问：<http://localhost:8031>

健康检查接口：<http://localhost:8031/api/health>

## 功能清单

| 页面 | 地址 | 说明 |
|---|---|---|
| 欢迎页 | `/welcome.html` | 启动图整屏展示，3 秒后自动进入首页 |
| 画世界首页 | `/` 或 `/index.html` | 推荐 / 关注 / 订阅动态流，数据来自作品表 |
| 画世界发现 | `/art-feed.html` | 分类 Tab + Banner + 双列瀑布流作品 |
| 课程页面入口 | `/portal.html` | 全部页面入口（由首页页脚进入） |
| 兼容跳转 | `/art-index.html` | 自动跳转 index.html |
| 活动挑战 | `/art-challenge.html` | 活动 Banner、挑战话题与创作入口 |
| 消息 | `/art-message.html` | 消息分类列表，可进入在线客服聊天 |
| 我的 | `/art-profile.html` | 个人主页、数据统计与 AI 能力入口 |
| 搜索 | `/art-search.html` | 按标题/作者/分类检索作品（调用搜索接口） |
| 作品详情 | `/art-detail.html?id=21` | URL 传参按 id 加载，收藏状态存 localStorage |
| 登录 | `/login.html` | 表单校验、token 登录态保持 |
| 注册 | `/register.html` | 用户名唯一性校验、密码加密存储 |
| 后台管理 | `/admin.html` | 作品/资讯/用户三实体 CRUD、搜索分页、仪表盘图表 |
| 数据库连接 | `/database.html` | 输入用户名密码测试 MySQL 连接 |
| 画世界资讯 | `/news.html` | 数据库资讯列表 + 接口链接 |
| 作品图鉴 | `/gallery.html` | 作品卡片列表（图片地址存库） |
| AI 陪画助手 | `/ai-chat.html` | 多轮对话、会话持久化、流式输出、上下文压缩、Markdown 渲染 |
| 在线客服 | `/customer-service.html` | 画世界客服人设（账号/投稿/版权/会员/活动），硅基流动与七牛热切换 |
| 绘画知识库 | `/knowledge.html` | 文件上传解析、切块向量化、RAG 检索问答 |
| 作品识别 | `/vision.html` | 上传图片，视觉模型输出描述 |
| 语音提问 | `/asr.html` | 上传音频或现场录音转文字 |
| LLM 实践展示 | `/llm-practice.html` | 四项 AI 能力的操作痕迹与现场演示 |

### 接口清单（前台数据接口）

| 接口 | 方法 | 说明 |
|---|---|---|
| `/api/news/list?page=1&size=5` | GET | 资讯分页列表 |
| `/api/news/detail?id=21` | GET | 资讯详情 |
| `/api/news/search?kw=笔刷` | GET | 资讯搜索 |
| `/api/gallery/list?page=1&size=8` | GET | 作品分页列表 |
| `/api/gallery/detail?id=21` | GET | 作品详情 + 同分类推荐 |
| `/api/gallery/search?kw=银蓝` | GET | 作品搜索 |
| `/api/user/register` / `/api/user/login` | POST | 注册 / 登录（返回 token） |
| `/api/admin/stat/overview` | GET | 后台仪表盘统计（需管理员 token） |

### AI 聊天（本实验选题：基础 AI 聊天 + RAG）

- 会话管理：新建、切换、重命名、删除，历史消息从 MySQL 回放
- 多轮上下文：每轮携带最近 12 条原文；更早消息由模型压缩为摘要写入会话表（Token 预算控制）
- 流式输出：`SSE` 逐字返回，页面支持「停止」中断
- 提示词工程：system 中固定角色、任务、约束与 Markdown 输出格式
- 控制台留证：后端打印发送给模型的完整 messages 与模型返回内容；前端打印请求与流式事件

## 环境要求

- Node.js 24 及以上（使用内置 fetch）
- MySQL 8.0
- 浏览器：Chrome / Edge（语音识别需麦克风权限）

## 配置项（backend/.env）

| 变量 | 说明 |
|---|---|
| `DB_USER` / `DB_PASSWORD` / `DB_HOST` / `DB_NAME` | MySQL 连接信息 |
| `AUTH_SECRET` | 登录 token 的 HMAC 签名密钥 |
| `SILICONFLOW_API_KEY` / `SILICONFLOW_BASE_URL` / `SILICONFLOW_MODEL` | 硅基流动文本模型 |
| `VISION_MODEL` | 图像识别模型 |
| `QINIU_API_KEY` / `QINIU_BASE_URL` / `QINIU_MODEL` | 七牛文本模型（在线客服切换） |
| `QINIU_ASR_MODEL` | 七牛语音识别模型 |

> `.env` 已加入 `.gitignore`，不会提交到仓库；新机器需自行创建并填写。

## 数据库恢复

新建数据库后，按 `backend/qfy_database.md` 中的 SQL 顺序执行即可重建全部表与测试数据；知识库向量数据需在 `knowledge.html` 重新上传 `backend/seed_kb/` 下的样例文件生成。

## 开发规范

详见项目根目录 [AGENTS.md](./AGENTS.md)。所有 CSS 类名、JS 变量/函数名、数据库表名均以 `qfy_` 开头；接口统一返回 `{ "code": 0, "msg": "...", "data": {...} }` 格式。
