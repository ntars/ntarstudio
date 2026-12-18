# 命名规范

> 本文件解决什么问题：约定 Ntarstudio 官网仓库名、界面代号、文件与目录、版本号与地址片段的命名口径，保证 README、GitHub About 与本文件三处一致。

## 1. 项目与版本名称

| 项 | 值 | 说明 |
|---|---|---|
| 仓库名 | `ntarstudio` | `ntars/ntarstudio`，全小写 |
| 品牌名 | Ntarstudio（星玖工作室） | 中文在前或英文在前均按上下文，标题固定 `Ntarstudio` |
| 界面代号 | `Taycho OS 2.1` | 维护源码目录 `taycho/`，包名 `taycho-os-portfolio` |
| 版本号 | `2.1.0` | 唯一来源 `taycho/package.json` 的 `version` |
| 产品名 | 空谷 Ondra · 行简 Serica · 玄玖灵犀 Xael | 与各自仓库及官网写法一致 |

## 2. 文件与目录

- 目录名小写：`assets/`、`taycho/`、`docs/`、`.github/`；`taycho/` 内为 `src/`、`scripts/`、`tests/`、`fonts/`。
- 源码文件用 camelCase：`app.ts`、`wallpaper.ts`、`project-icons.ts`、`window-motion.ts`；样式与内容目录小写（`styles/`、`content/`）。
- 文档文件名全小写：`docs/architecture.md`、`docs/api.md`、`docs/naming.md`、`docs/release.md`；根目录交付物用大写：`README.md`、`README.en.md`、`CHANGELOG.md`、`LICENSE`、`CONTRIBUTING.md` 等。
- 构建产物固定名：`taycho/dist/index.html` 复检后复制为根目录 `index.html`；设计说明页 `dist/设计说明与项目图标.html` 不随仓库分发。
- 域名验证文件 `baidu_verify_codeva-C4tp7NQbk5.html` 名称由平台签发，不得改名或删除。

## 3. 地址片段与存储键命名

- 地址片段形如 `#/<视图>/<参数>`：视图名小写（`projects`、`github`、`tour`、`calendar`），项目名沿用官方大小写（`Ondra`、`Serica`、`Xael`），日期用 `YYYY-MM-DD`。
- 本地存储键为 `ntars.taycho.desktop.v1`：`<组织>.<代号>.<模块>.v<主版本>`，结构变更时递增版本号，不覆盖旧键读取路径。
- CSS 类与自定义属性：类名 kebab-case；CSS 变量以 `--` 开头并按模块前缀（如 `--dock-*`）。

## 4. 元数据三处一致

- 仓库描述（英文在前、中文在后，每语 ≤120 字符）：
  `Ntarstudio official website: a code-drawn macOS-style desktop homepage for Ondra, Serica and Xael, zero backend. | 星玖工作室官网首页：以代码重绘 macOS 桌面，集中展示空谷 Ondra、行简 Serica 与玄玖灵犀 Xael。`
- Topics（20 个，英文小写）：见 README 首屏与 GitHub About。

## 相关文件

- 发布流程：[`release.md`](./release.md)
- 架构说明：[`architecture.md`](./architecture.md)
- 项目入口：[`../README.md`](../README.md) · [`../README.en.md`](../README.en.md)
