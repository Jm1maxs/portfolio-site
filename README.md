# 计铭一 · 游戏系统策划作品集

React / Vite 作品集网站，包含五个项目的主题插画、响应式布局，以及可关闭的动态氛围。

新增作品：[梦的末班车](https://www.taptap.cn/app/956025)，TapTap 聚光灯 Game Jam 参赛作品。游戏介绍依据作品页，程序 / 策划职责依据[团队开发日志](https://www.taptap.cn/moment/861619430835093629)。封面为主题插画，并非游戏截图。

## 本地开发

需要 Node.js 22 或更高版本。

```sh
npm ci
npm run dev
```

## 更新网站

修改 `src/` 中的页面或 `public/` 中的图片，然后运行：

```sh
npm run build
```

将源码和生成的 `docs/` 文件一起提交到 `main` 分支。GitHub Pages 使用 `main` 分支的 `/docs` 文件夹发布，提交更新后会重新部署。

`docs/` 是已构建的网站，源代码保存在 `src/`。资源使用相对路径，支持 GitHub Pages 仓库子路径。

## AIGC 与技术美术

首页导航、核心能力区和《代号：乐园》项目卡均可进入 [AIGC 与技术美术](./aigc.html)。页面组件位于 `src/AigcPortfolioApp.jsx`，文案、对照图和代码节选位于 `src/aigcData.js`，专页样式位于 `src/styles/aigc.css`。

- 加载插画保留了生成提示词节选，构图视图中的虚线说明提示词要求。横屏和竖屏使用实际加载页截图。
- 首屏人物与网格预览从项目已有的角色 GLB 渲染为 WebP，浏览器无需下载原模型。原始三角面数按一个角色网格计算，体积按完整 GLB 文件计算。数据来自 `ART/Animation/Optimized/interaction_character_report.json`。
- 六组渲染对比使用同机位截图。河面绘制调用次数来自 `docs/river_pixel_water.md` 中 1000 × 720 受控视角的单项实验。
- 线框切换、插画画幅、渲染对照、代码节选和画廊入口均可在本地预览。离线版沿用单文件路由 `#/aigc`。

运行以下命令生成离线版，需要可用的 Python 和 Pillow。

```sh
npx vite build --config vite.singlefile.config.js
python scripts/pack-singlefile.py
```

## 内容

主站的项目说明和联系方式位于 `src/data.js`。专页图片位于 `public/art/aigc/`，与主站共用的图片位于 `public/art/`。
