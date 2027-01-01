---
icon: key-round
---

# Providers and models

A provider supplies an AI service; a model is the particular AI you use through it. The same model can be offered by several platforms, each with its own credentials.

Start with an **API key**, or an account sign-in method actually offered on the configuration page. Your own services require their own usable credits. Existing entitled community accounts use managed CherryAI models, while organization catalogs follow their service. These differ from ordinary provider-key sign-in; see [accounts and organizations](accounts-and-organizations.md).

## Add a built-in provider

1. Open **Settings → Model service** and tap add.
2. Search for a provider and tap **Add**.
3. Enter its key or sign in through the account section. Built-in addresses and API formats usually need no changes.
4. Continue to model setup: fetch and select models, or manually enter the platform's exact model ID.
5. Return to the provider list, confirm it is enabled, and select a model in chat.

Recommendations adapt to the detected network region, falling back to device region when needed, without replacing existing configurations. Open an already added provider to edit it instead of creating a duplicate. New providers require completing the page's continue/create action; existing providers save as described below.

<div data-mobile-gallery="pair">
<figure data-mobile-shot="phone"><a href="../../../assets/mobile/en/providers-list.webp"><img src="../../../assets/mobile/en/providers-list.webp" alt="Model services: enabled providers are listed first"></a><figcaption><p><strong>iPhone</strong> · Model services: enabled providers are listed first</p></figcaption></figure>
<figure data-mobile-shot="phone"><a href="../../../assets/mobile/en/provider-config.webp"><img src="../../../assets/mobile/en/provider-config.webp" alt="Provider settings: sign-in, keys, connection test, and API address (key blurred)"></a><figcaption><p><strong>iPhone</strong> · Provider settings: sign-in, keys, connection test, and API address (key blurred)</p></figcaption></figure>
</div>

## Add a custom provider

1. Choose **Custom provider** and enter a name.
2. Select the API format documented by the platform. OpenAI, Anthropic, and Gemini describe connection formats, not interchangeable model names.
3. Enter its **Base URL** and required credentials.
4. Check the address and API, continue creation, and fetch or manually add models.
5. Confirm the provider is enabled and check a model's connection.

### Which address goes in Base URL?

Use the provider's base address, such as `https://api.example.com/v1`, not a login/dashboard page. Do not duplicate complete request paths such as `/chat/completions` in the base address.

Some platforms require no automatically appended API version. If instructed, add `#`, for example `https://api.example.com#`; otherwise omit it. Providers supporting multiple APIs can have separate addresses and a default API. Changing the default may affect models that follow it, so read the confirmation.

A phone must be able to reach an HTTP service running on your computer. On the phone, `localhost` and `127.0.0.1` refer to the phone itself. Importing configuration does not make those addresses reachable. Keyless gateways work only where configuration explicitly supports them; do not invent a dummy key to bypass setup. See [desktop import](desktop-sync.md).

## Edit a provider and manage keys

**Existing providers save configuration directly; there is no page-wide Save button.** Names, addresses, and key switches save through their respective actions. Resolve reported errors before leaving.

* Add one key per entry. Enable, disable, or remove keys separately; do not paste several into one field.
* A key-editing sheet still has its own **Save** action for the key and label. This differs from the provider page's automatic saving.
* Labels identify a key's purpose; they do not change permissions or credits.
* Key-based authentication needs a valid enabled key. Account authentication and explicitly keyless connections follow their own requirements.

Some chat requests can try another enabled key after authentication or rate-limit errors. This does not increase account credits or guarantee recovery for every request.

## App accounts versus provider accounts

Manage community/organization sign-in in the profile area, and a provider's OAuth sign-in on that provider's configuration. Completing one does not complete the other. Managed CherryAI/organization services may be read-only; renaming them or editing capability flags cannot grant access.

Vertex AI uses Google Cloud service-account credentials and project permissions for supported Gemini or Claude models. Follow its configuration/platform requirements rather than substituting consumer Google sign-in, a Gemini API key, or another subscription.

## Sign in with an account

