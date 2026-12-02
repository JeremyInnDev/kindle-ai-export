// Initiative and encounter tracker.

import { rollDice } from './dice.mjs'

function norm(s) {
  return String(s ?? '')
    .trim()
    .toLowerCase()
}

function getPath(obj, dotted) {
  return dotted.split('.').reduce((o, k) => (o === undefined || o === null ? undefined : o[k]), obj)
}

function pcInitMod(character, sys) {
  const paths = sys?.initiative_from ?? ['derived.initiative']
  for (const p of paths) {
    const v = getPath(character, p)
    if (v !== undefined && v !== null && v !== '') return Number(v)
  }
  return 0
}

function sortOrder(order, sys) {
  const enemiesFirst = sys?.initiative_ties === 'enemies_first'
  return order.sort((a, b) => {
    if (b.initiative !== a.initiative) return b.initiative - a.initiative
    if (enemiesFirst) {
      const ae = a.side === 'enemy' ? 0 : 1
      const be = b.side === 'enemy' ? 0 : 1
      if (ae !== be) return ae - be
    }
    if ((b.init_mod ?? 0) !== (a.init_mod ?? 0)) return (b.init_mod ?? 0) - (a.init_mod ?? 0)
    if (a.pc !== b.pc) return a.pc ? -1 : 1
    return a.seq - b.seq
  })
}

function makeCombatant(raw, seq, rng, messages) {
  if (!raw?.name) throw new Error('Every combatant needs a name.')
  const init_mod = Number(raw.init_mod ?? raw.initiative_modifier ?? 0)
  let initiative = raw.initiative
  if (initiative === undefined || initiative === null || initiative === '') {
    const r = rollDice(`1d20${init_mod >= 0 ? '+' : ''}${init_mod}`, { rng, mode: raw.mode })
    initiative = r.total
    messages.push(`${raw.name} initiative: ${r.text}`)
  } else {
    initiative = Number(initiative)
  }
  const hp = raw.hp ?? raw.max_hp
  return {
    name: String(raw.name),
    side: raw.side ?? 'enemy',
    initiative,
    init_mod,
    ...(hp !== undefined ? { hp: Number(hp), max_hp: Number(raw.max_hp ?? hp) } : {}),
    ...(raw.ac !== undefined ? { ac: raw.ac } : {}),
    ...(raw.notes ? { notes: raw.notes } : {}),
    conditions: [],
    defeated: false,
    pc: false,
    seq
  }
}

export function startCombat({ combatants = [], character, sys, rng, includePc = true, pcInitiative, pcMode }) {
  const messages = []
  let seq = 0
  const order = []
  if (includePc && character) {
    const init_mod = pcInitMod(character, sys)
    const c = makeCombatant(
      { name: character.name ?? 'PC', side: 'pc', init_mod, initiative: pcInitiative, mode: pcMode },
      seq++,
      rng,
      messages
    )
    c.pc = true
    order.push(c)
  }
  for (const raw of combatants) {
    if (character && norm(raw.name) === norm(character.name) && includePc) continue
    order.push(makeCombatant(raw, seq++, rng, messages))
  }
  if (order.length < 2) throw new Error('A combat needs at least two combatants.')
  // Number duplicates consistently: "Bandit 1", "Bandit 2", ...
  const counts = {}
  for (const c of order) counts[norm(c.name)] = (counts[norm(c.name)] ?? 0) + 1
  const seen = {}
  for (const c of order) {
    const key = norm(c.name)
    if (counts[key] > 1 && !c.pc) {
      seen[key] = (seen[key] ?? 0) + 1
      c.name = `${c.name} ${seen[key]}`
    }
  }
  sortOrder(order, sys)
  const combat = { round: 1, turn: 0, order, seq }
  messages.push(`Round 1 begins. ${order[0].name} acts first.`)
  return { combat, messages }
}

export function findCombatant(combat, name) {
  const q = norm(name)
  const exact = combat.order.find((c) => norm(c.name) === q)
  if (exact) return exact
  const partial = combat.order.filter((c) => norm(c.name).includes(q))
  if (partial.length === 1) return partial[0]
  if (partial.length > 1) throw new Error(`"${name}" is ambiguous: ${partial.map((c) => c.name).join(', ')}.`)
  throw new Error(`No combatant named "${name}". In combat: ${combat.order.map((c) => c.name).join(', ')}.`)
}

