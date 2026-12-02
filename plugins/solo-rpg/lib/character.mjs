// Player character state operations. Pure functions: they take a character
// object and return a new one plus human-readable messages describing what
// changed and any rules consequences (dropping to 0 HP, concentration, etc.).

const clone = (o) => JSON.parse(JSON.stringify(o))

function norm(name) {
  return String(name ?? '')
    .trim()
    .toLowerCase()
}

function ensureHp(ch) {
  ch.resources ??= {}
  if (!ch.resources.hp) throw new Error('Character has no resources.hp. Set it with character_set first.')
  ch.resources.hp.temp ??= 0
  return ch.resources.hp
}

function findCondition(ch, name) {
  ch.conditions ??= []
  return ch.conditions.find((c) => norm(c.name) === norm(name))
}

function addCondition(ch, name, value, extra = {}) {
  const existing = findCondition(ch, name)
  if (existing) {
    if (value !== undefined && value !== null) existing.value = value
    Object.assign(existing, extra)
    return existing
  }
  const c = { name: norm(name), ...(value !== undefined && value !== null ? { value } : {}), ...extra }
  ch.conditions.push(c)
  return c
}

function removeCondition(ch, name) {
  ch.conditions ??= []
  const before = ch.conditions.length
  ch.conditions = ch.conditions.filter((c) => norm(c.name) !== norm(name))
  return before !== ch.conditions.length
}

export function abilityMod(score) {
  return Math.floor((Number(score) - 10) / 2)
}

/** Constitution modifier whether stats are stored as scores (5e, PF2e legacy) or modifiers (PF2e Remaster). */
function conModifier(ch) {
  const raw = ch.stats?.con ?? ch.stats?.constitution ?? ch.stats?.CON
  if (raw === undefined) return 0
  const n = Number(raw)
  return n > 7 ? abilityMod(n) : n
}

function zeroHpRule(sys) {
  return sys?.hp_rules?.zero_hp ?? 'custom'
}

function onDamage(ch, sys, amount, op, messages) {
  const hp = ensureHp(ch)
  const absorbed = Math.min(hp.temp, amount)
  hp.temp -= absorbed
  const remaining = amount - absorbed
  const before = hp.current
  hp.current = Math.max(0, before - remaining)
  const overflow = Math.max(0, remaining - before)
  messages.push(
    `Took ${amount}${op.type ? ` ${op.type}` : ''} damage${absorbed ? ` (${absorbed} absorbed by temp HP)` : ''}. HP ${before} → ${hp.current}/${hp.max}${hp.temp ? ` (+${hp.temp} temp)` : ''}.`
  )

  if (findCondition(ch, 'concentrating') && sys?.id === 'dnd5e') {
    let dc = Math.max(10, Math.floor(amount / 2))
    if (sys.variant === '2024') dc = Math.min(dc, 30)
    messages.push(`Concentration: make a Constitution saving throw, DC ${dc}, or lose concentration.`)
  }

  if (hp.current > 0) return
  const rule = zeroHpRule(sys)
  if (rule === 'death_saves') {
    ch.death_saves ??= { successes: 0, failures: 0 }
    if (before > 0) {
      if (overflow >= hp.max) {
        addCondition(ch, 'dead')
        messages.push(`INSTANT DEATH: ${overflow} damage remained after dropping to 0, which is at least the HP maximum (${hp.max}).`)
        return
      }
      ch.death_saves = { successes: 0, failures: 0 }
      addCondition(ch, 'unconscious', null, { note: 'At 0 HP; prone; making death saves' })
      addCondition(ch, 'prone')
      messages.push('Dropped to 0 HP: Unconscious and Prone. Make a death saving throw at the start of each turn (check tool, kind=death_save).')
    } else {
      if (remaining >= hp.max) {
        addCondition(ch, 'dead')
        messages.push(`INSTANT DEATH: took damage at 0 HP equal to or greater than the HP maximum.`)
        return
      }
      const fails = op.critical ? 2 : 1
      ch.death_saves.failures += fails
      messages.push(`Damage while at 0 HP: ${fails} death save failure${fails > 1 ? 's' : ''} (now ${ch.death_saves.failures}/3).`)
      if (ch.death_saves.failures >= 3) {
        addCondition(ch, 'dead')
        messages.push('Three death save failures: the character dies.')
      }
    }
  } else if (rule === 'dying') {
    const wounded = Number(findCondition(ch, 'wounded')?.value ?? 0)
    const doomed = Number(findCondition(ch, 'doomed')?.value ?? 0)
    const dyingCond = findCondition(ch, 'dying')
    let dying
    if (before > 0 && !dyingCond) {
      dying = (op.critical ? 2 : 1) + wounded
      messages.push(
        `Dropped to 0 HP: Dying ${dying} (${op.critical ? 2 : 1} from ${op.critical ? 'a critical' : 'the'} hit${wounded ? ` + wounded ${wounded}` : ''}) and Unconscious. Make a recovery check at the start of each turn (check tool, kind=recovery).`
      )
    } else {
      dying = Number(dyingCond?.value ?? 0) + (op.critical ? 2 : 1)
      messages.push(`Damage while dying: dying value increases to ${dying}.`)
    }
    addCondition(ch, 'dying', dying)
    addCondition(ch, 'unconscious')
    if (dying >= 4 - doomed) {
      addCondition(ch, 'dead')
      messages.push(`Dying ${dying} reaches the death threshold (${4 - doomed}${doomed ? `, reduced by doomed ${doomed}` : ''}): the character dies.`)
    }
  } else {
    messages.push('HP reached 0 — apply this system\'s rule for being taken out (see get_rules).')
  }
}

