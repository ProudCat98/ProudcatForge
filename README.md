# Proudcat Forge

**Build once. Reuse everywhere.** 一次构建，到处复用。

Proudcat Forge 是 ProudCat98 维护的个人 AI Agent Skill 资源库，优先支持 OpenAI Codex。每个 Skill 把一项可复用的工作流程、它需要的资料和版本信息放在同一个目录。使用者可以只安装手头任务需要的能力，维护者可以单独更新其中一项。

## 可安装的 Skill

<!-- skills:start -->

| Skill | 用途与触发条件 | 版本 | 分类 | 状态 |
| --- | --- | --- | --- | --- |
| [forge-skill-authoring](skills/forge-skill-authoring/SKILL.md) | 为 Proudcat Forge 创建、修改和验收独立 Agent Skill。在编写 SKILL.md、调整触发描述、拆分参考资料、打包脚本或资源，以及检查元数据、版本、职责重叠或同步 Skill Catalog 时使用。 | 0.1.0 | agent-workflow | experimental |

<!-- skills:end -->

程序可直接读取 [Skill Catalog](catalog/skills.json)。分类、标签、支持的 Agent 和生命周期状态都在每个条目中。

| 分类 | 范围 |
| --- | --- |
| `agent-workflow` | Agent 协作、Codex 工作流、Skill 创作 |
| `development` | 软件开发和工程实践 |
| `game-development` | 游戏系统、Cocos 和 Shader |
| `automation` | 批处理与自动化工作流 |
| `video` | 视频分析与处理 |
| `tooling` | Git、Node.js 和开发环境 |

## 安装到 Codex

需要 Node.js 22.20.0 或更高版本、Git 和可访问此源的 GitHub SSH 身份。在目标项目的终端执行下列命令。若需要升级 Node，可用 nvm 为当前终端选用合适版本。

```sh
node -v
npx skills --help
forge_source=git@github.com:ProudCat98/ProudcatForge.git
npx skills add "$forge_source" --list
```

| 安装范围 | 命令 | Codex 的发现位置 |
| --- | --- | --- |
| 当前项目 | `npx skills add "$forge_source" --skill forge-skill-authoring --agent codex --yes` | `.agents/skills/`，随当前项目使用 |
| 个人全局 | `npx skills add "$forge_source" --skill forge-skill-authoring --agent codex --global --yes` | `~/.agents/skills/`，跨项目使用 |

批量选择时在一个 `--skill` 后列出多个名称。以下示例中的 `second_skill` 需要替换为 `--list` 中实际存在的第二项。首版仅发布表中这一项。

```sh
second_skill='another-published-skill'  # 替换为已发布的第二个名称
npx skills add "$forge_source" --skill forge-skill-authoring "$second_skill" --agent codex --global --yes
```

用带引号的 `'*'` 安装这个来源的全部 Skill。CLI 默认采用共享目录与链接，文件系统需要独立副本时可加 `--copy`。

```sh
npx skills add "$forge_source" --skill '*' --agent codex --global --yes
npx skills check
npx skills update forge-skill-authoring --global
npx skills remove forge-skill-authoring --global --yes
```

项目级更新使用 `--project`，项目级卸载省略 `--global`。上面的卸载命令会移除选定作用域内各 Agent 共用的这项 Skill。私库鉴权、保留其他 Agent 安装的方法及安装后核对见[安装指南](docs/installation.md)。

## 仓库结构

```text
skills/                    可独立分发的 Skill，各占一个直接子目录
templates/skill-template/  新建 Skill 的起点
catalog/                   生成的 JSON 清单和公开格式约定
tools/                     Catalog 构建、结构与引用校验
tests/                     Node.js 原生测试与临时仓库夹具
.github/workflows/         push 和 pull_request 的验收流程
docs/                      架构、安装、Skill、Catalog、版本指南
```

## 新建、贡献和校验

1. 先在上方列表核对已有能力和触发条件，确定一个可以独立验收的交付物。
2. 将 `templates/skill-template/` 复制到新的 `skills/<name>/` 目录。为新 Skill 取唯一的英文 kebab-case 名称，在 `SKILL.md` 中写触发描述和工作流程，在 `skill.json` 中填写分类、标签、支持的 Agent、状态和独立 SemVer 版本。
3. 在仓库根目录运行下列命令，核对改动后将 Skill、生成的 Catalog 和本页列表一起提交。CI 会重新检查已提交内容。

```sh
npm ci
npm run catalog:build
npm run validate
npm run catalog:check
npm test
```

修正已有行为升 PATCH，兼容地增加能力升 MINOR，改变已有输入或输出契约升 MAJOR。每个 Skill 自己决定版本，Catalog 格式通过 `schemaVersion` 演进。[贡献指南](CONTRIBUTING.md) · [Skill 规范](docs/skill-spec.md) · [版本管理](docs/versioning.md) · [仓库变更记录](CHANGELOG.md)

## 未来规划

本阶段交付 GitHub 分发、Skill 创作流程和自动校验。后续随使用需求增加多仓库来源、版本历史、兼容性与依赖信息。DevPilot 将能够读取同一份 JSON 目录实现检索和批量管理。图片生成和美术设计类 Skill 继续由各自的专业仓库维护。[架构](docs/architecture.md) · [Catalog 格式](docs/catalog-format.md)
