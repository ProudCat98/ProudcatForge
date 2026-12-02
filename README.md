# Proudcat Forge

**Build once. Reuse everywhere.** 一次构建，到处复用。

Proudcat Forge 是 ProudCat98 维护的个人 AI Agent Skill 资源库，优先支持 OpenAI Codex。每个 Skill 把一项可复用的工作流程、它需要的资料和版本信息放在同一个目录。使用者可以只安装手头任务需要的能力，维护者可以单独更新其中一项。

## 安装到 Codex

在目标项目目录任选一种方式安装。需要 Git 和 Node.js 22.20 或更高版本。

**只安装一个 Skill** 时，用 `--skill` 指定名称。下面以 `forge-skill-authoring` 为例。

```sh
npx skills add ProudCat98/ProudcatForge --skill forge-skill-authoring
```

**从列表中选择** 时，只需提供仓库名。

```sh
npx skills add ProudCat98/ProudcatForge
```

默认安装到当前项目。出现安装选项时，选 `Codex` 和 `Project`。想在自己的所有项目中使用，在安装命令末尾加 `-g`。只查看可用名称可运行 `npx skills add ProudCat98/ProudcatForge --list`。

## 可安装的 Skill

<!-- skills:start -->

| Skill | 用途与触发条件 | 版本 | 分类 | 状态 |
| --- | --- | --- | --- | --- |
| [forge-skill-authoring](skills/forge-skill-authoring/SKILL.md) | 为 Proudcat Forge 创建、修改和验收独立 Agent Skill。在编写 SKILL.md、调整触发描述、拆分参考资料、打包脚本或资源，以及检查元数据、版本、职责重叠或同步 Skill Catalog 时使用。 | 0.1.0 | agent-workflow | experimental |
| [playable-game-mockups](skills/playable-game-mockups/SKILL.md) | 制作或修改试玩游戏与可玩广告的首帧和流程效果图。适用于从提案整理关键状态、建立可编辑的分层 PSD、让横竖屏共用美术资源并适配布局，以及从现有 PSD 按状态导出效果图。 | 0.1.0 | game-development | experimental |

<!-- skills:end -->

程序可直接读取 [Skill Catalog](catalog/skills.json)。分类、标签、支持的 Agent 和生命周期状态都在每个条目中。

使用 `playable-game-mockups` 制作或修改 PSD 时，需要能编辑图层、更新链接智能对象并切换图层复合的工具，例如 Photoshop。

| 分类 | 范围 |
| --- | --- |
| `agent-workflow` | Agent 协作、Codex 工作流、Skill 创作 |
| `development` | 软件开发和工程实践 |
| `game-development` | 游戏系统、Cocos、Shader，以及体现玩法状态与横竖屏适配的游戏效果图 |
| `automation` | 批处理与自动化工作流 |
| `video` | 视频分析与处理 |
| `tooling` | Git、Node.js 和开发环境 |

<details>
<summary>批量安装、更新与卸载</summary>

```sh
# 安装 Skill 创作和试玩游戏效果图两项能力
npx skills add ProudCat98/ProudcatForge --skill forge-skill-authoring playable-game-mockups -a codex -y

# 安装仓库当前的全部 Skill
npx skills add ProudCat98/ProudcatForge --skill '*' -a codex -y

# 更新或卸载当前项目中的这项 Skill
npx skills update forge-skill-authoring --project
npx skills remove forge-skill-authoring --yes
```

卸载会移除当前项目中各 Agent 共用的这项 Skill。个人级管理、SSH 与故障排查见[安装指南](docs/installation.md)。

</details>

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

`ProudCat98/ProudcatForge` 是本库所有 Skill 的唯一维护源。更新已有 Skill 时，只改仓库里的 `skills/<name>/`，将改动、版本和生成的清单一起提交。推送到 `main` 后，可以在 GitHub 上查看每次更新及其差异。[仓库提交历史](https://github.com/ProudCat98/ProudcatForge/commits/main/) · [playable-game-mockups 的更新记录](https://github.com/ProudCat98/ProudcatForge/commits/main/skills/playable-game-mockups/)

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

本阶段交付 GitHub 分发、Skill 创作流程和自动校验。后续随使用需求增加多仓库来源、版本历史、兼容性与依赖信息。DevPilot 将能够读取同一份 JSON 目录实现检索和批量管理。通用修图、图像生成和美术设计类 Skill 继续由各自的专业仓库维护。[架构](docs/architecture.md) · [Catalog 格式](docs/catalog-format.md)
