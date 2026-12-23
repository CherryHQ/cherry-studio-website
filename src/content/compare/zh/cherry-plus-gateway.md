# 如何在 WorkBuddy、Codex 等第三方 Agent 中使用 Cherry Plus 模型

已经订阅了 Cherry Plus，想在 WorkBuddy、Codex 等工具里用上同一批模型？通过 Cherry Studio 的 **统一网关**，你可以直接使用订阅中的模型，无需再为这些模型单独购买服务或申请 API Key。

下面以 WorkBuddy 为例，只需两步，就能在同一台电脑上用起来。

## 第一步，启动统一网关

在 Cherry Studio 登录已开通 Cherry Plus 的账号，确认想用的模型能正常对话。打开左下角的 **启动台**，选择 **统一网关**。

![在启动台中找到统一网关](/images/cherry-plus-gateway/1.webp)

点击 **启动**，等状态变为 **运行中**。接下来要找到两项信息，图中的编号可以和第二步的表格对照。

- **① 接口地址**　先看你使用的工具要求哪种接口，再到 **本机接入** 里复制对应那一行的地址。图中标出的 OpenAI 是 WorkBuddy 的示例。其他工具如果要求 Anthropic 或基础 URL（Base URL），就复制对应的 Anthropic 接口地址或页面顶部的基础 URL。
- **② 模型名**　在列表里搜索想用的模型，点击右侧的复制按钮。遇到同名模型，选择名称以 `cherryai-subscription:` 开头的那一项，复制时保留完整名称。

本机使用通常可以留空 **③ API 密钥**。如果工具要求必填，再从网关页面复制。

![统一网关中的接口地址、模型名和 API 密钥，图中以 WorkBuddy 使用的 OpenAI 接口为例](/images/cherry-plus-gateway/2.webp)

## 第二步，以 WorkBuddy 为例接入模型

打开 WorkBuddy 的 **模型配置**，点击 **添加模型**。这个窗口提示「仅支持 OpenAI 兼容协议 API」，所以这里要复制统一网关中 **OpenAI** 这一行的完整地址。

| WorkBuddy 配置项 | 填写内容 |
| --- | --- |
| 供应商 | 选择 **自定义** |
| 接口地址 | 粘贴 **① 接口地址**（OpenAI 行） |
| API Key | 本机可留空，若必填则粘贴 **③ API 密钥** |
| 模型名称 | 粘贴 **② 模型名** |

![WorkBuddy 添加模型窗口中的供应商、接口地址、API Key 和模型名称](/images/cherry-plus-gateway/3.webp)

点击 **保存**，新建对话并选中刚添加的模型就能正常使用了。

![WorkBuddy 收到模型回复，回复下方显示 Cherry Plus 订阅模型名称](/images/cherry-plus-gateway/4.webp)

> **使用提示**
>
> 使用这些模型时，请保持 Cherry Studio 和统一网关运行。下次打开 Cherry Studio 时，网关会自动启动。如果不再需要，可以回到统一网关页面点击 **停止**。
