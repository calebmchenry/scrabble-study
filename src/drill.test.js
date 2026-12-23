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

// North American home play, https://scrabble.merriam.com/3-letter-words
const triples = readFileSync('three-letter-words.txt', 'utf8').trim().split(/\s+/)
const realTriples = new Set(triples)
const decoys = readFileSync('three-letter-decoys.txt', 'utf8').trim().split(/\s+/)

test('three-letter lists are unique, complete and disjoint', () => {
  assert.equal(realTriples.size, 1076)
  assert.ok(decoys.length >= 1000)
  const all = [...triples, ...decoys]
  assert.equal(new Set(all).size, all.length)
  for (const word of all) assert.match(word, /^[A-Z]{3}$/)
})

test('each decoy shares every pair of positions with a real word', () => {
  for (const i of [0, 1, 2]) {
    const omit = word => word.slice(0, i) + word.slice(i + 1)
    const patterns = new Set(triples.map(omit))
    for (const word of decoys) assert.ok(patterns.has(omit(word)), word)
  }
})

test('unfiltered rounds mix real three-letter words and decoys', () => {
  for (let i = 0; i < 50; i++) {
    const choices = makeRound(realTriples, decoys)
    assert.equal(choices.length, 12)
    assert.equal(new Set(choices).size, 12)
    const count = choices.filter(word => realTriples.has(word)).length
    assert.ok(count >= 3 && count <= 8)
    for (const word of choices) assert.ok(realTriples.has(word) || decoys.includes(word))
  }
})
