---
title: AI Agents on the Esports Scheduler Bot
slug: esports-ai-agent
section: systems
hook: Language model agents wired into the Discord bot that runs Widener Esports scheduling. Captains schedule games in plain English, file their own bug fixes for a sandboxed Claude agent to draft, and nothing ships without human approval and an automatic rollback check.
role: Solo, as Esports Technical Manager
timeframe: Start of the Fall 2026 semester to present, in service
skills: [Systems and infrastructure, Modeling and programming, Testing and data]
tools: [Python, Discord API, Claude Code CLI (Haiku and Sonnet), Claude skills, systemd, Google Calendar API, Twitch Helix API, YouTube Data API, LeagueOS]
hero: /assets/projects/esports-ai-agent/hero.png
hero_alt: System diagram. Captains send commands to the scheduler bot on the team server. The bot calls Claude Haiku to read messages and Claude Sonnet to draft code changes, then writes Google Calendar, Twitch, and YouTube and reads league schedules. Approvers react to review messages. A Claude operator agent on my laptop works on the server through SSH using a runbook skill file.
featured: false
order: 2
updated: 2026-12-14
published: true
---

{% assign img = '/assets/projects/esports-ai-agent/' | relative_url %}

## Overview

Widener Esports fields teams in several titles across two college leagues, NECC and League of the East (LOTE), and most titles have a Gold and a Blue squad. Every game needs a calendar entry, a room, a stream slot, a Twitch title, and a YouTube upload afterward. I built one Python bot on the team server that does all of this from a Discord channel. The bot is the deterministic core. Language models sit at three points around it, each with a narrow job and a hard boundary.

1. **Reading requests.** Claude Haiku turns a captain's plain-English message into structured calendar actions.
2. **Changing its own code.** Captains file a bug or feature with `!admin`. Claude Sonnet drafts the patch in a sandbox, and the head coach or I approve it with a reaction before it deploys.
3. **Operating the system.** A Claude agent on my laptop, loaded with a runbook I wrote, diagnoses and fixes problems on the server through SSH.

The rule across all three is the same. A model may propose, and code or a person decides.

## What the bot automates

Table 1. Jobs the bot runs without anyone typing a command.

| Job | What it does |
|---|---|
| Scheduling | `!add`, `!move`, `!remove`, and `!week` in one Discord channel write the team Google Calendar |
| Conflict rules | One team in the competition room at a time, except two Rocket League squads. Two Twitch channels assigned by history and requests. A watchdog flags double bookings every 10 minutes. |
| League sync | Twice a day, matches the calendar to NECC and LOTE schedules: adds missing games, moves changed times, links matches, marks dropped games canceled. Never deletes. |
| Stream titles | Sets the Twitch title, category, and tags 10 minutes before each streamed game |
| VOD archive | Joins restarted streams, titles each broadcast from the league match, uploads to YouTube, and renders a custom thumbnail |
| Reporting | Weekly league scores to the head coach. Game-day post drafts with images, sent to me to review. |

## Reading requests with Claude Haiku

Captains write the way people talk, for example "RL Gold vs Messiah tonight at 8, stream on main." A parser for every phrasing would be fragile, so the bot sends the message to Claude Haiku through the Claude Code command-line tool with a fixed JSON schema. The model returns actions with game, squad, league, start time, length, whether the game is streamed, and which channel was requested.

The model only fills in the schema. Ordinary code then applies the conflict rules, checks the league schedule, and decides the stream channel. A regular expression backs up the model on the stream request: "main", "alt", or "not streamed". If the message matches a league game already on the calendar, the bot fills in that event instead of making a duplicate, and keeps the league's official time.

## Self-maintaining code with !admin

I wanted the current teams to be able to maintain the bot themselves. The captains who use it every week find its bugs first, and most of them do not have shell access or Python experience. `!admin` lets a captain describe a problem in Discord and get a tested patch drafted for review. I wrote the specification and the safety requirements and built it with Claude Code in one day, October 27, 2026, in phases. Each phase was proven on the live server before the next one started.

Figure 1 shows the pipeline and the guard at each step.

<figure>
  <a href="{{ img }}fig-admin-flow.svg"><img src="{{ img }}fig-admin-flow.svg" alt="Seven-step flowchart from a captain's !admin message to a sandboxed Sonnet draft, a check by the bot, a review DM, a root deploy, and a rollback check at 90 seconds, with the guard for each step beside it." loading="lazy"></a>
  <figcaption>Figure 1. The !admin pipeline. Each step on the left has a guard on the right that does not depend on the model behaving.</figcaption>
</figure>

### Treating the model as untrusted

The design assumes the model can be wrong and that a captain's text can contain instructions meant for the model. Several boundaries follow from that.

