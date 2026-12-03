# Kimi API 怎么用：申请 API Key，在 Cherry Studio 里用 Kimi K3.1 Pro 读长文档

Kimi 最出名的是长上下文：一次能读完一整本书、一大批合同。想把这个能力用在自己的工作流里，可以去 Kimi 开放平台申请一个 API key，再填进 Cherry Studio。不用写代码，就能用 Kimi 聊天、读长文档、看图，还能接本地知识库和 Agent，和 DeepSeek、通义千问并排对比。

## 第 1 步：申请 Kimi API Key

1. 打开 [Kimi API 开放平台](https://platform.kimi.com/)（原 platform.moonshot.cn），注册并登录。
2. 进入 **API Keys** 页面，创建并复制 `sk-` 开头的密钥。密钥要妥善保存，不要发给别人。
3. API 按用量计费，第一次调用前需要在平台充值。

## 第 2 步：在 Cherry Studio 里填入 Key

1. [免费下载 Cherry Studio](/download) 并安装。
2. 打开 **设置 → 模型服务**，选中 **月之暗面（Moonshot AI）**，打开开关。
3. **API 密钥** 填入 `sk-...`，**API 地址** 保持默认的 `https://api.moonshot.cn`，点 **检测** 确认能连上。
4. 点 **同步模型**，把 Kimi K3.1 Pro（`kimi-k3.1-pro`）加进来。
5. 回到聊天页，在顶部的模型下拉框里选中 Kimi，就可以开始用了。

![设置 → 模型服务 → 月之暗面：填好 API 密钥，模型列表里有 Kimi K3 和 Kimi K3.1 Pro](/images/compare/kimi-api-provider-zh.webp)

更详细的说明见 [Moonshot AI 接入教程](/docs/zh-cn/pre-basic/providers/moonshot/)。

## 选哪个模型

| 模型 | 特点 | 适合 |
| --- | --- | --- |
| `kimi-k3.1-pro` | Kimi 目前最强的旗舰模型，100 万 token 上下文，能看图 | 长文档分析、写代码、深度推理 |
| `kimi-k3` | 上一代旗舰，同样是 100 万 token 上下文 | 已经在用、想保持效果一致的场景 |

## 用 Kimi 的长上下文做这几件事

**一次读完整份长文档。** 100 万 token 大约相当于 150 万到 200 万个汉字。整本电子书、几十份合同、一整个项目的代码，可以直接拖进对话，让 Kimi 通读后总结、对比或找出风险点，不用自己切成几段。

**看图片和截图。** K3.1 Pro 原生支持视觉理解。把报表截图、设计稿或者手写笔记的照片拖进来，直接问它内容。

**什么时候用知识库。** 资料多到超出上下文，或者要反复查同一批资料时，放进 Cherry Studio 的知识库更合适：每次只取最相关的段落给 Kimi，回答里标出出处。（详见[知识库](/docs/zh-cn/knowledge-base/knowledge-base/)）

**让 Agent 处理文件。** 给 Agent 指定一个文件夹，用 Kimi 读写里面的文件：整理资料、批量改文档、生成报告，还能调用 MCP 工具。（详见 [Agent 工作区](/docs/zh-cn/advanced-basic/agent-workspace/)）

**在「智能体服务」里用 Kimi Code。** Cherry Studio 的 **设置 → 智能体服务** 可以直接安装 Kimi Code、Claude Code 等编程工具，模型直接选月之暗面的 Kimi K3.1 Pro。Kimi API 也兼容 Anthropic 格式，适合接到这类编程 Agent 里用。

![设置 → 智能体服务 → Kimi：一键安装 Kimi Code，模型直接选月之暗面的 Kimi K3.1 Pro](/images/compare/kimi-code-agent-zh.webp)

**和其他模型对比。** 同一个问题同时发给 Kimi、[DeepSeek](/resources/articles/deepseek-api) 和通义千问，回答并排显示，哪个更适合手头的任务一眼就能看出来。（详见[多模型对比](/docs/zh-cn/advanced-basic/chat/model-compare-branches/)）

> **一个应用里用上 Kimi 和其他模型**
>
> 免费下载 Cherry Studio，填入 Kimi API key 就能读长文档、建知识库、跑 Agent，聊天记录都存在自己电脑上。
>
> [立即免费下载 →](/download) · [Moonshot AI 接入教程](/docs/zh-cn/pre-basic/providers/moonshot/)

## 常见问题

### Kimi API 和 Kimi 网页版、App 有什么区别？

网页版和 App 打开就能用。API 是给开发者的接口，按用量计费，需要用代码或者 Cherry Studio 这样的客户端来调用。好处是可以接进自己的工作流，和其他模型、知识库、Agent 一起用。

### 以前用的 moonshot-v1-8k、moonshot-v1-128k 调用报错了，怎么办？

moonshot-v1 系列、kimi-k2.5 等旧模型正在陆续下线。在 Cherry Studio 里点一次「同步模型」，已经下线的模型会标成「失效」，点「清理失效模型」删掉，再换成 `kimi-k3.1-pro` 就行。kimi-k2.6 和 kimi-k2.7-code 也预计在 2026 年 12 月底下线，建议提前换。

### 开放平台的网址变了吗？

变了。Kimi 开放平台现在是 platform.kimi.com，打开原来的 platform.moonshot.cn 会自动跳转过去。

### 同步模型失败怎么办？

检查密钥是不是完整复制、开头是 `sk-`、前后没有空格，API 地址是不是 `https://api.moonshot.cn`，以及平台账户里有没有余额。

### Kimi 能一次读多长的文档？

kimi-k3.1-pro 的上下文是 100 万 token，按官方的估算，大约是 150 万到 200 万个汉字。输入和输出加起来不能超过这个长度。
