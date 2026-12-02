// Dice expression parser and roller.
//
// Supported notation (case-insensitive, whitespace ignored):
//   NdS          roll N dice with S sides (N defaults to 1), e.g. 3d6, d20
//   d%           percentile die (d100)
//   dF           Fate/Fudge die (-1, 0, +1)
//   kh[n] / k[n] keep highest n (default 1)      2d20kh1
//   kl[n]        keep lowest n (default 1)       2d20kl1
//   dh[n]        drop highest n (default 1)
//   dl[n]        drop lowest n (default 1)       4d6dl1
//   ![n]         explode on max (or on >= n)     3d6!
//   r<n>         reroll results <= n until they are higher (capped)
//   ro<n>        reroll results <= n once        2d6ro2
//   min<n>       treat results below n as n      2d6min3
//   >=n >n <=n <n  count successes instead of summing   6d10>=8
//   +N / -N      flat modifiers, and terms can be chained: 1d8+1d6+3
//   adv / dis    aliases for 2d20kh1 / 2d20kl1

import { randomInt } from 'node:crypto'

export const MAX_DICE = 1000
export const MAX_SIDES = 100000
const MAX_REROLLS = 100

export class DiceError extends Error {
  constructor(message) {
    super(message)
    this.name = 'DiceError'
  }
}

/** Inclusive integer RNG backed by crypto for fair rolls. */
export function defaultRng(min, max) {
  return randomInt(min, max + 1)
}

const TERM_RE = /([+-])?(?:(\d*)d(\d+|%|f)([a-z0-9!<>=]*)|(\d+))/y
const MOD_RE = /(min|kh|kl|dh|dl|ro|k|r|!|>=|<=|>|<)(\d*)/y

export function parseDice(input) {
  if (typeof input !== 'string' || !input.trim()) {
    throw new DiceError('Dice expression is empty.')
  }
  if (/[\w%!]\s+[\w]/.test(input.trim())) {
    throw new DiceError('Separate terms with "+" or "-" (e.g. "1d20 + 5"), and attach modifiers to their dice (e.g. "4d6dl1").')
  }
  let s = input.toLowerCase().replace(/\s+/g, '')
  s = s.replace(/^adv(antage)?(?=$|[+-])/, '2d20kh1').replace(/^dis(advantage)?(?=$|[+-])/, '2d20kl1')

  const terms = []
  let pos = 0
  while (pos < s.length) {
    TERM_RE.lastIndex = pos
    const m = TERM_RE.exec(s)
    if (!m || m.index !== pos || m[0].length === 0) {
      throw new DiceError(`Could not parse dice expression near "${s.slice(pos)}".`)
    }
    if (terms.length > 0 && !m[1]) {
      throw new DiceError(`Expected "+" or "-" before "${s.slice(pos)}".`)
    }
    const sign = m[1] === '-' ? -1 : 1
    if (m[5] !== undefined) {
      terms.push({ type: 'constant', sign, value: Number(m[5]) })
    } else {
      const count = m[2] === '' ? 1 : Number(m[2])
      const sidesRaw = m[3]
      const fate = sidesRaw === 'f'
      const sides = sidesRaw === '%' ? 100 : fate ? 3 : Number(sidesRaw)
      if (count < 1 || count > MAX_DICE) {
        throw new DiceError(`Dice count must be between 1 and ${MAX_DICE}.`)
      }
      if (!fate && (sides < 1 || sides > MAX_SIDES)) {
        throw new DiceError(`Die sides must be between 1 and ${MAX_SIDES}.`)
      }
      const term = { type: 'dice', sign, count, sides, fate, mods: {} }
      parseMods(m[4], term)
      terms.push(term)
    }
    pos = TERM_RE.lastIndex
  }
  if (terms.length === 0) throw new DiceError('Dice expression is empty.')
  return terms
}

