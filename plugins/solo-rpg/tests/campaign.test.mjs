import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { after, test } from 'node:test'

import { applyOps, applyRest } from '../lib/character.mjs'
import { builtinSystems, loadSystem } from '../lib/systems.mjs'
import { constRng, FIGHTER_5E, makeHarness, seqRng } from './helpers.mjs'

const harnesses = []
function harness(rng) {
  const h = makeHarness(rng)
  harnesses.push(h)
  return h
}
after(() => harnesses.forEach((h) => h.cleanup()))

const sys5e = (variant = '2024') => loadSystem({ system: 'dnd5e', variant }, '')
const sysPf = () => loadSystem({ system: 'pathfinder2e', variant: 'remaster' }, '')

test('built-in systems load with variants and rules topics', () => {
  const b = builtinSystems()
  assert.ok(b.dnd5e && b.pathfinder2e)
  const s = sys5e('2014')
  assert.equal(s.variant, '2014')
  assert.ok(s.critical_rules.some((r) => r.startsWith('2014')))
  assert.equal(sysPf().stats.type, 'modifiers')
  assert.equal(loadSystem({ system: 'pathfinder2e', variant: 'legacy' }, '').stats.type, 'scores')
  for (const id of ['dnd5e', 'pathfinder2e']) {
    const sys = loadSystem({ system: id }, '')
    for (const topic of Object.keys(sys.topics)) {
      assert.ok(fs.existsSync(path.join(sys.rules_dir, `${topic}.md`)), `${id} is missing references/${topic}.md`)
    }
  }
})

test('campaign lifecycle through the tools', async () => {
  const h = harness(constRng(10))
  const created = await h.call('campaign_create', { name: 'Ashes of Varn', system: 'dnd5e', tone: 'grim', safety: { lines: ['harm to children'] } })
  assert.match(created, /ashes-of-varn/)
  const dir = h.store.campaignDir('ashes-of-varn')
  for (const f of ['campaign.json', 'world.md', 'story.md', 'npcs.md', 'gm-secrets.md', 'house-rules.md', 'log.md']) {
    assert.ok(fs.existsSync(path.join(dir, f)), f)
  }
  assert.equal(h.store.readCampaign('ashes-of-varn').variant, '2024')

  const set = await h.call('character_set', { character: FIGHTER_5E })
  assert.match(set, /Saved character/)
  assert.doesNotMatch(set, /Warnings/)

  const started = await h.call('session', { action: 'start' })
  assert.match(started, /Session 1 started/)
  assert.match(started, /Lines \(never include\): harm to children/)
  assert.match(started, /Natural 20 \/ natural 1 only matter/)

  await h.call('campaign_update', { scene: { title: 'The burning mill', location: 'Varn outskirts', summary: 'Smoke and shouting.' } })
  await h.call('thread', { action: 'add', title: 'Who set the fire?', priority: 'main' })
  await h.call('clock', { action: 'add', name: 'The blaze spreads', segments: 4, kind: 'danger' })
  const tick = await h.call('clock', { action: 'tick', id: 'c1', amount: 4 })
  assert.match(tick, /CLOCK FILLED/)
  await h.call('log_event', { text: 'Kael pulled a child from the mill.', kind: 'event' })

  const brief = await h.call('campaign_load', {})
  assert.match(brief, /The burning mill/)
  assert.match(brief, /\[t1\] Who set the fire\?/)
  assert.match(brief, /pulled a child/)

  await h.call('session', { action: 'end', recap: 'Kael fought the fire at the mill.' })
  assert.equal(h.store.readCampaign('ashes-of-varn').last_recap, 'Kael fought the fire at the mill.')
  assert.match(await h.call('campaign_list'), /▶ \*\*Ashes of Varn\*\*/)
})

test('rolls are logged and secret rolls are flagged', async () => {
  const h = harness(constRng(15))
  await h.call('campaign_create', { name: 'Log Test', system: 'dnd5e' })
  const out = await h.call('check', { kind: 'check', modifier: 2, dc: 12, label: 'Insight', secret: true })
  assert.match(out, /SECRET/)
  const lines = fs.readFileSync(h.store.file('log-test', 'rolls.jsonl'), 'utf8').trim().split('\n')
  const rec = JSON.parse(lines.at(-1))
  assert.equal(rec.secret, true)
  assert.equal(rec.outcome, 'success')
})

