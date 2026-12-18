[简体中文](README.md) | [English](README.en.md)

# Ntarstudio

**Repository Description**: Ntarstudio official website: a code-drawn macOS-style desktop homepage for Ondra, Serica and Xael, zero backend. | 星玖工作室官网首页：以代码重绘 macOS 桌面，集中展示空谷 Ondra、行简 Serica 与玄玖灵犀 Xael。

**Topics** (20, English only): `chinese-website` `css` `dark-mode` `frontend` `html` `javascript` `no-dependencies` `no-framework` `ntars` `ntarstudio` `official-website` `portfolio-site` `pwa` `responsive-design` `service-worker` `single-page` `static-site` `studio-website` `vanilla-css` `vanilla-javascript`

**Version**: `2.1.0`（`taycho/package.json`） · **License**: MIT

---

## 1. 项目名称与定位

**Ntarstudio（星玖工作室）官网首页**，界面代号 **Taycho OS 2.1**。浏览器里打开一张 macOS 风格桌面：菜单栏、程序坞、窗口、控制中心与系统设置全部用原生 Web 技术绘制，用来展示星玖工作室的三个项目——空谷 Ondra、行简 Serica、玄玖灵犀 Xael。

- 面向：来访访客、合作方，以及需要查看项目入口与 GitHub 公开资料的人。
- 不面向：寻找安装包、账户登录或完整产品试用的人（完整产品在各自官网与仓库，见第 3 章表格）。
- 形态：单文件 `index.html` 静态站，无后端、无追踪脚本。

## 2. 项目简介

星玖工作室需要一个能代表作品气质的门面：不是常见的一屏滚动落地页，而是一台可操作的「系统」。首页以本机 macOS 27.3 的实测界面为基准重写外壳：菜单栏高 28pt，窗口圆角 14pt，程序坞与小组件使用 20pt 圆角与 Liquid Glass 材质；系统设置具备搜索栏、本机账户、分类侧栏与大号图标选择行；壁纸由浏览器逐个形状绘制（四款动态壁纸 + 五款自然景观，深浅两套），Liquid Glass 清晰度可连续调节，主题提供八种强调色。

页面内的示例都在浏览器本地运行：Ondra 用预设对话，Serica 展示四个目标的示意代码，Xael 用浏览器 `Intl` 做农历换算；不调用外部模型、编译器或 GitHub API。GitHub 资料取自 2026-12-18 的公开快照，随仓库分发。

