# 🫧 CLASH 生态瓶 · 撞色生命

一个**自演化**的撞色生命玩具：你滴下几团颜色，它们会自己游动、融合、分裂、捕食、突变，长出一代代独一无二的呆萌小生物。基于「简单规则 → 无限复杂」的生态模拟，越看越上头，永远不重复。

> 美术风格：新粗野主义（Neo-Brutalism）—— 粗黑描边、硬阴影、大胆撞色 + 手绘感小插画。

---

## ✨ 特性

- 🧬 **基因组随机**：形状 / 眼睛数量 / 表情 / 肢体 / 配饰 / 颜色角色 / 明度抖动 多维度组合，**组合空间天文级**，每次都不同
- 🌊 **自演化生态**：游走（流场噪声）、同色融合、能量分裂（有丝分裂）、捕食、突变、能量衰亡——一套活的系统
- 🎨 **10 套撞色主题** + 亮 / 暗双主题一键切换
- 🖱 **实时交互**：滴一滴 / 喂食 / 戳一下 / 收养
- 🎛 **参数调控**：温度、聚散、繁衍速率、自动投喂
- 💾 **自动存档**：每 3 秒保存生态缸到本地，关掉再开接着活
- 🫴 **收养册**：把喜欢的小生命抓进去收藏，可放生回缸
- 📸 **导出 PNG**：一键保存当前画面
- 🌞 **每日种子**：同一天全世界看到相同开局，演化后各不相同

---

## 🛠 技术栈

| 能力 | 选型 |
|------|------|
| 构建 | [Vite](https://vitejs.dev/) 6 |
| 框架 | React 19 + TypeScript |
| 样式 | Tailwind CSS v4（含自定义新粗野主题） |
| 渲染 | Canvas 2D（自研渲染器） |
| 模拟 | 纯 TS 引擎（无依赖） |

---

## 🚀 本地运行

```bash
# 1. 安装依赖
npm install

# 2. 启动开发服务器（热更新）
npm run dev

# 3. 构建生产版本（输出到 dist/）
npm run build

# 4. 本地预览生产构建
npm run preview
```

> 开发服务器默认地址：`http://localhost:5173`
> 打开即用，无需任何后端。

---

## 📁 项目结构

```
clash-ecosystem/
├─ index.html
├─ vite.config.ts
├─ package.json
└─ src/
   ├─ main.tsx                 # 入口
   ├─ App.tsx                  # 页面布局
   ├─ index.css                # 主题变量 + 新粗野样式
   ├─ engine/                  # 模拟内核（无 React 依赖）
   │  ├─ types.ts              # Cell / Genome / Palette 等类型
   │  ├─ rng.ts                # 种子随机（mulberry32）
   │  ├─ noise.ts              # 流场噪声
   │  ├─ palettes.ts           # 10 套撞色主题 + 颜色工具
   │  └─ Ecosystem.ts          # 演化主循环（融合/分裂/捕食/突变…）
   ├─ render/
   │  ├─ creatures.ts          # 生物绘制（液滴/眼睛/嘴/肢体/配饰）
   │  └─ Renderer.ts           # Canvas 绘制循环
   ├─ hooks/
   │  ├─ useEcosystem.ts       # 引擎↔React 桥接 + 持久化
   │  └─ useLocalStore.ts      # localStorage 状态
   ├─ components/              # UI 组件
   │  ├─ EcosystemCanvas.tsx
   │  ├─ Toolbar.tsx
   │  ├─ ControlPanel.tsx
   │  ├─ StatsBar.tsx
   │  ├─ CollectionDrawer.tsx
   │  └─ DailyBanner.tsx
   └─ lib/
      └─ download.ts           # PNG 导出
```

---

## 🌐 部署教程

本项目是纯静态站点（`dist/`），`vite.config.ts` 已设置 `base: './'`，可直接托管到任意静态平台。

### 方式一：Vercel（最省事）

1. 把代码推到 GitHub（见下方说明）
2. 打开 [vercel.com](https://vercel.com) → **Add New → Project** → 导入你的仓库
3. 框架自动识别为 **Vite**，无需改动：
   - Build Command：`npm run build`
   - Output Directory：`dist`
4. 点击 **Deploy**，等待几十秒即可获得 `https://xxx.vercel.app`

> 也可安装 Vercel CLI 本地一键部署：`npm i -g vercel && vercel`

### 方式二：Netlify

1. 导入 GitHub 仓库到 [app.netlify.com](https://app.netlify.com)
2. 构建设置：
   - Build command：`npm run build`
   - Publish directory：`dist`
3. **Deploy** 即可

> 或本地：`npm i -g netlify-cli && netlify deploy --prod --dir=dist`

### 方式三：GitHub Pages（免费 + 自带）

仓库根目录新建 `.github/workflows/deploy.yml`：

```yaml
name: Deploy to GitHub Pages
on:
  push:
    branches: [main]
  workflow_dispatch:
permissions:
  contents: read
  pages: write
  id-token: write
concurrency:
  group: pages
  cancel-in-progress: true
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

然后在仓库 **Settings → Pages → Source** 选择 **GitHub Actions**。每次 push 到 `main` 自动部署，地址为 `https://<用户名>.github.io/<仓库名>/`。

### 方式四：Cloudflare Pages

1. 在 [dash.cloudflare.com](https://dash.cloudflare.com) 创建 Pages 项目并连接仓库
2. 构建设置：
   - Framework preset：**Vite**
   - Build command：`npm run build`
   - Build output directory：`dist`
3. **Save and Deploy**

### 方式五：任意静态服务器 / 对象存储

```bash
npm run build      # 生成 dist/
# 把 dist/ 整个目录上传到 Nginx / OSS / COS / S3 等任意静态托管即可
```

---

## 🔧 自定义

- **加一套撞色主题**：编辑 `src/engine/palettes.ts`，往 `PALETTES` 数组加一项（`colors` 4~5 个、`bg` 画布背景、`ink` 描边色、`predation` 捕食关系）。
- **调演化规则**：改 `src/engine/Ecosystem.ts` 的 `step()`——融合阈值、分裂能量、捕食收益、衰亡速度都在这里。
- **改生物长相**：改 `src/render/creatures.ts` 的 `drawCreature()` 与 `drawAccessory()`。
- **调手感参数默认值**：改 `src/hooks/useEcosystem.ts` 里的 `DEFAULT_PARAMS`。

---

## 📜 License

[MIT](./LICENSE)
