---
name: forge-skill-authoring
description: 为 Proudcat Forge 创建、修改和验收独立 Agent Skill。在编写 SKILL.md、调整触发描述、拆分参考资料、打包脚本或资源，以及检查元数据、版本、职责重叠或同步 Skill Catalog 时使用。
---

# Forge Skill Authoring

## 用途与触发场景

把可重复的任务写成一个能单独安装、能用实际输入验收的 Skill。用户要求新增能力时，从职责判断开始。用户只要求修正已有 Skill 的触发或步骤时，从该 Skill 的当前行为开始。

## 工作流程

1. **确定交付物。** 从用户给出的一个真实请求中找出输入、预期结果和判定成功的办法。写下一条相邻但应由其他能力处理的请求，用于检验触发边界。在目标仓库的 Catalog 中按用途、标签和同义词查找，再读最接近的 Skill。目标项目尚无 Catalog 时，直接查看其中已有 Skill 的名称和描述。已有 Skill 服务同一用途时，在其目录内修改。新建时给能力取唯一的英文 kebab-case 名称。
2. **选定编辑位置。** 修改已有 Skill 前先读入口、元数据和本次改动涉及的资源。新增时，在目标 Forge 仓库的 `skills` 下创建同名直接子目录，有仓库模板时复制模板并填写空字段。目录与用户指定项目分离时，以用户指定的编辑目标为准。本 Skill 所在的安装目录只用于读取随包资料。
3. **写触发条件和执行步骤。** 在 `SKILL.md` 的 YAML frontmatter 中填写与目录一致的 `name`，用 `description` 同时说明“做出什么”和“什么请求会用到”。正文用中文写明入口条件、关键判断、实际操作、完成信号和交付格式。只有输入差异确实会改变操作时才分支。用第一步的两条请求试读描述。两条都能命中时，写清该能力处理的对象或产物。
4. **按用途拆分资料。** 将所有调用都需要的规则留在入口，条件性细节移入 `references/`，在触发该步骤的位置用相对链接指明何时阅读。可复算的重复操作放进 `scripts/`，要交给用户或嵌入产物的原始素材放进 `assets/`。脚本说明要覆盖所需运行时、输入、输出和失败信号。把随包资源路径相对于脚本本身或入口解析，使调用者从其他工作目录也能使用。
5. **填写元数据并定版本。** `skill.json` 记录独立 SemVer 版本、一个分类、搜索标签数组、支持的 Agent 数组和生命周期状态。分类从 `agent-workflow`、`development`、`game-development`、`automation`、`video`、`tooling` 中选。状态从 `experimental`、`stable`、`deprecated` 中选。首次试用可从 `0.1.0` 开始。更新时按用户可见的变化决定 PATCH（修正）、MINOR（兼容新增）或 MAJOR（不兼容变更）。
6. **验证并同步。** 按[创作验收清单](references/authoring-checklist.md)用真实输入试跑，再检查独立安装。若编辑的是带有 Forge 工具的仓库，在仓库根目录执行以下命令，并检查 Catalog 与 README 中变动的条目。在其他目标目录交付独立 Skill 时，按清单核验目录与行为，并说明哪些仓库级检查需要到 Forge 仓库运行。

```sh
npm ci
npm run catalog:build
npm run validate
npm run catalog:check
npm test
```

## 规则

- 一个目录交付一种能力。仅在确有需要时增加资源或工具，并将外部运行依赖写明。
- `name` 和 `description` 以 frontmatter 为唯一来源。修改源文件后生成 Catalog。以一条具体用户请求判断职责是否重叠，分类相同本身可以共存。
- 保留其他 Skill 的既有行为。变更公开名称、既有输入或输出格式前，检查使用它们的示例与调用方，并说明迁移方法。

## 交付

列出 Skill 目录、版本、具体触发示例、用户可见的变化、实际执行的验证及结果。若发现其他 Skill 职责重叠，指出重叠的请求及本次采取的处理方式。
