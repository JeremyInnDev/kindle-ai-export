import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import { CampaignStore } from '../lib/store.mjs'
import { callTool, createContext } from '../lib/tools.mjs'

/** RNG that returns the given values in order (each must fit the requested range). */
export function seqRng(values) {
  const queue = [...values]
  return (min, max) => {
    if (!queue.length) throw new Error(`seqRng exhausted (requested ${min}-${max})`)
    const v = queue.shift()
    if (v < min || v > max) throw new Error(`seqRng value ${v} outside ${min}-${max}`)
    return v
  }
}

/** RNG that always returns the same value, clamped into range. */
export function constRng(value) {
  return (min, max) => Math.max(min, Math.min(max, value))
}

export function tempHome() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'solo-rpg-test-'))
}

export function makeHarness(rng = constRng(10)) {
  const home = tempHome()
  const store = new CampaignStore(home)
  const ctx = createContext({ store, rng, now: () => new Date('2026-01-01T12:00:00Z') })
  const call = async (name, args = {}) => {
    const r = await callTool(name, args, ctx)
    const out = r.content.map((c) => c.text).join('\n')
    if (r.isError) {
      const err = new Error(out)
      err.toolError = true
      throw err
    }
    return out
  }
  const setRng = (next) => {
    ctx.rng = next
  }
  return { home, store, ctx, call, setRng, cleanup: () => fs.rmSync(home, { recursive: true, force: true }) }
}

export const FIGHTER_5E = {
  name: 'Kael',
  level: 1,
  xp: 0,
  identity: { species: 'Human', class: 'Fighter', background: 'Soldier' },
  stats: { str: 16, dex: 13, con: 14, int: 10, wis: 12, cha: 8 },
  derived: { ac: 16, speed: 30, initiative: 1, proficiency_bonus: 2, passive_perception: 13 },
  saves: { str: 5, dex: 1, con: 4, int: 0, wis: 1, cha: -1 },
  skills: { athletics: 5, perception: 3 },
  attacks: [{ name: 'Longsword', bonus: 5, damage: '1d8+3', type: 'slashing' }],
  resources: {
    hp: { current: 12, max: 12 },
    hit_dice: { current: 1, max: 1, die: 'd10', reset: 'long', reset_amount: 'all' },
    second_wind: { current: 2, max: 2, reset: 'long', partial_reset: { short: 1 } },
    action_surge: { current: 1, max: 1, reset: 'short' }
  }
}
