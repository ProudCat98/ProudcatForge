# 贡献指南

## 新增或修改 Skill

1. 说明目标用户会提出的一个真实请求、输入和可验证的交付物。搜索[Catalog](catalog/skills.json)，比较相近 Skill 的触发条件与输出。相同职责优先改进已有 Skill。
2. 选择唯一的英文 kebab-case 名称。使用 1–64 个字符的小写字母、数字和连字符，避免首尾或连续连字符。新增时，在仓库根目录执行下列命令，并将示例变量值换为已选名称。目录已经存在时先查看其中的内容。

   ```sh
   skill_name=your-skill-name
   mkdir "skills/$skill_name" && cp -R templates/skill-template/. "skills/$skill_name/"
   ```

3. 填写 `SKILL.md` 的 `name` 和 `description`，把正文提示替换为可执行流程和验收方法。按需加入参考资料、脚本、素材，确保从包外工作目录调用时仍能找到资源。
4. 编辑 `skill.json` 中的版本、分类、标签、支持的 Agent 和状态。已有 Skill 变更按 SemVer 更新，受影响的入口或兼容性写清迁移方法。[Skill 规范](docs/skill-spec.md) · [版本规则](docs/versioning.md)
5. 独立试用这项能力，检查真实请求的产出，重新生成 Catalog，再进行仓库校验。贡献第三方内容时先核实来源、许可和分发条件，并保留要求的归属信息。

## 本地校验

在仓库根目录使用 Node.js 22.20 或更高版本。

```sh
npm ci
npm run catalog:build
npm run validate
npm run catalog:check
npm test
```

`catalog:build` 根据 Skill 源文件更新 Catalog 和 README 清单。检查差异后，将这两份生成结果与源文件一起提交。`catalog:check` 只读比对提交内容。脚本或资源有变化时，在临时目录重放一条使用场景，记录输入、实际结果和版本。

## 提交

提交标题采用 `emoji 类型: 中文简述`，例如 `✨ feat: 新增关卡配置校验技能`。提交聚焦一个目的。PR 说明触发场景、Skill 版本、实际运行的检查结果及兼容性影响。全部类型见[项目提交约定](AGENTS.md)。