function onHeal(ch, sys, amount, messages) {
  const hp = ensureHp(ch)
  const before = hp.current
  if (findCondition(ch, 'dead')) {
    messages.push('The character is dead; ordinary healing has no effect. Remove the "dead" condition only if they are truly revived.')
    return
  }
  hp.current = Math.min(hp.max, before + amount)
  messages.push(`Healed ${hp.current - before} (of ${amount}). HP ${before} → ${hp.current}/${hp.max}.`)
  if (before === 0 && hp.current > 0) {
    const rule = zeroHpRule(sys)
    if (rule === 'death_saves') {
      ch.death_saves = { successes: 0, failures: 0 }
      removeCondition(ch, 'unconscious')
      removeCondition(ch, 'stable')
      messages.push('Regained consciousness; death saves reset. (Still Prone until they stand up.)')
    } else if (rule === 'dying') {
      const hadDying = removeCondition(ch, 'dying')
      removeCondition(ch, 'unconscious')
      if (hadDying) {
        const w = findCondition(ch, 'wounded')
        const value = Number(w?.value ?? 0) + 1
        addCondition(ch, 'wounded', value)
        messages.push(`No longer dying; conscious. Wounded increases to ${value}.`)
      }
    }
  }
}

function setPath(obj, dotted, value) {
  const keys = dotted.split('.')
  let cur = obj
  for (const k of keys.slice(0, -1)) {
    if (cur[k] === undefined || cur[k] === null || typeof cur[k] !== 'object') cur[k] = {}
    cur = cur[k]
  }
  const last = keys.at(-1)
  if (value === null) delete cur[last]
  else cur[last] = value
}

function xpCheck(ch, sys, messages) {
  const xp = sys?.xp
  if (!xp) return
  if (xp.mode === 'thresholds' && Array.isArray(xp.thresholds)) {
    const level = Number(ch.level ?? 1)
    const next = xp.thresholds[level] // thresholds[0] = level 1 (0 XP)
    if (next !== undefined && ch.xp >= next) {
      messages.push(`LEVEL UP available: ${ch.xp} XP reaches level ${level + 1} (${next} XP). Use /solo-rpg:level-up.`)
    } else if (next !== undefined) {
      messages.push(`${next - ch.xp} XP to level ${level + 1}.`)
    }
  } else if (xp.mode === 'per_level') {
    if (ch.xp >= xp.per_level) {
      messages.push(`LEVEL UP available: ${ch.xp} XP (needs ${xp.per_level}). On leveling, subtract ${xp.per_level} XP. Use /solo-rpg:level-up.`)
    } else {
      messages.push(`${xp.per_level - ch.xp} XP to the next level.`)
    }
  }
}

