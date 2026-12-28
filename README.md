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

首页导航、核心能力区和《代号：乐园》项目卡均可进入 [AIGC 与技术美术](./aigc.html)。页面组件位于 `src/AigcPortfolioApp.jsx`，文案、对照图和代码节选位于 `src/aigcData.js`，专页样式位于 `src/styles/aigc.css` 和 `src/styles/technical.css`。

- 前两章为 Godot 风格化渲染和 WebGL 2 帧时间分析。五种负载及 CSV 来自工作区 `output/perf90-20261214/current-reviewed-report.json`，使用 Edge 硬件加速时的 `frame_post_draw` 提交间隔。60 / 90 FPS 按钮切换帧预算参考线。项目历史采样与网页实时演示独立。
- 粒子预热与资源复用来自项目 `docs/web_first_mining_2026_12_01.md` 和 `docs/web_smoothness_2026_12_01.md` 的独立浏览器对照实验。静态合批取自 `docs/web_performance.md` 中原生 Compatibility 的固定视角绘制数据。
- 加载插画保留生成提示词节选，安全区视图叠加构图约束与竖屏视口参考线。横屏和竖屏均使用实际加载页截图。
- 首屏人物与网格特写使用角色 GLB 的 WebP 渲染图。滚动到资产段落后才加载 Three.js 和约 1.18 MB 的网页 GLB。预览使用 Meshopt 和 768 × 768 的 WebP 贴图，保留四组动画、52 个关节和 4 万个三角面。资产表的原始三角面数按一个角色网格计算，体积按完整游戏 GLB 计算。数据来自 `ART/Animation/Optimized/interaction_character_report.json`。
- 六组渲染对比使用同机位截图。河面绘制调用次数来自 `docs/river_pixel_water.md` 中 1000 × 720 受控视角的单项实验。
- `src/ta/` 包含道具工作流、模型查看器、像素水面和性能数据。水面移植了项目的坐标量化、闪光和泡沫算法，背景是独立的 WebGL 2 示例。无 WebGL 时使用项目截图。
- `src/media/` 中的资源已随仓库提交。更新图标素材时，在原工作区使用 Pillow、OpenCV 和 NumPy 运行 `python scripts/prepare-icons.py`。它读取道具渲染对照稿和游戏图标，从 AI 插画提取两套色板，生成预览用图、轮廓图与 ComfyUI 实验包。试色在浏览器本地完成。实验包中的请求模板尚未执行模型推理，使用方法见 [实验说明](./scripts/icon-workflow.md)。
- 线上章节链接使用 `aigc.html#stylized-render`、`#performance`、`#shader`、`#pipeline`、`#workflow` 等锚点，离线版沿用 `#/aigc` 和 `#/aigc/章节名`。

运行以下命令生成离线版，需要可用的 Python 和 Pillow。

```sh
npx vite build --config vite.singlefile.config.js
python scripts/pack-singlefile.py
```

## 内容

主站的项目说明和联系方式位于 `src/data.js`。专页图片位于 `public/art/aigc/`，与主站共用的图片位于 `public/art/`。
