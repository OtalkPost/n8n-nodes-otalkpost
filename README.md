<p align="center">
  <a href="https://trypost.it">
    <img src="https://raw.githubusercontent.com/trypostit/n8n-nodes-trypost/main/nodes/Trypost/trypost.svg" alt="TryPost" width="96" height="96">
  </a>
</p>

<h1 align="center">TryPost for n8n</h1>

<p align="center">
  Schedule and publish social media posts from your n8n workflows and AI agents.
</p>

<p align="center">
  <a href="https://github.com/trypostit/n8n-nodes-trypost/actions/workflows/ci.yml"><img src="https://github.com/trypostit/n8n-nodes-trypost/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE.md"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT license"></a>
  <a href="https://docs.n8n.io/integrations/community-nodes/"><img src="https://img.shields.io/badge/n8n-community%20node-ea4b71.svg" alt="n8n community node"></a>
</p>

<p align="center">
  <a href="https://trypost.it">Website</a> ·
  <a href="https://docs.trypost.it">Documentation</a> ·
  <a href="https://docs.trypost.it">API reference</a>
</p>

---

[TryPost](https://trypost.it) is an agentic social media scheduler for planning, writing, and publishing on autopilot with your favorite AI agents. This community node connects it to [n8n](https://n8n.io), so any workflow can create drafts, schedule posts, fill the queue or publish right away.

Post to **Instagram, TikTok, LinkedIn, X, Threads, Bluesky, Mastodon, Facebook, YouTube, Pinterest, Telegram, Discord and Google Business Profile** from one node.

## What you can build

- **Content calendar:** read rows from Google Sheets, Airtable or Notion and schedule each one at its date.
- **Blog to social:** when a new article lands in your RSS feed or WordPress, write a post for each network and add it to the queue.
- **AI agent:** give the n8n AI Agent the TryPost node as a tool, and ask it in plain words to draft, schedule or publish.
- **Approval flow:** create drafts automatically and let your team review them in TryPost before they go out.
- **Repurpose media:** send a video or image from a URL to several channels with the right format for each.

## Operations

| Resource | Operation | What it does |
| --- | --- | --- |
| Post | Create | Create a draft, schedule it at a date and time, add it to the channel queue, or publish it now. Attach media from URLs, labels, the post format and network settings. |
| Post | Get | Get a post by its ID. |
| Post | Get Many | List the posts of the workspace, filtered by channel or label. |
| Post | Update | Change the text, media, labels, status or schedule of a post. |
| Post | Delete | Delete a post. |
| Media | Attach From URL | Download up to 10 files from public URLs and add them to a post. |
| Channel | Get Many | List the social accounts connected to the workspace, with their IDs. |

Channels and labels are picked from a list loaded from your workspace. The node can also be used as a tool by the n8n AI Agent.

## Installation

**Self-hosted n8n:** open **Settings > Community Nodes**, select **Install**, enter `@trypost/n8n-nodes-trypost` and confirm.

**n8n Cloud:** the node shows up in the nodes panel once n8n verifies it.

For other setups, follow the [community nodes installation guide](https://docs.n8n.io/integrations/community-nodes/installation/).

## Credentials

The node signs in with a TryPost API key.

1. In TryPost, open **Settings > Integrations > API** and create an API key. Only a workspace admin can create one, and the workspace needs an active subscription.
2. In n8n, create a **TryPost API** credential and paste the key. n8n checks it when you save.

An API key belongs to one workspace. To post in several workspaces, create one credential per workspace.

**Self-hosted TryPost:** change **Base URL** to the address of your install, for example `https://social.example.com`. Leave it as `https://app.trypost.it` on TryPost Cloud.

## Usage notes

- **One post, one channel.** To post the same text on several channels, run the node once per channel, for example after a **Channel > Get Many** step.
- **Scheduling:** **At a Date and Time** uses the time zone of your workflow. **Add to Queue** uses the posting times set for the channel in TryPost, either on the next free slot or at the top of the queue.
- **Network settings:** some networks need settings to schedule or publish, such as the TikTok privacy level, the Pinterest board or the Discord channel. Send them as JSON in **Network Settings (JSON)**. The [API reference](https://docs.trypost.it) lists them for each network.
- **Errors:** when TryPost refuses a request, the node shows TryPost's own message, for example `The content is too long for X.`, so you and your agents can fix the input.

## Example workflows

### Share new blog posts

Every hour, read your blog's RSS feed and add each new article to a channel's queue in TryPost.

1. Download [`examples/rss-to-queue.json`](examples/rss-to-queue.json) and import it in n8n (**Workflows > Import from File**).
2. In **New blog post**, set your feed URL.
3. In **Add to TryPost queue**, pick your TryPost credential and the channel.
4. Activate the workflow. TryPost publishes each post at the channel's next free posting time.

### Content calendar from a spreadsheet

1. **Google Sheets > Get Rows** reads a sheet with the columns `channel`, `text` and `date`.
2. **TryPost > Post > Create** with **Status** set to **Schedule** and **Schedule Mode** set to **At a Date and Time**. Map **Channel Name or ID** to `{{ $json.channel }}` (an ID from **Channel > Get Many**), **Content** to `{{ $json.text }}` and **Scheduled At** to `{{ $json.date }}`.

### AI agent that writes and schedules posts

1. Add an **AI Agent** node with a chat model.
2. Add the **TryPost** node as one of its tools, with **Post > Create**. Let the model fill **Content** and **Status**.
3. Ask the agent in plain words, for example: "Write a LinkedIn post about our new feature and add it to the queue."

## Development

```bash
npm install
npm run dev     # starts n8n at http://localhost:5678 with the node loaded (needs Docker)
npm run lint
npm run build
npm test        # runs every operation inside a real n8n against a mock TryPost API (needs Docker)
```

The tests import a workflow with every operation into the official n8n Docker image, run it with `n8n execute`, and check each request the node sends and each item it returns. Set `N8N_TEST_IMAGE` to test against another n8n version.

## Resources

- [TryPost](https://trypost.it)
- [TryPost documentation](https://docs.trypost.it)
- [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)

## License

[MIT](LICENSE.md)