| 精选项目 | 可以在首页体验 | 公开入口 |
| --- | --- | --- |
| 空谷 Ondra | 在预设对话里选择一条记忆 | [官网](https://ai.ntars.cn/) · [项目](https://github.com/ntars/ondra) |
| 行简 Serica | 对照中文程序与四种目标代码 | [项目](https://github.com/ntars/serica) |
| 玄玖灵犀 Xael | 选择日期、查看农历 | [官网](https://x.ntars.cn/) · [项目](https://github.com/ntars/xael) |

## 3. 核心功能

| 模块 | 能力 |
|---|---|
| 桌面外壳 | 菜单栏（时钟、控制中心、搜索）、程序坞（最小化、运行指示）、窗口（拖动、左右/顶部吸附、双击最大化）、桌面右键菜单 |
| 系统设置 | 外观（浅色/深色）、Liquid Glass 清晰度、八种强调色、九种壁纸、组件与时钟显隐、12 小时制、辅助功能（减弱动效、降低透明度、提高对比度） |
| 控制中心 | 主题、壁纸、亮度、清晰度磁贴 |
| 个人卡片 | 点「玖」查看白玖玄（[@ntars](https://github.com/ntars)）的 GitHub 概览、按日期的贡献日历、按语言/文字筛选仓库 |
| 项目集 | 按分类浏览、搜索、收藏、列表/网格切换；详情含介绍、许可、时间与外部仓库入口 |
| 作品漫游 | 在三个重点项目之间翻页，保留站内互动示例 |
| 观景模式 | 双击桌面空白处或从控制中心进入，切换光照，返回桌面 |
| 内置应用 | 日历（公历 1901–2099 + 农历）、终端（站内命令）、搜索（Ctrl/⌘ + K） |
| 降级 | 无 JavaScript 时显示可读版本；禁用 WebGL 2 时用 Canvas 2D 绘制同一套图形；画布也禁用时保留渐变背景 |

## 4. 核心特性

- **零后端**：纯静态文件，任意静态托管或本地文件都能打开。
- **零运行时依赖**：浏览器直接运行打包后的本站脚本，不加载框架、CDN 或第三方运行时。
- **单文件产出**：`index.html` 约 2.0 MB，四套字体（WOFF2）、高程数据与项目资料全部内嵌。
- **可分享的地址片段**：`#/projects/Ondra`、`#/github/repos`、`#/github/activity`、`#/tour/Serica`、`#/calendar/2026-12-14`。
- **本地存储**：偏好与收藏保存在 `localStorage`（键 `ntars.taycho.desktop.v1`），不上传。
- **CSP 摘要校验**：构建时计算内联脚本摘要，页面通过 CSP 校验自身脚本；托管方不得重写内联脚本。
- **双语文档**：中文为主（`README.md`），英文镜像（`README.en.md`）。

## 5. 设计细节与工程取舍

1. **单文件优先于拆包**：字体与数据全部内嵌，换来「打开一个文件即完整可用」；代价是 HTML 约 2 MB，权衡是官网访问频次低、可缓存。
2. **不用框架**：原生 HTML/CSS/TypeScript + WebGL 2/Canvas 2D，避免运行时依赖与版本腐化；代价是窗口管理、动效与主题都要自己写。
3. **不用 Service Worker**：新首页不注册 SW，避免旧站缓存升级问题；旧版 `manifest.json`、`sw.js`、`assets/` 保留在仓库。上线前需用访问过旧站的浏览器复核缓存更新。
4. **壁纸用代码画**：金门海峡、太浩湖、虹彩、Macintosh 与金门大桥壁纸由浏览器逐个形状绘制，四档湖山共享同一份高程数据（`taycho/src/content/teton.dem`，来源 Mapzen Skadi / USGS 3DEP）。
5. **字体子集化**：Noto Sans SC / Noto Serif SC 按站点用字提取子集，Figtree / Newsreader 为 Fontsource 5.3.1 可变字体，四套均以 WOFF2 内嵌并保留 OFL 许可。
6. **数据快照而非实时 API**：GitHub 数据离线内嵌，不依赖第三方 API 的速率限制与可用性；代价是快照日期后需运行刷新脚本更新。
7. **辅助功能跟随系统**：系统要求减弱动效、降低透明度或提高对比度时，对应开关显示原因并生效，不假装可由页面覆盖。

## 6. 技术栈与依赖清单

| 类别 | 选型 | 说明 |
|---|---|---|
| 运行时 | 浏览器原生 HTML / CSS / TypeScript / WebGL 2 / Canvas 2D | 无运行时第三方依赖 |
| 语言 | TypeScript 5.9.3（严格模式） | 仅开发期使用 |
| 构建 | esbuild 0.27.4 + 自写 `taycho/scripts/build.mjs` | 产出单文件 `dist/index.html` |
| 测试 | Node 内置 `node:test` + Playwright 1.59.1 | 单元测试与三引擎浏览器回归 |
| 包管理 | pnpm 11.25.0 | 锁文件 `taycho/pnpm-lock.yaml` |
| 运行环境 | Node.js ≥ 22.18（建议 24 LTS） | 仅开发与构建需要 |

第三方组件、字体与数据的许可见 [`THIRD-PARTY.md`](./THIRD-PARTY.md)，图形出处见 [`taycho/SOURCES.md`](./taycho/SOURCES.md)。

## 7. 安装与部署

**直接用**：打开仓库根目录的 `index.html`，或在本机启动静态服务器：

```sh
python3 -m http.server 8000 --bind 127.0.0.1
# 访问 http://127.0.0.1:8000/
```

**上线**：提供根目录 `index.html` 即可（GitHub Pages、对象存储、任意静态托管均可），并保留域名验证文件 `baidu_verify_codeva-C4tp7NQbk5.html`。注意：

- 不要允许托管平台重写内联脚本或注入第三方脚本，否则 CSP 摘要失效、页面脚本被拦。
- 推荐 HTTPS 与 Brotli/Gzip 压缩。
- 保持原始 UTF-8 字节，不做自动格式化。

## 8. 快速开始

修改源码（在 `taycho/` 目录）：

```sh
cd taycho
pnpm install --frozen-lockfile
pnpm dev            # 监听 src，手动刷新浏览器；默认 http://127.0.0.1:4173/
pnpm check          # TypeScript 严格检查
pnpm test           # 数据完整性、日历与窗口几何单元测试
pnpm build          # 生成 dist/index.html（含脚本摘要与资源校验）
cp dist/index.html ../index.html
node scripts/check-page.mjs ../index.html   # 复检并输出 SHA-256
```

首次安装依赖与 Playwright 浏览器需要联网；只打开成品 HTML 不需要 Node。

## 9. 配置说明

本站没有构建后的运行时配置文件，可调参数集中在源码与本地存储：

| 项 | 位置 | 说明 |
|---|---|---|
| 站点资料 | `taycho/src/content/projects.ts`、`taycho/src/apps/profile.ts` | 项目介绍、分类、标签、精选顺序、联系方式 |
| GitHub 快照 | `taycho/src/content/github.json` | 经校验的公开数据，`pnpm refresh` 更新 |
| 构建开关 | `taycho/scripts/build.mjs` | 脚本摘要、图片限制、字体内嵌策略 |
| 访问者偏好 | 浏览器 `localStorage` 键 `ntars.taycho.desktop.v1` | 外观、清晰度、强调色、壁纸、收藏；不上传 |
| 本地预览端口 | 环境变量 `PORT` | `pnpm dev` 默认 4173 |

## 10. API 与模块说明

站点对外契约只有两类：页面地址片段（deep link）与本地存储键，详见 [`docs/api.md`](./docs/api.md)。源码装配关系见 [`docs/architecture.md`](./docs/architecture.md)。

| 接口 | 示例 | 说明 |
|---|---|---|
| 项目详情片段 | `#/projects/Ondra` | 打开指定项目 |
| GitHub 视图片段 | `#/github/repos`、`#/github/activity` | 仓库列表 / 贡献日历 |
| 漫游片段 | `#/tour/Serica` | 从指定项目进入漫游 |
| 日历片段 | `#/calendar/2026-12-14` | 打开指定日期 |
| 本地存储 | `ntars.taycho.desktop.v1` | 保存外观、壁纸、收藏等偏好 |

筛选文字、窗口位置、模拟终端输入不进入地址片段。

## 11. 目录结构

```text
.
├── index.html                  成品单文件（由 taycho 构建后复制到根目录）
├── manifest.json · sw.js       旧版 PWA 文件（保留）
├── assets/                     旧版静态资源（保留）
├── baidu_verify_codeva-C4tp7NQbk5.html   域名验证文件
├── taycho/                     维护源码
│   ├── src/                    app.ts / apps/ / content/ / styles/ / shell.ts 等
│   ├── scripts/                build.mjs / check-page.mjs / preview.mjs / refresh.mjs 等
│   ├── tests/                  *.test.mjs 单元测试与 browser.mjs 浏览器回归
│   ├── fonts/                  四套 WOFF2 及其许可文本
│   └── README.md · SOURCES.md  维护说明与图形来源
├── docs/                       architecture.md / api.md / naming.md / release.md
├── .github/                    PR 与 Issue 模板
├── README.md · README.en.md
├── CONTRIBUTING.md · CODE_OF_CONDUCT.md · SECURITY.md
├── THIRD-PARTY.md · LICENSE · CHANGELOG.md
```

## 12. 性能表现

| 指标 | 结果 | 条件 |
|---|---|---|
| 成品体积 | 约 2.0 MB（单文件，含内嵌字体与高程数据） | `index.html` 实测 |
| 运行时第三方请求 | 0 个 | 本站脚本内联，字体与数据内嵌 |
| 冷启动 | 桌面在首屏脚本执行后即可交互 | 完整桌面需要 JavaScript |
| 壁纸绘制 | 四款动态壁纸与五款景观由形状绘制，山景四档共享同一高程数据 | WebGL 2 不可用时降级 Canvas 2D |
| 构建 | esbuild 单次打包，秒级完成 | 仅作量级参考 |

## 13. 安全与隐私

- 无后端、无账户、无表单提交、无登录、无追踪脚本；在线站点只需成功加载一次，之后本次会话可断网使用（无离线缓存服务）。
- 所有数据留本机：偏好与收藏仅存浏览器 `localStorage`；无痕模式或本地文件策略可能限制保存，存储受限时仍可使用本次会话。
- 页面通过 CSP 校验内联脚本摘要；站点不调用外部模型、编译器或 GitHub API。
- 访客主动点击外链后才进入其他站点；页内「终端」只解释站内命令，不执行系统程序。
- 漏洞上报见 [`SECURITY.md`](./SECURITY.md)。

## 14. 兼容性说明

| 项 | 支持范围 |
|---|---|
| 浏览器 | 新版 Chrome、Edge、Firefox、Safari（桌面与移动端） |
| 必要能力 | JavaScript（无脚本时显示降级版本）；WebGL 2 可选，缺失时降级 Canvas 2D |
| 农历 | 依赖浏览器 `Intl` 的 Chinese Calendar；公历范围 1901–2099 |
| 移动端 | 窄屏单窗口视图；展开项目时暂时收起名片与快捷方式，桌面过矮可纵向滚动 |
| 离线 | 本地文件可直接打开阅读与操作；在线站点首次加载后可断网使用 |

## 15. 已知问题与限制

- GitHub 数据为 2026-12-18 的公开快照，不等同实时；贡献次数与提交次数含义不同，推送时间按 UTC 展示。
- 页面示例为本地演示（预设对话、示意代码、农历换算），不调用真实模型或编译器；产品能力以各自项目为准。
- 浏览器自动化测试覆盖按键、点击、模拟触摸与手势，不能代替实体手机、真实显卡性能与读屏软件验收。
- 不同浏览器的本地存储、剪贴板与邮件唤起策略可能不同；无痕或严格本地文件策略下偏好不会持久化。
- 旧版 `manifest.json` 与 `sw.js` 保留但不启用；升级前需在访问过旧站的浏览器中复核缓存。
- 壁纸与景观为程序化示意，无实时天气与地理测绘用途。

## 16. 更新日志

当前版本 **2.1.0**。变更记录见 [`CHANGELOG.md`](./CHANGELOG.md)；2.1 重写桌面外壳与系统设置并扩充动态壁纸与景观，2.0 为此前基线。版本号唯一来源为 `taycho/package.json`，发布口径见 [`docs/release.md`](./docs/release.md)。

## 17. 后续路线图

- 公开资料刷新脚本常态化（`pnpm refresh`）。
- 持续补齐辅助功能与移动端交互细节。
- 评估保留或清理旧版 PWA 文件。
- 以上为计划，不代表承诺；实际以 `main` 当前状态为准。

## 18. 参与贡献

贡献流程、分支模型、提交规范（Conventional Commits）与自查清单见 [`CONTRIBUTING.md`](./CONTRIBUTING.md)；行为准则见 [`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md)；Issue 与 PR 请使用仓库内模板。

## 19. 版权与许可

Copyright © 2024–2026 星玖工作室 Ntarstudio。网站代码适用 [MIT 许可](./LICENSE)（全文见 [`LICENSE`](./LICENSE)）。

## 20. THIRD-PARTY.md 合规声明

本站使用的字体、地形数据、品牌标识与开发工具的许可与版权信息摘要见 [`THIRD-PARTY.md`](./THIRD-PARTY.md)；图形出处与再分发要求见 [`taycho/SOURCES.md`](./taycho/SOURCES.md)。本章不替代 `THIRD-PARTY.md` 文件。

---

## 相关文件

- 架构说明：[`docs/architecture.md`](./docs/architecture.md) · 接口契约：[`docs/api.md`](./docs/api.md)
- 命名规范：[`docs/naming.md`](./docs/naming.md) · 发布流程：[`docs/release.md`](./docs/release.md)
- 维护源码说明：[`taycho/README.md`](./taycho/README.md) · 图形来源：[`taycho/SOURCES.md`](./taycho/SOURCES.md)
- 变更记录：[`CHANGELOG.md`](./CHANGELOG.md)
- 参与贡献：[`CONTRIBUTING.md`](./CONTRIBUTING.md) · 行为准则：[`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md) · 安全策略：[`SECURITY.md`](./SECURITY.md)
- 第三方声明：[`THIRD-PARTY.md`](./THIRD-PARTY.md) · 许可全文：[`LICENSE`](./LICENSE)
- 英文版：[`README.en.md`](./README.en.md)