test('physical dice results are honored', async () => {
  const h = harness(constRng(10))
  await h.call('campaign_create', { name: 'Physical', system: 'dnd5e' })
  const out = await h.call('check', { kind: 'attack', modifier: 4, dc: 15, rolled: [20] })
  assert.match(out, /Critical hit/)
  const adv = await h.call('roll', { expression: '1d20+1', mode: 'advantage', rolled: [3, 17] })
  assert.match(adv, /\*\*18\*\*/)
  await assert.rejects(h.call('roll', { expression: '1d6', rolled: [9] }), /not a valid result/)
})

test('get_rules returns topics, aliases, and house rules', async () => {
  const h = harness()
  await h.call('campaign_create', { name: 'Rules', system: 'pathfinder2e' })
  const index = await h.call('get_rules', {})
  assert.match(index, /actions-and-combat/)
  assert.match(await h.call('get_rules', { topic: 'grapple' }), /no topic|Topics:/i)
  assert.match(await h.call('get_rules', { topic: 'combat' }), /Multiple Attack Penalty/)
  assert.match(await h.call('get_rules', { topic: 'dying' }), /Recovery check/)
  fs.appendFileSync(h.store.file('rules', 'house-rules.md'), '- Start each session with 2 hero points.\n')
  assert.match(await h.call('get_rules', { topic: 'core' }), /house rules[\s\S]*2 hero points/)
  assert.match(await h.call('get_rules', { system: 'dnd5e', variant: '2014', topic: 'magic' }), /Active variant: 2014/)
})

test('5e damage, temp HP, death saves, and instant death', () => {
  const sys = sys5e()
  let { character, messages } = applyOps(FIGHTER_5E, [{ op: 'temp_hp', amount: 5 }, { op: 'damage', amount: 8 }], sys)
  assert.equal(character.resources.hp.temp, 0)
  assert.equal(character.resources.hp.current, 9)
  ;({ character, messages } = applyOps(character, [{ op: 'damage', amount: 15 }], sys))
  assert.equal(character.resources.hp.current, 0)
  assert.ok(character.conditions.some((c) => c.name === 'unconscious'))
  assert.ok(messages.some((m) => /death saving throw/.test(m)))
  ;({ character, messages } = applyOps(character, [{ op: 'damage', amount: 3, critical: true }], sys))
  assert.equal(character.death_saves.failures, 2)
  ;({ character } = applyOps(character, [{ op: 'heal', amount: 4 }], sys))
  assert.equal(character.resources.hp.current, 4)
  assert.equal(character.death_saves.failures, 0)
  assert.ok(!character.conditions.some((c) => c.name === 'unconscious'))

  const dead = applyOps(FIGHTER_5E, [{ op: 'damage', amount: 24 }], sys)
  assert.ok(dead.character.conditions.some((c) => c.name === 'dead'))
})

test('5e concentration reminder caps at DC 30 in 2024', () => {
  const ch = { ...FIGHTER_5E, resources: { hp: { current: 200, max: 200 } }, conditions: [{ name: 'concentrating' }] }
  const { messages } = applyOps(ch, [{ op: 'damage', amount: 90 }], sys5e('2024'))
  assert.ok(messages.some((m) => /DC 30/.test(m)))
  const legacy = applyOps(ch, [{ op: 'damage', amount: 90 }], sys5e('2014'))
  assert.ok(legacy.messages.some((m) => /DC 45/.test(m)))
})

test('resources refuse to go negative and rests restore them', () => {
  const sys = sys5e()
  assert.throws(() => applyOps(FIGHTER_5E, [{ op: 'resource', name: 'action_surge', delta: -2 }], sys), /Not enough action_surge/)
  let { character } = applyOps(FIGHTER_5E, [
    { op: 'resource', name: 'action_surge', delta: -1 },
    { op: 'resource', name: 'second_wind', delta: -2 },
    { op: 'resource', name: 'hit_dice', delta: -1 },
    { op: 'damage', amount: 6 }
  ], sys)
  ;({ character } = applyRest(character, sys, 'short'))
  assert.equal(character.resources.action_surge.current, 1)
  assert.equal(character.resources.second_wind.current, 1) // partial_reset
  assert.equal(character.resources.hp.current, 6)
  ;({ character } = applyRest(character, sys, 'long'))
  assert.equal(character.resources.second_wind.current, 2)
  assert.equal(character.resources.hit_dice.current, 1)
  assert.equal(character.resources.hp.current, 12)
  const down = applyOps(FIGHTER_5E, [{ op: 'damage', amount: 12 }], sys).character
  assert.throws(() => applyRest(down, sys, 'long'), /0 HP cannot benefit/)
})

