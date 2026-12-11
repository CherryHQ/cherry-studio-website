# Control Your Desktop AI Agents from Your Phone: Cherry Studio Device Connections

You start a long task with an AI agent on your computer, then you have to leave. Halfway through, it stops to ask for your approval, or it has a question only you can answer. Until now, that meant walking back to your desk. With **Device Connections** in Cherry Studio, you pair your phone with your computer once, then check progress, send new tasks and approve steps from anywhere. Tasks still run on your computer, with its models, tools and files. Your phone is the remote.

Since v2.2.7, Device Connections has a **Connection method** option. Besides connecting directly on the same Wi-Fi, you can now connect across networks through the official Cherry Relay or a relay you host yourself.

## What your phone can do

| On your phone | What it means |
| --- | --- |
| View agent sessions | See running and finished sessions on your computer, with replies and tool results streaming in |
| Start or continue tasks | Pick an agent and workspace on your computer and send it a task |
| Handle approvals and questions | When the agent wants to run a command, edit a file or ask you something, approve or answer from your phone |
| Switch models | Choose any model available on the computer for each session |
| Import model settings | Optional: import providers and models from your computer so the phone can chat on its own |

## Three ways to connect

On your computer, open **Settings → Device Connections** and pick a method under **Connection setup**:

| Method | Works across networks? | Cost |
| --- | --- | --- |
| **Cherry Relay** (official) | Yes, even on mobile data. Your computer needs no public port | Included with [Cherry Flash](/subscription) |
| **LAN / VPN connection** | Same Wi-Fi by default; across networks once you set up a VPN such as Tailscale or ZeroTier | Free |
| **Self-hosted Relay** | Yes. You need your own HTTPS service (Cloudflare Workers or Docker) | Free |

In short: if you only use it at home or in one office, a LAN connection is enough. If you want it to work anywhere without running a server, subscribe to Cherry Flash and use Cherry Relay. If you have your own server, host your own Relay.

Every method is end-to-end encrypted. A relay only forwards encrypted traffic, and each phone must match a verification code and be approved on the computer before it gets access.

## Step 1: Choose a connection method on your computer

1. [Update Cherry Studio to v2.2.7 or later](/download) and open **Settings → Device Connections**.
2. **Cherry Relay:** choose **Cherry Relay**, click **Sign in to Cherry**, and with Cherry Flash click **Connect**. You're set when the status turns green and reads **Connected via Relay**.
3. **LAN / VPN:** choose **Custom**, select **LAN / VPN connection** as the path, and turn on **Allow network access**.
4. **Self-hosted Relay:** choose **Custom**, select **Self-hosted Relay**, enter your HTTPS address under **Relay server address** (for example `https://relay.example.com`), save, then click **Connect**. The **Setup guide** link covers one-click Cloudflare deployment and Docker.

![Settings → Device Connections with Cherry Relay selected, Connected via Relay, and a paired iPhone](/images/compare/device-connections-relay-en.webp)

## Step 2: Pair your phone

1. Install Cherry Studio mobile v0.7.0 or later. **Download mobile app** on the Device Connections page links to iOS and Android.
2. On your computer, click **Pair a phone** to show a QR code.
3. On your phone, open **Settings → Device Connections → Scan QR code**. With Cherry Relay, sign in to a Cherry account in the same region on the phone too.
4. Check that the verification codes match, click **Approve** on the computer, and choose what the phone can do: **Control agent sessions**, and optionally **Import providers and models**.

Then open the phone's sidebar and switch to your computer in the device picker at the top. Your desktop agents are right there.

## What it looks like in practice

Before leaving, you ask an agent on your computer to "summarize the invoices in this folder into a CSV." It reads them, finds three different currencies, and stops to ask how the totals should be handled. The question card shows up on your computer and your phone at the same time, so you tap **Per-currency subtotals** on the train and that's your answer.

![The same question card on the computer and the phone, with "Per-currency subtotals (Recommended)" selected on the phone](/images/compare/device-connections-ask-en.webp)

The agent carries on. The summary is written on your computer, and the result shows up on your phone too, with no need to walk back to your desk.

![summary.csv written on the computer, with the same table and per-currency subtotals on the phone](/images/compare/device-connections-done-en.webp)

More on this: [Use desktop agents on your phone](/docs/en/mobile/remote-chat/).

## FAQ

**Does it work when the computer is off or asleep?** No. Tasks run on the computer, so it has to be on with Cherry Studio running.

**Can I connect across networks without a subscription?** Yes. Use a LAN / VPN connection with your own VPN (such as Tailscale), or deploy a self-hosted Relay. Neither needs a subscription. Cherry Relay just saves you from maintaining anything.

**What if I lose a paired phone?** On your computer, open **Settings → Device Connections → Paired devices**, expand that phone and click **Revoke access**. It can no longer reach your computer.

Full setup details: [Device Connections docs](/docs/en/pre-basic/settings/device-connections/).
