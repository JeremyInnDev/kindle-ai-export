// MCP tool definitions and handlers for the solo RPG server.

import fs from 'node:fs'

import { buildBriefing, clockLines, threadLines } from './briefing.mjs'
import { applyDeathSave, applyOps, applyRecovery, applyRest, characterOneLine, deepMerge, renderCharacter, validateCharacter } from './character.mjs'
import { addCombatants, adjustCombatant, conditionCombatant, findCombatant, nextTurn, removeCombatant, renderCombat, startCombat } from './combat.mjs'
import { defaultRng, rollDice } from './dice.mjs'
import { ENGINES, formatCheck, resolveCheck } from './engines.mjs'
import { askOracle, inspire, INSPIRE_TABLES, LIKELIHOODS } from './oracle.mjs'
import { builtinSystems, installCustomSkeleton, installPreset, listPresets, loadSystem, ruleText, ruleTopics, validateSystemDef } from './systems.mjs'

const SECRET_NOTE =
  '🔒 SECRET roll: do not show the number or the outcome label to the player. Narrate only what their character perceives.'

function text(t) {
  return { content: [{ type: 'text', text: t }] }
}

function ctxCampaign(ctx, slugArg) {
  const slug = ctx.store.resolveSlug(slugArg)
  const campaign = ctx.store.readCampaign(slug)
  const dir = ctx.store.campaignDir(slug)
  return { slug, campaign, dir }
}

function tryCampaign(ctx) {
  try {
    return ctxCampaign(ctx)
  } catch {
    return null
  }
}

function recordRoll(ctx, entry) {
  const c = tryCampaign(ctx)
  if (!c) return
  ctx.store.appendRoll(c.slug, { ts: ctx.now().toISOString(), session: c.campaign.session ?? 0, ...entry })
}

function save(ctx, slug, campaign) {
  ctx.store.writeCampaign(slug, campaign, ctx.now())
}

/** Use the player's physical dice results (in order) before falling back to the RNG. */
function rngFor(ctx, rolled) {
  if (!Array.isArray(rolled) || rolled.length === 0) return { rng: ctx.rng, physical: false, leftover: () => 0 }
  const queue = rolled.map(Number)
  let fallback = 0
  const rng = (min, max) => {
    if (!queue.length) {
      fallback++
      return ctx.rng(min, max)
    }
    const v = queue.shift()
    if (!Number.isInteger(v) || v < min || v > max) {
      throw new Error(`Reported die result ${v} is not a valid result for a die of ${min}–${max}.`)
    }
    return v
  }
  return { rng, physical: true, leftover: () => queue.length, fallback: () => fallback }
}

const ROLLED_PROP = {
  type: 'array',
  items: { type: 'number' },
  description: 'Physical dice results reported by the player, in roll order (e.g. [14] for a d20, [17, 4] for advantage). Any dice not covered are rolled by the tool.'
}

const str = (description, extra = {}) => ({ type: 'string', description, ...extra })
const numProp = (description) => ({ type: 'number', description })
const bool = (description) => ({ type: 'boolean', description })

