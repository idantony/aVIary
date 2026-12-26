# aVIary 简体中文版

本项目基于 [CrumbleCode/aVIary v0.1.15](https://github.com/CrumbleCode/aVIary/releases/tag/v0.1.15)，沿用原项目的 [MIT 许可证](LICENSE)。这是社区维护的中文分支，保留原有的英语和荷兰语。

## 第一次使用

1. 在 Windows 10 或 11（x64）上打开 `aviary.exe`。中文系统默认显示简体中文，也可在欢迎页的语言菜单中选择「简体中文」。
2. 点击「开始使用」，选择运行器所在的文件夹。使用 VODKA 时，请选择解压后包含 `vodka.exe` 的文件夹。也可以直接把该文件夹拖入窗口。
3. 在「发现」中按名称、作者或中文分类搜索。例如搜索「载具」可找到归入该分类的模组。安装前请确认作者、来源、依赖和兼容提示。
4. 在「我的模组」中启用、停用或移除模组。在「设置 → 外观 → 语言」中可以更换语言，或恢复为「跟随 Windows」。

游戏运行时请勿更改模组文件。建议先备份存档，并避免用多个管理器同时改动同一套模组。

## 汉化范围

- 界面、初次配置、搜索分类、模组清单、安装与冲突提示、错误摘要和更新提示均提供简体中文。
- 附带 [aVIary-registry](https://github.com/CrumbleCode/aVIary-registry) 在 2026 年 12 月 26 日收录的 444 条模组简介译文（© 2026 CrumbleCode，MIT）。程序优先使用作者提供的中文，仅为通过审核且英文原文完全匹配的官方目录条目显示本地译文，不修改签名目录。
- 模组名称、详细说明、使用方法、技术日志和上游发布说明可能保留原文。新增或改写的简介在缺少中文时也会显示原文。
- 此分支沿用上游的模组目录与校验流程，不含游戏、运行器或模组。应用内的软件更新指向上游，安装上游版本可能会覆盖汉化。模组更新不受影响。

## 本地构建

准备 Node.js 24、稳定版 Rust（Windows MSVC 工具链）、Visual Studio 2022 的「使用 C++ 的桌面开发」组件、Windows SDK 和 WebView2 运行时。在仓库根目录的 PowerShell 中运行以下命令。

```powershell
Set-Location app
npm.cmd ci --ignore-scripts
npm.cmd run test:i18n
npm.cmd run lint
npm.cmd run tauri -- build --no-bundle --ci -- --locked
Set-Location ..
cargo.exe test --workspace --locked
```

默认生成的独立程序位于 `target\release\aviary.exe`。此构建不需要上游的发行签名密钥。配置和缓存沿用上游默认的 `%LOCALAPPDATA%\aviary` 目录。

语言资源位于 [app/src/i18n/zh-CN.json](app/src/i18n/zh-CN.json)。同步上游后，运行 `npm.cmd run test:i18n` 可检查遗漏的文案、占位符及数量显示。
