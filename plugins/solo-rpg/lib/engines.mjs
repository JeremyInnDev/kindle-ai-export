// Resolution engines. Each engine turns a request ("roll this check") into a
// mechanically correct outcome for a family of game systems.

import { rollDice } from './dice.mjs'

const PF2E_DEGREES = ['Critical Failure', 'Failure', 'Success', 'Critical Success']

function num(value, fallback = 0) {
  if (value === undefined || value === null || value === '') return fallback
  const n = Number(value)
  if (!Number.isFinite(n)) throw new Error(`Expected a number but got "${value}".`)
  return n
}

function signed(n) {
  return n >= 0 ? `+${n}` : `${n}`
}

function d20Expr(modifier) {
  return modifier ? `1d20${signed(modifier)}` : '1d20'
}

// ---------------------------------------------------------------------------
// D&D 5e (2014 and 2024 rules)
// ---------------------------------------------------------------------------
function resolve5e(input, { rng, options = {} }) {
  const kind = input.kind ?? 'check'
  const mode = input.mode ?? 'normal'
  const modifier = num(input.modifier)
  const notes = []

  if (kind === 'death_save') {
    const roll = rollDice(d20Expr(modifier), { rng, mode })
    const nat = roll.natural
    let outcome
    let effect
    if (nat === 20) {
      outcome = 'critical_success'
      effect = 'Natural 20: the character regains 1 Hit Point and is conscious (death saves reset).'
    } else if (nat === 1) {
      outcome = 'critical_failure'
      effect = 'Natural 1: counts as TWO death save failures.'
    } else if (roll.total >= 10) {
      outcome = 'success'
      effect = 'One death save success (3 successes = stable).'
    } else {
      outcome = 'failure'
      effect = 'One death save failure (3 failures = death).'
    }
    return { roll, total: roll.total, natural: nat, dc: 10, outcome, label: effect, notes }
  }

  const roll = rollDice(d20Expr(modifier), { rng, mode })
  const nat = roll.natural
  const dc = input.dc === undefined || input.dc === null ? undefined : num(input.dc)
  const critRange = num(input.crit_range ?? options.crit_range, 20)

  if (kind === 'attack') {
    if (dc === undefined) {
      notes.push('No target AC given; compare the total to the target AC.')
    }
    let outcome
    let label
    if (nat >= critRange) {
      outcome = 'critical_hit'
      label = `Critical hit (natural ${nat}) — roll all of the attack's damage dice twice, add modifiers once.`
    } else if (nat === 1) {
      outcome = 'miss'
      label = 'Natural 1 — automatic miss.'
    } else if (dc !== undefined) {
      outcome = roll.total >= dc ? 'hit' : 'miss'
      label = outcome === 'hit' ? 'Hit' : 'Miss'
    } else {
      outcome = 'unknown'
      label = `Total ${roll.total}`
    }
    return { roll, total: roll.total, natural: nat, dc, outcome, label, margin: dc === undefined ? undefined : roll.total - dc, notes }
  }

  // Ability checks, saving throws, initiative, generic d20 tests.
  if (dc === undefined) {
    return { roll, total: roll.total, natural: nat, outcome: 'total', label: `Total ${roll.total}`, notes }
  }
  let success = roll.total >= dc
  if (options.nat_rules_on_checks) {
    if (nat === 20) success = true
    if (nat === 1) success = false
    notes.push('House rule active: natural 20/1 automatically succeed/fail on checks and saves.')
  } else if (nat === 20 || nat === 1) {
    notes.push(
      `Natural ${nat} on a ${kind}: by the rules this has no automatic effect (only attack rolls and death saves care about natural 20/1).`
    )
  }
  return {
    roll,
    total: roll.total,
    natural: nat,
    dc,
    outcome: success ? 'success' : 'failure',
    label: success ? 'Success' : 'Failure',
    margin: roll.total - dc,
    notes
  }
}

// ---------------------------------------------------------------------------
// Pathfinder 2e (Remaster and legacy): four degrees of success.
// ---------------------------------------------------------------------------
export function pf2eDegree(total, dc, natural) {
  let degree
  if (total >= dc + 10) degree = 3
  else if (total >= dc) degree = 2
  else if (total <= dc - 10) degree = 0
  else degree = 1
  if (natural === 20) degree = Math.min(3, degree + 1)
  if (natural === 1) degree = Math.max(0, degree - 1)
  return degree
}

