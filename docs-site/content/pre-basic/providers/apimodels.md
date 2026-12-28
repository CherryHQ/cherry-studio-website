# APIMODELS

[APIMODELS](https://apimodels.app/) 是一个按量计费的多模型与多模态统一网关，通过单一密钥同时提供 **OpenAI 兼容协议**、**Anthropic 原生 `/v1/messages` 协议** 以及 **托管 MCP 多模态工具服务**。在 Cherry Studio 中一次添加即可同时用于常规对话、知识库检索、[智能体（Cherry Agent）](../../advanced-basic/agent.md) 与多模态生成。

## 获取 API Key

1. 前往 [APIMODELS 控制台](https://apimodels.app/console/api-keys) 注册并登录账号；
2. 点击创建密钥，复制以 `sk-` 开头的 API Key；
3. 按需充值额度（按实际调用量计费，失败请求不扣费）。

## 在 Cherry Studio 配置双协议服务商

通过 Cherry Studio 的 [自定义服务商](zi-ding-yi-fu-wu-shang.md) 功能，可以在同一个服务商条目下同时配置 OpenAI 与 Anthropic 两个原生端点：

1. 打开 Cherry Studio 左下角【设置】→【模型服务】；
2. 点击服务商列表底部的【+ 添加服务商】；
3. 按以下参数填写端点信息：
   * **提供商名称**：`APIMODELS`
   * **API 密钥**：填入 `sk-...`
   * **OpenAI API 地址**：`https://api.apimodels.app/v1`
   * **Anthropic API 地址**：`https://api.apimodels.app`
4. 点击【添加】保存，进入服务商详情页后点击【获取模型列表】（或点击【+】手动添加所需模型 ID），完成【检测】后开启右上角启用开关。

{% hint style="info" %}
Cherry Studio 会自动向 Anthropic 端点拼接 `/v1/messages` 路径，因此【Anthropic API 地址】请填写根地址 `https://api.apimodels.app`，无需手动附加 `/v1`。完整模型目录与协议参数请参考 [APIMODELS 官方文档](https://apimodels.app/docs)。
{% endhint %}

## 常见模型与协议分工

| 典型用途 | 推荐模型 ID 示例 | 走哪个端点 |
| --- | --- | --- |
| 代码编写、复杂推理与日常对话 | `gpt-6-sol`、`gpt-6-luna`、`deepseek-v4-flash` | OpenAI 端点（`https://api.apimodels.app/v1`） |
| [智能体（Cherry Agent）](../../advanced-basic/agent.md) 与 Claude 原生工具调用 | `claude-sonnet-5-5`、`claude-opus-5-5` | Anthropic 原生端点（`https://api.apimodels.app`） |

## 接入多模态 MCP 服务器（可选）

如果希望在 Cherry Studio 对话或智能体工作区中直接调用图片生成、矢量 SVG、视频生成（Kling / Wan / Grok）、语音合成与 3D 建模工具，可以在【扩展中心】→【MCP】→【添加】中配置 APIMODELS 托管或本地 MCP 服务（详见 [MCP 与外部工具](../../advanced-basic/extensions/mcp/README.md)）：

* **方式一：远程 Streamable HTTP（免安装）**
  * **类型**：`Streamable HTTP`
  * **URL**：`https://api.apimodels.app/mcp`
  * **请求头（Headers）**：`Authorization: Bearer sk-...`
* **方式二：本地 STDIO 启动**
  * **命令**：`npx`
  * **参数**：`-y apimodels-mcp`
  * **环境变量**：`APIMODELS_API_KEY=sk-...`

<details>

<summary>为什么推荐同时填写 Anthropic 原生端点？</summary>

Cherry Studio 的智能体（Cherry Agent）依赖 Anthropic 原生 Messages 协议以获得完整的工具流式调用与上下文缓存体验。APIMODELS 原生支持 `/v1/messages`，填写 `https://api.apimodels.app` 后无需经过协议转换即可直接驱动智能体。

</details>

***

### 获取帮助与提交反馈

如果您在配置或使用过程中遇到任何疑问、Bug 或有功能改进建议，请参考 [反馈与建议](../../question-contact/suggestions.md) 中提供的官方渠道。