export function applyOps(character, ops, sys) {
  if (!character) throw new Error('No character exists yet. Create one with character_set.')
  if (!Array.isArray(ops) || ops.length === 0) throw new Error('Provide at least one operation in "ops".')
  const ch = clone(character)
  const messages = []
  for (const op of ops) {
    const kind = op.op
    switch (kind) {
      case 'damage': {
        const amount = Math.max(0, Math.floor(Number(op.amount)))
        if (!Number.isFinite(amount)) throw new Error('damage needs a numeric amount.')
        onDamage(ch, sys, amount, op, messages)
        break
      }
      case 'heal': {
        const amount = Math.max(0, Math.floor(Number(op.amount)))
        if (!Number.isFinite(amount)) throw new Error('heal needs a numeric amount.')
        onHeal(ch, sys, amount, messages)
        break
      }
      case 'temp_hp': {
        const hp = ensureHp(ch)
        const amount = Math.max(0, Math.floor(Number(op.amount)))
        if (amount > hp.temp) {
          messages.push(`Temporary HP set to ${amount} (was ${hp.temp}; temp HP never stack — keep the higher).`)
          hp.temp = amount
        } else {
          messages.push(`Kept existing ${hp.temp} temp HP (new ${amount} is not higher; temp HP don't stack).`)
        }
        break
      }
      case 'resource': {
        ch.resources ??= {}
        const key = op.name
        if (!key) throw new Error('resource op needs a name.')
        let r = ch.resources[key]
        if (!r) {
          if (op.max === undefined) {
            throw new Error(`No resource "${key}". Known: ${Object.keys(ch.resources).join(', ') || 'none'}. Pass "max" to create it.`)
          }
          r = ch.resources[key] = { current: Number(op.max), max: Number(op.max), ...(op.reset ? { reset: op.reset } : {}) }
        }
        if (op.max !== undefined) r.max = Number(op.max)
        if (op.reset !== undefined) r.reset = op.reset
        const before = r.current
        if (op.set !== undefined) {
          r.current = Number(op.set)
        } else if (op.delta !== undefined) {
          const next = r.current + Number(op.delta)
          if (next < 0) {
            throw new Error(`Not enough ${key}: have ${r.current}, need ${-Number(op.delta)}. Nothing was changed.`)
          }
          r.current = next
        }
        if (r.max !== undefined && r.max !== null) r.current = Math.min(r.current, r.max)
        r.current = Math.max(0, r.current)
        messages.push(`${key}: ${before} → ${r.current}${r.max !== undefined ? `/${r.max}` : ''}.`)
        break
      }
      case 'set_hp': {
        const hp = ensureHp(ch)
        if (op.max !== undefined) hp.max = Number(op.max)
        if (op.current !== undefined) hp.current = Number(op.current)
        hp.current = Math.min(hp.current, hp.max)
        messages.push(`HP set to ${hp.current}/${hp.max}.`)
        break
      }
      case 'condition_add': {
        if (!op.name) throw new Error('condition_add needs a name.')
        const existing = findCondition(ch, op.name)
        let value = op.value
        if (existing && value !== undefined && existing.value !== undefined) {
          value = op.stack ? Number(existing.value) + Number(value) : Math.max(Number(existing.value), Number(value))
        }
        const extra = {}
        if (op.note) extra.note = op.note
        if (op.duration) extra.duration = op.duration
        const c = addCondition(ch, op.name, value, extra)
        messages.push(`Condition: ${c.name}${c.value !== undefined ? ` ${c.value}` : ''}${c.duration ? ` (${c.duration})` : ''}.`)
        break
      }
      case 'condition_remove': {
        const removed = removeCondition(ch, op.name)
        messages.push(removed ? `Removed condition: ${norm(op.name)}.` : `Condition "${op.name}" was not present.`)
        break
      }
      case 'condition_value': {
        const c = findCondition(ch, op.name)
        if (!c) throw new Error(`Condition "${op.name}" is not present.`)
        c.value = Number(c.value ?? 0) + Number(op.delta ?? 0)
        if (c.value <= 0) {
          removeCondition(ch, op.name)
          messages.push(`${norm(op.name)} reduced to 0 and removed.`)
        } else {
          messages.push(`${c.name} is now ${c.value}.`)
        }
        break
      }
      case 'item_add': {
        ch.inventory ??= []
        const qty = Number(op.qty ?? 1)
        const item = ch.inventory.find((i) => norm(i.name) === norm(op.name))
        if (item) item.qty = Number(item.qty ?? 1) + qty
        else ch.inventory.push({ name: op.name, qty, ...(op.notes ? { notes: op.notes } : {}) })
        messages.push(`Added ${qty} × ${op.name}.`)
        break
      }
      case 'item_remove': {
        ch.inventory ??= []
        const qty = Number(op.qty ?? 1)
        const item = ch.inventory.find((i) => norm(i.name) === norm(op.name))
        if (!item) throw new Error(`No "${op.name}" in inventory.`)
        const have = Number(item.qty ?? 1)
        if (have < qty) throw new Error(`Only ${have} × ${item.name} in inventory.`)
        item.qty = have - qty
        if (item.qty === 0) ch.inventory = ch.inventory.filter((i) => i !== item)
        messages.push(`Removed ${qty} × ${item.name}${item.qty ? ` (${item.qty} left)` : ''}.`)
        break
      }
      case 'currency': {
        ch.currency ??= {}
        const key = op.name ?? op.key
        if (!key) throw new Error('currency op needs a name (e.g. "gp").')
        const before = Number(ch.currency[key] ?? 0)
        const next = before + Number(op.delta ?? 0)
        if (next < 0) throw new Error(`Not enough ${key}: have ${before}.`)
        ch.currency[key] = next
        messages.push(`${key}: ${before} → ${next}.`)
        break
      }
      case 'xp': {
        ch.xp = Number(ch.xp ?? 0) + Number(op.amount ?? 0)
        messages.push(`Gained ${op.amount} XP (total ${ch.xp}).`)
        xpCheck(ch, sys, messages)
        break
      }
      case 'death_save': {
        ch.death_saves ??= { successes: 0, failures: 0 }
        applyDeathSave(ch, op.result, messages)
        break
      }
      case 'set': {
        if (!op.path) throw new Error('set op needs a dotted path, e.g. "derived.ac".')
        if (op.path === 'resources.hp.current' || op.path.startsWith('conditions')) {
          throw new Error('Use damage/heal/set_hp or condition_* ops for HP and conditions.')
        }
        setPath(ch, op.path, op.value === undefined ? null : op.value)
        messages.push(`Set ${op.path} = ${JSON.stringify(op.value)}.`)
        break
      }
      case 'note': {
        ch.notes = ch.notes ? `${ch.notes}\n${op.text}` : String(op.text)
        messages.push('Note added.')
        break
      }
      default:
        throw new Error(
          `Unknown op "${kind}". Use: damage, heal, temp_hp, set_hp, resource, condition_add, condition_remove, condition_value, item_add, item_remove, currency, xp, death_save, set, note.`
        )
    }
  }
  return { character: ch, messages }
}

