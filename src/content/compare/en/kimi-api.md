# How to Use the Kimi API: Get an API Key and Read Long Documents with Kimi K3.1 Pro in Cherry Studio

Kimi is best known for its long context: it can read a whole book or a stack of contracts in one go. To bring that into your own workflow, create an API key on the Kimi Platform and add it to Cherry Studio. No code needed: chat with Kimi, read long documents, ask about images, connect a local knowledge base and agents, and compare its answers with DeepSeek or Claude side by side.

## Step 1: Get a Kimi API key

1. Sign up on the [Kimi Platform](https://platform.kimi.ai/) (formerly platform.moonshot.ai).
2. Open the **API Keys** page, create a key and copy it. It starts with `sk-`. Keep it private.
3. The API is pay-as-you-go; top up your balance before your first call.

## Step 2: Add the key to Cherry Studio

1. [Download Cherry Studio](/download) for free and install it.
2. Go to **Settings → Model Provider**, open **Moonshot** and turn it on.
3. Paste your `sk-...` key under **API Key** and keep the default API host `https://api.moonshot.ai`. Click **Model Check** to make sure it connects.
4. Click **Sync models** and add Kimi K3.1 Pro (`kimi-k3.1-pro`).
5. Back in chat, pick Kimi from the model menu at the top and start.

![Settings → Model Provider → Moonshot with an API key added and Kimi K3.1 Pro / K3 in the model list](/images/compare/kimi-api-provider-en.webp)

More detail: [Moonshot AI setup guide](/docs/en/pre-basic/providers/moonshot/).

## Which model to use

| Model | What it is | Good for |
| --- | --- | --- |
| `kimi-k3.1-pro` | Kimi's current flagship, with a 1M-token context window and built-in vision | Long-document analysis, coding, deep reasoning |
| `kimi-k3` | The previous flagship, also with a 1M-token context window | Keeping results consistent if you already use it |

## What to do with Kimi's long context

**Read a whole document at once.** A 1M-token window holds an entire e-book, dozens of contracts or a full project's code. Drop them into the chat and ask Kimi to summarize, compare or flag risks, without splitting anything up first.

**Ask about images and screenshots.** K3.1 Pro understands images natively. Drop in a chart, a design mockup or a photo of handwritten notes and ask about it.

**Know when to use a knowledge base.** When your material is bigger than the context window, or you keep asking about the same documents, put them in a Cherry Studio knowledge base. Each answer then pulls only the most relevant passages and cites them. (See [Knowledge base](/docs/en/knowledge-base/knowledge-base/).)

**Let agents work on your files.** Point an agent at a folder and it uses Kimi to read and write the files there: sorting research, editing documents in bulk or writing reports, with MCP tools when needed. (See [Agent workspace](/docs/en/advanced-basic/agent-workspace/).)

**Use Kimi Code from Agent services.** Under **Settings → Agent services**, Cherry Studio can install coding tools such as Kimi Code and Claude Code, and you can pick Kimi K3.1 Pro from your Moonshot provider as the model. The Kimi API also supports the Anthropic format, so it works well with coding agents like these.

![Settings → Agent services → Kimi: install Kimi Code and pick Kimi K3.1 Pro from your Moonshot provider](/images/compare/kimi-code-agent-en.webp)

**Compare it with other models.** Send one question to Kimi, [DeepSeek](/resources/articles/deepseek-api) and Claude at once and read the answers side by side. (See [Model comparison](/docs/en/advanced-basic/chat/model-compare-branches/).)

> **Use Kimi alongside every other model**
>
> Download Cherry Studio for free, add your Kimi API key, and read long documents, build a knowledge base and run agents, with every conversation stored on your computer.
>
> [Download free →](/download) · [Moonshot AI setup guide](/docs/en/pre-basic/providers/moonshot/)

## FAQ

### How is the Kimi API different from the Kimi website and app?

The website and app work out of the box. The API is a developer interface billed by usage, so you call it from code or an app like Cherry Studio. The upside is that Kimi fits into your own workflow, next to other models, knowledge bases and agents.

### My old moonshot-v1 or kimi-k2.5 models return errors. What should I do?

Older models such as the moonshot-v1 series and kimi-k2.5 have been retired. Click Sync models in Cherry Studio, clean out the models marked as stale, and switch to `kimi-k3.1-pro`. kimi-k2.6 and kimi-k2.7-code are expected to retire at the end of December 2026, so it's worth switching early.

### Did the platform address change?

Yes. The international Kimi Platform is now platform.kimi.ai, and the old platform.moonshot.ai redirects there.

### Syncing models fails. What should I check?

Make sure the key was copied in full, starts with `sk-` and has no extra spaces; that the API host is `https://api.moonshot.ai`; and that your platform account has a balance. Keys from the China platform (platform.kimi.com) work with the Moonshot CN provider and `https://api.moonshot.cn` instead.

### How long a document can Kimi read?

kimi-k3.1-pro has a 1M-token context window. Your input and Kimi's output together have to fit within it.
