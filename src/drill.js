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

function shuffle(items) {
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
