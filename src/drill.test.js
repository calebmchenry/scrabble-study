import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { fakeWords, letters, makeRound } from './drill.js'

const valid = new Set(readFileSync('two-letter-words.txt', 'utf8').trim().split(/\s+/))
const fake = fakeWords(valid)

test('fake pairs exclude real words and repeated consonants', () => {
  assert.equal(valid.size, 107)
  assert.equal(fake.length, 26 ** 2 - 107 - 20) // MM is already a real word
  assert.equal(new Set(fake).size, fake.length)
  for (const pair of fake) {
    assert.match(pair, /^[A-Z]{2}$/)
    assert.ok(!valid.has(pair))
    assert.doesNotMatch(pair, /^([^AEIOU])\1$/)
  }
})

const patterns = {
  'Contains': letter => new RegExp(letter),
  'Starts with': letter => new RegExp('^' + letter),
  'Ends with': letter => new RegExp(letter + '$'),
}

for (const [mode, pattern] of Object.entries(patterns)) {
  test(mode + ' produces 12 unique choices with real words whenever possible', () => {
    assert.equal(letters.join(''), 'ABCDEFGHIJKLMNOPQRSTUVWXYZ')
    for (const letter of letters) {
      const re = pattern(letter)
      const choices = makeRound(valid, fake, mode, letter)
      assert.equal(choices.length, 12)
      assert.equal(new Set(choices).size, 12)
      for (const word of choices) assert.match(word, re)
      assert.ok(choices.some(word => fake.includes(word)))
      assert.equal(choices.some(word => valid.has(word)), [...valid].some(word => re.test(word)))
    }
  })
}
