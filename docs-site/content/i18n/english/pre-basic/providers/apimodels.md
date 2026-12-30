# APIMODELS

[APIMODELS](https://apimodels.app/) is a unified multi-model and multimodal gateway with transparent pay-as-you-go billing. With a single API key, it exposes an **OpenAI-compatible endpoint**, a **native Anthropic `/v1/messages` endpoint**, and a **hosted MCP server** — allowing you to power standard chat, knowledge bases, [Cherry Agent](../../advanced-basic/agent.md), and multimodal media generation in Cherry Studio from one configuration.

## Get an API Key

1. Sign up or sign in at the [APIMODELS Console](https://apimodels.app/console/api-keys).
2. Create a new key and copy your `sk_...` token.
3. Add pay-as-you-go balance as needed (failed requests are not charged).

## Configure Dual-Protocol Endpoints in Cherry Studio

APIMODELS is not one of Cherry Studio's built-in providers, so add it as a [Custom AI Service Provider](zi-ding-yi-fu-wu-shang.md). One provider entry can hold both the OpenAI and the native Anthropic endpoints:

1. Open Cherry Studio and go to **Settings → Model Provider**.
2. Click **+ Add Provider** at the bottom of the provider list.
3. Fill in the provider details:
   * **Provider Name**: `APIMODELS`
   * **API Key**: `sk_...`
   * **Endpoint settings → OpenAI**: `https://api.apimodels.app/v1`
   * **Endpoint settings → Anthropic**: `https://api.apimodels.app`
4. **Choose the default chat endpoint (important)**: a new custom provider uses the OpenAI endpoint by default, and every model added through **Sync models** or the API setup wizard follows the default endpoint. Pick the default by how you mainly use it:
   * **Mostly Claude / Cherry Agent**: under **Endpoint settings**, click **Set as default** next to Anthropic (for an existing provider, change it under **Request configuration**). Models added by sync or the wizard will then use `/v1/messages`.
   * **Mostly GPT / DeepSeek and similar models**: keep OpenAI as the default.
   * **Claude mixed with GPT / DeepSeek**: one default cannot serve both. Set the default for the family you use most, then switch each model of the other family under **Edit Model → Model purpose → Chat protocol** in the model list (the manual-add dialog in the API setup wizard does not show this option), or create two custom providers, one defaulting to OpenAI and one to Anthropic.
5. Click **Add** to save (if the **Choose models** wizard opens automatically, click **Skip**); on the provider details page, click **Sync models**, then click the **+** to the right of each chat model you need to add (or click the **+** next to **Sync models** to add a model ID manually). Run **Model Check**, then toggle the provider switch on.

{% hint style="warning" %}
The APIMODELS model list contains 200+ models, including video, image, audio, 3D and embedding models that are not chat models; Cherry Studio shows all of them as chat models. To add only the chat models you need, click the **+** to the right of each one; do not use **Add all models** in the top-right corner or **Add the whole group** on a group row. You can also click the **+** next to **Sync models** to add model IDs manually.
{% endhint %}

{% hint style="info" %}
Cherry Studio automatically appends `/v1/messages` to Anthropic endpoints, so enter the root URL `https://api.apimodels.app` in **Endpoint settings → Anthropic** without appending `/v1`. See the [APIMODELS documentation](https://apimodels.app/docs) for the full model catalog and endpoint parameters.
{% endhint %}

## Recommended Models and Protocol Routing

The routing below assumes you completed step 4 above.

| Typical Workload | Example Model IDs | Recommended Chat Protocol |
| --- | --- | --- |
| Coding, reasoning, and everyday chat | `gpt-6-sol`, `gpt-6-luna`, `deepseek-v4-flash` | OpenAI (`https://api.apimodels.app/v1`) |
| [Cherry Agent](../../advanced-basic/agent.md) and native Claude tool use | `claude-sonnet-5-5`, `claude-opus-5-5` | Anthropic (`https://api.apimodels.app`) |

## Connect the Multimodal MCP Server (Optional)

To invoke image generation, vector SVG, video generation (Kling / Wan / Grok), and text-to-speech tools directly inside Cherry Studio chat or Agent workspaces, open **Extensions → MCP → Add → Add custom MCP server** and configure either the hosted or local APIMODELS MCP server (see [MCP and External Tools](../../advanced-basic/extensions/mcp/README.md)):

* **Option 1: Hosted Streamable HTTP (Zero Install)**
  * **Type**: `Streamable HTTP (streamableHttp)`
  * **URL**: `https://api.apimodels.app/mcp`
  * **Headers**: `Authorization: Bearer sk_...`
* **Option 2: Local STDIO**
  * **Command**: `npx`
  * **Arguments**: `-y apimodels-mcp`
  * **Environment Variables**: `APIMODELS_API_KEY=sk_...`

<details>

<summary>Why configure the native Anthropic endpoint alongside OpenAI?</summary>

Cherry Agent relies on Anthropic's native Messages protocol for streaming tool calls and prompt caching. APIMODELS natively serves `/v1/messages` at `https://api.apimodels.app`: once Anthropic is the default endpoint (step 4), or a Claude model's chat protocol is switched to Anthropic, Claude models drive Cherry Agent natively without protocol translation.

</details>

***

### Get Help and Submit Feedback

If you have any questions, encounter bugs, or have feature improvement suggestions while configuring or using the service, please refer to the official channels provided in [Feedback and Suggestions](../../question-contact/suggestions.md).
