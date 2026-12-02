import assert from 'node:assert/strict'
import { test } from 'node:test'

import { pf2eDegree, resolveCheck } from '../lib/engines.mjs'
import { askOracle, inspire, normalizeLikelihood } from '../lib/oracle.mjs'
import { seqRng } from './helpers.mjs'

const run = (engine, input, values, options = {}) => resolveCheck(engine, input, { rng: seqRng(values), options })

test('5e attack: natural 20 crits, natural 1 misses, otherwise compare to AC', () => {
  assert.equal(run('d20_5e', { kind: 'attack', modifier: 2, dc: 30 }, [20]).outcome, 'critical_hit')
  assert.equal(run('d20_5e', { kind: 'attack', modifier: 20, dc: 5 }, [1]).outcome, 'miss')
  assert.equal(run('d20_5e', { kind: 'attack', modifier: 5, dc: 15 }, [10]).outcome, 'hit')
  assert.equal(run('d20_5e', { kind: 'attack', modifier: 5, dc: 16 }, [10]).outcome, 'miss')
  assert.equal(run('d20_5e', { kind: 'attack', modifier: 5, dc: 25, crit_range: 19 }, [19]).outcome, 'critical_hit')
})

test('5e checks and saves: natural 20/1 are NOT automatic', () => {
  const r = run('d20_5e', { kind: 'check', modifier: 0, dc: 25 }, [20])
  assert.equal(r.outcome, 'failure')
  assert.ok(r.notes.some((n) => /no automatic effect/.test(n)))
  assert.equal(run('d20_5e', { kind: 'save', modifier: 10, dc: 10 }, [1]).outcome, 'success')
  // house rule
  assert.equal(run('d20_5e', { kind: 'check', modifier: 0, dc: 25 }, [20], { nat_rules_on_checks: true }).outcome, 'success')
})

test('5e advantage keeps the higher die', () => {
  const r = run('d20_5e', { kind: 'check', modifier: 3, dc: 15, mode: 'advantage' }, [5, 13])
  assert.equal(r.total, 16)
  assert.equal(r.outcome, 'success')
})

test('5e death saves', () => {
  assert.equal(run('d20_5e', { kind: 'death_save' }, [20]).outcome, 'critical_success')
  assert.equal(run('d20_5e', { kind: 'death_save' }, [1]).outcome, 'critical_failure')
  assert.equal(run('d20_5e', { kind: 'death_save' }, [10]).outcome, 'success')
  assert.equal(run('d20_5e', { kind: 'death_save' }, [9]).outcome, 'failure')
})

test('pf2e degrees of success including natural 20/1 shifts', () => {
  assert.equal(pf2eDegree(30, 20, 15), 3)
  assert.equal(pf2eDegree(20, 20, 10), 2)
  assert.equal(pf2eDegree(19, 20, 10), 1)
  assert.equal(pf2eDegree(10, 20, 5), 0)
  assert.equal(pf2eDegree(21, 20, 20), 3) // success -> crit via nat 20
  assert.equal(pf2eDegree(25, 40, 20), 1) // crit fail (≤30) -> failure via nat 20
  assert.equal(pf2eDegree(31, 20, 1), 2) // crit success -> success via nat 1
  assert.equal(pf2eDegree(20, 20, 1), 1)
})

test('pf2e multiple attack penalty', () => {
  const second = run('d20_pf2e', { kind: 'attack', modifier: 10, dc: 18, attack_number: 2 }, [10])
  assert.equal(second.total, 15)
  assert.equal(second.outcome, 'failure')
  const agile = run('d20_pf2e', { kind: 'attack', modifier: 10, dc: 18, attack_number: 3, agile: true }, [10])
  assert.equal(agile.total, 12)
  const first = run('d20_pf2e', { kind: 'attack', modifier: 10, dc: 18 }, [18])
  assert.equal(first.outcome, 'critical_success')
  assert.match(first.label, /double/)
})

test('pf2e basic save reports damage multiplier', () => {
  const r = run('d20_pf2e', { kind: 'save', modifier: 5, dc: 20, basic: true }, [12])
  assert.equal(r.outcome, 'failure')
  assert.equal(r.damage_multiplier, 1)
  const c = run('d20_pf2e', { kind: 'save', modifier: 5, dc: 20, basic: true }, [20])
  assert.equal(c.damage_multiplier, 0)
})

