# 贡献指南

## 新增脚本

为脚本选择一个稳定的英文短名（slug），使用小写字母、数字和连字符，例如 `example-reader`。目录名和文件名前缀保持一致。一个脚本支持多个网站时，在元数据里写多条 `@match` 即可。

在仓库根目录运行以下 PowerShell 命令，将示例短名改成你的脚本短名。命令会创建新目录，并替换两个模板里的 `__SLUG__`。

```powershell
$slug = 'example-reader'
$dir = New-Item -ItemType Directory -Path "scripts/$slug" -ErrorAction Stop
foreach ($file in 'script.user.js', 'README.md') {
    $name = $file.Replace('script.user.js', "$slug.user.js")
    $content = Get-Content -LiteralPath "templates/$file" -Raw -Encoding UTF8
    [System.IO.File]::WriteAllText((Join-Path $dir.FullName $name), $content.Replace('__SLUG__', $slug))
}
```

也可以手动复制 `templates/` 下的两个文件到 `scripts/<slug>/`，将 `script.user.js` 改名为 `<slug>.user.js`，再替换两处文件中所有的 `__SLUG__`。

## 实现与测试

- 填写两个文件里的 `__NAME__` 和 `__DESCRIPTION__`，补全说明文档中其余占位符。没有额外权限、存储或外部请求时，明确写「无」。
- 将示例 `@match` 换成实际需要的最小范围。需要油猴 API 时，将 `@grant none` 替换为具体授权，逐项说明用途。
- 在自执行函数中编写功能。页面会动态加载内容时，检查重复执行是否产生多个按钮或监听器。
- 在油猴管理面板中新建脚本，粘贴完整源码并保存。刷新目标页面验证功能，再检查不匹配的页面以及停用后的表现。
- 如果本机安装了 Node.js，可以额外运行 `node --check scripts/example-reader/example-reader.user.js` 检查语法。

## 发布与更新

首次发布时，在根 README 的脚本目录中删除空状态提示，按下面的格式添加一行。替换示例短名、名称、网站和功能描述。

```markdown
| [示例阅读助手](scripts/example-reader/) | example.com | 调整正文宽度 | [安装](https://raw.githubusercontent.com/Liwncy/x-userscripts/main/scripts/example-reader/example-reader.user.js) |
```

安装和更新链接都指向 `main` 分支上的源码。合入后，确认未登录的浏览器可以访问源码，并从根 README 点击安装验证。若仓库为私有，公开安装链接无法直接使用。

后续发布时，递增脚本的 `@version`，在对应 README 的更新记录顶部写明变化。保持 `@name`、`@namespace` 和文件路径稳定，避免影响已有安装的识别和更新。
