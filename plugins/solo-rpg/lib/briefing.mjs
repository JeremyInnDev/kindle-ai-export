// Builds the "what matters right now" briefing used by campaign_load, the
// session tool, and the SessionStart hook (including after context compaction).

import fs from 'node:fs'
import path from 'node:path'

import { characterOneLine, renderCharacter } from './character.mjs'
import { renderCombat } from './combat.mjs'
import { loadSystem, ruleTopics } from './systems.mjs'

export function threadLines(campaign) {
  return (campaign.threads ?? [])
    .filter((t) => t.status !== 'closed')
    .map((t) => `- [${t.id}] ${t.title}${t.priority ? ` (${t.priority})` : ''}${t.notes ? ` — ${t.notes}` : ''}`)
}

export function clockLines(campaign) {
  return (campaign.clocks ?? []).map(
    (c) => `- [${c.id}] ${c.name}: ${'■'.repeat(c.filled)}${'□'.repeat(Math.max(0, c.segments - c.filled))} ${c.filled}/${c.segments}${c.kind ? ` (${c.kind})` : ''}${c.notes ? ` — ${c.notes}` : ''}`
  )
}

function houseRulesExcerpt(file) {
  try {
    const text = fs.readFileSync(file, 'utf8')
    const bullets = text.split('\n').filter((l) => /^\s*[-*]\s+\S/.test(l))
    return bullets.length ? bullets.slice(0, 15) : []
  } catch {
    return []
  }
}

/**
 * @param {object} opts
 * @param {import('./store.mjs').CampaignStore} opts.store
 * @param {string} opts.slug
 * @param {'full'|'brief'} [opts.level]
 */
export function buildBriefing({ store, slug, level = 'full' }) {
  const campaign = store.readCampaign(slug)
  const dir = store.campaignDir(slug)
  let sys = null
  let sysError = null
  try {
    sys = loadSystem(campaign, dir)
  } catch (err) {
    sysError = err.message
  }
  const character = store.readCharacter(slug)
  const prefs = campaign.preferences ?? {}
  const out = []

  out.push(`# Solo RPG campaign: ${campaign.name} (session ${campaign.session ?? 0})`)
  const sysLine = sys
    ? `${sys.short_name ?? sys.name}${sys.variant_label ? ` — ${sys.variant_label}` : ''} · resolution engine: ${sys.engine}`
    : `${campaign.system} (system definition problem: ${sysError})`
  out.push(`System: ${sysLine}`)
  out.push(
    `Tone: ${campaign.tone || '—'} · Genre: ${campaign.genre || '—'} · Difficulty: ${prefs.difficulty ?? 'standard'} · Dice visibility: ${prefs.dice_visibility ?? 'show'} · Narration: ${prefs.narration ?? 'medium'} · Rules help: ${prefs.rules_help ?? 'explain_when_relevant'}`
  )
  const lines = campaign.safety?.lines ?? []
  const veils = campaign.safety?.veils ?? []
  if (lines.length || veils.length) {
    out.push(`Safety — Lines (never include): ${lines.join(', ') || 'none'} · Veils (off-screen only): ${veils.join(', ') || 'none'}`)
  }
  if (campaign.in_game_time) out.push(`In-game time: ${campaign.in_game_time}`)

  if (level === 'full' && sys?.critical_rules?.length) {
    out.push('', '## Rules that must always be applied correctly')
    for (const r of sys.critical_rules) out.push(`- ${r}`)
  }
  const house = houseRulesExcerpt(path.join(dir, 'house-rules.md'))
  if (level === 'full' && house.length) {
    out.push('', '## House rules & rulings in effect')
    out.push(...house)
  }

  out.push('', '## Protagonist')
  out.push(level === 'full' ? renderCharacter(character, sys) : characterOneLine(character))

  const scene = campaign.scene ?? {}
  if (scene.title || scene.summary || scene.location) {
    out.push('', '## Current scene')
    if (scene.title) out.push(`**${scene.title}**${scene.location ? ` — ${scene.location}` : ''}`)
    else if (scene.location) out.push(`Location: ${scene.location}`)
    if (scene.summary) out.push(scene.summary)
  }

  if (campaign.combat) {
    out.push('', renderCombat(campaign.combat, character))
  }

  const threads = threadLines(campaign)
  if (threads.length) out.push('', '## Open threads', ...threads)
  const clocks = clockLines(campaign)
  if (clocks.length) out.push('', '## Clocks', ...clocks)

  if (campaign.last_recap) out.push('', '## Last recap', campaign.last_recap)

  if (level === 'full') {
    const tail = store.readLogTail(slug, 10)
    if (tail.length) out.push('', '## Recent log', ...tail)
    if (sys) {
      out.push('', `## Rules topics (get_rules): ${Object.keys(ruleTopics(sys)).join(', ')}`)
    }
    out.push(
      '',
      '## Campaign files (read as needed; gm-secrets.md is spoilers for the player, not for you)',
      ...['world.md', 'story.md', 'npcs.md', 'gm-secrets.md', 'house-rules.md', 'log.md'].map((f) => `- ${path.join(dir, f)}`)
    )
  }
  return out.join('\n')
}
