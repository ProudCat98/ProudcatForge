# Skill Catalog v1

固定入口为 `catalog/skills.json`，编码为 UTF-8。根对象包含整数 `schemaVersion`（目前为 `1`）和数组 `skills`。无条目时数组为空。正式文件和机器可读约束分别见 [Catalog](../catalog/skills.json) 与 [JSON Schema](../catalog/skills.schema.json)。

| 条目字段 | 来源 | 消费者用途 |
| --- | --- | --- |
| `name` | `SKILL.md` frontmatter | 仓库内唯一的安装与检索名称 |
| `description` | 同一 frontmatter | 描述能力、输入或触发场景 |
| `version` | `skill.json` | 该 Skill 的 SemVer 版本 |
| `category` | `skill.json` | 一个主分类 |
| `tags` | `skill.json` | 搜索标签字符串数组 |
| `agents` | `skill.json` | 支持的 Agent 名称字符串数组 |
| `status` | `skill.json` | `experimental`、`stable` 或 `deprecated` |
| `path` | 目录 | 相对于仓库根的 `skills/<name>`，使用正斜线 |

## 生成和检查

在仓库根运行 `npm run catalog:build`。生成器扫描 `skills/` 的直接子目录，按名称排序，采用固定字段顺序、缩进与换行。相同源文件会生成相同的字节。README 的 `skills:start` 与 `skills:end` 标记之间同步展示同一批条目。`npm run catalog:check` 只读比较两份结果，发现差异时返回非零状态。

## 客户端示例

已授权的 GitHub 会话可通过 Contents API 获取 `main` 上的原始 JSON。需要可复现的读取时，将 `ref=main` 改为完整提交 SHA。

```sh
gh api -H 'Accept: application/vnd.github.raw+json' \
  'repos/ProudCat98/ProudcatForge/contents/catalog/skills.json?ref=main'
```

公开可读仓库也可从 GitHub Raw 读取[当前目录](https://raw.githubusercontent.com/ProudCat98/ProudcatForge/main/catalog/skills.json)。私有来源使用具备该仓库内容读取权限的 API 会话。客户端将来源、提交和条目一起保存，便于区分多仓库中的同名 Skill。

## 兼容性

v1 读取者应忽略未知的可选字段，保留已有字段含义。读取到未知主格式时先报告不支持的 `schemaVersion`。改变必填字段类型或含义需要发布新的格式版本，记录迁移方式。新增 Skill 或单个 Skill 升级只需要重新生成目录。
