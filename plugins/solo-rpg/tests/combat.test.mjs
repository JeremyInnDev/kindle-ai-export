import assert from 'node:assert/strict'
import { after, test } from 'node:test'

import { FIGHTER_5E, makeHarness, seqRng } from './helpers.mjs'

const harnesses = []
after(() => harnesses.forEach((h) => h.cleanup()))

test('5e combat: initiative order, damage routing, death save prompt', async () => {
  // PC rolls 15 (+1), Goblin 1 rolls 18 (+2), Goblin 2 rolls 2 (+2)
  const h = makeHarness(seqRng([15, 18, 2]))
  harnesses.push(h)
  await h.call('campaign_create', { name: 'Fight', system: 'dnd5e' })
  await h.call('character_set', { character: FIGHTER_5E })
  const start = await h.call('combat', {
    action: 'start',
    combatants: [
      { name: 'Goblin', init_mod: 2, hp: 7, ac: 15 },
      { name: 'Goblin', init_mod: 2, hp: 7, ac: 15 }
    ]
  })
  assert.match(start, /Goblin 1 acts first/)
  const order = h.store.readCampaign('fight').combat.order.map((c) => c.name)
  assert.deepEqual(order, ['Goblin 1', 'Kael', 'Goblin 2'])

  const hit = await h.call('combat', { action: 'damage', target: 'Kael', amount: 12 })
  assert.match(hit, /Dropped to 0 HP/)
  assert.equal(h.store.readCharacter('fight').resources.hp.current, 0)

  const next = await h.call('combat', { action: 'next' })
  assert.match(next, /Kael\*\*'s turn/)
  assert.match(next, /death saving throw/)

  const g = await h.call('combat', { action: 'damage', target: 'goblin 2', amount: 7 })
  assert.match(g, /out of the fight/)
  // Skips defeated Goblin 2 and wraps to round 2.
  const wrap = await h.call('combat', { action: 'next' })
  assert.match(wrap, /Round 2/)
  assert.match(wrap, /Goblin 1\*\*'s turn/)

  await assert.rejects(h.call('combat', { action: 'damage', target: 'Goblin', amount: 1 }), /ambiguous/)
  const end = await h.call('combat', { action: 'end', outcome: 'Goblin 1 fled.' })
  assert.match(end, /Defeated: Goblin 2/)
  assert.equal(h.store.readCampaign('fight').combat, null)
})

test('pf2e combat: ties go to enemies, frightened ticks down at end of turn', async () => {
  // PC 10 (+5) = 15 ; Ogre 12 (+3) = 15 -> tie, enemy first
  const h = makeHarness(seqRng([10, 12]))
  harnesses.push(h)
  await h.call('campaign_create', { name: 'PF Fight', system: 'pathfinder2e' })
  await h.call('character_set', {
    character: {
      name: 'Seren', level: 1, derived: { perception: 5, ac: 18 }, stats: { str: 4, dex: 1, con: 2, int: 0, wis: 1, cha: 1 },
      resources: { hp: { current: 20, max: 20 } }, conditions: [{ name: 'frightened', value: 2 }]
    }
  })
  await h.call('combat', { action: 'start', combatants: [{ name: 'Ogre', init_mod: 3, hp: 50, ac: 17 }] })
  const order = h.store.readCampaign('pf-fight').combat.order.map((c) => c.name)
  assert.deepEqual(order, ['Ogre', 'Seren'])
  await h.call('combat', { action: 'condition', target: 'Ogre', add: 'frightened', value: 1 })
  const n1 = await h.call('combat', { action: 'next' }) // Ogre's turn ends
  assert.match(n1, /Ogre: frightened ends/)
  await h.call('combat', { action: 'next' }) // Seren's turn ends
  const seren = h.store.readCharacter('pf-fight')
  assert.equal(seren.conditions.find((c) => c.name === 'frightened').value, 1)
})

test('conditions with durations expire on monsters', async () => {
  const h = makeHarness(seqRng([20, 1]))
  harnesses.push(h)
  await h.call('campaign_create', { name: 'Dur', system: 'dnd5e' })
  await h.call('character_set', { character: FIGHTER_5E })
  await h.call('combat', { action: 'start', combatants: [{ name: 'Wolf', init_mod: 2, hp: 11, ac: 13 }] })
  await h.call('combat', { action: 'condition', target: 'Wolf', add: 'prone', rounds: 1 })
  await h.call('combat', { action: 'next' }) // Kael -> Wolf
  const out = await h.call('combat', { action: 'next' }) // Wolf's turn ends
  assert.match(out, /Wolf: prone ends/)
  const add = await h.call('combat', { action: 'add', combatants: [{ name: 'Wolf', initiative: 25, hp: 11 }] })
  assert.match(add, /Wolf 2 joins/)
})
