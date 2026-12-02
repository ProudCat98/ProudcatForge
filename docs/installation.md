# 安装到 Codex

在要使用 Skill 的项目目录运行命令。使用者只需安装所选 Skill。`npm ci` 是 Forge 仓库维护者运行校验时使用的命令。

## 检查环境和仓库访问

```sh
node -v
npx skills --help
ssh -T git@github.com
forge_source=git@github.com:ProudCat98/ProudcatForge.git
git ls-remote "$forge_source" HEAD
npx skills add "$forge_source" --list
```

CLI 要求 Node.js 22.20.0 或更高版本。版本不足时，可以用已安装的 nvm 在当前终端运行 `nvm install 22` 和 `nvm use 22`。GitHub 的 SSH 测试会在问候语中显示登录账号，认证成功也可能因不提供交互式 shell 而返回状态 1。随后用 `git ls-remote` 检查该账号对指定仓库的读取权限。

私有仓库需要授予相应账号读取权限，SSH 使用本机已有的密钥与 SSH agent。保持私钥在本机，仓库及安装命令只需要 Git 地址。首次运行 `npx` 时 npm 可能提示下载 CLI。[官方 CLI 文档](https://github.com/vercel-labs/skills/blob/main/docs/commands.md)

## 单个安装

**项目级**适合团队项目或只对某一代码库有用的工作流。成功后检查 `.agents/skills/forge-skill-authoring/SKILL.md`。CLI 会在消费项目记录 `skills-lock.json`，便于复现安装。

```sh
npx skills add "$forge_source" --skill forge-skill-authoring --agent codex --yes
npx skills list --agent codex
```

**个人级**适合多个项目都要使用的能力。加 `--global` 后，Codex 从 `~/.agents/skills/` 发现该项。

```sh
npx skills add "$forge_source" --skill forge-skill-authoring --agent codex --global --yes
npx skills list --agent codex --global
```

`--yes` 接受本次选择。`--agent codex` 指定目标 Agent。默认让 CLI 管理共享目录与符号链接。Codex 直接读取共享目录，目录内可以显示为普通文件。需要为不同 Agent 维护独立副本时在 `add` 命令末尾加 `--copy`。[官方 Agent 路径表](https://github.com/vercel-labs/skills/blob/main/docs/agents.md)

## 批量和全部安装

先用 `--list` 查看当前源。仓库发布第二项后，将下面的示例变量改为实际名称。多个名称可以紧接同一 `--skill`，也可以重复使用该选项。

```sh
second_skill='another-published-skill'  # 替换为已发布的第二个名称
npx skills add "$forge_source" --skill forge-skill-authoring "$second_skill" --agent codex --global --yes
```

安装当前源提供的全部 Skill 时给星号加引号，防止 shell 将它展开成当前目录文件名。省略 `--global` 即可把同一选择应用到当前项目。

```sh
npx skills add "$forge_source" --skill '*' --agent codex --global --yes
```

## 检查与更新

```sh
npx skills check
npx skills update forge-skill-authoring --project
npx skills update forge-skill-authoring --global
```

`check` 查询更新。按安装位置选择其中一条 `update` 命令。项目级安装可以用 `skills-lock.json` 核对来源和更新后的提交。Catalog 的 SemVer 表示维护者声明的兼容性，CLI 的安装记录用于跟踪实际源文件。

## 卸载

完全移除所选作用域内的这项 Skill，运行对应的一组命令。

```sh
# 当前项目
npx skills remove forge-skill-authoring --yes
npx skills list --agent codex

# 个人级
npx skills remove forge-skill-authoring --global --yes
npx skills list --agent codex --global
```

这些命令也会移除同一作用域内其他 Agent 对同名 Skill 的安装。需要保留其他 Agent 时可用 `--agent codex` 限定移除目标，再检查共享目录和安装列表。Codex 与其他 Agent 可直接读取同一个 `.agents/skills/`。在 CLI 1.10.0 中，限定 Agent 的移除可能保留这份共享文件和锁记录，其他消费者仍可使用它。