- **Sandbox.** Sonnet works on a scratch copy of the code in a systemd sandbox. The environment file, API keys, OAuth tokens, the bot's state file, and the video upload state are not visible inside it. A secrets probe confirmed this before the feature was turned on. Test runs have no network.
- **Limited tools.** The model can read, search, and edit files. Its only shell command is the offline test script.
- **Task text is data.** The captain's request is passed inside a `<task>` block, not as instructions.
- **The bot makes the diff.** The bot compares the scratch copy with its starting snapshot using `diff -ru`. It ignores any diff the model writes and re-runs the full test suite itself.
- **Locked code.** The `!admin` code, the captain check, and the deployer are locked. A patch that touches them is rejected, so the model cannot widen its own permissions. A test checks that every `!admin` line in the bot sits inside a locked block.
- **Flags.** The review message flags new network hosts, subprocess calls, `eval`, reads of environment variables, writes outside the data folder, new dependencies, and changes to what the bot posts publicly.
- **Scope.** Secrets, sign-ins, Discord permissions, and system services are out of scope. The model returns `needs_human` and the request comes to me.

### Deploying without giving the bot root

The bot's service runs with `NoNewPrivileges`, so it can never use `sudo`. I kept that hardening. To deploy, the bot drops a request file. A systemd path unit sees the file and a root dispatcher starts each job in its own unit. A deploy therefore outlives the bot restart it causes.

Before applying a patch, the deployer checks that the live files still match the hashes taken when the draft started. If someone changed the code in between, it refuses. It tests a patched copy, backs up each file, applies the patch, and restarts the bot. It waits if a streamed game starts within 15 minutes, and it holds changes to the video upload code while an upload is running. A separate timer checks 90 seconds later that the bot is running and has written its start-up marker. If not, the timer restores the backups, restarts the bot, and messages me.

### Proving it on the live server

Table 2 lists the rollout. The rollback was tested on purpose with a patch built to pass every test and then crash at start-up, since no test starts the full bot. That is exactly the failure the timer exists for.

Table 2. Rollout on October 27, 2026.

| Phase | Test | Result |
|---|---|---|
| 0 | Read-only checks on the server, sandbox secrets probe, full test suite in the sandbox | Secrets hidden, tests passed in the sandbox |
| 1 | Install with `!admin` switched off, restart | Bot reconnected with no errors, all 22 test files passed on live code |
| 2 | Task 1: real Sonnet draft with deploys off | One-line patch, tests passed, no flags. Approval recorded "would deploy" only. |
| 3 | Task 2: the same small change with deploys on | Deployed, passed the rollback check |
| 3 | Task 3: deliberate start-up crash | Crash-looped, timer restored the file byte for byte and messaged me. Bot down about 2 minutes. |
| 4 | Add the head coach as approver, open to the Team Captain role | Live |

`!admin` is still on, and it has since been used to solve a real API problem in the bot.

## Operating the system with an agent

The team server is a shared machine that also runs the arena's imaging server and a game server, and it holds credentials for several outside services. I wanted a Claude agent to be able to work on it without me watching every command. The agent needs to know the system and the rules before it touches anything.

I wrote that knowledge into a Claude skill file, a runbook the agent loads at the start of any bot task. It covers where every file and service lives, what each module owns, how to reach the server, how to change code safely, and a list of gotchas from past incidents. It also sets hard rules. Never print or copy a secret value. Pull the live file before editing. Use exact-anchor patches, add a test for any new behavior, back up before deploying, and read the logs after a restart. Ask me before anything the team will see. A person always does sign-ins. After an incident, the agent adds the lesson to the runbook's list of gotchas, so the next session starts with it.

Table 3 shows three incidents the agent worked from a one-line request. In each, the agent found the cause in logs and code, wrote tests that reproduce the failure, deployed with backups, and confirmed the fix live.

Table 3. Incidents fixed by the operator agent, October 2026.

| Date | Symptom | Cause found | Fix |
|---|---|---|---|
| Oct 25 | Three match videos failed to upload | A code change three days earlier treated YouTube's HTTP 308 "resume incomplete" reply as a broken redirect | Patched the upload client, then watched the next scheduled run upload a stuck video |
| Oct 27 | A league game was logged as a scrim and duplicated | The league site lists one opponent by team nickname, while the captain wrote the school name | Resolve school names from league roster data, plus a same-squad, same-day, 30-minute fallback. 7 new tests that fail on the old code and pass on the new. Fixed that night's event. |
| Oct 28 | A Rocket League video posted without its thumbnail | One league's site returned errors while the other worked, and the code read "one league down" as "no match" | Separate a real outage from a league that is switched off, hold the upload for retry, and message me on any thumbnail failure, once a day at most. 14 new tests reproducing the night. Full suite of 23 files passed on a staged copy before deploy. |

The tests that fail on old code and pass on new code matter most to me. A test that passes either way proves nothing about the fix.

## Limitations and next steps

- The Haiku parser and the Sonnet drafts call Claude through an Anthropic API key on the server. If the key stops working, `!add` replies that it found nothing until it is fixed.
- `!admin` reviews depend on two people. A draft that sits for 7 days expires.
- The league client uses an unofficial interface to the LeagueOS sites. If the sites change, the sync stops and messages me once a day, and the calendar falls back to manual entries.
- The operator agent reaches the server only from my laptop, so fixes wait until my laptop is online.

## My role

This was my project alone, as the Esports Technical Manager. I designed the system, wrote the requirements for each part, including the `!admin` specification and its safety rules, and wrote and maintain the runbook. I direct the Claude agents that write and test code under those rules, review each change, and approve every deploy. The head coach is the second `!admin` approver and receives the weekly score report.