// ---------------------------------------------------------------------------
// Tool table
// ---------------------------------------------------------------------------
export const TOOLS = [
  {
    name: 'list_systems',
    description:
      'List the game systems this plugin supports (built-in systems with their rules variants, presets for quick custom systems, and the generic resolution engines a custom system can use). Call during setup when the player is choosing a system.',
    inputSchema: { type: 'object', properties: {} },
    handler(_args) {
      const lines = ['## Built-in systems']
      for (const s of Object.values(builtinSystems())) {
        const variants = s.variants
          ? Object.entries(s.variants)
              .map(([k, v]) => `${k}${k === s.default_variant ? ' (default)' : ''}: ${v.label}`)
              .join('; ')
          : 'n/a'
        lines.push(`- **${s.id}** — ${s.name}. Variants: ${variants}. Engine: ${s.engine}.`)
      }
      lines.push('', '## Custom system presets (system="custom", preset=<id>)')
      for (const p of listPresets()) lines.push(`- **${p.preset}** — ${p.name} (${p.engine}). ${p.summary}`)
      lines.push('', '## Resolution engines for custom systems (system="custom", engine=<id>)')
      for (const [id, e] of Object.entries(ENGINES)) lines.push(`- **${id}** — ${e.label}`)
      lines.push('- **none** — no structured checks; resolve everything with the roll tool and the rules text.')
      return text(lines.join('\n'))
    }
  },
  {
    name: 'get_rules',
    description:
      'Fetch the rules reference for the active campaign\'s game system (or a named system). Call with no topic to get the topic index plus the critical rules. Call with a topic BEFORE adjudicating anything you are not certain about: combat actions, conditions, spellcasting, resting, dying, character creation, leveling, encounter building. Also returns campaign house rules when present.',
    inputSchema: {
      type: 'object',
      properties: {
        topic: str('Topic key or keyword, e.g. "combat", "conditions", "magic", "character-creation", "pitfalls". Omit for the index.'),
        system: str('System id to read when no campaign is active (e.g. "dnd5e", "pathfinder2e").'),
        variant: str('Rules variant when using "system" (e.g. "2014" or "2024" for dnd5e).')
      }
    },
    handler(args, ctx) {
      let sys
      let houseFile
      if (args.system) {
        const b = builtinSystems()[args.system]
        if (!b) throw new Error(`Unknown built-in system "${args.system}". Built-in: ${Object.keys(builtinSystems()).join(', ')}.`)
        sys = loadSystem({ system: args.system, variant: args.variant }, '')
      } else {
        const { campaign, dir } = ctxCampaign(ctx)
        sys = loadSystem(campaign, dir)
        houseFile = `${dir}/house-rules.md`
      }
      const topics = ruleTopics(sys)
      const header = `# ${sys.short_name ?? sys.name}${sys.variant_label ? ` — ${sys.variant_label}` : ''}`
      if (!args.topic || args.topic === 'index') {
        const lines = [header, '', '## Critical rules', ...sys.critical_rules.map((r) => `- ${r}`), '', '## Topics']
        for (const [k, v] of Object.entries(topics)) lines.push(`- **${k}** — ${v}`)
        if (!sys.builtin) {
          const problems = validateSystemDef(sys)
          if (problems.length) lines.push('', '## Custom system definition problems', ...problems.map((p) => `- ${p}`))
        }
        return text(lines.join('\n'))
      }
      const found = ruleText(sys, args.topic)
      if (!found) {
        return text(`No rules topic matches "${args.topic}". Topics: ${Object.keys(topics).join(', ')}.\nIf the rules don't cover it, make a ruling, tell the player it is a ruling, and record it in house-rules.md.`)
      }
      let out = `${header}\n\n${found.text}`
      if (sys.variant) out = `${header}\n_Active variant: ${sys.variant}. Where the text distinguishes editions, apply only the ${sys.variant} rules._\n\n${found.text}`
      if (houseFile) {
        try {
          const house = fs.readFileSync(houseFile, 'utf8')
          if (/^\s*[-*]\s+\S/m.test(house)) out += `\n\n---\n## This campaign's house rules (these override the text above)\n${house}`
        } catch {
          // no house rules file
        }
      }
      return text(out)
    }
  },
  {
    name: 'campaign_list',
    description: 'List saved campaigns in this project and which one is active.',
    inputSchema: { type: 'object', properties: {} },
    handler(_args, ctx) {
      const list = ctx.store.listCampaigns()
      const active = ctx.store.getActiveSlug()
      if (!list.length) return text(`No campaigns yet (data folder: ${ctx.store.home}). Start one with /solo-rpg:start.`)
      return text(
        list
          .map((c) => `- ${c.slug === active ? '▶ ' : ''}**${c.name}** (${c.slug}) — ${c.system}${c.variant ? ` ${c.variant}` : ''}, session ${c.session}, updated ${c.updated}`)
          .join('\n')
      )
    }
  },
  {
    name: 'campaign_create',
    description:
      'Create a new campaign folder with template files (world.md, story.md, npcs.md, gm-secrets.md, house-rules.md, log.md) and make it active. For a custom system pass system="custom" plus either preset=<preset id> or engine=<engine id> (a system.json skeleton is written for you to fill in).',
    inputSchema: {
      type: 'object',
      properties: {
        name: str('Campaign title.'),
        system: str('Built-in system id ("dnd5e", "pathfinder2e") or "custom".'),
        variant: str('Rules variant, e.g. "2024" or "2014" for dnd5e, "remaster" or "legacy" for pathfinder2e.'),
        preset: str('For system="custom": a preset id from list_systems.'),
        engine: str('For system="custom" without a preset: resolution engine id.'),
        bootstrap_mode: str('How the campaign was set up: quick, guided, worldbuilding, or import.'),
        genre: str('Genre, e.g. "high fantasy", "gothic horror".'),
        tone: str('Tone words, e.g. "grim but hopeful".'),
        premise: str('One-paragraph premise.'),
        safety: {
          type: 'object',
          description: 'Content boundaries.',
          properties: {
            lines: { type: 'array', items: { type: 'string' }, description: 'Hard lines: never include.' },
            veils: { type: 'array', items: { type: 'string' }, description: 'Veils: may exist but happen off-screen.' }
          }
        },
        preferences: {
          type: 'object',
          description: 'Play preferences.',
          properties: {
            difficulty: str('story | standard | hard'),
            dice_visibility: str('show (all rolls shown) | key (only important rolls) | hidden (narrate outcomes only)'),
            narration: str('short | medium | long'),
            rules_help: str('teach (explain rules as they come up) | explain_when_relevant | minimal'),
            solo_options: { type: 'array', items: { type: 'string' }, description: 'Optional solo-play rules adopted (see the system\'s encounters/solo topic).' }
          }
        }
      },
      required: ['name', 'system']
    },
    handler(args, ctx) {
      const builtins = builtinSystems()
      const isBuiltin = Boolean(builtins[args.system])
      if (!isBuiltin && args.system !== 'custom') {
        throw new Error(`Unknown system "${args.system}". Use one of: ${Object.keys(builtins).join(', ')}, custom.`)
      }
      if (isBuiltin && args.variant && builtins[args.system].variants && !builtins[args.system].variants[args.variant]) {
        throw new Error(`Unknown variant "${args.variant}" for ${args.system}. Variants: ${Object.keys(builtins[args.system].variants).join(', ')}.`)
      }
      const variant = isBuiltin ? args.variant ?? builtins[args.system].default_variant ?? null : null
      const campaign = ctx.store.createCampaign({ ...args, variant }, ctx.now())
      const dir = ctx.store.campaignDir(campaign.slug)
      const notes = []
      if (!isBuiltin) {
        if (args.preset) {
          installPreset(args.preset, dir)
          notes.push(`Installed preset "${args.preset}" into ${dir}/system/.`)
        } else {
          installCustomSkeleton(dir, { name: `${args.name} Rules`, engine: args.engine })
          notes.push(`Wrote a custom system skeleton to ${dir}/system/system.json and ${dir}/system/rules/core.md — fill them in with the player (custom-system skill).`)
        }
      }
      return text(
        [
          `Created campaign **${campaign.name}** (${campaign.slug}) — active.`,
          `Folder: ${dir}`,
          ...notes,
          '',
          'Next: fill in world.md / story.md / npcs.md (and gm-secrets.md) as the world takes shape, build the character and save it with character_set, then call session {action:"start"} to begin play.'
        ].join('\n')
      )
    }
  },
  {
    name: 'campaign_load',
    description:
      'Make a campaign active and return its full briefing: system and critical rules, house rules, the protagonist, current scene, combat, threads, clocks, last recap, recent log, and file paths. Call at the start of every play session and whenever you are unsure of the current state.',
    inputSchema: { type: 'object', properties: { campaign: str('Campaign slug or name. Omit to use the active campaign.') } },
    handler(args, ctx) {
      const slug = ctx.store.resolveSlug(args.campaign)
      ctx.store.setActive(slug)
      return text(buildBriefing({ store: ctx.store, slug, level: 'full' }))
    }
  },
  {
    name: 'campaign_update',
    description:
      'Update campaign metadata: the current scene, in-game time, tone, genre, premise, safety lines/veils, or play preferences. Update the scene whenever the location or situation meaningfully changes so the briefing stays accurate after context compaction.',
    inputSchema: {
      type: 'object',
      properties: {
        scene: {
          type: 'object',
          description: 'Current scene.',
          properties: { title: str('Scene title.'), location: str('Where.'), summary: str('What is happening right now, who is present, what is at stake.') }
        },
        in_game_time: str('In-game date/time, e.g. "Day 3, dusk".'),
        tone: str('Tone.'),
        genre: str('Genre.'),
        premise: str('Premise.'),
        name: str('Rename the campaign (display name only).'),
        safety: { type: 'object', properties: { lines: { type: 'array', items: { type: 'string' } }, veils: { type: 'array', items: { type: 'string' } } } },
        preferences: { type: 'object', description: 'Partial preferences to merge (difficulty, dice_visibility, narration, rules_help, solo_options).' }
      }
    },
    handler(args, ctx) {
      const { slug, campaign } = ctxCampaign(ctx)
      const changed = []
      for (const key of ['in_game_time', 'tone', 'genre', 'premise', 'name']) {
        if (args[key] !== undefined) {
          campaign[key] = args[key]
          changed.push(key)
        }
      }
      if (args.scene) {
        campaign.scene = { ...campaign.scene, ...args.scene }
        changed.push('scene')
      }
      if (args.safety) {
        campaign.safety = { ...campaign.safety, ...args.safety }
        changed.push('safety')
      }
      if (args.preferences) {
        campaign.preferences = deepMerge(campaign.preferences, args.preferences)
        changed.push('preferences')
      }
      if (!changed.length) return text('Nothing to update.')
      save(ctx, slug, campaign)
      return text(`Updated: ${changed.join(', ')}.`)
    }
  },
  {
    name: 'session',
    description:
      'Start or end a play session. "start" increments the session number, writes a session header to the log, applies start-of-session rules (e.g. Pathfinder hero points), and returns the briefing. "end" stores a recap (shown at the next session start) and appends it to the log.',
    inputSchema: {
      type: 'object',
      properties: {
        action: str('start | end', { enum: ['start', 'end'] }),
        recap: str('For "end": a 3–8 sentence recap of what happened, written as "Previously…" for the next session.')
      },
      required: ['action']
    },
    handler(args, ctx) {
      const { slug, campaign, dir } = ctxCampaign(ctx)
      if (args.action === 'start') {
        campaign.session = (campaign.session ?? 0) + 1
        const date = ctx.now().toISOString().slice(0, 10)
        ctx.store.appendLog(slug, `\n## Session ${campaign.session} — ${date}\n`)
        const msgs = []
        const sys = loadSystem(campaign, dir)
        const setRes = sys.session_start?.set_resources ?? {}
        const minRes = sys.session_start?.min_resources ?? {}
        const character = ctx.store.readCharacter(slug)
        if (character && (Object.keys(setRes).length || Object.keys(minRes).length)) {
          for (const [k, v] of Object.entries(setRes)) {
            if (character.resources?.[k]) {
              character.resources[k].current = v
              msgs.push(`${k} set to ${v} for the new session.`)
            }
          }
          for (const [k, v] of Object.entries(minRes)) {
            const r = character.resources?.[k]
            if (r && r.current < v) {
              r.current = v
              msgs.push(`${k} raised to ${v} for the new session.`)
            }
          }
          ctx.store.writeCharacter(slug, character)
        }
        save(ctx, slug, campaign)
        return text([`Session ${campaign.session} started.`, ...msgs, '', buildBriefing({ store: ctx.store, slug, level: 'full' })].join('\n'))
      }
      if (args.action === 'end') {
        if (!args.recap) throw new Error('Ending a session needs a recap.')
        campaign.last_recap = args.recap
        ctx.store.appendLog(slug, `\n**Recap (end of session ${campaign.session}):** ${args.recap}\n`)
        save(ctx, slug, campaign)
        return text(
          `Session ${campaign.session} ended and recap saved.\nBefore stopping, make sure world.md, npcs.md, story.md, and gm-secrets.md reflect anything established this session, and that the scene in campaign_update is current.`
        )
      }
      throw new Error('action must be "start" or "end".')
    }
  },
  {
    name: 'log_event',
    description:
      'Append a line to the campaign log (log.md). Log every significant event: scene changes, discoveries, NPC introductions, decisions, combat outcomes, level-ups, and rulings. Keep each entry to one or two sentences.',
    inputSchema: {
      type: 'object',
      properties: {
        text: str('What happened.'),
        kind: str('event | scene | discovery | npc | combat | loot | milestone | ruling | note', {
          enum: ['event', 'scene', 'discovery', 'npc', 'combat', 'loot', 'milestone', 'ruling', 'note']
        })
      },
      required: ['text']
    },
    handler(args, ctx) {
      const { slug, campaign } = ctxCampaign(ctx)
      const kind = args.kind ?? 'event'
      const tag = kind === 'event' ? '' : `**${kind}** `
      ctx.store.appendLog(slug, `- ${tag}${args.text}`)
      if (kind === 'ruling') {
        ctx.store.appendLog(slug, '  _(also record this ruling in house-rules.md)_')
      }
      save(ctx, slug, campaign)
      return text('Logged.')
    }
  },
  {
    name: 'thread',
    description:
      'Track story threads (open questions, quests, goals, mysteries). Add threads as they emerge, update notes as they develop, and close them when resolved.',
    inputSchema: {
      type: 'object',
      properties: {
        action: str('add | update | close | reopen | list', { enum: ['add', 'update', 'close', 'reopen', 'list'] }),
        id: str('Thread id (e.g. "t3") for update/close/reopen.'),
        title: str('Short title (add/update).'),
        notes: str('Current status or notes.'),
        priority: str('main | side | personal')
      },
      required: ['action']
    },
    handler(args, ctx) {
      const { slug, campaign } = ctxCampaign(ctx)
      campaign.threads ??= []
      campaign.next_ids ??= { thread: campaign.threads.length + 1, clock: (campaign.clocks ?? []).length + 1 }
      const find = () => {
        const t = campaign.threads.find((x) => x.id === args.id)
        if (!t) throw new Error(`No thread "${args.id}". Threads: ${campaign.threads.map((x) => `${x.id} ${x.title}`).join('; ') || 'none'}.`)
        return t
      }
      let msg
      switch (args.action) {
        case 'add': {
          if (!args.title) throw new Error('A new thread needs a title.')
          const t = { id: `t${campaign.next_ids.thread++}`, title: args.title, status: 'open', ...(args.priority ? { priority: args.priority } : {}), ...(args.notes ? { notes: args.notes } : {}) }
          campaign.threads.push(t)
          msg = `Added thread ${t.id}: ${t.title}.`
          break
        }
        case 'update': {
          const t = find()
          if (args.title) t.title = args.title
          if (args.notes !== undefined) t.notes = args.notes
          if (args.priority) t.priority = args.priority
          msg = `Updated ${t.id}.`
          break
        }
        case 'close':
        case 'reopen': {
          const t = find()
          t.status = args.action === 'close' ? 'closed' : 'open'
          if (args.notes) t.notes = args.notes
          msg = `${args.action === 'close' ? 'Closed' : 'Reopened'} ${t.id}: ${t.title}.`
          break
        }
        case 'list': {
          const open = threadLines(campaign)
          const closed = campaign.threads.filter((t) => t.status === 'closed').map((t) => `- ~~[${t.id}] ${t.title}~~`)
          return text([open.length ? '## Open' : 'No open threads.', ...open, ...(closed.length ? ['## Closed', ...closed] : [])].join('\n'))
        }
        default:
          throw new Error('Unknown thread action.')
      }
      save(ctx, slug, campaign)
      return text(msg)
    }
  },
  {
    name: 'clock',
    description:
      'Progress clocks: segmented trackers for looming threats (danger), long tasks (progress), or faction plans. Tick them when the fiction advances them; when a danger clock fills, the threat happens.',
    inputSchema: {
      type: 'object',
      properties: {
        action: str('add | tick | set | remove | list', { enum: ['add', 'tick', 'set', 'remove', 'list'] }),
        id: str('Clock id (e.g. "c2").'),
        name: str('Clock name (add).'),
        segments: numProp('Number of segments (add), typically 4, 6, or 8.'),
        amount: numProp('Segments to tick (default 1; negative to roll back).'),
        filled: numProp('For "set": absolute filled value.'),
        kind: str('danger | progress | faction'),
        notes: str('What happens when it fills.')
      },
      required: ['action']
    },
    handler(args, ctx) {
      const { slug, campaign } = ctxCampaign(ctx)
      campaign.clocks ??= []
      campaign.next_ids ??= { thread: (campaign.threads ?? []).length + 1, clock: campaign.clocks.length + 1 }
      const find = () => {
        const c = campaign.clocks.find((x) => x.id === args.id || x.name === args.name)
        if (!c) throw new Error(`No clock "${args.id ?? args.name}". Clocks: ${campaign.clocks.map((x) => `${x.id} ${x.name}`).join('; ') || 'none'}.`)
        return c
      }
      let msg
      switch (args.action) {
        case 'add': {
          if (!args.name) throw new Error('A new clock needs a name.')
          const segments = Math.max(2, Math.min(12, Math.floor(Number(args.segments ?? 6))))
          const c = { id: `c${campaign.next_ids.clock++}`, name: args.name, segments, filled: 0, ...(args.kind ? { kind: args.kind } : {}), ...(args.notes ? { notes: args.notes } : {}) }
          campaign.clocks.push(c)
          msg = `Added clock ${c.id}: ${c.name} (0/${segments}).`
          break
        }
        case 'tick':
        case 'set': {
          const c = find()
          const before = c.filled
          c.filled = args.action === 'set' ? Number(args.filled ?? 0) : c.filled + Number(args.amount ?? 1)
          c.filled = Math.max(0, Math.min(c.segments, c.filled))
          msg = `${c.name}: ${before} → ${c.filled}/${c.segments}.`
          if (c.filled >= c.segments) msg += ` ⚠ CLOCK FILLED — ${c.notes ?? 'the outcome happens now'}. Resolve it in the fiction, then remove or reset the clock.`
          break
        }
        case 'remove': {
          const c = find()
          campaign.clocks = campaign.clocks.filter((x) => x !== c)
          msg = `Removed clock ${c.id}: ${c.name}.`
          break
        }
        case 'list': {
          const lines = clockLines(campaign)
          return text(lines.length ? lines.join('\n') : 'No clocks.')
        }
        default:
          throw new Error('Unknown clock action.')
      }
      save(ctx, slug, campaign)
      return text(msg)
    }
  },
  {
    name: 'character_get',
    description: 'Show the protagonist\'s sheet from character.json (markdown summary, or raw JSON for editing).',
    inputSchema: { type: 'object', properties: { format: str('markdown | json', { enum: ['markdown', 'json'] }) } },
    handler(args, ctx) {
      const { slug, campaign, dir } = ctxCampaign(ctx)
      const ch = ctx.store.readCharacter(slug)
      if (args.format === 'json') return text(ch ? JSON.stringify(ch, null, 2) : 'null')
      return text(renderCharacter(ch, loadSystem(campaign, dir)))
    }
  },
  {
    name: 'character_set',
    description:
      'Create or update the protagonist\'s structured sheet (character.json). By default deep-merges the given object into the existing sheet (arrays replace, null deletes); set replace=true to overwrite. Use during character creation and level-up. For routine changes during play (damage, healing, spending resources, conditions, items) use character_adjust instead. Returns validation warnings.',
    inputSchema: {
      type: 'object',
      properties: {
        character: {
          type: 'object',
          description:
            'Character data. Recommended shape: {name, pronouns, level, xp, identity:{class, subclass, ancestry/species, heritage, background}, stats:{...}, derived:{ac, speed, initiative|perception, proficiency_bonus, ...}, saves:{...}, skills:{...}, attacks:[{name, bonus, damage, type, notes}], resources:{hp:{current,max,temp}, <name>:{current, max, reset, reset_amount?, partial_reset?}}, conditions:[], features:[{name, source, summary}], spells:{ability, save_dc, attack, known:[], prepared:[]}, inventory:[{name, qty, notes}], currency:{}, proficiencies:{armor:[], weapons:[], tools:[], languages:[]}, backstory, personality, notes}. Resource "reset" must name the rest that fully restores it (5e: "short"/"long"; PF2e: "daily"/"session"; custom: the system\'s rest tags). Use reset_amount "half" or a number for partial refills (e.g. 2014 Hit Dice), and partial_reset {"<rest>": n} when another rest restores only n uses (e.g. 2024 Second Wind: reset "long", partial_reset {"short": 1}; PF2e Focus Points: reset "daily", partial_reset {"refocus": 1}). Put rules like these in these fields, not only in notes, so the rest tool applies them.'
        },
        replace: bool('Overwrite instead of merging.')
      },
      required: ['character']
    },
    handler(args, ctx) {
      const { slug, campaign, dir } = ctxCampaign(ctx)
      const sys = loadSystem(campaign, dir)
      const existing = ctx.store.readCharacter(slug)
      let ch = args.replace || !existing ? args.character : deepMerge(existing, args.character)
      ch = { system: campaign.system, conditions: [], ...ch }
      if (ch.resources?.hp && ch.resources.hp.temp === undefined) ch.resources.hp.temp = 0
      ctx.store.writeCharacter(slug, ch)
      const warnings = validateCharacter(ch, sys)
      return text([`Saved character.`, warnings.length ? `\nWarnings:\n${warnings.map((w) => `- ${w}`).join('\n')}` : '', '', renderCharacter(ch, sys)].join('\n'))
    }
  },
  {
    name: 'character_adjust',
    description:
      'Apply mechanical changes to the protagonist and get rules consequences back. Ops (applied in order): {op:"damage", amount, type?, critical?} (temp HP absorbs first; handles 0 HP, death saves/dying, concentration reminders) · {op:"heal", amount} · {op:"temp_hp", amount} (never stacks) · {op:"set_hp", current?, max?} · {op:"resource", name, delta? | set?, max?, reset?} (refuses to go below 0: use it to spend spell slots, ki/focus points, hit dice, hero points, ammo...) · {op:"condition_add", name, value?, duration?, note?, stack?} · {op:"condition_remove", name} · {op:"condition_value", name, delta} · {op:"item_add", name, qty?, notes?} · {op:"item_remove", name, qty?} · {op:"currency", name, delta} · {op:"xp", amount} (reports level-up) · {op:"death_save", result} · {op:"set", path, value} (any other field, e.g. "derived.ac") · {op:"note", text}.',
    inputSchema: {
      type: 'object',
      properties: {
        ops: { type: 'array', description: 'Operations to apply in order.', items: { type: 'object' } }
      },
      required: ['ops']
    },
    handler(args, ctx) {
      const { slug, campaign, dir } = ctxCampaign(ctx)
      const sys = loadSystem(campaign, dir)
      const { character, messages } = applyOps(ctx.store.readCharacter(slug), args.ops, sys)
      ctx.store.writeCharacter(slug, character)
      return text([...messages, '', characterOneLine(character)].join('\n'))
    }
  },
  {
    name: 'rest',
    description:
      'Apply a rest for the protagonist using the system\'s rest rules: refreshes resources whose "reset" matches, restores HP as the system dictates, and reduces conditions like exhaustion/drained. D&D 5e: "short" or "long". Pathfinder 2e: "refocus" or "night" (full night\'s rest + daily preparations). Custom systems define their own. Resolve anything requiring a roll (e.g. spending Hit Dice) with roll + character_adjust.',
    inputSchema: { type: 'object', properties: { type: str('Rest type key, e.g. short, long, refocus, night.') }, required: ['type'] },
    handler(args, ctx) {
      const { slug, campaign, dir } = ctxCampaign(ctx)
      const sys = loadSystem(campaign, dir)
      const { character, messages } = applyRest(ctx.store.readCharacter(slug), sys, args.type)
      ctx.store.writeCharacter(slug, character)
      ctx.store.appendLog(slug, `- **rest** ${sys.rests?.[args.type]?.label ?? args.type}`)
      return text([...messages, '', characterOneLine(character)].join('\n'))
    }
  },
  {
    name: 'roll',
    description:
      'Roll dice with a cryptographically fair RNG. ALWAYS use this (or check) for every die roll — never invent results. Notation: NdS, d%, dF, kh/kl/dh/dl (keep/drop), ! (explode), r/ro (reroll), min<n>, >=n (count successes), +/- terms, "adv"/"dis". mode applies advantage/disadvantage to the first d20. Mark rolls the player should not see as secret.',
    inputSchema: {
      type: 'object',
      properties: {
        expression: str('Dice expression, e.g. "1d20+5", "2d6+3", "4d6dl1", "8d6", "6d10>=8".'),
        mode: str('normal | advantage | disadvantage', { enum: ['normal', 'advantage', 'disadvantage'] }),
        label: str('What the roll is for, e.g. "Longsword damage".'),
        secret: bool('Hide the result from the player (GM-only knowledge).'),
        rolled: ROLLED_PROP
      },
      required: ['expression']
    },
    handler(args, ctx) {
      const src = rngFor(ctx, args.rolled)
      const r = rollDice(args.expression, { rng: src.rng, mode: args.mode })
      recordRoll(ctx, { tool: 'roll', label: args.label ?? null, expression: r.normalized, total: r.total, detail: r.text, secret: Boolean(args.secret), physical: src.physical || undefined })
      let line = `${args.label ? `**${args.label}** — ` : ''}${r.text}`
      if (src.physical) {
        line += ' _(player\'s dice)_'
        if (src.leftover()) line += `\n- ${src.leftover()} reported result(s) were not needed and were ignored.`
        if (src.fallback()) line += `\n- ${src.fallback()} die/dice were not reported and were rolled by the tool.`
      }
      return text(args.secret ? `${SECRET_NOTE}\n${line}` : line)
    }
  },
  {
    name: 'check',
    description:
      'Resolve a check with the active system\'s resolution engine so success, degrees of success, critical hits, natural 20/1 handling, multiple attack penalty, and death/recovery checks are applied correctly. D&D 5e: kind = check | save | attack (dc = target AC) | death_save | initiative; mode = advantage/disadvantage. Pathfinder 2e: kind = check | save (basic=true for basic saves) | attack (attack_number 1–3, agile) | flat | recovery; mode advantage/disadvantage = fortune/misfortune. Custom engines use pool / target as described by list_systems. death_save and recovery results are applied to the character automatically unless apply=false.',
    inputSchema: {
      type: 'object',
      properties: {
        kind: str('check | save | attack | death_save | recovery | flat | initiative'),
        modifier: numProp('Total modifier to add to the roll (ability + proficiency + bonuses − penalties).'),
        dc: numProp('DC to beat (AC for attacks; required successes for dice_pool).'),
        target: numProp('Target number for roll-under engines.'),
        pool: numProp('Number of dice for pool engines.'),
        mode: str('normal | advantage | disadvantage', { enum: ['normal', 'advantage', 'disadvantage'] }),
        label: str('What is being attempted, e.g. "Athletics to climb the wall".'),
        attack_number: numProp('PF2e: which attack this is in the current turn (1, 2, 3+) for the multiple attack penalty.'),
        agile: bool('PF2e: weapon has the agile trait.'),
        basic: bool('PF2e: this is a basic saving throw (reports damage multiplier).'),
        dying: numProp('PF2e recovery check: current dying value (read from the character if omitted).'),
        crit_range: numProp('5e: lowest natural roll that crits on attacks (default 20; 19 for Improved Critical).'),
        position: str('fitd_pool: controlled | risky | desperate'),
        effect: str('fitd_pool: limited | standard | great'),
        engine: str('Override the engine (rarely needed).'),
        secret: bool('Hide the result from the player (e.g. Perception/Insight/Recall Knowledge the character cannot be sure of).'),
        apply: bool('Apply death_save / recovery results to the character (default true).'),
        rolled: ROLLED_PROP
      }
    },
    handler(args, ctx) {
      const c = tryCampaign(ctx)
      let sys = null
      if (c) sys = loadSystem(c.campaign, c.dir)
      const engine = args.engine ?? sys?.engine
      if (!engine) throw new Error('No active campaign to take the engine from; pass engine explicitly.')
      if (engine === 'none') throw new Error('This system has no structured check engine. Use the roll tool and the system rules.')
      const input = { ...args }
      let character = null
      if (c && (args.kind === 'recovery' || args.kind === 'death_save')) character = ctx.store.readCharacter(c.slug)
      if (args.kind === 'recovery' && input.dying === undefined && character) {
        const dyingCond = (character.conditions ?? []).find((x) => x.name === 'dying')
        if (dyingCond) input.dying = Number(dyingCond.value ?? 1)
      }
      const src = rngFor(ctx, args.rolled)
      const result = resolveCheck(engine, input, { rng: src.rng, options: sys?.engine_options ?? {} })
      if (src.physical) result.notes.push("Used the player's physical dice.")
      const extra = []
      if (c && character && args.apply !== false) {
        if (args.kind === 'death_save' && engine === 'd20_5e') {
          applyDeathSave(character, result.outcome, extra)
          ctx.store.writeCharacter(c.slug, character)
        } else if (args.kind === 'recovery' && engine === 'd20_pf2e') {
          applyRecovery(character, result.dying_change, extra)
          ctx.store.writeCharacter(c.slug, character)
        }
      }
      recordRoll(ctx, { tool: 'check', engine, kind: result.kind, label: args.label ?? null, total: result.total, natural: result.natural ?? null, dc: result.dc ?? result.target ?? null, outcome: result.outcome, detail: result.roll.text, secret: Boolean(args.secret) })
      let out = formatCheck(result)
      if (extra.length) out += `\n${extra.join('\n')}`
      return text(args.secret ? `${SECRET_NOTE}\n${out}` : out)
    }
  },
  {
    name: 'oracle',
    description:
      'Ask the solo oracle a yes/no question about the world when the answer is genuinely uncertain and neither you nor the player should simply decide (e.g. "Is the bridge guarded?"). Choose the likelihood honestly from the fiction BEFORE rolling. Answers: Yes, and… / Yes / Yes, but… / No, but… / No / No, and…. Matching digits add a random event to weave in.',
    inputSchema: {
      type: 'object',
      properties: {
        question: str('The yes/no question.'),
        likelihood: str(`One of: ${Object.keys(LIKELIHOODS).join(', ')}.`, { enum: Object.keys(LIKELIHOODS) })
      },
      required: ['question']
    },
    handler(args, ctx) {
      const r = askOracle({ question: args.question, likelihood: args.likelihood, rng: ctx.rng })
      recordRoll(ctx, { tool: 'oracle', label: args.question, likelihood: r.likelihood, total: r.roll, outcome: r.answer })
      const lines = [`**Oracle:** ${args.question}`, `Likelihood ${r.likelihood.replace(/_/g, ' ')} (yes on ≤${r.target}) · d100 = ${r.roll} ⇒ **${r.answer}**`, `_${r.guidance}_`]
      if (r.event) lines.push(`⚡ Random event — **${r.event.focus}**: ${r.event.hint} Meaning: _${r.event.meaning}_.`)
      return text(lines.join('\n'))
    }
  },
  {
    name: 'inspire',
    description: `Roll on inspiration tables when you need an unbiased creative prompt (interpret it to fit the fiction). Tables: ${Object.entries(INSPIRE_TABLES)
      .map(([k, v]) => `${k} (${v})`)
      .join('; ')}.`,
    inputSchema: {
      type: 'object',
      properties: {
        table: str('Which table.', { enum: Object.keys(INSPIRE_TABLES) }),
        count: numProp('How many results (1–10).')
      },
      required: ['table']
    },
    handler(args, ctx) {
      const results = inspire({ table: args.table, count: args.count, rng: ctx.rng })
      const fmt = (r) => (typeof r === 'string' ? r : Object.entries(r).map(([k, v]) => `${k}: ${v}`).join(' · '))
      return text(`**${args.table}**\n${results.map((r) => `- ${fmt(r)}`).join('\n')}`)
    }
  },
  {
    name: 'combat',
    description:
      'Run combat/encounters with an initiative tracker. Actions: "start" (combatants:[{name, init_mod | initiative, hp, ac, side: enemy|ally|neutral, notes}]; the PC is added automatically from the sheet; pass pc_initiative if the player rolled) · "next" (end the current turn, advance, apply end-of-turn condition rules, and report whose turn it is) · "damage"/"heal" (target, amount; damage to the PC is applied to the character sheet) · "condition" (target, add | remove, value, rounds) · "add" (combatants) · "remove" (target) · "status" · "end" (clears the tracker and logs the outcome). Monsters\' attacks and saves should be rolled with check.',
    inputSchema: {
      type: 'object',
      properties: {
        action: str('start | next | damage | heal | condition | add | remove | status | end', {
          enum: ['start', 'next', 'damage', 'heal', 'condition', 'add', 'remove', 'status', 'end']
        }),
        combatants: { type: 'array', items: { type: 'object' }, description: 'For start/add.' },
        include_pc: bool('For start: include the protagonist (default true).'),
        pc_initiative: numProp('For start: the PC\'s initiative result if already rolled.'),
        pc_mode: str('For start: advantage/disadvantage on the PC\'s initiative roll.'),
        target: str('Combatant name for damage/heal/condition/remove.'),
        amount: numProp('Damage or healing amount.'),
        critical: bool('For damage to the PC: the damage came from a critical hit (affects death saves / dying).'),
        add: str('Condition to add.'),
        remove: str('Condition to remove.'),
        value: numProp('Condition value (e.g. frightened 2).'),
        rounds: numProp('Condition duration in rounds (ticks down at the end of that combatant\'s turns).'),
        note: str('Note for the condition.'),
        outcome: str('For end: how the fight ended (logged).')
      },
      required: ['action']
    },
    handler(args, ctx) {
      const { slug, campaign, dir } = ctxCampaign(ctx)
      const sys = loadSystem(campaign, dir)
      let character = ctx.store.readCharacter(slug)
      const out = []
      const needCombat = () => {
        if (!campaign.combat) throw new Error('No combat in progress. Use action "start".')
        return campaign.combat
      }
      switch (args.action) {
        case 'start': {
          if (campaign.combat) throw new Error('A combat is already in progress. Use "end" first, or "add" to add combatants.')
          const { combat, messages } = startCombat({
            combatants: args.combatants ?? [],
            character,
            sys,
            rng: ctx.rng,
            includePc: args.include_pc !== false,
            pcInitiative: args.pc_initiative,
            pcMode: args.pc_mode
          })
          campaign.combat = combat
          out.push(...messages)
          ctx.store.appendLog(slug, `- **combat** Combat begins: ${combat.order.map((x) => x.name).join(', ')}.`)
          break
        }
        case 'next': {
          const combat = needCombat()
          const { messages, pcChanges } = nextTurn(combat, sys, character)
          if (pcChanges.length && character) {
            const r = applyOps(character, pcChanges, sys)
            character = r.character
            ctx.store.writeCharacter(slug, character)
            out.push(...r.messages)
          }
          out.push(...messages)
          break
        }
        case 'damage':
        case 'heal': {
          const combat = needCombat()
          if (!args.target) throw new Error('Name a target.')
          const target = findCombatant(combat, args.target)
          if (target.pc) {
            const r = applyOps(character, [{ op: args.action, amount: args.amount, critical: args.critical }], sys)
            character = r.character
            ctx.store.writeCharacter(slug, character)
            out.push(...r.messages)
          } else {
            const r = adjustCombatant(combat, args.target, args.action === 'damage' ? { damage: args.amount } : { heal: args.amount })
            out.push(...r.messages)
          }
          break
        }
        case 'condition': {
          const combat = needCombat()
          const target = findCombatant(combat, args.target)
          if (target.pc) {
            const ops = []
            if (args.add) ops.push({ op: 'condition_add', name: args.add, value: args.value, duration: args.rounds ? `${args.rounds} rounds` : undefined, note: args.note })
            if (args.remove) ops.push({ op: 'condition_remove', name: args.remove })
            const r = applyOps(character, ops, sys)
            character = r.character
            ctx.store.writeCharacter(slug, character)
            out.push(...r.messages)
          } else {
            out.push(...conditionCombatant(combat, args.target, args).messages)
          }
          break
        }
        case 'add':
          out.push(...addCombatants(needCombat(), args.combatants ?? [], sys, ctx.rng))
          break
        case 'remove':
          out.push(...removeCombatant(needCombat(), args.target))
          break
        case 'status':
          break
        case 'end': {
          const combat = needCombat()
          const defeated = combat.order.filter((x) => x.defeated).map((x) => x.name)
          ctx.store.appendLog(slug, `- **combat** Combat ends after ${combat.round} round(s).${args.outcome ? ` ${args.outcome}` : ''}${defeated.length ? ` Defeated: ${defeated.join(', ')}.` : ''}`)
          campaign.combat = null
          save(ctx, slug, campaign)
          return text(`Combat ended after ${combat.round} round(s).${defeated.length ? ` Defeated: ${defeated.join(', ')}.` : ''}\nAward XP/loot as the system dictates, and update threads/clocks.\n\n${characterOneLine(character)}`)
        }
        default:
          throw new Error('Unknown combat action.')
      }
      save(ctx, slug, campaign)
      out.push('', renderCombat(campaign.combat, character))
      return text(out.join('\n'))
    }
  }
]

export function createContext({ store, rng = defaultRng, now = () => new Date() }) {
  return { store, rng, now }
}

export async function callTool(name, args, ctx) {
  const tool = TOOLS.find((t) => t.name === name)
  if (!tool) return { content: [{ type: 'text', text: `Unknown tool "${name}".` }], isError: true }
  try {
    return await tool.handler(args ?? {}, ctx)
  } catch (err) {
    return { content: [{ type: 'text', text: `Error: ${err.message}` }], isError: true }
  }
}

