// File-backed campaign storage. Everything lives in plain files inside the
// player's project so it is readable, editable, and version-controllable.
//
// <home>/                       (default: <project>/solo-rpg)
//   active.json                 { "campaign": "<slug>" }
//   campaigns/<slug>/
//     campaign.json             meta, preferences, scene, threads, clocks, combat
//     character.json            the player character's mechanical state
//     world.md story.md npcs.md gm-secrets.md house-rules.md log.md
//     rolls.jsonl               audit trail of every roll made through the tools
//     system/                   custom systems only: system.json + rules/*.md

import fs from 'node:fs'
import path from 'node:path'

export const SCHEMA_VERSION = 1

export function resolveHome({ cwd = process.cwd(), env = process.env } = {}) {
  if (env.SOLO_RPG_HOME) return path.resolve(cwd, env.SOLO_RPG_HOME)
  const project = env.CLAUDE_PROJECT_DIR || cwd
  return path.join(project, 'solo-rpg')
}

export function slugify(name) {
  const slug = String(name)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
  return slug || 'campaign'
}

export function writeFileAtomic(file, contents) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`
  fs.writeFileSync(tmp, contents)
  fs.renameSync(tmp, file)
}

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch (err) {
    if (err.code === 'ENOENT') return fallback
    throw new Error(`Could not read ${file}: ${err.message}`)
  }
}

function writeJson(file, data) {
  writeFileAtomic(file, `${JSON.stringify(data, null, 2)}\n`)
}

const DOC_TEMPLATES = {
  'world.md': (c) => `# ${c.name} — World

> The setting bible. Everything here is canon the player has seen or helped create.
> Keep it organized; add sections as the world grows.

## Overview
${c.premise ? c.premise : '_To be established._'}

## Tone & Themes
- Genre: ${c.genre || '_tbd_'}
- Tone: ${c.tone || '_tbd_'}

## Cosmology, Magic & Technology

## Regions & Locations

## Factions & Powers

## History & Legends

## Culture, Customs & Everyday Life
`,
  'story.md': (c) => `# ${c.name} — Story

> Campaign frame, arcs, and the big picture. Thread and clock *status* is tracked
> by the tools in campaign.json; use this file for the narrative detail.

## Campaign Frame
- Structure: _sandbox / story arc / episodic_
- Central conflict:
- What the protagonist wants:

## Inciting Incident

## Arcs & Fronts

## Threads (narrative notes)

## Milestones Reached
`,
  'npcs.md': (c) => `# ${c.name} — NPCs

> One entry per notable NPC. Template:
>
> ### Name
> - **Role / where found:**
> - **Look & voice:**
> - **Wants:**  **Fears:**
> - **Attitude toward PC:**
> - **Status:** alive / missing / dead
> - **Notes & history with PC:**
`,
  'gm-secrets.md': (c) => `# ${c.name} — GM Secrets

> SPOILERS. Hidden truths, villain plans, mystery solutions, and planned reveals.
> The player can choose never to read this file. Clues pointing to each secret
> should exist in play (aim for three clues per important revelation).

## Hidden Truths

## Antagonist Plans

## Mysteries & Their Clues

## Planned Reveals / Twists
`,
  'house-rules.md': (c) => `# ${c.name} — House Rules & Rulings

> Optional rules chosen at setup, plus every ruling made during play for situations
> the rules don't clearly cover. Record rulings here so they stay consistent.

## Optional / House Rules In Use

## Rulings Log
`,
  'log.md': (c) => `# ${c.name} — Session Log