function parseMods(str, term) {
  let pos = 0
  while (pos < str.length) {
    MOD_RE.lastIndex = pos
    const m = MOD_RE.exec(str)
    if (!m || m.index !== pos) {
      throw new DiceError(`Unknown dice modifier "${str.slice(pos)}".`)
    }
    const op = m[1]
    const n = m[2] === '' ? null : Number(m[2])
    const mods = term.mods
    switch (op) {
      case 'k':
      case 'kh':
        mods.keep = { which: 'highest', n: n ?? 1 }
        break
      case 'kl':
        mods.keep = { which: 'lowest', n: n ?? 1 }
        break
      case 'dh':
        mods.drop = { which: 'highest', n: n ?? 1 }
        break
      case 'dl':
        mods.drop = { which: 'lowest', n: n ?? 1 }
        break
      case '!':
        if (term.fate) throw new DiceError('Fate dice cannot explode.')
        mods.explode = n ?? term.sides
        if (mods.explode <= 1) throw new DiceError('Explode threshold must be greater than 1.')
        break
      case 'r':
      case 'ro':
        if (n === null) throw new DiceError(`"${op}" needs a number, e.g. ${op}1.`)
        if (n >= term.sides) throw new DiceError('Reroll threshold must be below the die size.')
        mods.reroll = { below: n, once: op === 'ro' }
        break
      case 'min':
        if (n === null) throw new DiceError('"min" needs a number, e.g. min3.')
        mods.min = n
        break
      case '>=':
      case '>':
      case '<=':
      case '<':
        if (n === null) throw new DiceError(`"${op}" needs a number.`)
        mods.count = { op, n }
        break
      default:
        throw new DiceError(`Unknown dice modifier "${op}".`)
    }
    pos = MOD_RE.lastIndex
  }
  if (term.mods.keep && term.mods.drop) {
    throw new DiceError('Use either keep or drop on a term, not both.')
  }
}

function rollOne(term, rng) {
  if (term.fate) return rng(1, 3) - 2
  return rng(1, term.sides)
}

function compare(value, { op, n }) {
  switch (op) {
    case '>=':
      return value >= n
    case '>':
      return value > n
    case '<=':
      return value <= n
    case '<':
      return value < n
    default:
      return false
  }
}

function rollTerm(term, rng) {
  const dice = []
  for (let i = 0; i < term.count; i++) {
    let value = rollOne(term, rng)
    const rerolled = []
    if (term.mods.reroll) {
      let guard = 0
      while (value <= term.mods.reroll.below && guard < MAX_REROLLS) {
        rerolled.push(value)
        value = rollOne(term, rng)
        guard++
        if (term.mods.reroll.once) break
      }
    }
    if (term.mods.min !== undefined && value < term.mods.min) {
      rerolled.push(value)
      value = term.mods.min
    }
    dice.push({ value, kept: true, rerolled: rerolled.length ? rerolled : undefined })
    if (term.mods.explode !== undefined) {
      let last = value
      let guard = 0
      while (last >= term.mods.explode && guard < MAX_REROLLS) {
        last = rollOne(term, rng)
        dice.push({ value: last, kept: true, exploded: true })
        guard++
      }
    }
  }

  const { keep, drop } = term.mods
  if (keep || drop) {
    const order = dice.map((d, i) => ({ v: d.value, i })).sort((a, b) => a.v - b.v || a.i - b.i)
    let dropIdx = []
    if (keep) {
      const n = Math.min(keep.n, dice.length)
      dropIdx = keep.which === 'highest' ? order.slice(0, dice.length - n) : order.slice(n)
    } else {
      const n = Math.min(drop.n, dice.length)
      dropIdx = drop.which === 'lowest' ? order.slice(0, n) : order.slice(dice.length - n)
    }
    for (const { i } of dropIdx) dice[i].kept = false
  }

  const kept = dice.filter((d) => d.kept)
  let subtotal
  let successes
  if (term.mods.count) {
    successes = kept.filter((d) => compare(d.value, term.mods.count)).length
    subtotal = successes
  } else {
    subtotal = kept.reduce((sum, d) => sum + d.value, 0)
  }
  return {
    type: 'dice',
    notation: termNotation(term),
    sign: term.sign,
    count: term.count,
    sides: term.fate ? 'F' : term.sides,
    dice,
    subtotal: subtotal * term.sign,
    successes: successes === undefined ? undefined : successes * term.sign
  }
}

