[简体中文](README.md) | [English](README_EN.md)

# Ntarstudio

## Taycho OS 2.0

星玖工作室的官网首页。界面以本机 macOS 27.3 的实测界面为基准重写：菜单栏、程序坞、窗口、控制中心与系统设置均按系统实际尺寸、圆角与材质制作；系统设置设有搜索栏、本机账户、分类侧栏与大号图标选择行。默认壁纸是程序化绘制的「金门海峡」折叠曲面（深浅色两套）；动态墙纸另有「太浩湖」「虹彩」「Macintosh」三款，自然景观含「金门大桥」与暖金、晨光、晴雪、星夜四档湖山。Liquid Glass 清晰度可在通透与不透明之间连续调节，主题提供八种强调色。点「玖」查看白玖玄（[@ntars](https://github.com/ntars)）的 GitHub 资料、仓库与贡献日历。点「展开项目」浏览 3 项作品，或通过「作品漫游」逐个体验。

| 精选项目 | 可以在首页体验 | 公开入口 |
| --- | --- | --- |
| 空谷 Ondra | 在预设对话里选择一条记忆 | [官网](https://ai.ntars.cn/) · [项目](https://github.com/ntars/ondra) |
| 行简 Serica | 对照中文程序与四种目标代码 | [项目](https://github.com/ntars/serica) |
| 玄玖灵犀 Xael | 选择日期、查看农历 | [官网](https://x.ntars.cn/) · [项目](https://github.com/ntars/xael) |

示例在浏览器内运行。GitHub 数据取自 2026-12-18 的公开快照，官网只展示空谷、行简、玄玖灵犀三个项目。网页不调用外部模型、编译器或 GitHub API，显示偏好与收藏保存在浏览器本地。

### 预览与维护

- 直接打开根目录的 `index.html`，或在仓库根目录运行 `python -m http.server 8000 --bind 127.0.0.1`，访问 <http://127.0.0.1:8000/>。部署只需提供该 HTML，保留原有域名验证文件。请勿让托管平台重写内联脚本，否则会破坏 CSP 摘要。
- 维护源码在 [taycho/](./taycho/README.md)。在该目录使用 Node.js 24 与 pnpm 11.25.0，依次运行 `pnpm install --frozen-lockfile`、`pnpm check`、`pnpm test`、`pnpm build`。把 `dist/index.html` 复制到仓库根目录，再运行 `node scripts/check-page.mjs ../index.html`。浏览器回归和公开资料更新步骤见维护说明。
- 新首页使用原生浏览器 API，金门海峡、太浩湖、虹彩、Macintosh 与金门大桥壁纸由浏览器逐个形状绘制，四档湖山共享同一份高程数据。旧版的静态资源、`manifest.json` 和 `sw.js` 仍保留。新首页不注册 Service Worker。上线前请用访问过旧站的浏览器复核缓存更新。
- 网站代码适用 [MIT](./LICENSE)。有关字体、地形、标识与构建工具，请参阅 [第三方声明](./THIRD-PARTY.md) 和 [来源说明](./taycho/SOURCES.md)。
