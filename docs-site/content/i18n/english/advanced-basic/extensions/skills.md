---
icon: graduation-cap
---
# Skills and Capability Library

A skill is a set of reusable work instructions and supporting resources. It does not connect to external systems; instead, it tells the Agent which process, standards, and format to follow to complete a task.

{% hint style="success" %}
When you need a specific working method, first state your goal to the Agent in [Work] and ask it to find or install an appropriate skill. Open [Extensions] → [Skills] only when you need to verify sources, manage skills in bulk, or import from local files.
{% endhint %}

<figure><img src="../../../../assets/9a40f1cd26f6618a31c73d42.webp" alt="Relationship diagram for selecting knowledge base, skills, built-in tools, or MCP based on task requirements"><figcaption><p>Methods used repeatedly are suitable for defining as skills; use the corresponding entry points for resources, built-in operations, and external systems. </p></figcaption></figure>

### Install Skills

Manual path: [Extensions] → [Skills].

Click [Add] at the top right. The menu offers three options:

* [Create skill]: create it with an Agent or from a local template;
* [Install from link or file]: supports a Git URL, `owner/repo`, archive link, or skill link (such as `SKILL.md` or clawhub.ai); switch to [Local Folder] or [ZIP Archive] for local files;
* [Scan local AI tools]: open [Local Import] and scan Claude Code, Cursor, Codex, or `~/.agents` for skills, MCP servers, and plugins to import.

To browse online skill registries, open [Extensions] → [Discover] → [Skill], or click [Browse skill registries] in the install dialog and choose a source such as Picks, skills.sh, claude-plugins.dev, or clawhub.ai.

<figure><img src="../../../../assets/extensions/skills-add-menu-en.webp" alt="The Skills page Add menu with Create skill, Install from link or file, and Scan local AI tools"><figcaption><p>Use [Add] at the top right to choose how to create or install a skill.</p></figcaption></figure>

<figure><img src="../../../../assets/extensions/skills-install-dialog-en.webp" alt="Install skill dialog with URL, Local Folder, and ZIP Archive tabs and a Browse skill registries link"><figcaption><p>[Install from link or file] supports URLs, local folders, and ZIP archives; [Browse skill registries] opens the registry browser.</p></figcaption></figure>

{% stepper %}
{% step %}
#### 1. Confirm the Purpose

Describe in one sentence the problem you want the skill to solve, for example, "organize meeting notes into decisions, owners, and deadlines." Similar names do not imply identical processes; review the description before installing.
{% endstep %}

{% step %}
#### 2. Check Source and Content

Open the skill details to confirm what it instructs the Agent to do, whether it includes scripts, and if it requires additional tools or external accounts. Do not use skills from unknown sources directly on sensitive directories.
{% endstep %}

{% step %}
#### 3. Bind to Agent

First, ensure the skill's global switch is enabled in [Extensions] → [Skills]. Then, go to [Work] → Agent menu → [Edit] → [Skills] to enable it for this specific Agent. Skill toggles are automatically saved with the Agent configuration and take effect from the next message.
{% endstep %}

{% step %}
#### 4. Verify with Real Tasks

Provide the Agent with a small sample to check if the steps, output format, and boundaries meet expectations before using it for batch or scheduled tasks.
{% endstep %}
{% endstepper %}

### Global Enablement vs. Agent Enablement

<figure><img src="../../../../assets/extensions/skills-list-en.webp" alt="The Skills page under Extensions showing installed skills and their global enable switches"><figcaption><p>The switch on the right side of each row controls whether the skill is available to all Agents; if turned off, the skill will no longer appear in the Agent edit window.</p></figcaption></figure>

| Status | Effect | When to Use |
| -------- | ------------------------ | ------------------------- |
| Globally Enabled | Makes the skill appear in the Agent's available skill directory | The skill source is trusted and may be used by one or more Agents |
| Globally Disabled | Pauses all Agents from using the skill but retains the installed content | Temporary suspension, troubleshooting, or awaiting security checks |
| Agent Enabled | Allows only the current Agent to load the skill | The process aligns with the current Agent's long-term responsibilities |

Turning off the global switch does not uninstall the skill; after re-enabling it, you must still check the enablement status for each Agent. Uninstalling removes the skill content and cleans up associations.

### Exporting Skills to External Agents

{% hint style="info" %}
The **Export skills to external agents** switch is available from desktop **v2.2.2** and lives in [Extensions] → Extensions settings (the settings button next to [Get Extensions]).
{% endhint %}

<figure><img src="../../../../assets/extensions/extensions-settings-en.webp" alt="The Extensions settings popover with the Export skills to external agents switch and the Export as JSON button for MCP"><figcaption><p>The Export skills to external agents switch in [Extensions] → Extensions settings; the same panel also has MCP's [Export as JSON].</p></figcaption></figure>

- [Extensions] → Extensions settings has an "Export skills to external agents" switch, off by default for fresh installs and for upgrades with no saved choice; an existing saved choice is kept. While it is on, Cherry Studio links skills into `~/.agents/skills` for other agent tools to read.
- Turning it off stops creating or restoring those links and removes links that carry a skill's name and point at that skill's mirror directory, so a link you created yourself with the same name and target is removed too, while regular files, directories, and links under other names are left alone. If this sync fails, the switch state is still saved and the UI offers a retry.
- Preboot user-data relocation does not read this preference and can still redirect this app’s residual old links.
- Turning it back on restores links according to each skill's own "Available to external agents" setting; while the switch is off, that [Available to external agents] item in the skill detail's More menu cannot be checked and states why.

### Choosing Between Skills, Prompts, and MCP

| Need | Choose | Reason |
| -------------- | ----------- | ------------- |
| A one-off requirement | Current task prompt | No need to add long-term configuration |
| Reusing the same process multiple times | Skill | Can store instructions, templates, and resources simultaneously |
| Defining the Agent's long-term role | Agent system prompt | Must be followed for every task |
| Accessing databases or external services | MCP | Skills themselves do not provide connection capabilities |

### User Case: Team Weekly Report Skill

The team wrote a skill defining the weekly report sections, tone, data checks, and prohibited phrases, and bound it to the "Weekly Report" Agent. Each week, they only need to provide this week's materials, and the Agent outputs a fixed structure according to the skill. When data comes from external systems, they combine it with MCP instead of writing account and API details into the skill body.

{% hint style="danger" %}
Uninstalling a skill removes it from the global capability library and cleans up associations in the Agent workspace. Confirm that no tasks are currently using the skill before executing; team-custom skills should retain recoverable source files.
{% endhint %}

<details>

<summary>Why isn't the Agent using the skill after installation?</summary>

First, confirm the skill is not globally disabled. Then, enable it in the [Skills] section of the Agent edit window, or ask the Agent to help you complete the binding. Finally, send a new message to test.

</details>

<details>

<summary>Can skills contain programs?</summary>

Skill packages can contain instructions, resources, and scripts. Whether scripts can be executed depends on the Agent's tools, working directory, environment dependencies, and permission mode.

</details>