export function applyDeathSave(ch, result, messages) {
  ch.death_saves ??= { successes: 0, failures: 0 }
  const ds = ch.death_saves
  switch (result) {
    case 'critical_success': {
      const hp = ensureHp(ch)
      hp.current = Math.max(hp.current, 1)
      ch.death_saves = { successes: 0, failures: 0 }
      removeCondition(ch, 'unconscious')
      removeCondition(ch, 'stable')
      messages.push('Natural 20: regains 1 HP and wakes up (still Prone).')
      return
    }
    case 'success':
      ds.successes += 1
      break
    case 'failure':
      ds.failures += 1
      break
    case 'critical_failure':
      ds.failures += 2
      break
    default:
      throw new Error('death_save result must be success, failure, critical_success, or critical_failure.')
  }
  messages.push(`Death saves: ${ds.successes} success(es), ${ds.failures} failure(s).`)
  if (ds.failures >= 3) {
    addCondition(ch, 'dead')
    messages.push('Three failures: the character dies.')
  } else if (ds.successes >= 3) {
    ch.death_saves = { successes: 0, failures: 0 }
    addCondition(ch, 'stable', null, { note: 'Stable at 0 HP, unconscious; regains 1 HP after 1d4 hours' })
    messages.push('Three successes: the character is Stable (unconscious at 0 HP; regains 1 HP after 1d4 hours unless healed sooner).')
  }
}

