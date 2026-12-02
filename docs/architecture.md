# 仓库架构

## 从源文件到安装目录

| 环节 | 输入 | 产出 |
| --- | --- | --- |
| 编写 | `templates/skill-template/`、一个实际任务 | `skills/<name>/` 下独立可用的 Skill |
| 索引 | 每个入口的 frontmatter 和同目录的 `skill.json` | 已排序的 `catalog/skills.json` 和 README 列表 |
| 验收 | 当前工作树、已提交清单、测试夹具 | 结构与引用校验、一致性检查及测试结果 |
| 分发 | GitHub Git 源、选中的名称和 Agent | CLI 维护的项目级或个人级安装 |

### 资源层

每个可分发目录同时包含执行指令和运行时用到的参考、脚本与素材。分类由元数据表达，新增 Skill 时只需新增一个直接子目录。模板位于单独的 `templates/`，仓库维护工具位于 `tools/`。已安装的 Skill 可以在没有整份 Forge 工作树的项目中使用。

### 分发层

GitHub 保存提交历史和可分发内容。使用者把仓库 URL、Skill 名称和目标 Agent 交给 Vercel 的 `skills` CLI。CLI 负责获取源、安装所选单元、维护安装记录、更新与移除。Forge 只负责交付完整的单元与准确的索引。选择性安装的范围是项目里最终留下的 Skill 文件，CLI 获取 Git 源时可以进行临时克隆。[安装指南](installation.md)

### DevPilot 接口

读取端可以用仓库标识、Git 引用与固定路径 `catalog/skills.json` 定位索引。先辨认 `schemaVersion`，再按类别、标签、Agent 或名称筛选。用条目的 `path` 在同一提交读取入口和元数据，以仓库来源与 Skill 名称标识选项。多仓库检索因此可以保留各自的命名空间。私有来源的凭据由读取者的 GitHub 会话提供。[Catalog 格式](catalog-format.md)

下一阶段可逐步增加外部来源、版本历史和兼容性信息。DevPilot 的界面、账户和安装调度属于后续客户端实现。
