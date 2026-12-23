import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { bingoDeck, checkHooks, extraTile, fakeWords, letters, makeRound, shuffleRack, starters, stems, tileIndices } from './drill.js'

const valid = new Set(readFileSync('two-letter-words.txt', 'utf8').trim().split(/\s+/))
const fake = fakeWords(valid)

test('fake pairs exclude real words and repeated consonants', () => {
  assert.equal(valid.size, 107)
  assert.ok(fake.includes('CE'))
  assert.ok(fake.includes('UX'))
  assert.ok(!fake.includes('XG'))
  assert.ok(!fake.includes('CK'))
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
  test(mode + ' prioritizes vowel pairings and keeps choices unique', () => {
    assert.equal(letters.join(''), 'ABCDEFGHIJKLMNOPQRSTUVWXYZ')
    for (const letter of letters) {
      const re = pattern(letter)
      const choices = makeRound(valid, fake, mode, letter)
      const minimum = /[AEIOU]/.test(letter) ? 12 : mode === 'Contains' ? 10 : 5
      assert.ok(choices.length >= minimum && choices.length <= 12, letter)
      const wrong = choices.filter(word => !valid.has(word))
      assert.ok(wrong.filter(word => !/[AEIOU]/.test(word)).length <= 1)
      for (const pair of fake) {
        if (re.test(pair) && /[AEIOU]/.test(pair) && !/[AEIOU]/.test(letter)) {
          assert.ok(choices.includes(pair), pair)
        }
      }
      assert.equal(new Set(choices).size, choices.length)
      for (const word of choices) assert.match(word, re)
      assert.ok(wrong.length > 0)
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

for (const [size, words, invalid] of [[2, valid, fake], [3, realTriples, decoys]]) {
  test(`unfiltered rounds mix real ${size}-letter words and decoys`, () => {
    for (let i = 0; i < 50; i++) {
      const choices = makeRound(words, invalid)
      assert.equal(choices.length, 12)
      assert.equal(new Set(choices).size, 12)
      const count = choices.filter(word => words.has(word)).length
      assert.ok(count >= 3 && count <= 8)
      for (const word of choices) assert.ok(words.has(word) || invalid.includes(word))
    }
  })
}

const fours = readFileSync('four-letter-hooks.txt', 'utf8').trim().split(/\s+/)
const realFours = new Set(fours)

test('hook results distinguish ends, missed letters, mistakes and empty answers', () => {
  assert.deepEqual(checkHooks('GO', 'Front', realTriples, ['A', 'B']), {
    found: ['AGO'], missed: ['EGO'], wrong: ['BGO'],
  })
  assert.deepEqual(checkHooks('AT', 'Back', realTriples, ['T', 'S', 'E']), {
    found: ['ATE', 'ATS', 'ATT'], missed: [], wrong: [],
  })
  assert.deepEqual(checkHooks('QI', 'Front', realTriples, []), {
    found: [], missed: [], wrong: [],
  })
  assert.deepEqual(checkHooks('HAT', 'Front', realFours, []).missed,
    ['CHAT', 'GHAT', 'KHAT', 'PHAT', 'THAT', 'WHAT'])
  assert.deepEqual(checkHooks('HAT', 'Back', realFours, []).missed, ['HATE', 'HATH', 'HATS'])
})

test('every four-letter entry is reachable and hook counts match the reference', () => {
  assert.equal(fours.length, 3057)
  assert.equal(realFours.size, fours.length)
  for (const word of fours) {
    assert.match(word, /^[A-Z]{4}$/)
    assert.ok(realTriples.has(word.slice(1)) || realTriples.has(word.slice(0, -1)), word)
  }
  for (const [bases, answers, count] of [[valid, realTriples, 1190], [realTriples, realFours, 3872]]) {
    let total = 0
    for (const base of bases) {
      for (const side of ['Front', 'Back']) {
        total += checkHooks(base, side, answers, letters).found.length
      }
    }
    assert.equal(total, count)
  }
})

const racks = readFileSync('bingos.txt', 'utf8').trim().split(/\r?\n/).map(row => row.split(' '))
const key = word => [...word].sort().join('')

test('bingo rows are unique racks with all answers grouped by exact tile counts', () => {
  assert.equal(racks.length, 394)
  assert.equal(new Set(racks.map(row => key(row[0]))).size, racks.length)
  assert.equal(racks.flat().length, 973)
  assert.equal(new Set(racks.flat()).size, 973)
  for (const answers of racks) {
    for (const word of answers) {
      assert.match(word, /^[A-Z]{7}$/)
      assert.equal(key(word), key(answers[0]))
    }
    const rack = shuffleRack(answers)
    assert.equal(key(rack), key(answers[0]))
    assert.ok(!answers.includes(rack))
    assert.notEqual(shuffleRack(answers, rack), rack)
  }
})

test('starter and stem filters keep alternate solutions and share overlapping racks', () => {
  const easy = bingoDeck(racks, 'Starter')
  assert.equal(easy.length, 50)
  for (const word of starters) assert.ok(easy.flat().includes(word), word)
  assert.deepEqual(easy.find(row => row.includes('PAINTER')), ['PAINTER', 'PERTAIN', 'REPAINT'])
  const all = bingoDeck(racks, 'All racks')
  const decks = stems.map(stem => bingoDeck(all, 'By stem', stem))
  assert.equal(new Set(decks.flat()).size, 394)
  assert.equal(new Set(stems.map(key)).size, 25)
  for (const [i, deck] of decks.entries()) {
    const stem = stems[i]
    const extras = deck.map(row => extraTile(row[0], stem))
    assert.equal(new Set(extras).size, deck.length)
    for (const [j, row] of deck.entries()) assert.equal(key(stem + extras[j]), key(row[0]))
  }
  for (const [stem, count] of [['RETINA', 56], ['SATIRE', 73], ['TISANE', 73]]) {
    const deck = bingoDeck(all, 'By stem', stem)
    assert.equal(deck.flat().length, count)
    assert.equal(deck.find(row => row.includes('RETAINS')).length, 9)
  }
})

test('a tile can only be spent once, including in stems with duplicate letters', () => {
  assert.deepEqual(tileIndices('LETTERS', 'TEE'), [2, 1, 4])
  assert.equal(tileIndices('LETTERS', 'TEEE'), null)
  assert.equal(extraTile('LETTERS', 'RELETS'), 'T')
  assert.equal(extraTile('RETAINS', 'RELETS'), null)
})