If configuration offers sign-in, follow its authorization page and return to Cherry Studio to confirm. Not every catalog provider supports account login, and a consumer chat subscription is not necessarily usable as API credits.

The account section can show the identity, balance, or refresh actions supplied by the platform. Signing out and revoking a model key are not always the same operation; inspect the key list when disabling credentials. Changing devices or restoring a backup may require signing in again.

## Use your own gateway with OpenID Connect

**OpenAI (OIDC)** connects to an OpenAI-compatible gateway, such as LiteLLM, that accepts access tokens from your own identity provider, such as Keycloak. You sign in instead of entering an API key. This is for self-hosted or company gateways; it does not sign in to an OpenAI or ChatGPT account.

Before you start, ask whoever runs the gateway to:

* Create a **public client with PKCE** at the identity provider, and register `cherrystudio://oauth/callback` as its redirect URI.
* Configure the gateway to accept access tokens from that identity provider.
* Give you the gateway address, the issuer URL, and the client ID.

Then set up the provider:

1. Open **Settings → Model service**, search for **OIDC**, and open **OpenAI (OIDC)**.
2. Enter the gateway's base address in **API address**, for example `https://gateway.example.com`.
3. Under **Identity provider**, enter the **Issuer URL**, for example `https://auth.example.com/realms/example`, and the **Client ID**. The issuer URL must start with `https://`. Leave **Scopes** unchanged unless your administrator gives you other values.
4. Tap **Sign in to OpenAI (OIDC)**. It becomes available once the address, issuer URL, and client ID are saved. Finish signing in on the page that opens, and you return to the app.
5. Check that the gateway's models are listed, then select one in chat.

While you are signed in, the app renews access when it can, and the identity provider settings are locked. To change them or the API address, choose **Sign out on this phone** first.

Signing out removes the sign-in from this device only. It does not end the browser session at your identity provider, so the next sign-in may not ask for a password. Saved models stay in the list, but you need to sign in again to use them.

If something goes wrong:

* **Sign-in stays unavailable**: check that all three values are saved.
* **No sign-in service was found**: check the issuer URL. It must match the issuer that the identity provider reports, including any path.
* **The sign-in page reports an invalid redirect URI**: ask your administrator to register the address above exactly as shown.
* **Chat reports that authentication failed**: sign in again. If it continues, ask whether the gateway accepts tokens for your account.

Image generation is not available through this provider.

## Check the connection

Select a text model in provider configuration and run the connection check. Finish any key-editing sheet and resolve saving errors first.

Success applies to this configuration and model, not every model. A check does not enable the provider. Model discovery and chat use different APIs; if discovery fails, manually add a model and check it.

## Choose models and defaults

A single choice in the conversation model picker changes the current agent's model. Selecting several text models requests parallel answers without replacing its default; see [multiple models and branches](conversation-branches.md). Search or use filters such as **All**, **Free**, and **Vision**. If a model is missing, clear filters and check provider/model enablement.

Vision and Free reflect catalog information. Actual capabilities and credits depend on the platform; editing a capability flag cannot give a model a capability it lacks.

**Settings → Default model** offers text, drawing, translation, and naming-related model settings, including automatic naming. Existing agents keep their own selections. For translation fallback rules, see [Reply and skill-document translation](translation.md).

<div data-mobile-gallery="single">
<figure data-mobile-shot="phone"><a href="../../../assets/mobile/en/iphone-models.webp"><img src="../../../assets/mobile/en/iphone-models.webp" alt="Provider models: sync or add manually; vision models are labeled"></a><figcaption><p><strong>iPhone</strong> · Provider models: sync or add manually; vision models are labeled</p></figcaption></figure>
</div>

## Key order and individual checks

Key-based providers can configure rotation order and check a particular key independently. Success for that key does not establish that all other keys work. Do not treat rotation as extra quota or guaranteed recovery for every request.

## Related guides

* [Add, edit, and manage models](model-management.md): capabilities, limits, prices, and deletion.
* [Model information and list updates](model-updates.md): catalog updates versus manual synchronization.
* [Import configuration from desktop](desktop-sync.md): reuse providers.
* [Troubleshooting](troubleshooting.md): connection errors and recovery.