function turnReminders(c, sys, character, when) {
  const out = []
  const rules = sys?.turn_rules ?? {}
  const table = when === 'start' ? rules.start_of_turn_reminders ?? {} : rules.end_of_turn_reminders ?? {}
  const conds = c.pc ? character?.conditions ?? [] : c.conditions
  for (const cond of conds) {
    const tip = table[norm(cond.name)]
    if (tip) out.push(`${c.name} — ${cond.name}${cond.value !== undefined ? ` ${cond.value}` : ''}: ${tip}`)
  }
  return out
}

/** Advance to the next living combatant. Returns { messages, pcConditionChanges } */
export function nextTurn(combat, sys, character) {
  const messages = []
  const pcChanges = []
  const current = combat.order[combat.turn]
  if (current) {
    messages.push(...turnReminders(current, sys, character, 'end'))
    // Duration tracking (rounds) for NPC conditions ticks at the end of their turn.
    if (!current.pc) {
      const keep = []
      for (const cond of current.conditions) {
        if (cond.rounds !== undefined) {
          cond.rounds -= 1
          if (cond.rounds <= 0) {
            messages.push(`${current.name}: ${cond.name} ends.`)
            continue
          }
        }
        keep.push(cond)
      }
      current.conditions = keep
    }
    const autoDec = sys?.turn_rules?.end_of_turn_decrement ?? []
    for (const name of autoDec) {
      if (current.pc) {
        const cond = (character?.conditions ?? []).find((x) => norm(x.name) === norm(name))
        if (cond) pcChanges.push({ op: 'condition_value', name, delta: -1 })
      } else {
        const cond = current.conditions.find((x) => norm(x.name) === norm(name))
        if (cond) {
          cond.value = Number(cond.value ?? 1) - 1
          if (cond.value <= 0) {
            current.conditions = current.conditions.filter((x) => x !== cond)
            messages.push(`${current.name}: ${name} ends.`)
          } else {
            messages.push(`${current.name}: ${name} decreases to ${cond.value}.`)
          }
        }
      }
    }
  }

  const n = combat.order.length
  let idx = combat.turn
  for (let step = 0; step < n; step++) {
    idx += 1
    if (idx >= n) {
      idx = 0
      combat.round += 1
      messages.push(`— Round ${combat.round} —`)
    }
    if (!combat.order[idx].defeated) break
  }
  combat.turn = idx
  const next = combat.order[idx]
  messages.push(`It is now **${next.name}**'s turn (${next.side}).`)
  if (sys?.turn_economy) messages.push(`Turn economy: ${sys.turn_economy}`)
  if (next.pc && character) {
    const hp = character.resources?.hp
    const has = (name) => (character.conditions ?? []).some((c) => norm(c.name) === name)
    if (has('dead')) messages.push(`${next.name} is dead.`)
    else if (sys?.hp_rules?.zero_hp === 'death_saves' && hp?.current === 0 && !has('stable')) {
      messages.push(`${next.name} is at 0 HP: roll a death saving throw now (check tool, kind=death_save).`)
    } else if (sys?.hp_rules?.zero_hp === 'dying' && has('dying')) {
      messages.push(`${next.name} is dying: roll a recovery check now (check tool, kind=recovery).`)
    }
  }
  messages.push(...turnReminders(next, sys, character, 'start'))
  return { messages, pcChanges }
}

export function adjustCombatant(combat, target, { damage, heal, set_hp } = {}) {
  const c = findCombatant(combat, target)
  if (c.pc) throw new Error('PC_TARGET')
  const messages = []
  if (c.hp === undefined) {
    messages.push(`${c.name} has no tracked HP; describe the effect narratively or set hp first.`)
    return { combatant: c, messages }
  }
  const before = c.hp
  if (set_hp !== undefined) c.hp = Number(set_hp)
  if (damage) c.hp = Math.max(0, c.hp - Number(damage))
  if (heal) c.hp = Math.min(c.max_hp ?? Infinity, c.hp + Number(heal))
  messages.push(`${c.name}: HP ${before} → ${c.hp}/${c.max_hp}.`)
  if (c.hp === 0 && !c.defeated) {
    c.defeated = true
    messages.push(`${c.name} drops to 0 HP and is out of the fight (dead, dying, or unconscious as fits the story).`)
  } else if (c.hp > 0 && c.defeated) {
    c.defeated = false
    messages.push(`${c.name} is back in the fight.`)
  }
  if (c.max_hp && c.hp > 0 && c.hp <= c.max_hp / 2 && before > c.max_hp / 2) {
    messages.push(`${c.name} is bloodied (at or below half HP) — consider a morale check or a change in tactics.`)
  }
  return { combatant: c, messages }
}

