# 学员 AIGC 作品档案馆

<p align="center">
  <img src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white" alt="React 18" />
  <img src="https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white" alt="Express" />
  <img src="https://img.shields.io/badge/SQLite-3-003B57?logo=sqlite&logoColor=white" alt="SQLite" />
  <img src="https://img.shields.io/badge/Tailwind%20CSS-3-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
</p>

<p align="center">
  <b>一个专为 AIGC 教育培训机构设计的学员作品展示与管理系统</b>
</p>

---

## 项目简介

**学员 AIGC 作品档案馆** 是一个面向 AIGC（人工智能生成内容）教育培训场景的全栈 Web 应用。系统帮助培训机构统一管理学员的 AI 绘画、AI 视频等创作作品，支持作品分类浏览、展厅策展、数据统计、海报分享等功能。

前端采用 React 18 + TypeScript + Vite + Tailwind CSS 构建，提供流畅的响应式体验；后端使用 Express + better-sqlite3 提供 RESTful API，数据持久化采用 SQLite 本地文件数据库，部署简单零依赖。

---

## 功能特性

### 前台展示
- **作品展厅**：瀑布流/网格布局展示学员作品，支持按班期、作者、类型筛选
- **展厅策展**：自定义主题展厅，将多个作品组合成专题展示
- **作品详情**：大图预览、作品信息、浏览量统计、点赞收藏
- **海报分享**：一键生成精美分享海报，含作品图、二维码、机构信息
- **响应式设计**：完美适配桌面端和移动端

### 后台管理
- **仪表盘**：作品统计、浏览趋势、热门作品排行
- **作品管理**：增删改查、批量导入（Excel）、图片/视频上传
- **作者管理**：学员信息管理、班期关联
- **班期管理**：培训班级创建与管理
- **展厅管理**：主题展厅创建与作品关联
- **系统设置**：网站 Logo、标题、主题、底部信息、海报配置
- **管理员设置**：密码修改、登录日志查看

### 高级功能
- **水印系统**：上传作品自动添加机构水印
- **浏览统计**：记录每部作品浏览量，支持趋势分析
- **海报配置**：自定义海报主副标题、展示字段
- **数据导入**：通过 Excel 批量导入学员和作品数据

---

## 技术栈

### 前端
| 技术 | 版本 | 用途 |
|------|------|------|
| React | 18.3 | UI 框架 |
| TypeScript | 5.8 | 类型安全 |
| Vite | 6.4 | 构建工具 |
| Tailwind CSS | 3.4 | 原子化 CSS |
| React Router | 7.3 | 路由管理 |
| Zustand | 5.0 | 状态管理 |
| Lucide React | 0.511 | 图标库 |

### 后端
| 技术 | 版本 | 用途 |
|------|------|------|
| Express | 4.21 | Web 框架 |
| TypeScript | 5.8 | 类型安全 |
| better-sqlite3 | 12.10 | SQLite 数据库 |
| bcryptjs | 3.0 | 密码加密 |
| jsonwebtoken | 9.0 | JWT 认证 |
| multer | 2.1 | 文件上传 |
| sharp | 0.34 | 图片处理 |
| qrcode | 1.5 | 二维码生成 |
| xlsx | 0.18 | Excel 解析 |

---

## 快速开始

### 环境要求
- Node.js >= 18
- npm >= 9

### 本地开发

```bash
# 1. 克隆仓库
git clone https://github.com/polikm/aigc-gallery.git
cd aigc-gallery

# 2. 安装依赖
npm install

# 3. 启动开发服务器（同时启动前后端）
npm run dev
```

开发服务器启动后：
- 前端：`http://localhost:3456`
- 后端 API：`http://localhost:3457`
- 默认管理员账号：`admin` / `123456`

### 生产构建

```bash
# 构建前端
npm run build

# 构建输出在 dist/ 目录，可部署到任意静态服务器
```

---

## 一键部署

### 方式一：Docker 部署（推荐）

```bash
# 1. 构建镜像
docker build -t aigc-gallery .

# 2. 运行容器
docker run -d \
  -p 3456:3456 \
  -p 3457:3457 \
  -v $(pwd)/data:/app/data \
  -v $(pwd)/public/uploads:/app/public/uploads \
  --name aigc-gallery \
  aigc-gallery
```

### 方式二：Docker Compose 部署

```bash
# 1. 启动服务
docker-compose up -d

# 2. 查看日志
docker-compose logs -f

# 3. 停止服务
docker-compose down
```

