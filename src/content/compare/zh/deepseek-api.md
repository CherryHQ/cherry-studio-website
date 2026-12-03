# DeepSeek API 怎么用：申请 API Key，接入 Cherry Studio 聊天、知识库和 Agent

拿到 DeepSeek API key 之后，很多人卡在下一步：这个 key 到底放哪儿用？不会写代码也没关系。把 key 填进 Cherry Studio，就能像用 DeepSeek App 一样聊天，还能接本地知识库、让 Agent 处理文件、和其他模型并排对比。从申请 key 到发出第一条消息，十分钟以内就能跑通。

## DeepSeek API 和 DeepSeek App 有什么不一样

DeepSeek App 和网页版打开就能用；API 是给开发者的接口，按用量计费，需要一个客户端或者代码来调用。好处是同一个 key 可以接进任何兼容 OpenAI 或 Anthropic 格式的工具里。

|  | DeepSeek App / 网页版 | DeepSeek API + Cherry Studio |
| --- | --- | --- |
| 怎么用 | 打开就用 | 在桌面应用里填 API key 后使用 |
| 模型 | DeepSeek | DeepSeek，以及 GPT、Claude、通义千问、本地模型等 |
| 聊天记录 | 存在 DeepSeek 账号里 | 存在你自己的电脑上 |
| 资料和文件 | 上传到对话里 | 本地知识库；Agent 直接读写你指定文件夹里的文件 |
| 扩展工具 | 联网搜索 | 联网搜索，加上 MCP 服务器和技能 |

## 第 1 步：申请 DeepSeek API Key

1. 打开 [DeepSeek 开放平台](https://platform.deepseek.com/)，注册并登录。
2. 进入左侧的 **API Keys**，点 **创建 API Key**，起个名字，复制 `sk-` 开头的密钥。密钥只完整显示这一次，先保存好。
3. API 按用量计费，第一次调用前需要先在平台充值。

![DeepSeek 开放平台 → API keys：点「创建 API key」生成密钥](/images/compare/deepseek-platform-api-keys-zh.webp)

## 第 2 步：在 Cherry Studio 里填入 Key

1. [免费下载 Cherry Studio](/download) 并安装。
2. 打开 **设置 → 模型服务**，选中 **深度求索**，打开右上角的开关。
3. **API 密钥** 填入刚才复制的 `sk-...`，**API 地址** 保持默认的 `https://api.deepseek.com`，点 **检测** 确认能连上。
4. 点 **同步模型**，把 DeepSeek V4.1 Flash 和 V4 Pro 加进来。
5. 回到聊天页，在顶部的模型下拉框里选中它，就可以开始聊了。

![设置 → 模型服务 → 深度求索：填好 API 密钥，模型列表里有 DeepSeek V4 Pro 和 V4.1 Flash](/images/compare/deepseek-api-provider-zh.webp)

更详细的说明见 [DeepSeek 接入教程](/docs/zh-cn/pre-basic/providers/deepseek/)。

## 可以用哪些模型

| 模型（API 模型名） | 说明 |
| --- | --- |
| DeepSeek V4.1 Flash（`deepseek-flash`） | DeepSeek 目前主推的模型，响应快。日常聊天、写代码、复杂推理和 Agent 任务都可以直接用它 |
| DeepSeek V4 Pro（`deepseek-v4-pro`） | V4 系列的 Pro 版。已经在用它的流程可以继续用 |

## 拿到 API 之后，可以做这些事

**建一个自己的知识库。** 把 PDF、Word 和笔记放进 Cherry Studio 的知识库，用 DeepSeek 回答，回答里会标出引用的段落。DeepSeek 没有嵌入模型，知识库的嵌入模型要另外选，比如 Cherry Studio 内置的本地嵌入模型或其他服务商的。（详见[创建知识库](/docs/zh-cn/knowledge-base/create/)）

**让 Agent 帮你处理文件。** 给 Agent 指定一个文件夹，它就能用 DeepSeek 读写里面的真实文件：整理资料、批量改文档、生成报告，还能调用 MCP 工具、设成定时任务。用 DeepSeek 模型的 Agent 会在每次调用工具前先说一句它打算做什么，过程看得很清楚。（详见 [Agent 工作区](/docs/zh-cn/advanced-basic/agent-workspace/)）

**联网搜索。** 在对话里打开 🌐，DeepSeek 就能结合搜索结果回答最新的问题。

**在编程工具里用 DeepSeek。** DeepSeek 同时兼容 OpenAI 和 Anthropic 两种格式。在 Cherry Studio 的 **设置 → 智能体服务** 里打开 Claude Code，模型选深度求索下的 DeepSeek 模型，就能让 Claude Code 用 DeepSeek 写代码。

**和其他模型对比。** 同一个问题同时发给 DeepSeek、通义千问和 Claude，回答并排显示，哪个更适合手头的任务一眼就能看出来。（详见[多模型对比](/docs/zh-cn/advanced-basic/chat/model-compare-branches/)）

## 从 DeepSeek App 搬过来：聊天记录也能带上

换到 API 不用丢掉以前的对话。先在 DeepSeek 里导出聊天记录，得到一个 ZIP 文件，再到 Cherry Studio 的 **设置 → 数据 → 导入外部应用数据** 选择这个文件，预览确认后会新建一个 DeepSeek 智能体。会话历史、分支、推理过程、搜索记录和附件都会保留，打开就能接着聊，也不会覆盖已有的会话。（Cherry Studio v2.2.3 起支持）

## API 和本地部署，可以一起用

API 用的是满血的 V4 系列，效果最好；本地部署跑的是 R1 蒸馏版，不联网、数据不出电脑。两个可以同时加进 Cherry Studio：日常和难题用 API，合同、内部资料这类敏感内容交给本地模型。本地部署的做法见 [DeepSeek 本地部署教程](/resources/articles/deepseek-local)。

> **把 DeepSeek API key 用起来**
>
> 免费下载 Cherry Studio，填入 API key 就能聊天、建知识库、跑 Agent，聊天记录都存在自己电脑上。
>
> [立即免费下载 →](/download) · [DeepSeek 接入教程](/docs/zh-cn/pre-basic/providers/deepseek/)

## 常见问题

### DeepSeek API key 在哪里看？

在 DeepSeek 开放平台的 API Keys 页面。密钥创建后只完整显示一次，忘了保存的话，删掉旧的再新建一个就行。

### 同步模型失败或者提示连接错误，怎么办？

先检查三件事：密钥是不是完整复制、开头是 `sk-`、前后没有多余空格；API 地址是不是 `https://api.deepseek.com`；平台账户里有没有余额。

### 以前用的 deepseek-chat、deepseek-reasoner 还能用吗？

DeepSeek 官方文档现在列出的模型名是 `deepseek-flash` 和 `deepseek-v4-pro`。在 Cherry Studio 里点一次「同步模型」，旧模型会标成「失效」，清理掉之后用列表里的新模型就行。

### 能在 Claude Code 里用 DeepSeek API 吗？

可以。DeepSeek 提供 Anthropic 兼容地址，在 Cherry Studio 的「设置 → 智能体服务」里打开 Claude Code，模型选深度求索下的 DeepSeek 模型即可，不用自己改配置文件。

### DeepSeek API 和本地部署的 DeepSeek 有什么区别？

API 调用的是官方的满血模型，效果更好，需要联网；本地部署跑的是参数小很多的 R1 蒸馏版，可以离线用，数据不出电脑。
