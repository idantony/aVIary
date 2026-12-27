# aVIary 简体中文版

本项目基于 [CrumbleCode/aVIary v0.1.18](https://github.com/CrumbleCode/aVIary/releases/tag/v0.1.18)，沿用原项目的 [MIT 许可证](LICENSE)。这是社区维护的中文分支，保留原有的英语和荷兰语。

## 确认版本

请先退出正在运行的旧版 aVIary，再启动新版。左上角会显示当前程序的版本号。右上角若出现「上游更新」，显示的是可供下载的上游版本。0.1.18 支持在同一目录从 VODKA 升级到 Vodka Continued 时保留原有模组和配置。

## 第一次使用

1. 在 Windows 10 或 11（x64）上打开 `aviary.exe`。中文系统默认显示简体中文，也可在欢迎页的语言菜单中选择「简体中文」。
2. 点击「开始使用」，选择运行器所在的文件夹。使用 VODKA 时，请选择解压后包含 `vodka.exe` 的文件夹。也可以直接把该文件夹拖入窗口。
3. 在「发现」中按名称、作者或中文分类搜索。例如搜索「载具」可找到归入该分类的模组。安装前请确认作者、来源、依赖和兼容提示。
4. 打开模组详情查看介绍和使用方法。选择版本后，「更新内容」会随之切换。点击对应段落的「查看原文」可以核对快捷键、文件名和作者的完整说明，点击「查看中文」即可切回。
5. 在「我的模组」中启用、停用或移除模组。在「使用指南」里集中查看已安装模组的操作说明和按键。可在「设置 → 外观 → 语言」中更换语言，或恢复为「跟随 Windows」。

游戏运行时请勿更改模组文件。建议先备份存档，并避免用多个管理器同时改动同一套模组。

## 汉化范围

- 界面包含 417 条简体中文文案，覆盖初次配置、分类、冲突提示、使用指南、评论和投票等。社区用户发表的评论保留原文。
- 译文对应 [aVIary-registry](https://github.com/CrumbleCode/aVIary-registry) 在 2026 年 12 月 27 日 09:24（北京时间）核对的目录（© 2026 CrumbleCode，MIT）。涵盖 501 个模组的简介、220 个模组的详细介绍和 490 个模组的使用说明，去重后分别为 501、212 和 480 条。另有 97 处附加说明，去重后为 14 条。没有提供操作说明的 11 个模组只显示已有资料。
- 目录中有 1,776 条非空版本说明，去重后为 1,756 条。80 条更新记录按目录原文翻译，其余 1,676 条以「更新要点」呈现。部分作者只提供了链接，部分原文在目录内已经截断。安装和备份前请核对作者原文或项目页面。
- 优先显示作者提供的中文。内置译文仅匹配官方目录中相同的英文原文，不改写签名目录或安装数据。新增、改写或来自其他目录的内容若没有中文，会显示原文。模组名、文件名和部分游戏内菜单名保留原拼写，便于对照。汉化不涉及游戏或模组内部文件。
- 此分支沿用上游的模组目录与校验流程，不含游戏、运行器或模组。应用内的软件更新指向上游，安装上游版本可能会覆盖汉化。模组更新不受影响。

## 本地构建

准备 Node.js 24、稳定版 Rust（Windows MSVC 工具链）、Visual Studio 2022 的「使用 C++ 的桌面开发」组件、Windows SDK 和 WebView2 运行时。在仓库根目录的 PowerShell 中运行以下命令。

```powershell
Set-Location app
npm.cmd ci --ignore-scripts
npm.cmd test
npm.cmd run lint
npm.cmd run tauri -- build --no-bundle --ci -- --locked
Set-Location ..
cargo.exe test --workspace --locked
```

默认生成的独立程序位于 `target\release\aviary.exe`。此构建不需要上游的发行签名密钥。配置和缓存沿用上游默认的 `%LOCALAPPDATA%\aviary` 目录。

语言资源位于 [app/src/i18n/zh-CN.json](app/src/i18n/zh-CN.json)。同步上游后，运行 `npm.cmd run test:i18n` 可检查界面文案、占位符、数量显示及目录译文的匹配规则。目录译文位于同一目录下的 `*.zh-CN.json` 中。其中 `updates.zh-CN.json` 按作者原始英文字段的 UTF-8 字节计算 SHA-256 键，保留换行和空格差异。条目的 `summary: true` 表示仅提供要点。

### 检查目录译文

将 [官方目录](https://raw.githubusercontent.com/CrumbleCode/aVIary-registry/published/index.json) 保存到仓库外，在仓库根目录使用 Node.js 24 运行 `node.exe app/scripts/check-catalog.mjs ..\parts\index.json`，按实际位置调整路径。脚本只读本地文件，输出每类文案的总数、去重数和缺译清单。发现缺译时退出码为 1。更新文案后再次运行即可核对覆盖率。下载量、星标等统计变化不会触发缺译。
