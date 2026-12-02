# Git 提交约定

本项目的提交标题使用 `emoji 类型: 中文简述` 格式。根据本次改动的主要目的选择类型，用一句中文写清具体改动。

| 前缀 | 用途 |
| --- | --- |
| `🎉 init` | 初始化项目 |
| `✨ feat` | 新增功能 |
| `🐞 fix` | 修复缺陷 |
| `📃 docs` | 更新文档 |
| `🌈 style` | 调整代码格式，如缩进或空格 |
| `🦄 refactor` | 重构代码，保持现有行为 |
| `🎈 perf` | 优化性能 |
| `🧪 test` | 新增或更新测试 |
| `🔧 build` | 调整构建配置或项目依赖 |
| `🐎 ci` | 调整持续集成工作流 |
| `🐳 chore` | 维护开发工具或处理其他日常杂项 |
| `↩ revert` | 撤销已有提交 |

示例：`✨ feat: 支持切换场景背景`

## 仓库维护

- `ProudCat98/ProudcatForge` 是本库 Skill 的唯一维护源。更新已有 Skill 时只编辑本仓库的 `skills/<name>/`。本机与其他项目中的安装副本通过分发工具获取已发布的修改。
- 所有可分发 Skill 平铺在 `skills/`。每个独立目录遵循 Agent Skills 标准，包含带 YAML frontmatter 的 `SKILL.md` 和 Forge 的 `skill.json`。文档优先使用中文。
- 新增前查 Catalog 和相邻 Skill 的描述。修改范围限于本次需求涉及的 Skill、工具及其生成结果。随包资源使用独立安装后仍可解析的相对路径。
- 名称、触发描述只在 frontmatter 维护。修改已发布 Skill 时更新其 SemVer 版本，检查触发边界和实际输出。
- 编辑源文件后运行 `npm run catalog:build`、`npm run validate`、`npm run catalog:check` 和 `npm test`。首次开发先执行 `npm ci`。
- 将生成的 Catalog 和 README 清单随源文件提交。变更 Schema 须核对已有读取方以及向后兼容性，记录迁移影响。
- 只引入当前能力确实需要的依赖。凭据、令牌、SSH 私钥和本机配置留在仓库外。引入第三方 Skill 前核实来源、许可和归属要求。
