# x-userscripts

一个浏览器用户脚本（油猴脚本）合集。每个脚本都可以独立安装、更新和停用。

## 脚本目录

| 脚本 | 适用网站 | 功能 | 安装 |
| --- | --- | --- | --- |
| [抖书 · 会话模式](scripts/doushu/) | 抖音网页版 | 用群聊界面浏览作品、播放视频和查看评论（实验版） | [安装](https://raw.githubusercontent.com/Liwncy/x-userscripts/main/scripts/doushu/doushu.user.js) |

## 安装与使用

1. 在浏览器中安装 [Tampermonkey（油猴）](https://www.tampermonkey.net/)。
2. 在上方目录中点击脚本名称查看说明，确认适用页面、所需权限和数据用途。
3. 点击对应的「安装」，在脚本管理器中核对信息并确认安装。
4. 打开或刷新目标页面，按脚本说明使用。

如果点击安装后只看到源码，请检查扩展是否已启用并允许运行用户脚本。也可以在油猴管理面板中新建脚本，粘贴完整源码并保存。

脚本更新可在油猴管理面板中检查。要停用或卸载某个脚本，在面板中找到它并关闭开关或删除即可。

## 反馈问题

请先查看对应脚本的使用说明，再到 [Issues](https://github.com/Liwncy/x-userscripts/issues) 提交脚本名称与版本、浏览器和脚本管理器版本、复现步骤、预期结果和实际表现。请先去掉截图和网址中的个人信息。

## 开发与维护

```text
scripts/
└── <slug>/            每个脚本独立维护
    ├── <slug>.user.js 可直接安装的脚本
    ├── README.md      使用说明、权限和更新记录
    └── assets/        可选，存放截图等资源
templates/             脚本和说明文档模板
CONTRIBUTING.md        创建、测试与发布流程
```

新增脚本时，从 [贡献指南](CONTRIBUTING.md) 开始。仓库采用原生 JavaScript，无需安装项目依赖或运行构建命令。
