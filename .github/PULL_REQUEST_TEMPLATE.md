## 变更说明

<!-- 本改动做了什么，关联的 issue（如 Closes #12）。 -->

## 变更类型

- [ ] 功能（`feat`）
- [ ] 修复（`fix`）
- [ ] 文档（`docs`）
- [ ] 重构（`refactor`）
- [ ] 样式 / 交互（`style`）
- [ ] 测试（`test`）
- [ ] 构建 / CI / 杂项（`build`、`ci`、`chore`）

## 自查清单

- [ ] 在 `taycho/` 下执行 `pnpm check`、`pnpm test`、`pnpm build` 通过
- [ ] 已将 `taycho/dist/index.html` 复制到仓库根目录，并通过 `node scripts/check-page.mjs ../index.html`
- [ ] 未引入第三方脚本、外链字体、追踪像素或新的运行时依赖
- [ ] 成品 `index.html` 保持原始 UTF-8 字节，未改动 CSP 摘要
- [ ] `README.md` 与 `README.en.md` 已同步；如有访客可见变化，`CHANGELOG.md` 已更新
- [ ] 提交信息遵循 Conventional Commits（`<type>(<scope>): <subject>`）

## 破坏性变更

<!-- 没有就写「无」；否则说明影响（如 localStorage 键、地址片段）与迁移路径。 -->

无

## 相关文档

- [ ] `docs/architecture.md` / `docs/api.md` 已核对（或确认不受影响）
- [ ] `CHANGELOG.md` 已更新（或确认不受影响）