export function applyRecovery(ch, change, messages) {
  const dying = findCondition(ch, 'dying')
  if (!dying) {
    messages.push('Character is not dying; no change applied.')
    return
  }
  const doomed = Number(findCondition(ch, 'doomed')?.value ?? 0)
  const value = Number(dying.value ?? 1) + change
  if (value <= 0) {
    removeCondition(ch, 'dying')
    const w = findCondition(ch, 'wounded')
    const wv = Number(w?.value ?? 0) + 1
    addCondition(ch, 'wounded', wv)
    messages.push(`No longer dying: stable at 0 HP and still unconscious until healed, or until time passes (GM decides, typically 10 minutes to an hour) and they wake with 1 HP. Wounded is now ${wv}.`)
  } else {
    dying.value = value
    messages.push(`Dying is now ${value}.`)
    if (value >= 4 - doomed) {
      addCondition(ch, 'dead')
      messages.push('Dying value reached the death threshold: the character dies.')
    }
  }
}

export function applyRest(character, sys, type) {
  if (!character) throw new Error('No character exists yet.')
  const rests = sys?.rests ?? {}
  const def = rests[type]
  if (!def) throw new Error(`Unknown rest "${type}" for ${sys?.name ?? 'this system'}. Known: ${Object.keys(rests).join(', ') || 'none'}.`)
  const ch = clone(character)
  const messages = [`${def.label ?? type}:`]
  const hp = ch.resources?.hp
  if (def.requires_hp_above_zero && hp && hp.current <= 0) {
    throw new Error(`A character at 0 HP cannot benefit from a ${def.label ?? type}. Nothing was changed.`)
  }
  const resets = new Set(def.resets ?? [])
  for (const [key, r] of Object.entries(ch.resources ?? {})) {
    if (key === 'hp' || !r) continue
    const before = r.current
    let gain = 0
    if (resets.has(r.reset)) {
      const amountRule = r.reset_amount ?? 'all'
      if (amountRule === 'all') gain = r.max - r.current
      else if (amountRule === 'half') gain = Math.max(1, Math.floor(r.max / 2))
      else gain = Number(amountRule)
    } else if (r.partial_reset && r.partial_reset[type] !== undefined) {
      // e.g. a long-rest feature that regains one use on a short rest
      gain = Number(r.partial_reset[type])
    } else {
      continue
    }
    r.current = Math.min(r.max, r.current + gain)
    if (r.current !== before) messages.push(`- ${key}: ${before} → ${r.current}/${r.max}`)
  }
  if (hp) {
    const before = hp.current
    if (def.hp === 'full') hp.current = hp.max
    else if (def.hp === 'con_x_level') {
      const gain = Math.max(1, conModifier(ch)) * Number(ch.level ?? 1)
      hp.current = Math.min(hp.max, hp.current + gain)
    }
    if (def.clear_temp_hp && hp.temp) {
      messages.push(`- temp HP ${hp.temp} → 0`)
      hp.temp = 0
    }
    if (hp.current !== before) messages.push(`- HP: ${before} → ${hp.current}/${hp.max}`)
  }
  for (const name of def.decrement_conditions ?? []) {
    const c = findCondition(ch, name)
    if (!c) continue
    const v = Number(c.value ?? 1) - 1
    if (v <= 0) {
      removeCondition(ch, name)
      messages.push(`- ${name} removed`)
    } else {
      c.value = v
      messages.push(`- ${name} reduced to ${v}`)
    }
  }
  for (const name of def.remove_conditions ?? []) {
    if (removeCondition(ch, name)) messages.push(`- ${name} removed`)
  }
  if (def.reset_death_saves) ch.death_saves = { successes: 0, failures: 0 }
  if (messages.length === 1) messages.push('- nothing to restore')
  if (def.notes) messages.push(`Note: ${def.notes}`)
  return { character: ch, messages }
}