function termNotation(term) {
  let s = `${term.count}d${term.fate ? 'F' : term.sides}`
  const m = term.mods
  if (m.reroll) s += `${m.reroll.once ? 'ro' : 'r'}${m.reroll.below}`
  if (m.min !== undefined) s += `min${m.min}`
  if (m.explode !== undefined) s += m.explode === term.sides ? '!' : `!${m.explode}`
  if (m.keep) s += `${m.keep.which === 'highest' ? 'kh' : 'kl'}${m.keep.n}`
  if (m.drop) s += `${m.drop.which === 'highest' ? 'dh' : 'dl'}${m.drop.n}`
  if (m.count) s += `${m.count.op}${m.count.n}`
  return s
}

/**
 * Apply advantage/disadvantage to the first single d20 term.
 * Returns a new term list.
 */
export function applyMode(terms, mode) {
  if (!mode || mode === 'normal') return terms
  if (mode !== 'advantage' && mode !== 'disadvantage') {
    throw new DiceError(`Unknown roll mode "${mode}". Use normal, advantage, or disadvantage.`)
  }
  let applied = false
  return terms.map((t) => {
    if (
      !applied &&
      t.type === 'dice' &&
      t.sides === 20 &&
      t.count === 1 &&
      !t.mods.keep &&
      !t.mods.drop
    ) {
      applied = true
      return {
        ...t,
        count: 2,
        mods: { ...t.mods, keep: { which: mode === 'advantage' ? 'highest' : 'lowest', n: 1 } }
      }
    }
    return t
  })
}

export function rollDice(expression, { rng = defaultRng, mode } = {}) {
  const terms = applyMode(parseDice(String(expression)), mode)
  const results = terms.map((t) =>
    t.type === 'constant'
      ? { type: 'constant', sign: t.sign, value: t.value, subtotal: t.value * t.sign }
      : rollTerm(t, rng)
  )
  const total = results.reduce((sum, r) => sum + r.subtotal, 0)
  const counting = results.some((r) => r.successes !== undefined)

  // "Natural" value: exactly one dice term that is a d20 with one kept die.
  let natural
  const diceTerms = results.filter((r) => r.type === 'dice')
  if (diceTerms.length === 1 && diceTerms[0].sides === 20) {
    const kept = diceTerms[0].dice.filter((d) => d.kept)
    if (kept.length === 1) natural = kept[0].value
  }

  const result = {
    expression: String(expression).trim(),
    normalized: results
      .map((r, i) => {
        const body = r.type === 'constant' ? String(r.value) : r.notation
        if (i === 0) return r.sign < 0 ? `-${body}` : body
        return `${r.sign < 0 ? '-' : '+'}${body}`
      })
      .join(''),
    total,
    terms: results,
    natural,
    successes: counting ? total : undefined
  }
  result.text = formatRoll(result)
  return result
}

export function formatRoll(result) {
  const parts = result.terms.map((r, i) => {
    let body
    if (r.type === 'constant') {
      body = String(r.value)
    } else {
      const faces = r.dice
        .map((d) => {
          let v = r.sides === 'F' ? (d.value > 0 ? '+' : d.value < 0 ? '-' : '0') : String(d.value)
          if (d.exploded) v += '!'
          if (d.rerolled) v = `${d.rerolled.join('→')}→${v}`
          return d.kept ? v : `~~${v}~~`
        })
        .join(', ')
      body = `${r.notation} [${faces}]`
      if (r.successes !== undefined) body += ` = ${Math.abs(r.successes)} success${Math.abs(r.successes) === 1 ? '' : 'es'}`
    }
    if (i === 0) return r.sign < 0 ? `-${body}` : body
    return `${r.sign < 0 ? '−' : '+'} ${body}`
  })
  const label = result.successes !== undefined ? 'successes' : 'total'
  return `${parts.join(' ')} → **${result.total}** ${label === 'successes' ? 'successes' : ''}`.trim()
}

/** Roll a single die in [1, sides]. */
export function d(sides, rng = defaultRng) {
  return rng(1, sides)
}