function resolvePf2e(input, { rng, options = {} }) {
  const kind = input.kind ?? 'check'
  const mode = input.mode ?? 'normal'
  const notes = []
  let modifier = num(input.modifier)

  if (kind === 'flat' || kind === 'recovery') {
    let dc = input.dc === undefined ? undefined : num(input.dc)
    if (kind === 'recovery') {
      const dying = num(input.dying, NaN)
      if (Number.isNaN(dying) && dc === undefined) {
        throw new Error('A recovery check needs the current dying value (dying) or an explicit dc.')
      }
      if (dc === undefined) dc = 10 + dying
    }
    if (dc === undefined) throw new Error('A flat check needs a dc.')
    if (modifier) notes.push('Flat checks never take modifiers; the modifier was ignored.')
    const roll = rollDice('1d20', { rng })
    const nat = roll.natural
    if (kind === 'recovery') {
      const degree = pf2eDegree(roll.total, dc, nat)
      const effect = [
        'Critical failure — dying value increases by 2.',
        'Failure — dying value increases by 1.',
        'Success — dying value decreases by 1.',
        'Critical success — dying value decreases by 2.'
      ][degree]
      return { roll, total: roll.total, natural: nat, dc, degree, outcome: PF2E_DEGREES[degree].toLowerCase().replace(' ', '_'), label: `${PF2E_DEGREES[degree]}: ${effect}`, dying_change: [2, 1, -1, -2][degree], notes }
    }
    const success = roll.total >= dc
    return { roll, total: roll.total, natural: nat, dc, outcome: success ? 'success' : 'failure', label: success ? 'Success' : 'Failure', notes }
  }

  let map = 0
  if (kind === 'attack') {
    const attackNumber = Math.max(1, Math.min(3, num(input.attack_number, 1)))
    const agile = Boolean(input.agile)
    map = attackNumber === 1 ? 0 : attackNumber === 2 ? (agile ? -4 : -5) : agile ? -8 : -10
    if (map) {
      notes.push(`Multiple attack penalty ${map} applied (attack #${attackNumber}${agile ? ', agile' : ''}).`)
      modifier += map
    }
  }

  if (mode === 'advantage') notes.push('Fortune effect: rolled twice, kept the higher.')
  if (mode === 'disadvantage') notes.push('Misfortune effect: rolled twice, kept the lower.')
  const roll = rollDice(d20Expr(modifier), { rng, mode })
  const nat = roll.natural
  const dc = input.dc === undefined || input.dc === null ? undefined : num(input.dc)
  if (dc === undefined) {
    return { roll, total: roll.total, natural: nat, outcome: 'total', label: `Total ${roll.total}`, map: map || undefined, notes }
  }
  const degree = pf2eDegree(roll.total, dc, nat)
  if (nat === 20 || nat === 1) {
    const base = pf2eDegree(roll.total, dc, undefined)
    if (base !== degree) notes.push(`Natural ${nat} shifted the result from ${PF2E_DEGREES[base]} to ${PF2E_DEGREES[degree]}.`)
  }
  let label = PF2E_DEGREES[degree]
  const extra = {}
  if (kind === 'attack') {
    label = ['Miss (critical failure)', 'Miss', 'Hit', 'Critical hit — double all damage'][degree]
  }
  if (kind === 'save' && (input.basic || options.basic)) {
    extra.damage_multiplier = [2, 1, 0.5, 0][degree]
    label += ` — basic save: ${['double damage', 'full damage', 'half damage', 'no damage'][degree]}`
  }
  return {
    roll,
    total: roll.total,
    natural: nat,
    dc,
    degree,
    outcome: PF2E_DEGREES[degree].toLowerCase().replace(' ', '_'),
    label,
    margin: roll.total - dc,
    map: map || undefined,
    ...extra,
    notes
  }
}

// ---------------------------------------------------------------------------
// Generic engines for custom systems.
// ---------------------------------------------------------------------------
function resolveD20Generic(input, { rng, options = {} }) {
  const modifier = num(input.modifier)
  const roll = rollDice(d20Expr(modifier), { rng, mode: input.mode })
  const nat = roll.natural
  const dc = input.dc === undefined ? undefined : num(input.dc)
  const critOn = num(options.crit_on, 20)
  const fumbleOn = num(options.fumble_on, 1)
  const notes = []
  if (dc === undefined) return { roll, total: roll.total, natural: nat, outcome: 'total', label: `Total ${roll.total}`, notes }
  let success = roll.total >= dc
  let outcome = success ? 'success' : 'failure'
  if (options.natural_extremes !== false) {
    if (nat >= critOn) outcome = 'critical_success'
    else if (nat <= fumbleOn) outcome = 'critical_failure'
    success = outcome === 'success' || outcome === 'critical_success'
  }
  return { roll, total: roll.total, natural: nat, dc, outcome, label: outcome.replace('_', ' '), margin: roll.total - dc, notes }
}