test('2014 hit dice regain half on a long rest; exhaustion drops one level', () => {
  const sys = sys5e('2014')
  const ch = {
    ...FIGHTER_5E,
    level: 6,
    resources: { hp: { current: 20, max: 50 }, hit_dice: { current: 0, max: 6, reset: 'long', reset_amount: 'half' } },
    conditions: [{ name: 'exhaustion', value: 2 }]
  }
  const { character } = applyRest(ch, sys, 'long')
  assert.equal(character.resources.hit_dice.current, 3)
  assert.equal(character.conditions.find((c) => c.name === 'exhaustion').value, 1)
})

test('pf2e dying, wounded, recovery and night rest', async () => {
  const sys = sysPf()
  const champ = {
    name: 'Seren', level: 3, stats: { str: 4, dex: 0, con: 2, int: 0, wis: 1, cha: 2 },
    resources: { hp: { current: 10, max: 47 }, hero_points: { current: 3, max: 3, reset: 'session' }, focus_points: { current: 0, max: 1, reset: 'daily', partial_reset: { refocus: 1 } } },
    conditions: [{ name: 'wounded', value: 1 }, { name: 'drained', value: 1 }]
  }
  let { character, messages } = applyOps(champ, [{ op: 'damage', amount: 15, critical: true }], sys)
  assert.equal(character.conditions.find((c) => c.name === 'dying').value, 3) // 2 (crit) + wounded 1
  assert.ok(messages.some((m) => /Dying 3/.test(m)))
  ;({ character } = applyOps(character, [{ op: 'heal', amount: 8 }], sys))
  assert.ok(!character.conditions.some((c) => c.name === 'dying'))
  assert.equal(character.conditions.find((c) => c.name === 'wounded').value, 2)
  ;({ character } = applyRest(character, sys, 'refocus'))
  assert.equal(character.resources.focus_points.current, 1)
  ;({ character } = applyRest(character, sys, 'night'))
  assert.equal(character.resources.hp.current, 8 + 2 * 3) // con +2 × level 3
  assert.ok(!character.conditions.some((c) => c.name === 'drained'))

  // Recovery check through the tool updates the sheet.
  const h = harness(seqRng([15]))
  await h.call('campaign_create', { name: 'PF', system: 'pathfinder2e' })
  await h.call('character_set', { character: { ...champ, resources: { ...champ.resources, hp: { current: 0, max: 47 } }, conditions: [{ name: 'dying', value: 2 }, { name: 'unconscious' }] } })
  const out = await h.call('check', { kind: 'recovery' })
  assert.match(out, /DC 12/)
  assert.match(out, /Dying is now 1/)
  // Session start resets hero points to 1.
  await h.call('session', { action: 'start' })
  assert.equal(h.store.readCharacter('pf').resources.hero_points.current, 1)
})

test('xp reports level-ups for both XP modes', () => {
  const r = applyOps(FIGHTER_5E, [{ op: 'xp', amount: 300 }], sys5e())
  assert.ok(r.messages.some((m) => /LEVEL UP available/.test(m)))
  const p = applyOps({ name: 'x', level: 1, xp: 900, resources: { hp: { current: 1, max: 1 } } }, [{ op: 'xp', amount: 50 }], sysPf())
  assert.ok(p.messages.some((m) => /50 XP to the next level/.test(m)))
})

test('custom system preset installs and drives the engine', async () => {
  const h = harness(seqRng([6, 5]))
  await h.call('campaign_create', { name: 'Wayfarers', system: 'custom', preset: 'wayfarer-2d6' })
  assert.ok(fs.existsSync(path.join(h.store.campaignDir('wayfarers'), 'system', 'rules', 'moves.md')))
  const out = await h.call('check', { modifier: 1, label: 'Clash' })
  assert.match(out, /Critical \(12\+\)/)
  assert.match(await h.call('get_rules', { topic: 'moves' }), /Face Danger/)
})

test('custom skeleton reports definition problems', async () => {
  const h = harness()
  await h.call('campaign_create', { name: 'Homebrew', system: 'custom', engine: 'roll_under_d20' })
  const file = path.join(h.store.campaignDir('homebrew'), 'system', 'system.json')
  const def = JSON.parse(fs.readFileSync(file, 'utf8'))
  assert.equal(def.engine, 'roll_under_d20')
  def.engine = 'bogus'
  fs.writeFileSync(file, JSON.stringify(def))
  assert.match(await h.call('get_rules', {}), /Unknown engine "bogus"/)
})

test('errors are reported as tool errors, not crashes', async () => {
  const h = harness()
  await assert.rejects(h.call('campaign_load', {}), /No active campaign/)
  await assert.rejects(h.call('campaign_create', { name: 'X', system: 'gurps' }), /Unknown system/)
  await assert.rejects(h.call('roll', { expression: 'banana' }), /Could not parse/)
})