export function conditionCombatant(combat, target, { add, remove, value, rounds, note }) {
  const c = findCombatant(combat, target)
  if (c.pc) throw new Error('PC_TARGET')
  const messages = []
  if (add) {
    const existing = c.conditions.find((x) => norm(x.name) === norm(add))
    if (existing) {
      if (value !== undefined) existing.value = Math.max(Number(existing.value ?? 0), Number(value))
      if (rounds !== undefined) existing.rounds = Number(rounds)
      if (note) existing.note = note
    } else {
      c.conditions.push({
        name: norm(add),
        ...(value !== undefined ? { value: Number(value) } : {}),
        ...(rounds !== undefined ? { rounds: Number(rounds) } : {}),
        ...(note ? { note } : {})
      })
    }
    messages.push(`${c.name} gains ${norm(add)}${value !== undefined ? ` ${value}` : ''}${rounds !== undefined ? ` for ${rounds} round(s)` : ''}.`)
  }
  if (remove) {
    const before = c.conditions.length
    c.conditions = c.conditions.filter((x) => norm(x.name) !== norm(remove))
    messages.push(before !== c.conditions.length ? `${c.name} loses ${norm(remove)}.` : `${c.name} did not have ${remove}.`)
  }
  return { combatant: c, messages }
}

export function addCombatants(combat, combatants, sys, rng) {
  const messages = []
  const currentName = combat.order[combat.turn]?.name
  for (const raw of combatants) {
    combat.seq = (combat.seq ?? combat.order.length) + 1
    const c = makeCombatant(raw, combat.seq, rng, messages)
    let n = c.name
    let i = 2
    while (combat.order.some((x) => norm(x.name) === norm(n))) n = `${c.name} ${i++}`
    c.name = n
    combat.order.push(c)
    messages.push(`${c.name} joins the fight at initiative ${c.initiative}.`)
  }
  sortOrder(combat.order, sys)
  combat.turn = Math.max(0, combat.order.findIndex((c) => c.name === currentName))
  return messages
}

export function removeCombatant(combat, target) {
  const c = findCombatant(combat, target)
  const currentName = combat.order[combat.turn]?.name
  combat.order = combat.order.filter((x) => x !== c)
  if (c.name === currentName) {
    combat.turn = Math.min(combat.turn, combat.order.length - 1)
  } else {
    combat.turn = Math.max(0, combat.order.findIndex((x) => x.name === currentName))
  }
  return [`${c.name} removed from combat.`]
}

export function renderCombat(combat, character) {
  if (!combat) return '_No combat in progress._'
  const lines = [`**Combat — Round ${combat.round}**`, '', '| | Init | Name | Side | HP | AC | Conditions |', '|---|---|---|---|---|---|---|']
  combat.order.forEach((c, i) => {
    let hp = c.hp !== undefined ? `${c.hp}/${c.max_hp}` : '—'
    let ac = c.ac ?? '—'
    let conds = c.conditions.map((x) => `${x.name}${x.value !== undefined ? ` ${x.value}` : ''}${x.rounds !== undefined ? ` (${x.rounds}r)` : ''}`)
    if (c.pc && character) {
      const h = character.resources?.hp
      if (h) hp = `${h.current}/${h.max}${h.temp ? ` +${h.temp}` : ''}`
      ac = character.derived?.ac ?? ac
      conds = (character.conditions ?? []).map((x) => `${x.name}${x.value !== undefined ? ` ${x.value}` : ''}`)
    }
    const marker = i === combat.turn ? '▶' : ''
    const name = c.defeated ? `~~${c.name}~~` : c.name
    lines.push(`| ${marker} | ${c.initiative} | ${name} | ${c.side} | ${hp} | ${ac} | ${conds.join(', ') || '—'} |`)
  })
  return lines.join('\n')
}