function resolvePbta(input, { rng, options = {} }) {
  const modifier = num(input.modifier)
  const strong = num(options.strong_hit, 10)
  const weak = num(options.weak_hit, 7)
  const critical = options.critical === undefined ? null : num(options.critical)
  let expr = '2d6'
  if (input.mode === 'advantage') expr = '3d6kh2'
  if (input.mode === 'disadvantage') expr = '3d6kl2'
  if (modifier) expr += signed(modifier)
  const roll = rollDice(expr, { rng })
  const t = roll.total
  let outcome
  let label
  if (critical !== null && t >= critical) {
    outcome = 'critical'
    label = `Critical (${critical}+): an exceptional result.`
  } else if (t >= strong) {
    outcome = 'strong_hit'
    label = `Strong hit (${strong}+): you do it, cleanly.`
  } else if (t >= weak) {
    outcome = 'weak_hit'
    label = `Weak hit (${weak}–${strong - 1}): you do it, but at a cost, complication, or hard choice.`
  } else {
    outcome = 'miss'
    label = `Miss (${weak - 1} or less): the GM makes a move — things get worse.`
  }
  return { roll, total: t, outcome, label, notes: [] }
}

function resolveFitd(input, { rng }) {
  const pool = Math.floor(num(input.pool ?? input.modifier, 0))
  const zeroDice = pool <= 0
  const roll = rollDice(zeroDice ? '2d6kl1' : `${Math.min(pool, 20)}d6`, { rng })
  const kept = roll.terms[0].dice.filter((x) => x.kept).map((x) => x.value)
  const best = Math.max(...kept)
  const sixes = kept.filter((v) => v === 6).length
  let outcome
  let label
  if (!zeroDice && sixes >= 2) {
    outcome = 'critical'
    label = 'Critical: multiple 6s — success with increased effect.'
  } else if (best === 6) {
    outcome = 'success'
    label = 'Full success (6): you do it.'
  } else if (best >= 4) {
    outcome = 'partial'
    label = 'Partial success (4–5): you do it, but there is a consequence.'
  } else {
    outcome = 'failure'
    label = 'Bad outcome (1–3): things go wrong.'
  }
  const notes = []
  if (zeroDice) notes.push('Zero dice: rolled 2d6 and kept the lowest; no critical possible.')
  if (input.position) notes.push(`Position: ${input.position}. Scale consequences accordingly.`)
  if (input.effect) notes.push(`Effect: ${input.effect}.`)
  return { roll, total: best, outcome, label, notes }
}

function resolveDicePool(input, { rng, options = {} }) {
  const pool = Math.floor(num(input.pool ?? input.modifier, 0))
  if (pool < 1) throw new Error('A dice pool check needs a pool of at least 1 die.')
  const sides = num(options.sides, 10)
  const successOn = num(options.success_on, Math.min(sides, 8))
  const explodeOn = options.explode_on === undefined || options.explode_on === null ? null : num(options.explode_on)
  const botch = Boolean(options.ones_subtract)
  const required = num(input.dc, 1)
  let expr = `${Math.min(pool, 100)}d${sides}`
  if (explodeOn) expr += `!${explodeOn}`
  const roll = rollDice(expr, { rng })
  const faces = roll.terms[0].dice.map((x) => x.value)
  let successes = faces.filter((v) => v >= successOn).length
  const ones = faces.filter((v) => v === 1).length
  const notes = []
  if (botch && ones) {
    notes.push(`${ones} one(s) subtract successes.`)
    successes -= ones
  }
  let outcome
  if (botch && successes < 0) outcome = 'botch'
  else if (successes >= required) outcome = 'success'
  else outcome = 'failure'
  return {
    roll,
    total: successes,
    successes,
    dc: required,
    outcome,
    label: `${outcome === 'botch' ? 'Botch' : outcome === 'success' ? 'Success' : 'Failure'} — ${successes} success(es) vs ${required} needed`,
    margin: successes - required,
    notes
  }
}