### 方式三：Vercel + Railway 分离部署

**前端部署到 Vercel：**
1. 将代码推送到 GitHub
2. 在 Vercel 导入项目，构建命令：`npm run build`，输出目录：`dist`
3. 配置环境变量 `VITE_API_URL` 指向后端地址

**后端部署到 Railway/Render：**
1. 在 Railway 创建新项目，连接 GitHub 仓库
2. 设置启动命令：`npm run server:dev`
3. 添加环境变量：
   - `PORT=3457`
   - `JWT_SECRET=your-secret-key`
   - `NODE_ENV=production`

---

## 项目结构

```
aigc-gallery/
├── src/                          # 前端源码
│   ├── components/               # 公共组件（Navbar、Footer、Hero 等）
│   ├── pages/                    # 页面组件
│   │   ├── admin/                # 后台管理页面
│   │   │   ├── Dashboard.tsx     # 仪表盘
│   │   │   ├── Works.tsx         # 作品管理
│   │   │   ├── Authors.tsx       # 作者管理
│   │   │   ├── Batches.tsx       # 班期管理
│   │   │   ├── Galleries.tsx     # 展厅管理
│   │   │   └── Settings.tsx      # 系统设置
│   │   ├── Home.tsx              # 首页
│   │   ├── WorksList.tsx         # 作品列表
│   │   ├── WorkDetail.tsx        # 作品详情
│   │   ├── GalleriesList.tsx     # 展厅列表
│   │   └── Login.tsx             # 登录页
│   ├── utils/                    # 工具函数
│   ├── App.tsx                   # 路由配置
│   └── main.tsx                  # 前端入口
├── api/                          # 后端源码
│   ├── routes/                   # API 路由
│   │   ├── auth.ts               # 认证路由
│   │   ├── works.ts              # 作品路由
│   │   ├── authors.ts            # 作者路由
│   │   ├── batches.ts            # 班期路由
│   │   ├── galleries.ts          # 展厅路由
│   │   ├── stats.ts              # 统计路由
│   │   └── siteSettings.ts       # 设置路由
│   ├── services/                 # 业务逻辑层
│   ├── db.ts                     # 数据库配置与初始化
│   └── index.ts                  # 后端入口
├── public/                       # 静态资源
│   └── uploads/                  # 上传文件目录
├── data/                         # SQLite 数据库（运行时生成）
├── dist/                         # 前端构建输出
├── package.json
├── vite.config.ts
├── tsconfig.json
├── Dockerfile
├── docker-compose.yml
├── start-server.bat              # Windows 后端启动脚本
└── start-client.bat              # Windows 前端启动脚本
```

---

## API 概览

| 接口 | 方法 | 说明 |
|------|------|------|
| `/api/auth/login` | POST | 管理员登录 |
| `/api/auth/change-password` | POST | 修改密码 |
| `/api/auth/login-logs` | GET | 登录日志 |
| `/api/works` | GET/POST | 作品列表/创建 |
| `/api/works/:id` | GET/PUT/DELETE | 作品详情/更新/删除 |
| `/api/works/:id/poster` | GET | 生成分享海报 |
| `/api/authors` | GET/POST | 作者列表/创建 |
| `/api/batches` | GET/POST | 班期列表/创建 |
| `/api/galleries` | GET/POST | 展厅列表/创建 |
| `/api/stats` | GET | 统计数据 |
| `/api/stats/views` | GET | 浏览量统计 |
| `/api/settings` | GET/POST | 系统设置 |

---

## 版本历史

| 版本 | 日期 | 更新内容 |
|------|------|----------|
| V1 | 2025-05 | 基础作品展示与管理 |
| V2 | 2025-05 | 展厅策展功能 |
| V3 | 2025-05 | 浏览统计与海报分享 |
| V4 | 2025-05 | 水印系统与批量导入 |
| V5 | 2025-05 | 系统设置与主题切换 |
| V6 | 2025-05 | 移动端适配优化 |
| V7 | 2025-05 | 仪表盘与数据可视化 |
| V8 | 2025-05 | 海报清晰度优化与布局调整 |
| V9 | 2025-05 | 管理员设置、登录日志、密码修改 |
| V10 | 2025-05 | 海报设置、首页统计改版、手机端标题显示 |

---

## 许可证

[MIT](LICENSE)

---

<p align="center">
  Made with ❤️ for AIGC Education
</p>
