#!/usr/bin/env node
// SessionStart hook: if this project has an active solo RPG campaign, inject a
// briefing so the agent knows the system, critical rules, and current state.
// After context compaction ("compact") the full briefing is injected so play can
// continue seamlessly. Silent when no campaign exists.

import fs from 'node:fs'

import { buildBriefing } from '../lib/briefing.mjs'
import { CampaignStore, resolveHome } from '../lib/store.mjs'

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8')
  } catch {
    return ''
  }
}

function main() {
  let event = {}
  try {
    event = JSON.parse(readStdin() || '{}')
  } catch {
    event = {}
  }
  const cwd = event.cwd || process.cwd()
  const store = new CampaignStore(resolveHome({ cwd }))
  const slug = store.getActiveSlug()
  if (!slug) return

  const source = event.source ?? 'startup'
  let context
  if (source === 'compact') {
    context = [
      'CONTEXT WAS JUST COMPACTED DURING A SOLO RPG SESSION. Here is the authoritative campaign state.',
      'Continue the game from the current scene. Keep using the solo-rpg tools for every roll and state change.',
      'If the game-master skill is not loaded, load it before narrating; load the system skill for this campaign too.',
      '',
      buildBriefing({ store, slug, level: 'full' })
    ].join('\n')
  } else {
    context = [
      'This project contains a solo RPG campaign (solo-rpg plugin). If the user wants to play, run /solo-rpg:play',
      '(or call campaign_load) and follow the game-master skill. Summary:',
      '',
      buildBriefing({ store, slug, level: 'brief' })
    ].join('\n')
  }

  process.stdout.write(
    JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: context } })
  )
}

try {
  main()
} catch (err) {
  // Never break the session because of the hook.
  process.stderr.write(`solo-rpg session-start hook: ${err.message}\n`)
}