function fmtStat(sys, key, value) {
  const type = sys?.stats?.type
  if (type === 'scores') {
    const m = abilityMod(value)
    return `${key.toUpperCase()} ${value} (${m >= 0 ? '+' : ''}${m})`
  }
  if (type === 'modifiers') return `${key.toUpperCase()} ${value >= 0 ? '+' : ''}${value}`
  return `${key} ${value}`
}

function signedMaybe(v) {
  return typeof v === 'number' ? (v >= 0 ? `+${v}` : `${v}`) : String(v)
}

export function characterOneLine(ch) {
  if (!ch) return '_No character yet._'
  const id = ch.identity ?? {}
  const idText = Object.values(id).filter(Boolean).join(' ')
  const hp = ch.resources?.hp
  const parts = [`**${ch.name ?? 'Unnamed'}**${ch.level ? ` — Level ${ch.level}` : ''}${idText ? ` ${idText}` : ''}`]
  if (hp) parts.push(`HP ${hp.current}/${hp.max}${hp.temp ? ` (+${hp.temp} temp)` : ''}`)
  const d = ch.derived ?? {}
  if (d.ac !== undefined) parts.push(`AC ${d.ac}`)
  if (d.speed !== undefined) parts.push(`Speed ${d.speed}`)
  const conds = (ch.conditions ?? []).map((c) => `${c.name}${c.value !== undefined ? ` ${c.value}` : ''}`)
  if (conds.length) parts.push(`Conditions: ${conds.join(', ')}`)
  return parts.join(' · ')
}

