export const letters = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ']
export const modes = {
  'Contains': (word, letter) => word.includes(letter),
  'Starts with': (word, letter) => word.startsWith(letter),
  'Ends with': (word, letter) => word.endsWith(letter),
}

export function fakeWords(valid) {
  const pairs = letters.flatMap(first => letters.map(last => first + last))
  return pairs.filter(pair =>
    !valid.has(pair) && (pair[0] !== pair[1] || 'AEIOU'.includes(pair[0]))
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
  const count = Math.min(real.length, 3 + Math.floor(Math.random() * 6))
  return shuffle([...real.slice(0, count), ...fake.slice(0, 12 - count)])
}
