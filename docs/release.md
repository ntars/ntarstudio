# 发布流程与版本策略

> 本文件解决什么问题：说明 Ntarstudio 官网的版本号来源、构建复检、上线与回退步骤。变更记录见 [`../CHANGELOG.md`](../CHANGELOG.md)。

## 1. 版本策略

- 版本号唯一来源：`taycho/package.json` 的 `version` 字段（当前 `2.1.0`），语义化版本 `MAJOR.MINOR.PATCH`。
- 不设 git tag 与 GitHub Release：站点以 `main` 分支上的成品 `index.html` 为唯一在服版本。
- 结构或交互层面的显著重写递增 `MINOR`，修复递增 `PATCH`；版本变更同步写入 `CHANGELOG.md`。
- 界面代号 `Taycho OS x.y` 与版本号前两段一致。

## 2. 发布前检查

在 `taycho/` 目录依次执行并全部通过：

```sh
pnpm install --frozen-lockfile
pnpm check
pnpm test
pnpm build
cp dist/index.html ../index.html
node scripts/check-page.mjs ../index.html
```

可选但建议：涉及交互或样式改动时运行 `pnpm test:browser`（需先安装三个浏览器引擎）。

另人工核对：

1. `CHANGELOG.md` 已写入本版条目，`taycho/package.json` 版本号已递增。
2. 成品 `index.html` 保持原始 UTF-8 字节，未引入第三方脚本或外链资源。
3. 公开资料（项目列表、GitHub 快照）与当前事实一致；如更新过快照，运行 `pnpm refresh`。
4. 域名验证文件 `baidu_verify_codeva-C4tp7NQbk5.html` 未被改动。
5. 旧版 `manifest.json`、`sw.js` 未被误删或误启用。

## 3. 上线步骤

1. 按 Conventional Commits 提交（`feat` / `fix` / `docs` / `build`），推送到 `main`。
2. 部署平台从仓库根目录提供 `index.html` 及根目录静态文件。
3. 核对线上页面：桌面可交互、CSP 未拦脚本、`localStorage` 偏好可保存、外链可打开。
4. 对访问过旧站的浏览器复核缓存升级路径。

## 4. 回退

- 线上异常：`git revert` 对应提交并推送 `main`，重新上传根目录 `index.html`。
- 回退后如涉及版本号，保持版本号只增不减，并在 `CHANGELOG.md` 记录撤回原因与替代提交。

## 相关文件

- 命名规范：[`naming.md`](./naming.md)
- 架构说明：[`architecture.md`](./architecture.md)
- 变更记录：[`../CHANGELOG.md`](../CHANGELOG.md)
- 维护源码说明：[`../taycho/README.md`](../taycho/README.md)
- 安全策略：[`../SECURITY.md`](../SECURITY.md)