function resolveRollUnderD100(input, { rng, options = {} }) {
  const base = num(input.target ?? input.dc, NaN)
  if (Number.isNaN(base)) throw new Error('A percentile roll-under check needs a target (skill value).')
  const target = base + num(input.modifier)
  let expr = '1d100'
  if (input.mode === 'advantage') expr = '2d100kl1'
  if (input.mode === 'disadvantage') expr = '2d100kh1'
  const roll = rollDice(expr, { rng })
  const r = roll.total
  const fumbleAt = num(options.fumble_at, target < 50 ? 96 : 100)
  let outcome
  if (r === 1) outcome = 'critical'
  else if (r >= fumbleAt) outcome = 'fumble'
  else if (options.tiers !== false && r <= Math.floor(target / 5)) outcome = 'extreme_success'
  else if (options.tiers !== false && r <= Math.floor(target / 2)) outcome = 'hard_success'
  else if (r <= target) outcome = 'success'
  else outcome = 'failure'
  return { roll, total: r, target, outcome, label: outcome.replace('_', ' '), margin: target - r, notes: [] }
}

function resolveRollUnderD20(input, { rng, options = {} }) {
  const base = num(input.target ?? input.dc, NaN)
  if (Number.isNaN(base)) throw new Error('A d20 roll-under check needs a target (the stat).')
  const target = base + num(input.modifier)
  let expr = '1d20'
  // Lower is better, so advantage keeps the lowest roll.
  if (input.mode === 'advantage') expr = '2d20kl1'
  if (input.mode === 'disadvantage') expr = '2d20kh1'
  const roll = rollDice(expr, { rng })
  const r = roll.total
  let outcome
  if (options.natural_extremes !== false && r === 1) outcome = 'critical_success'
  else if (options.natural_extremes !== false && r === 20) outcome = 'critical_failure'
  else outcome = r <= target ? 'success' : 'failure'
  return { roll, total: r, target, outcome, label: outcome.replace('_', ' '), margin: target - r, notes: [] }
}

export const ENGINES = {
  d20_5e: {
    label: 'D&D 5e d20 test (attack / check / save / death save)',
    params: 'modifier, dc (AC for attacks), mode (normal|advantage|disadvantage), kind (check|save|attack|death_save|initiative), crit_range',
    resolve: resolve5e
  },
  d20_pf2e: {
    label: 'Pathfinder 2e check with four degrees of success',
    params: 'modifier, dc, mode (advantage=fortune, disadvantage=misfortune), kind (check|save|attack|flat|recovery|initiative), attack_number, agile, basic, dying',
    resolve: resolvePf2e
  },
  d20_generic: {
    label: 'Generic d20 + modifier vs DC (natural 20/1 are critical by default)',
    params: 'modifier, dc, mode; options: crit_on, fumble_on, natural_extremes',
    resolve: resolveD20Generic
  },
  pbta_2d6: {
    label: '2d6 + stat: 10+ strong hit, 7–9 weak hit, 6- miss',
    params: 'modifier, mode; options: strong_hit, weak_hit, critical',
    resolve: resolvePbta
  },
  fitd_pool: {
    label: 'Pool of d6, highest die counts: 6 success, 4–5 partial, 1–3 bad; multiple 6s critical',
    params: 'pool, position, effect',
    resolve: resolveFitd
  },
  dice_pool: {
    label: 'Pool of dice, count successes at or above a target number',
    params: 'pool, dc (successes needed); options: sides, success_on, explode_on, ones_subtract',
    resolve: resolveDicePool
  },
  roll_under_d100: {
    label: 'Percentile roll-under skill: critical / extreme / hard / success / failure / fumble',
    params: 'target (skill %), modifier, mode; options: tiers, fumble_at',
    resolve: resolveRollUnderD100
  },
  roll_under_d20: {
    label: 'Roll d20 at or under a stat',
    params: 'target (stat), modifier, mode; options: natural_extremes',
    resolve: resolveRollUnderD20
  }
}

export function resolveCheck(engineId, input, ctx) {
  const engine = ENGINES[engineId]
  if (!engine) {
    throw new Error(
      `Unknown resolution engine "${engineId}". Known engines: ${Object.keys(ENGINES).join(', ')}. For anything else use the roll tool.`
    )
  }
  const result = engine.resolve(input, ctx)
  return { engine: engineId, kind: input.kind ?? 'check', label_text: input.label ?? null, ...result }
}

export function formatCheck(result) {
  const head = result.label_text ? `**${result.label_text}** — ` : ''
  let line = `${head}${result.roll.text}`
  if (result.dc !== undefined && result.dc !== null && result.target === undefined) {
    line += ` vs ${result.kind === 'attack' ? 'AC' : 'DC'} ${result.dc}`
  }
  if (result.target !== undefined) line += ` (target ${result.target})`
  line += ` ⇒ **${result.label}**`
  if (result.notes?.length) line += `\n${result.notes.map((n) => `- ${n}`).join('\n')}`
  return line
}
