# 版本与兼容性

每个 Skill 独立演进。发布一次变更时，在该 Skill 的 `skill.json` 中更新 `version`，重新生成 Catalog 和 README 清单。未涉及的 Skill 保持自己的发布节奏。

## 决定版本号

先确认用户或调用方依赖的输入、命令、输出和触发范围，再采用语义化版本号。[SemVer 2.0.0](https://semver.org/lang/zh-CN/)

| 改动 | 增量 | 从 `1.2.3` 升级的示例 |
| --- | --- | --- |
| 修正错误路径、补充遗漏步骤、澄清已有行为 | PATCH | `1.2.4` |
| 新增可选输入、输出格式或一条兼容工作流 | MINOR | `1.3.0` |
| 移除已有入口、增加必填输入、更改既有输出契约 | MAJOR | `2.0.0` |

首次试用可用 `0.1.0`，稳定承诺明确后可发布 `1.0.0`。SemVer 也支持预发布及构建标识，如 `1.1.0-beta.1` 和 `1.1.0+build.7`。同一已发布版本应能对应确定的 Skill 内容。

生命周期由独立的 `status` 描述。试用阶段使用 `experimental`，承诺维护的版本使用 `stable`，计划退出使用的能力切换为 `deprecated` 并在入口注明替代方式或迁移步骤。

## 记录与分发

1. 修改目标 Skill，更新其元数据中的版本。破坏兼容性的变化在说明中写明旧用法、新用法和迁移方法。
2. 执行 `npm run catalog:build`，检查条目和 README 清单的差异。维护者可在仓库级 CHANGELOG 记录影响整体分发或用户的变化，内容较多的 Skill 也可随包维护自己的变更记录。
3. 执行 `npm run validate`、`npm run catalog:check` 与 `npm test`。发布时将源文件和生成结果放入同一提交，以便按 Git 提交追溯。

Catalog 的 `schemaVersion` 描述数据结构的兼容性，单个 Skill 更新时通常沿用该值。CLI 从 Git 来源安装和检查变化，Forge 的 `version` 供用户和 Catalog 消费者比较。维护 Skill 版本号时也要提交实际改动，并在需要分发时推送仓库。[Catalog 格式](catalog-format.md) · [CLI 上游文档](https://github.com/vercel-labs/skills)
