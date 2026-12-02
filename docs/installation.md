# 安装到 Codex

在准备使用 Skill 的项目目录运行安装命令。

```sh
npx skills add ProudCat98/ProudcatForge
```

如果 CLI 显示选择界面，选 `forge-skill-authoring`、`Codex` 和 `Project`。这是公开仓库，安装时可以直接使用上面的仓库名。希望在多个项目中使用它，可以在命令末尾加 `-g`，或在选择安装范围时选 `Global`。

## 指定 Skill 和安装位置

| 范围 | 安装命令 | Codex 读取位置 |
| --- | --- | --- |
| 当前项目 | `npx skills add ProudCat98/ProudcatForge --skill forge-skill-authoring --agent codex --yes` | `.agents/skills/forge-skill-authoring/` |
| 当前用户的各个项目 | `npx skills add ProudCat98/ProudcatForge --skill forge-skill-authoring --agent codex -g --yes` | `~/.agents/skills/forge-skill-authoring/` |

`--yes` 跳过交互。项目级安装会在消费项目生成 `skills-lock.json`，可随项目提交以复现安装。CLI 默认管理共享目录和所需的符号链接。需要为不同 Agent 建立独立副本时，在安装命令末尾加 `--copy`。[CLI 官方安装文档](https://github.com/vercel-labs/skills/blob/main/docs/commands.md)

## 查看、批量和全部安装

加上 `--list` 可以先查看仓库当前发布的 Skill。

```sh
npx skills add ProudCat98/ProudcatForge --list
```

当仓库有多个 Skill 时，可以在开头那条交互安装命令中一次勾选多项。写脚本时，把清单中选定的名称用空格隔开，放在同一个 `--skill` 后。要安装仓库中的全部 Skill，运行下面这条命令。星号用引号包住，避免被 shell 展开。

```sh
npx skills add ProudCat98/ProudcatForge --skill '*' --agent codex --yes
```

## 检查、更新和卸载

先运行 `npx skills check` 检查更新，再按安装范围选对应命令。

| 操作 | 当前项目 | 个人级 |
| --- | --- | --- |
| 查看已安装项 | `npx skills list --agent codex` | `npx skills list --agent codex -g` |
| 更新指定 Skill | `npx skills update forge-skill-authoring --project` | `npx skills update forge-skill-authoring -g` |
| 完全移除指定 Skill | `npx skills remove forge-skill-authoring --yes` | `npx skills remove forge-skill-authoring -g --yes` |

表中的卸载命令会移除同一范围内各 Agent 共用的这项 Skill。需要保留其他 Agent 的安装时，在 `remove` 命令中加 `--agent codex`，然后用 `list` 核对。CLI 1.10.0 在限定 Agent 时可能保留共享文件和锁记录，能读取该共享目录的 Agent 仍可发现它。

## 可选的环境与 SSH 检查

安装需要 Git 和 Node.js 22.20.0 或更高版本。遇到启动错误时，可运行 `git --version`、`node -v` 和 `npx skills --help`。使用 nvm 的用户可用 `nvm install 22`、`nvm use 22` 在当前终端选择 Node.js。首次运行 `npx` 时，npm 可能提示下载 `skills` CLI。

偏好使用已有 GitHub SSH 身份的用户，可以显式指定 SSH 来源。先测试身份和仓库读取权限，再用 SSH 地址列出可安装的 Skill。

```sh
ssh -T git@github.com
git ls-remote git@github.com:ProudCat98/ProudcatForge.git HEAD
npx skills add git@github.com:ProudCat98/ProudcatForge.git --list
```

SSH 测试显示 `successfully authenticated` 即表明身份验证成功。GitHub 禁用交互式 shell，这一步可能返回状态 1。安装命令中也可以用同一 SSH 地址替换仓库简写。
