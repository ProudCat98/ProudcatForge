# 仓库变更记录

记录影响整个资源库的变动。单个 Skill 的当前版本见 [Catalog](catalog/skills.json)，版本演进规则见[版本管理](docs/versioning.md)。

## 2026-12-02 · 新增试玩游戏效果图 Skill

- 导入 `playable-game-mockups` 0.1.0，归入 `game-development`。支持按玩法状态制作首帧和流程效果图、适配横竖屏布局，并从可编辑 PSD 导出约定画面。

## 2026-12-02 · 首次发布

- 发布 `forge-skill-authoring` 0.1.0 和新增 Skill 的标准模板。
- 发布 Catalog 格式 v1，自动从 Skill 源文件生成 JSON 和 README 清单。
- 加入结构、元数据、本地引用、Schema 和生成结果校验，使用 Node.js 原生测试与 GitHub Actions 验收提交。
- 编写 Codex 项目级和个人级安装、批量选择、更新、卸载，以及独立版本管理说明。
