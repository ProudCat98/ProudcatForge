# Skill 规范

一个发布单元对应 `skills/<name>/` 的一个直接子目录。目录可以单独复制或安装，必需的文件是 `SKILL.md` 与 `skill.json`。Agent 从前者发现能力并读取指令，Forge 从后者获取分类、版本和兼容信息。[Agent Skills 标准](https://agentskills.io/specification)

## 入口

文件从 YAML frontmatter 起始，结束分隔符后是 Markdown 正文。用英文小写字母、数字和单个连字符组成 1–64 个字符的唯一名称，首尾使用字母或数字。描述长度为 1–1024 个字符，写清交付物和触发条件。

```yaml
---
name: forge-skill-authoring
description: 为 Proudcat Forge 创建和修改独立 Agent Skill。在编写入口、拆分参考资料或验收 Skill 包时使用。
---
```

正文优先用中文说明用途、适用请求、工作流程、规则与输出。描述会在选择 Skill 时使用，触发条件应直接写在该字段中。正文只保留执行任务时普遍需要的知识。在需要更多细节的步骤，用 Markdown 相对链接指向同包参考文件。

## 扩展元数据

| 字段 | 值与用途 |
| --- | --- |
| `version` | 独立的 SemVer 字符串，例如 `0.1.0`。 |
| `category` | 一个分类代码，取值见下表。 |
| `tags` | 用于搜索的字符串数组，例如 `["agent-skills", "authoring"]`。 |
| `agents` | 已确认支持的 Agent 名称字符串数组，例如 `["codex"]`。 |
| `status` | `experimental`（试用中）、`stable`（稳定维护）或 `deprecated`（逐步停用）。 |

名称和描述只维护在 frontmatter。可直接参考[已发布 Skill 的元数据](../skills/forge-skill-authoring/skill.json)。

| 分类代码 | 适用能力 |
| --- | --- |
| `agent-workflow` | Agent 协作、Codex 和 Skill 创作工作流 |
| `development` | 软件与工程开发 |
| `game-development` | 游戏系统、Cocos、Shader，以及围绕玩法状态制作的游戏交付物 |
| `automation` | 批处理及自动化工作流 |
| `video` | 视频分析与处理 |
| `tooling` | Git、Node.js 和开发环境 |

每个 Skill 选一个最贴近主要产出的分类，其他关联概念放入标签。新增分类时更新 Catalog Schema、对应文档及校验用例，目录仍保持平铺。

例如，试玩游戏效果图要表达玩家动作与反馈，并在横竖屏中保留操作空间。它交付按玩法状态导出的画面或可编辑的游戏主稿，归入 `game-development`。通用修图、图像生成等可跨行业使用的能力继续由专业美术仓库维护。

## 随包资源

| 位置 | 何时加入 |
| --- | --- |
| `references/` | 某个执行分支才需要的领域说明、规范或长示例。 |
| `scripts/` | 能实际运行、值得复用的操作。写清入口和运行环境。 |
| `assets/` | 用来生成产物的输入，例如模板、图标。 |
| `agents/openai.yaml` | 需要定制 Codex 界面元数据时。 |

以源文件为起点解析 Markdown 链接，以脚本所在位置解析脚本自带的资源。用临时工作目录试跑一次，确认安装后能找到同包文件，并将外部工具依赖写入入口。

### 自动引用检查的范围

- 校验器读取包内 Markdown 的本地链接与图片。行内代码中的明确资源路径（如 `references/guide.md`），以及 `node`、`python`、`python3`、`bash`、`sh` 直接调用的 `scripts/` 入口，以 Skill 根目录解析。
- 对 `scripts/` 下的 JavaScript 和 TypeScript 脚本，校验器检查字面量相对模块导入、CommonJS `require()` 和以 `import.meta.url` 为基准的 `new URL()` 资源。指向包外的资源无法随单个 Skill 交付，会导致验收失败。
- 围栏代码块可能包含示例文件名，动态路径的值也依赖运行输入。这些路径、外部 URL、其他语言脚本的内部依赖及真实行为，需在独立试用时验证。

## 从模板开始

[仓库模板](../templates/skill-template/)将 `name` 与 `description` 留空。复制后填写两项，替换正文提示和示例标签，检查分类与 Agent。Catalog 仅扫描 `skills/`，CLI 跳过缺少有效名称或描述的模板。模板复制步骤与发布检查见[贡献指南](../CONTRIBUTING.md)。
