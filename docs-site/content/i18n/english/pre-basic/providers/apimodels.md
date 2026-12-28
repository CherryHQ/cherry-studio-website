# APIMODELS

[APIMODELS](https://apimodels.app/) is a unified multi-model and multimodal gateway with transparent pay-as-you-go billing. With a single API key, it exposes an **OpenAI-compatible endpoint**, a **native Anthropic `/v1/messages` endpoint**, and a **hosted MCP server** — allowing you to power standard chat, knowledge bases, [Cherry Agent](../../advanced-basic/agent.md), and multimodal media generation in Cherry Studio from one configuration.

## Get an API Key

1. Sign up or sign in at the [APIMODELS Console](https://apimodels.app/console/api-keys).
2. Create a new key and copy your `sk-...` token.
3. Add pay-as-you-go balance as needed (failed requests are not charged).

## Configure Dual-Protocol Endpoints in Cherry Studio

Using Cherry Studio's [Custom AI Service Provider](zi-ding-yi-fu-wu-shang.md) setup, you can configure both the OpenAI and native Anthropic endpoints under a single provider entry:

1. Open Cherry Studio and go to **Settings → Model Provider**.
2. Click **+ Add Provider** at the bottom of the provider list.
3. Fill in the provider details:
   * **Provider Name**: `APIMODELS`
   * **API Key**: `sk-...`
   * **OpenAI API Base URL**: `https://api.apimodels.app/v1`
   * **Anthropic API Base URL**: `https://api.apimodels.app`
4. Click **Add** to save, open the provider details page, click **Fetch Model List** (or click **+** to add specific model IDs manually), verify the connection, and toggle the provider switch on.

{% hint style="info" %}
Cherry Studio automatically appends `/v1/messages` to Anthropic endpoints, so enter the root URL `https://api.apimodels.app` in the **Anthropic API Base URL** field without appending `/v1`. See the [APIMODELS documentation](https://apimodels.app/docs) for the full model catalog and endpoint parameters.
{% endhint %}

## Recommended Models and Protocol Routing

| Typical Workload | Example Model IDs | Endpoint Used |
| --- | --- | --- |
| Coding, reasoning, and everyday chat | `gpt-6-sol`, `gpt-6-luna`, `deepseek-v4-flash` | OpenAI endpoint (`https://api.apimodels.app/v1`) |
| [Cherry Agent](../../advanced-basic/agent.md) and native Claude tool use | `claude-sonnet-5-5`, `claude-opus-5-5` | Native Anthropic endpoint (`https://api.apimodels.app`) |

## Connect the Multimodal MCP Server (Optional)

To invoke image generation, vector SVG, video generation (Kling / Wan / Grok), text-to-speech, and 3D modeling tools directly inside Cherry Studio chat or Agent workspaces, open **Extensions → MCP → Add** and configure either the hosted or local APIMODELS MCP server (see [MCP and External Tools](../../advanced-basic/extensions/mcp/README.md)):

* **Option 1: Hosted Streamable HTTP (Zero Install)**
  * **Type**: `Streamable HTTP`
  * **URL**: `https://api.apimodels.app/mcp`
  * **Headers**: `Authorization: Bearer sk-...`
* **Option 2: Local STDIO**
  * **Command**: `npx`
  * **Arguments**: `-y apimodels-mcp`
  * **Environment Variables**: `APIMODELS_API_KEY=sk-...`

<details>

<summary>Why configure the native Anthropic endpoint alongside OpenAI?</summary>

Cherry Agent relies on Anthropic's native Messages protocol for streaming tool calls and prompt caching. Because APIMODELS natively serves `/v1/messages` at `https://api.apimodels.app`, configuring both endpoints lets Cherry Agent run natively without protocol translation.

</details>

***

### Get Help and Submit Feedback

If you have any questions, encounter bugs, or have feature improvement suggestions while configuring or using the service, please refer to the official channels provided in [Feedback and Suggestions](../../question-contact/suggestions.md).
