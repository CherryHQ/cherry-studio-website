# How to Use the DeepSeek API: Get an API Key and Use It in Cherry Studio

Got a DeepSeek API key and not sure where to put it? You don't need to write code. Add the key to Cherry Studio and you can chat with DeepSeek like in the official app, plus build a local knowledge base, let agents work on your files, and compare answers with other models. From creating a key to your first message takes under ten minutes.

## DeepSeek API vs the DeepSeek app

The DeepSeek app and website work out of the box. The API is a developer interface billed by usage, so you need an app or code to call it. The upside is that one key works in any tool that supports the OpenAI or Anthropic format.

|  | DeepSeek app / website | DeepSeek API + Cherry Studio |
| --- | --- | --- |
| How you use it | Open and chat | Add your API key in a desktop app |
| Models | DeepSeek | DeepSeek plus GPT, Claude, Gemini, local models and more |
| Where chats live | Your DeepSeek account | On your computer |
| Files | Upload into a chat | A local knowledge base; agents read and write files in a folder you choose |
| Tools | Web search | Web search, plus MCP servers and skills |

## Step 1: Get a DeepSeek API key

1. Sign up on the [DeepSeek Platform](https://platform.deepseek.com/).
2. Go to **API keys**, click **Create new API key**, name it and copy the key that starts with `sk-`. It's only shown in full once, so save it.
3. The API is pay-as-you-go; top up your balance before your first call.

![DeepSeek Platform → API keys: click Create new API key to get your key](/images/compare/deepseek-platform-api-keys-en.webp)

## Step 2: Add the key to Cherry Studio

1. [Download Cherry Studio](/download) for free and install it.
2. Go to **Settings → Model Provider** and open **DeepSeek**.
3. Click **Add API key**, paste your `sk-...` key and save. Keep the default API host `https://api.deepseek.com`.
4. Click **Sync models** and add DeepSeek Flash and Pro.
5. Back in chat, pick the model from the menu at the top and start chatting.

![Settings → Model Provider → DeepSeek with an API key added and V4 Pro / V4.1 Flash in the model list](/images/compare/deepseek-api-provider-en.webp)

More detail: [DeepSeek setup guide](/docs/en/pre-basic/providers/deepseek/).

## Which model to use

| Model (API name) | Notes |
| --- | --- |
| DeepSeek V4.1 Flash (`deepseek-flash`) | DeepSeek's main model right now, and fast. Use it for everyday chat, coding, complex reasoning and agent tasks |
| DeepSeek V4 Pro (`deepseek-v4-pro`) | The Pro model in the V4 series. Keep using it if your workflow already depends on it |

## What you can do with the API

**Build your own knowledge base.** Add PDFs, Word files and notes to a Cherry Studio knowledge base and let DeepSeek answer from them, with the source passages cited. DeepSeek has no embedding model, so pick one separately, such as Cherry Studio's built-in local embedding model or one from another provider. (See [Create a knowledge base](/docs/en/knowledge-base/create/).)

**Let agents work on your files.** Point an agent at a folder and it uses DeepSeek to read and write the real files there: sorting research, editing documents in bulk or writing reports. Agents can also call MCP tools and run on a schedule. With DeepSeek models, the agent states what it's about to do before each tool call, so you can follow along. (See [Agent workspace](/docs/en/advanced-basic/agent-workspace/).)

**Search the web.** Turn on 🌐 in a chat and DeepSeek answers with up-to-date search results.

**Use DeepSeek in coding tools.** DeepSeek supports both the OpenAI and Anthropic formats. In Cherry Studio, open Claude Code under **Settings → Agent services** and pick a model from the DeepSeek provider, and Claude Code will write code with DeepSeek.

**Compare it with other models.** Send one question to DeepSeek, Claude and GPT at once and read the answers side by side. (See [Model comparison](/docs/en/advanced-basic/chat/model-compare-branches/).)

## Moving from the DeepSeek app? Bring your chats

Switching to the API doesn't mean losing your old conversations. Export your chat history from DeepSeek, then in Cherry Studio go to **Settings → Data → Import App Data** and click the button next to **Import DeepSeek** to choose the exported file. After you preview and confirm, Cherry Studio creates a new DeepSeek agent with your conversations, branches, reasoning, search records and attachments, ready to continue. Existing conversations aren't overwritten. (Available from Cherry Studio v2.2.3.)

## Use the API and a local model together

The API gives you the full V4 models. Running DeepSeek locally gives you smaller R1 distilled models that work offline and keep data on your computer. Add both to Cherry Studio: use the API for everyday work and hard problems, and keep sensitive documents on the local model. See [How to run DeepSeek locally](/resources/articles/deepseek-local).

> **Put your DeepSeek API key to work**
>
> Download Cherry Studio for free, add your API key, and chat, build a knowledge base and run agents, with every conversation stored on your computer.
>
> [Download free →](/download) · [DeepSeek setup guide](/docs/en/pre-basic/providers/deepseek/)

## FAQ

### Where do I find my DeepSeek API key?

On the API Keys page of the DeepSeek Platform. A key is only shown in full when you create it; if you lost it, delete it and create a new one.

### Syncing models fails or the connection errors out. What should I check?

Make sure the key was copied in full, starts with `sk-` and has no extra spaces; that the API host is `https://api.deepseek.com`; and that your platform account has a balance.

### Do deepseek-chat and deepseek-reasoner still work?

DeepSeek's documentation now lists `deepseek-flash` and `deepseek-v4-pro`. Click Sync models again in Cherry Studio and use the models from the new list.

### Can I use the DeepSeek API in Claude Code?

Yes. DeepSeek offers an Anthropic-compatible endpoint. In Cherry Studio, open Claude Code under Settings → Agent services and pick a DeepSeek model; no config files to edit.

### How is the API different from running DeepSeek locally?

The API runs DeepSeek's full models and needs the internet. Locally you run much smaller R1 distilled models that work offline and keep your data on your computer.
