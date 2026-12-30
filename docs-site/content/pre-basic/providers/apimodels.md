# APIMODELS

[APIMODELS](https://apimodels.app/) 是一个按量计费的多模型与多模态统一网关，通过单一密钥同时提供 **OpenAI 兼容协议**、**Anthropic 原生 `/v1/messages` 协议** 以及 **托管 MCP 多模态工具服务**。在 Cherry Studio 中一次添加即可同时用于常规对话、知识库检索、[智能体（Cherry Agent）](../../advanced-basic/agent.md) 与多模态生成。

## 获取 API Key

1. 前往 [APIMODELS 控制台](https://apimodels.app/console/api-keys) 注册并登录账号；
2. 点击创建密钥，复制以 `sk_` 开头的 API Key；
3. 按需充值额度（按实际调用量计费，失败请求不扣费）。

## 在 Cherry Studio 配置双协议服务商

APIMODELS 不在 Cherry Studio 内置服务商列表中，需要通过 [自定义服务商](zi-ding-yi-fu-wu-shang.md) 添加。同一个服务商条目下可以同时配置 OpenAI 与 Anthropic 两个端点：

1. 打开 Cherry Studio 左下角【设置】→【模型服务】；
2. 点击服务商列表底部的【+ 添加服务商】；
3. 按以下参数填写：
   * **提供商名称**：`APIMODELS`
   * **API 密钥**：填入 `sk_...`
   * **端点设置 → OpenAI**：`https://api.apimodels.app/v1`
   * **端点设置 → Anthropic**：`https://api.apimodels.app`
4. **设置默认对话端点（重要）**：新建的自定义服务商默认使用 OpenAI 端点，通过【同步模型】或 API 设置向导加入的模型都会走默认端点。请按主要用法选择：
   * **以 Claude / Cherry Agent 为主**：在【端点设置】中点击 Anthropic 右侧的【设为默认】（已创建的服务商在【请求配置】中修改）。之后同步或向导加入的模型都会走 `/v1/messages`。
   * **以 GPT / DeepSeek 等模型为主**：保持 OpenAI 为默认即可。
   * **Claude 与 GPT / DeepSeek 混用**：一个默认端点无法同时满足两类模型。按主要使用的一类设置默认后，另一类模型需在模型列表中打开【编辑模型】→【模型用途】→【对话协议】单独切换（API 设置向导里的手动添加弹窗不显示该选项）；也可以拆成两个自定义服务商，分别以 OpenAI 和 Anthropic 为默认。
5. 点击【添加】保存（若自动弹出【选择模型】向导，可先点击【跳过】）；进入服务商详情页后点击【同步模型】，在列表中点击所需对话模型右侧的【+】逐个添加（或点击【同步模型】旁的【+】手动添加模型 ID），完成【检测】后开启右上角启用开关。

{% hint style="warning" %}
APIMODELS 的模型列表包含 200 多个模型，其中有视频、图像、音频、3D、向量（embedding）等非对话模型，Cherry Studio 会把它们都显示为对话模型。请只点击模型行右侧的【+】逐个添加需要的对话模型，不要使用右上角的【添加全部模型】或分组行的【添加整个分组】；也可以点击【同步模型】旁的【+】手动添加。
{% endhint %}

{% hint style="info" %}
Cherry Studio 会自动向 Anthropic 端点拼接 `/v1/messages` 路径，因此【端点设置 → Anthropic】请填写根地址 `https://api.apimodels.app`，无需手动附加 `/v1`。完整模型目录与协议参数请参考 [APIMODELS 官方文档](https://apimodels.app/docs)。
{% endhint %}

## 常见模型与协议分工

下表的端点分工以完成上面第 4 步设置为前提。

| 典型用途 | 推荐模型 ID 示例 | 建议对话协议 |
| --- | --- | --- |
| 代码编写、复杂推理与日常对话 | `gpt-6-sol`、`gpt-6-luna`、`deepseek-v4-flash` | OpenAI（`https://api.apimodels.app/v1`） |
| [智能体（Cherry Agent）](../../advanced-basic/agent.md) 与 Claude 原生工具调用 | `claude-sonnet-5-5`、`claude-opus-5-5` | Anthropic（`https://api.apimodels.app`） |

## 接入多模态 MCP 服务器（可选）

如果希望在 Cherry Studio 对话或智能体工作区中直接调用图片生成、矢量 SVG、视频生成（Kling / Wan / Grok）与语音合成工具，可以在【扩展】→【MCP】→【添加】→【添加自定义 MCP 服务器】中配置 APIMODELS 托管或本地 MCP 服务（详见 [MCP 与外部工具](../../advanced-basic/extensions/mcp/README.md)）：

* **方式一：远程 Streamable HTTP（免安装）**
  * **类型**：`可流式传输的 HTTP (streamableHttp)`
  * **URL**：`https://api.apimodels.app/mcp`
  * **请求头（Headers）**：`Authorization: Bearer sk_...`
* **方式二：本地 STDIO 启动**
  * **命令**：`npx`
  * **参数**：`-y apimodels-mcp`
  * **环境变量**：`APIMODELS_API_KEY=sk_...`

<details>

<summary>为什么推荐同时填写 Anthropic 原生端点？</summary>

Cherry Studio 的智能体（Cherry Agent）依赖 Anthropic 原生 Messages 协议以获得完整的工具流式调用与上下文缓存体验。APIMODELS 原生支持 `/v1/messages`：填写 `https://api.apimodels.app`，并按上面第 4 步把 Anthropic 设为默认（或把 Claude 模型的对话协议切换为 Anthropic）后，Claude 模型无需经过协议转换即可直接驱动智能体。

</details>

***

### 获取帮助与提交反馈

如果您在配置或使用过程中遇到任何疑问、Bug 或有功能改进建议，请参考 [反馈与建议](../../question-contact/suggestions.md) 中提供的官方渠道。