test('pf2e flat and recovery checks', () => {
  assert.equal(run('d20_pf2e', { kind: 'flat', dc: 11 }, [11]).outcome, 'success')
  assert.equal(run('d20_pf2e', { kind: 'flat', dc: 5, modifier: 3 }, [4]).outcome, 'failure')
  const rec = run('d20_pf2e', { kind: 'recovery', dying: 2 }, [12])
  assert.equal(rec.dc, 12)
  assert.equal(rec.dying_change, -1)
  assert.equal(run('d20_pf2e', { kind: 'recovery', dying: 1 }, [20]).dying_change, -2)
  assert.equal(run('d20_pf2e', { kind: 'recovery', dying: 1 }, [1]).dying_change, 2)
})

test('pbta 2d6 bands', () => {
  assert.equal(run('pbta_2d6', { modifier: 1 }, [5, 4]).outcome, 'strong_hit')
  assert.equal(run('pbta_2d6', { modifier: 0 }, [3, 4]).outcome, 'weak_hit')
  assert.equal(run('pbta_2d6', { modifier: -1 }, [3, 4]).outcome, 'miss')
  assert.equal(run('pbta_2d6', { modifier: 2 }, [5, 5], { critical: 12 }).outcome, 'critical')
  assert.equal(run('pbta_2d6', { modifier: 0, mode: 'advantage' }, [1, 6, 6]).total, 12)
})

test('forged-in-the-dark style pools', () => {
  assert.equal(run('fitd_pool', { pool: 3 }, [2, 6, 6]).outcome, 'critical')
  assert.equal(run('fitd_pool', { pool: 2 }, [5, 3]).outcome, 'partial')
  assert.equal(run('fitd_pool', { pool: 1 }, [2]).outcome, 'failure')
  const zero = run('fitd_pool', { pool: 0 }, [6, 6])
  assert.equal(zero.outcome, 'success') // two 6s with zero dice is not a crit
})

test('success-counting pools with botches', () => {
  const r = run('dice_pool', { pool: 4, dc: 2 }, [8, 9, 1, 3], { sides: 10, success_on: 8 })
  assert.equal(r.successes, 2)
  assert.equal(r.outcome, 'success')
  const b = run('dice_pool', { pool: 3 }, [1, 1, 8], { sides: 10, success_on: 8, ones_subtract: true })
  assert.equal(b.outcome, 'botch')
})

test('percentile and d20 roll-under', () => {
  assert.equal(run('roll_under_d100', { target: 60 }, [1]).outcome, 'critical')
  assert.equal(run('roll_under_d100', { target: 60 }, [12]).outcome, 'extreme_success')
  assert.equal(run('roll_under_d100', { target: 60 }, [30]).outcome, 'hard_success')
  assert.equal(run('roll_under_d100', { target: 60 }, [55]).outcome, 'success')
  assert.equal(run('roll_under_d100', { target: 60 }, [75]).outcome, 'failure')
  assert.equal(run('roll_under_d100', { target: 40 }, [97]).outcome, 'fumble')
  assert.equal(run('roll_under_d20', { target: 12 }, [12]).outcome, 'success')
  assert.equal(run('roll_under_d20', { target: 12, mode: 'advantage' }, [15, 9]).outcome, 'success')
})

test('unknown engine is rejected', () => {
  assert.throws(() => run('nope', {}, [1]), /Unknown resolution engine/)
})

test('oracle answer bands', () => {
  const ask = (roll, likelihood = 'even') => askOracle({ likelihood, rng: seqRng([roll, 1, 1, 1]) }).answer
  assert.equal(ask(5), 'Yes, and…')
  assert.equal(ask(30), 'Yes')
  assert.equal(ask(48), 'Yes, but…')
  assert.equal(ask(53), 'No, but…')
  assert.equal(ask(70), 'No')
  assert.equal(ask(95), 'No, and…')
  assert.equal(ask(80, 'very_likely'), 'Yes, but…')
  assert.equal(ask(81, 'very_likely'), 'No, but…')
})

test('oracle twists on matching digits', () => {
  const r = askOracle({ likelihood: 'likely', rng: seqRng([44, 3, 10, 20]) })
  assert.ok(r.event)
  assert.ok(r.event.focus)
  assert.ok(!askOracle({ rng: seqRng([45]) }).event)
})

test('likelihood aliases', () => {
  assert.equal(normalizeLikelihood('50/50'), 'even')
  assert.equal(normalizeLikelihood('Very Likely'), 'very_likely')
  assert.equal(normalizeLikelihood(undefined), 'even')
  assert.throws(() => normalizeLikelihood('maybe'), /Unknown likelihood/)
})

test('inspire tables produce results', () => {
  for (const table of ['meaning', 'descriptor', 'event', 'npc', 'name', 'location', 'complication', 'twist', 'loot', 'weather']) {
    const out = inspire({ table, count: 2 })
    assert.equal(out.length, 2)
  }
  assert.throws(() => inspire({ table: 'unicorns' }), /Unknown table/)
})
