import assert from 'node:assert/strict'
import { test } from 'node:test'

import { DiceError, parseDice, rollDice } from '../lib/dice.mjs'
import { constRng, seqRng } from './helpers.mjs'

test('simple expression with modifier', () => {
  const r = rollDice('1d20+5', { rng: seqRng([12]) })
  assert.equal(r.total, 17)
  assert.equal(r.natural, 12)
  assert.match(r.text, /1d20 \[12\] \+ 5 → \*\*17\*\*/)
})

test('implicit count and whitespace', () => {
  const r = rollDice(' d8 + 2 ', { rng: seqRng([5]) })
  assert.equal(r.total, 7)
})

test('keep highest / lowest (advantage, disadvantage)', () => {
  assert.equal(rollDice('2d20kh1', { rng: seqRng([4, 17]) }).total, 17)
  assert.equal(rollDice('2d20kl1', { rng: seqRng([4, 17]) }).total, 4)
  assert.equal(rollDice('adv+3', { rng: seqRng([9, 15]) }).total, 18)
  assert.equal(rollDice('dis', { rng: seqRng([9, 15]) }).total, 9)
})

test('mode applies advantage to the first d20 only', () => {
  const r = rollDice('1d20+4', { rng: seqRng([3, 18]), mode: 'advantage' })
  assert.equal(r.total, 22)
  assert.equal(r.natural, 18)
  assert.equal(r.normalized, '2d20kh1+4')
  const d = rollDice('1d20+4', { rng: seqRng([3, 18]), mode: 'disadvantage' })
  assert.equal(d.natural, 3)
})

test('drop lowest for ability scores', () => {
  const r = rollDice('4d6dl1', { rng: seqRng([6, 1, 3, 5]) })
  assert.equal(r.total, 14)
  assert.equal(r.terms[0].dice.filter((x) => !x.kept)[0].value, 1)
})

test('exploding dice', () => {
  const r = rollDice('2d6!', { rng: seqRng([6, 6, 2, 3]) })
  // 6 explodes -> 6 explodes -> 2 ; then 3
  assert.equal(r.total, 17)
  assert.equal(r.terms[0].dice.length, 4)
})

test('reroll once and minimum value', () => {
  assert.equal(rollDice('2d6ro2', { rng: seqRng([1, 5, 4]) }).total, 9) // 1 rerolled once -> 5, then 4
  assert.equal(rollDice('1d6ro2', { rng: seqRng([2, 1]) }).total, 1) // reroll once only, keep the 1
  assert.equal(rollDice('2d6min3', { rng: seqRng([1, 5]) }).total, 8)
})

test('success counting pools', () => {
  const r = rollDice('6d10>=8', { rng: seqRng([8, 2, 10, 7, 9, 1]) })
  assert.equal(r.total, 3)
  assert.equal(r.successes, 3)
})

test('fate dice and percentile', () => {
  assert.equal(rollDice('4dF', { rng: seqRng([1, 2, 3, 3]) }).total, 1)
  assert.equal(rollDice('d%', { rng: seqRng([77]) }).total, 77)
})

test('multiple dice terms and negative constants', () => {
  const r = rollDice('1d8+1d6-2', { rng: seqRng([7, 4]) })
  assert.equal(r.total, 9)
  assert.equal(r.natural, undefined)
})

test('crypto RNG stays within bounds', () => {
  for (let i = 0; i < 200; i++) {
    const t = rollDice('3d6').total
    assert.ok(t >= 3 && t <= 18)
  }
})

test('invalid expressions throw helpful errors', () => {
  assert.throws(() => parseDice(''), DiceError)
  assert.throws(() => parseDice('1d20 5'), /Separate terms/)
  assert.throws(() => parseDice('adv3'), /Could not parse|Expected|Unknown/)
  assert.equal(parseDice('1d20 + 5').length, 2)
  assert.throws(() => parseDice('1d20x'), /Unknown dice modifier|Could not parse/)
  assert.throws(() => parseDice('5000d6'), /between 1 and/)
  assert.throws(() => parseDice('2d6r6'), /below the die size/)
  assert.throws(() => rollDice('1d20', { rng: constRng(1), mode: 'sideways' }), /Unknown roll mode/)
})