export function renderCharacter(ch, sys) {
  if (!ch) return '_No character yet. Build one with the character-creation skill, then save it with character_set._'
  const lines = [characterOneLine(ch)]
  if (ch.xp !== undefined) lines.push(`XP: ${ch.xp}`)
  if (ch.stats) lines.push(`Stats: ${Object.entries(ch.stats).map(([k, v]) => fmtStat(sys, k, v)).join(' · ')}`)
  if (ch.derived && Object.keys(ch.derived).length) {
    const isMod = (k) => /initiative|perception|bonus|attack|mod/.test(k)
    lines.push(`Derived: ${Object.entries(ch.derived).map(([k, v]) => `${k.replace(/_/g, ' ')} ${isMod(k) ? signedMaybe(v) : v}`).join(' · ')}`)
  }
  if (ch.saves) lines.push(`Saves: ${Object.entries(ch.saves).map(([k, v]) => `${k} ${signedMaybe(v)}`).join(' · ')}`)
  if (ch.skills && Object.keys(ch.skills).length) {
    lines.push(`Skills: ${Object.entries(ch.skills).map(([k, v]) => `${k.replace(/_/g, ' ')} ${signedMaybe(v)}`).join(' · ')}`)
  }
  if (ch.attacks?.length) {
    lines.push('Attacks:')
    for (const a of ch.attacks) {
      lines.push(`- ${a.name}: ${a.bonus !== undefined ? signedMaybe(a.bonus) : ''} ${a.damage ?? ''} ${a.type ?? ''}${a.notes ? ` (${a.notes})` : ''}`.replace(/\s+/g, ' ').trim())
    }
  }
  const res = Object.entries(ch.resources ?? {}).filter(([k]) => k !== 'hp')
  if (res.length) {
    lines.push(`Resources: ${res.map(([k, r]) => `${k} ${r.current}/${r.max ?? '–'}${r.reset ? ` (${r.reset})` : ''}`).join(' · ')}`)
  }
  if (ch.death_saves && (ch.death_saves.successes || ch.death_saves.failures)) {
    lines.push(`Death saves: ✓${ch.death_saves.successes} ✗${ch.death_saves.failures}`)
  }
  if (ch.spells) {
    const s = ch.spells
    const head = [s.ability && `ability ${s.ability}`, s.save_dc && `DC ${s.save_dc}`, s.attack !== undefined && `attack ${signedMaybe(s.attack)}`].filter(Boolean).join(', ')
    lines.push(`Spellcasting: ${head}`)
    for (const [k, v] of Object.entries(s)) {
      if (Array.isArray(v) && v.length) lines.push(`- ${k}: ${v.join(', ')}`)
    }
  }
  if (ch.features?.length) {
    lines.push('Features:')
    for (const f of ch.features) lines.push(`- ${f.name}${f.summary ? ` — ${f.summary}` : ''}`)
  }
  if (ch.inventory?.length) {
    lines.push(`Inventory: ${ch.inventory.map((i) => `${i.name}${i.qty && i.qty !== 1 ? ` ×${i.qty}` : ''}`).join(', ')}`)
  }
  if (ch.currency && Object.keys(ch.currency).length) {
    lines.push(`Currency: ${Object.entries(ch.currency).map(([k, v]) => `${v} ${k}`).join(', ')}`)
  }
  if (ch.proficiencies) {
    for (const [k, v] of Object.entries(ch.proficiencies)) {
      if (Array.isArray(v) && v.length) lines.push(`${k[0].toUpperCase()}${k.slice(1)}: ${v.join(', ')}`)
    }
  }
  if (ch.notes) lines.push(`Notes: ${ch.notes}`)
  return lines.join('\n')
}

export function validateCharacter(ch, sys) {
  const warnings = []
  if (!ch.name) warnings.push('Missing name.')
  if (!ch.resources?.hp) warnings.push('Missing resources.hp {current, max}.')
  else if (ch.resources.hp.current > ch.resources.hp.max) warnings.push('HP current exceeds max.')
  for (const p of sys?.character_required ?? []) {
    const val = p.split('.').reduce((o, k) => (o === undefined || o === null ? undefined : o[k]), ch)
    if (val === undefined || val === null || val === '') warnings.push(`Missing ${p}.`)
  }
  const statKeys = sys?.stats?.keys
  if (statKeys && ch.stats) {
    for (const k of statKeys) if (ch.stats[k] === undefined) warnings.push(`Missing stat "${k}".`)
  }
  for (const [k, r] of Object.entries(ch.resources ?? {})) {
    if (typeof r !== 'object' || r.current === undefined) warnings.push(`Resource "${k}" should look like {current, max, reset}.`)
  }
  return warnings
}

/** Deep merge used by character_set (arrays are replaced, null deletes a key). */
export function deepMerge(base, patch) {
  if (patch === null || typeof patch !== 'object' || Array.isArray(patch)) return patch
  const out = base && typeof base === 'object' && !Array.isArray(base) ? { ...base } : {}
  for (const [k, v] of Object.entries(patch)) {
    if (v === null) delete out[k]
    else out[k] = deepMerge(out[k], v)
  }
  return out
}
