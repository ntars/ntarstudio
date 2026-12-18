# 架构说明

> 本文件解决什么问题：说明 Ntarstudio 官网从 `taycho/` 源码到根目录单文件 `index.html` 的构建链路与模块边界。

## 1. 系统定位

纯前端单文件静态站点：源码用 TypeScript 编写，经 esbuild 打包成一个内联脚本，连同内嵌字体、高程数据与样式写入根目录 `index.html`。运行时无后端、无框架、无网络请求。

## 2. 构建链路

```text
taycho/src/  (TypeScript / CSS / HTML 模板 / content 数据 / 字体 / 地形)
      │  scripts/build.mjs（esbuild 单次打包 + 内联 + 字体子集与高程注入 + 脚本摘要）
      ▼
taycho/dist/index.html  →  复制到仓库根目录 index.html  →  scripts/check-page.mjs 复检 SHA-256
```

## 3. 模块边界（`taycho/src/`）

| 模块 | 职责 |
|---|---|
| `main.ts` / `app.ts` | 入口与主控制器：桌面状态、窗口调度、事件分发 |
| `shell.ts` / `menus.ts` / `dock.ts` | 菜单栏、桌面右键菜单、程序坞 |
| `windows.ts` / `window-motion.ts` / `panels.ts` / `geometry.ts` | 窗口状态与几何、过渡动画、面板（控制中心、设置） |
| `wallpaper.ts` / `scenery/` | 壁纸与景观的程序化绘制、光照与高程数据使用 |
| `preferences.ts` / `styles/` | 外观、清晰度、强调色、辅助功能与样式表 |
| `apps/` | 内置应用：`profile.ts`（个人卡片）、`github.ts`（仓库筛选与贡献日历）、`projects.ts`（项目集）、`tour.ts` / `demos.ts`（漫游与互动示例）、`date.ts`（日历） |
| `location.ts` | 地址片段解析与回写 |
| `project-icons.ts` / `project-stack.ts` / `icons.ts` | 项目图标轮廓与展开/收起交互 |
| `content/` | `projects.ts`（项目资料）、`github.json`（公开快照）、`teton.dem`（高程数据） |

## 4. 脚本角色（`taycho/scripts/`）

| 脚本 | 用途 |
|---|---|
| `build.mjs` | 构建单文件站点；校验脚本摘要、图片限制、字体与内嵌策略；`--standalone` 另出 `dist/Taycho OS.html` |
| `check-page.mjs` | 对成品 HTML 复检并输出 SHA-256 |
| `preview.mjs` | 本地预览（`pnpm dev` 监听模式、`pnpm preview`） |
| `refresh.mjs` + `github.mjs` | 刷新 GitHub 公开快照并校验 |
| `design-guide.mjs` | 生成 `dist/设计说明与项目图标.html`（交接与审核用） |
| `terrain.mjs` | 高程数据处理为内嵌常量 |

## 5. 关键约束

- **单文件**：产物只有一个 `index.html`；字体、数据、脚本全部内嵌，不引外链资源。
- **CSP 自校验**：内联脚本摘要写入 CSP，托管方重写脚本即失效。
- **不注册 Service Worker**：新首页无离线缓存服务；旧版 `manifest.json`、`sw.js`、`assets/` 仅保留。
- **数据只在本地**：偏好存 `localStorage`，不发起网络请求。
- **降级链**：WebGL 2 不可用 → Canvas 2D → 渐变背景；JavaScript 不可用 → 无脚本版本。

## 相关文件

- 接口契约：[`api.md`](./api.md)
- 命名规范：[`naming.md`](./naming.md)
- 发布流程：[`release.md`](./release.md)
- 维护源码说明：[`../taycho/README.md`](../taycho/README.md)
- 图形来源：[`../taycho/SOURCES.md`](../taycho/SOURCES.md)