`
}

export class CampaignStore {
  constructor(home) {
    this.home = home
  }

  get campaignsDir() {
    return path.join(this.home, 'campaigns')
  }

  campaignDir(slug) {
    return path.join(this.campaignsDir, slug)
  }

  file(slug, name) {
    return path.join(this.campaignDir(slug), name)
  }

  exists(slug) {
    return fs.existsSync(this.file(slug, 'campaign.json'))
  }

  listCampaigns() {
    if (!fs.existsSync(this.campaignsDir)) return []
    return fs
      .readdirSync(this.campaignsDir, { withFileTypes: true })
      .filter((e) => e.isDirectory() && this.exists(e.name))
      .map((e) => {
        const c = this.readCampaign(e.name)
        return {
          slug: e.name,
          name: c.name,
          system: c.system,
          variant: c.variant ?? null,
          session: c.session ?? 0,
          updated: c.updated
        }
      })
      .sort((a, b) => String(b.updated).localeCompare(String(a.updated)))
  }

  getActiveSlug() {
    const active = readJson(path.join(this.home, 'active.json'), null)
    if (active?.campaign && this.exists(active.campaign)) return active.campaign
    return null
  }

  setActive(slug) {
    if (!this.exists(slug)) throw new Error(`No campaign named "${slug}".`)
    writeJson(path.join(this.home, 'active.json'), { campaign: slug })
  }

  /** Resolve an explicit slug, or the active campaign, or fail helpfully. */
  resolveSlug(slug) {
    if (slug) {
      if (this.exists(slug)) return slug
      const guess = slugify(slug)
      if (this.exists(guess)) return guess
      throw new Error(`No campaign named "${slug}". Use campaign_list to see campaigns.`)
    }
    const active = this.getActiveSlug()
    if (!active) {
      throw new Error('No active campaign. Create one with campaign_create or load one with campaign_load.')
    }
    return active
  }

  readCampaign(slug) {
    const c = readJson(this.file(slug, 'campaign.json'), null)
    if (!c) throw new Error(`Campaign "${slug}" has no campaign.json.`)
    return c
  }

  writeCampaign(slug, data, now = new Date()) {
    data.updated = now.toISOString()
    writeJson(this.file(slug, 'campaign.json'), data)
    return data
  }

  readCharacter(slug) {
    return readJson(this.file(slug, 'character.json'), null)
  }

  writeCharacter(slug, data) {
    writeJson(this.file(slug, 'character.json'), data)
    return data
  }

  appendLog(slug, text) {
    const file = this.file(slug, 'log.md')
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.appendFileSync(file, text.endsWith('\n') ? text : `${text}\n`)
  }

  readLogTail(slug, maxLines = 12) {
    try {
      const lines = fs
        .readFileSync(this.file(slug, 'log.md'), 'utf8')
        .split('\n')
        .filter((l) => l.trim() && !l.startsWith('# '))
      return lines.slice(-maxLines)
    } catch {
      return []
    }
  }

  appendRoll(slug, record) {
    const file = this.file(slug, 'rolls.jsonl')
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.appendFileSync(file, `${JSON.stringify(record)}\n`)
  }

  createCampaign(opts, now = new Date()) {
    const name = String(opts.name || '').trim()
    if (!name) throw new Error('A campaign needs a name.')
    let slug = slugify(name)
    if (this.exists(slug)) {
      let i = 2
      while (this.exists(`${slug}-${i}`)) i++
      slug = `${slug}-${i}`
    }
    const dir = this.campaignDir(slug)
    fs.mkdirSync(dir, { recursive: true })
    const campaign = {
      schema: SCHEMA_VERSION,
      name,
      slug,
      system: opts.system,
      variant: opts.variant ?? null,
      bootstrap_mode: opts.bootstrap_mode ?? null,
      genre: opts.genre ?? '',
      tone: opts.tone ?? '',
      premise: opts.premise ?? '',
      safety: { lines: opts.safety?.lines ?? [], veils: opts.safety?.veils ?? [] },
      preferences: {
        difficulty: 'standard',
        dice_visibility: 'show',
        narration: 'medium',
        rules_help: 'explain_when_relevant',
        ...(opts.preferences ?? {})
      },
      created: now.toISOString(),
      updated: now.toISOString(),
      session: 0,
      in_game_time: opts.in_game_time ?? '',
      scene: { title: '', location: '', summary: '' },
      threads: [],
      clocks: [],
      combat: null,
      last_recap: '',
      next_ids: { thread: 1, clock: 1 }
    }
    for (const [file, tmpl] of Object.entries(DOC_TEMPLATES)) {
      const p = path.join(dir, file)
      if (!fs.existsSync(p)) writeFileAtomic(p, tmpl(campaign))
    }
    this.writeCampaign(slug, campaign, now)
    this.setActive(slug)
    return campaign
  }
}
