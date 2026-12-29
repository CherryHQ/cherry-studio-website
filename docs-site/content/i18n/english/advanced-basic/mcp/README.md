---
icon: network-wired
---

# MCP and External Tools

MCP is how Agents connect to external tools and resources. Cherry Studio lets you add and manage MCP servers in [Extensions], browse built-in servers, providers, and marketplaces in [Discover], and then bind connected servers to specific Agents.

### When You Need MCP

<figure><img src="../../../../assets/extensions/mcp-add-menu-en.webp" alt="The MCP page Add menu with Add custom MCP server, Import from JSON, and Install from package (.dxt / .mcpb)"><figcaption><p>Use [Add] at the top right to add a custom server, import JSON, or install a package.</p></figcaption></figure>

<figure><img src="../../../../assets/extensions/mcp-page-en.webp" alt="The MCP page under Extensions with search, filter, and Add controls"><figcaption><p>The MCP page provides search, filter, and Add controls; an empty state appears when no server is configured.</p></figcaption></figure>

* An Agent needs to call services beyond Cherry Studio's built-in tools;
* Your team already has databases, browsers or business systems that expose an MCP interface;
* You want the same set of external capabilities reused by several Agents;
* You need to provide tools, resources or prompts to the model in a uniform way.

If you only need a fixed workflow, use a Skill; if you only need to search a Cherry Studio knowledge base, bind the knowledge base directly. There's no need to set up MCP just because it seems "more advanced".

### Add a Server

Path: **Extensions → MCP → Add**.

The **Add** menu provides **Add custom MCP server**, **Import from JSON**, and **Install from package (.dxt / .mcpb)**; **Export as JSON** lives in [Extensions] → Extensions settings (the settings button next to [Get Extensions]). Export saves every eligible server to `mcp-servers.json`, regardless of the current search or filter; built-in and in-memory servers are excluded. Server names may repeat: servers that share a name are exported under keys such as `name-2`, and the file keeps their original names; the name `__proto__` blocks the entire export. To import on the destination, open **Import from JSON**, paste the file contents and confirm. Servers with the same name but different configurations are added separately. If an entry has the same name and configuration as an existing server or another entry in the batch, Cherry Studio rejects the entire batch and reports that the server already exists.

Export preserves stored credentials in environment variables, headers, URLs, commands and arguments unchanged, without automatic masking. Review the file and remove sensitive information before sharing. Package and local-path servers still require their files, binaries and usable paths on the destination; JSON does not bundle those dependencies.

<figure><img src="../../../../assets/extensions/extensions-settings-en.webp" alt="The Extensions settings popover with the Export as JSON button for MCP and the Export skills to external agents switch"><figcaption><p>MCP's [Export as JSON] in [Extensions] → Extensions settings.</p></figcaption></figure>

{% stepper %}
{% step %}
#### 1. Confirm the connection type

Local commands usually use standard input/output; remote services usually provide an SSE or streamable HTTP URL. Fill in the configuration exactly as the service provider specifies in [Add custom MCP server] — don't guess from the name.
{% endstep %}

{% step %}
#### 2. Fill in the configuration and check permissions

Local servers need a command, arguments and environment variables; remote servers need a URL, and some also need authorization. Before saving, confirm where the command comes from and what data it can reach.
{% endstep %}

{% step %}
#### 3. Start it and review the tools

Enable the server, wait for its status to turn healthy, then open its details to check the capabilities on the [Tools], [Skills], [Prompts], [Resources], and [Server instructions] tabs; if the connection fails, check the [Logs] tab first.

Expand a tool in the tool list to see its full Markdown description and its parameters shown by level, with types, required markers and enum values. Check the required parameters before calling it; expand object and array parameters level by level rather than guessing the input format from the tool's name.
{% endstep %}

{% step %}
#### 4. Bind it to an Agent

Open **Work** → the Agent's menu → **Edit** → **MCP**, and enable the server. A server that isn't running can't be bound and used properly.
{% endstep %}
{% endstepper %}

### Built-in Servers and More Sources

Open [Extensions] → [Discover] and select [MCP]: [Picks] lists built-in servers you can add directly (such as `@cherry/qveris` and `@cherry/python`); [More sources] lists providers (Qianwen AI platform, ModelScope) and marketplaces (MCP World, mcp.so, Smithery, and others). Still review the description, command, environment variables and permissions before installing — a built-in entry doesn't mean every operation of the external service is risk-free.

<figure><img src="../../../../assets/extensions/mcp-picks-en.webp" alt="The MCP Picks list in Discover under Extensions, with built-in servers such as QVeris, Python, and Browser"><figcaption><p>The built-in server list under [Discover] → [MCP] → [Picks]; after adding a server, you still need to finish the configuration and verify the connection.</p></figcaption></figure>

QVeris (`@cherry/qveris`) is under [Picks] and lets Agents discover, inspect and call external capabilities. It signs in through browser OAuth by default, with optional `QVERIS_API_KEY` as a fallback; don't put the key in Agent prompts, Skills or public screenshots.

### Use MCP Prompts and Resources in the Input Area

Besides tools, a server may also provide "prompts" and "resources". Once the server is bound to the current assistant or Agent, open the **+** panel in the input area:

* Choose **MCP Prompts** to insert a server template into the input box; required parameters in the template appear as fields you can fill in;
* Choose **MCP Resources** to pick a file, record or other resource from a bound server;
* Short text resources are inserted directly into the input box; larger or binary resources are added as references that a tool-calling model reads when needed.

{% hint style="info" %}
The panel only shows servers that are connected within the current conversation and actually provide that capability. If you don't see **MCP Prompts** or **MCP Resources**, first check the [Prompts] or [Resources] tab in the server's details, then confirm the current assistant or Agent is bound to that server.
{% endhint %}

### Recommended Settings

| Setting | Product default | Suggested start | Purpose | When it applies | Caveats |
| -------- | -------------- | ----------------- | --------- | ------------- | ------------ |
| Server status | Newly added servers start disabled | Enable one at a time and verify | Controls whether the server is available | First-time setup, troubleshooting | When several servers fail at once, it's hard to pinpoint |
| Agent binding | Servers aren't bound automatically | Bind only the servers the Agent needs | Controls the scope of capabilities | Several Agents with different roles | Keeps irrelevant tools from filling up the context |
| Environment variables | No keys prefilled | Use credentials with the minimum permissions the service requires | Provides authentication or runtime parameters | Private services | Mask screenshots; JSON export retains credentials, so review and remove them before sharing |
| Tool approval | Decided by the Agent's permission mode | Keep confirmation on for tools that write or cost money | Prevents unintended actions | Databases, files, external APIs | Channel entry points can use a stricter mode |

### Example: Connecting a Project Database to an Analysis Agent

An admin provides a read-only MCP connection. The user verifies the server works in **Extensions → MCP**, then binds it only to the "Data Analysis" Agent. The Agent uses read-only tools to fetch data and writes its report to the working directory; tools that update data are left disabled. That way, even if the prompt is misunderstood, the business database can't be changed directly.

<details>

<summary>What's the difference between MCP and the Unified Gateway?</summary>

MCP brings external tools into Cherry Studio; the Unified Gateway offers Cherry Studio's model capabilities to other programs through a compatible API. The data flows in opposite directions.
</details>

<details>

<summary>The server shows as connected, but the Agent still can't find the tools. What should I do?</summary>

Check whether the Agent is bound to the server, whether the tool is turned off, and whether a permission request is pending. After changing the Agent's configuration, send a new message so the runtime loads the new tools.
</details>
