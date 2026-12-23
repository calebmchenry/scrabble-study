export const letters = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ']
export const modes = {
  'Contains': (word, letter) => word.includes(letter),
  'Starts with': (word, letter) => word.startsWith(letter),
  'Ends with': (word, letter) => word.endsWith(letter),
}

// Keep a few plausible alternatives to real consonant pairs like HM, SH and BY.
const consonantDecoys = new Set([
  'CH', 'PH', 'TH', 'WH', 'MH', 'NH', 'SM',
  'CY', 'DY', 'GY', 'LY', 'NY', 'RY', 'SY', 'TY', 'YN', 'YS',
])

export function fakeWords(valid) {
  const pairs = letters.flatMap(first => letters.map(last => first + last))
  return pairs.filter(pair =>
    !valid.has(pair) && (/[AEIOU]/.test(pair) || consonantDecoys.has(pair))
  )
}

export function shuffle(items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const temp = items[i]
    items[i] = items[j]
    items[j] = temp
  }
  return items
}

export function makeRound(valid, fakes, mode, letter) {
  const matches = word => !mode || modes[mode](word, letter)
  const real = shuffle([...valid].filter(matches))
  const fake = shuffle(fakes.filter(matches))

  if (mode && !/[AEIOU]/.test(letter)) {
    // A fixed consonant has only five vowel partners in each direction.
    const pairs = fake.filter(word => /[AEIOU]/.test(word))
    const extra = fake.find(word => consonantDecoys.has(word))
    if (extra) pairs.push(extra)
    return shuffle([...real.slice(0, 12 - pairs.length), ...pairs])
  }

  const count = Math.min(real.length, 3 + Math.floor(Math.random() * 6))
  return shuffle([...real.slice(0, count), ...fake.slice(0, 12 - count)])
}

export function checkHooks(base, side, valid, selected) {
  const result = { found: [], missed: [], wrong: [] }
  for (const letter of letters) {
    const word = side === 'Front' ? letter + base : base + letter
    const picked = selected.includes(letter)
    if (valid.has(word)) {
      result[picked ? 'found' : 'missed'].push(word)
    } else if (picked) {
      result.wrong.push(word)
    }
  }
  return result
}

// Use memorable six-letter anagrams as names for the stem families.
export const stems = [
  'RETINA', 'TISANE', 'SATIRE', 'ALERTS', 'ASTERN', 'TEASER', 'STORES',
  'CLEARS', 'REPAST', 'POSTER', 'REGAIN', 'INSERT', 'RAISED', 'ASSERT',
  'GIANTS', 'REACTS', 'SALTIE', 'PEARLS', 'TRADES', 'ARISEN', 'LASERS',
  'RELETS', 'ENTERS', 'LITERS', 'TREATS',
]

// Each starter rack has at least one familiar solution. Keep all its anagrams.
export const starters = [
  'PAINTER', 'AGAINST', 'ACTRESS', 'BEARING', 'BLISTER', 'CARPETS', 'CASTING',
  'CENTERS', 'CERTAIN', 'COASTER', 'CREATES', 'DARKEST', 'DETAILS', 'DIARIES',
  'EARNING', 'EASTERN', 'ELASTIC', 'FILTERS', 'FORESTS', 'GRANITE', 'HEARING',
  'INSTEAD', 'LARGEST', 'LASTING', 'LETTERS', 'MASTERS', 'MATTERS', 'OYSTERS',
  'PARENTS', 'PARTIES', 'PLAYERS', 'PRESENT', 'READING', 'REMAINS', 'RENTALS',
  'RETAINS', 'SHELTER', 'SKATING', 'SPARKLE', 'STAPLER', 'STARTED', 'STORIES',
  'STRANGE', 'SWEATER', 'TARGETS', 'TEASING', 'TRAINER', 'TREASON', 'WINTERS',
  'WRESTLE',
]

// Map letters to distinct physical tiles, preserving the order of the guess.
export function tileIndices(rack, word) {
  const tiles = [...rack]
  const indices = []
  for (const letter of word) {
    const i = tiles.indexOf(letter)
    if (i === -1) return null
    indices.push(i)
    tiles[i] = null
  }
  return indices
}

export function extraTile(rack, stem) {
  const used = tileIndices(rack, stem)
  return used && [...rack].find((_, i) => !used.includes(i))
}

export function bingoDeck(racks, mode, stem) {
  if (mode === 'By stem') {
    return racks.filter(answers => extraTile(answers[0], stem))
  }
  if (mode === 'Starter') {
    return racks.filter(answers => answers.some(word => starters.includes(word)))
  }
  return racks
}

export function shuffleRack(answers, current) {
  const tiles = [...answers[0]]
  let rack
  do {
    rack = shuffle(tiles).join('')
  } while (rack === current || answers.includes(rack))
  return rack
}
