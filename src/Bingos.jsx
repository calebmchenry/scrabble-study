import { useState } from 'react'
import { bingoDeck, extraTile, shuffle, shuffleRack, starters, stems, tileIndices } from './drill.js'
import bingos from '../bingos.txt?raw'

const racks = bingos.trim().split('\n').map(row => row.trim().split(' '))

function BingoRound({ answers, onNext }) {
  const [rack, setRack] = useState(() => shuffleRack(answers))
  const [picked, setPicked] = useState([])
  const [error, setError] = useState('')
  const [hint, setHint] = useState(false)
  const [finished, setFinished] = useState(false)
  const guess = picked.map(i => rack[i]).join('')
  const solved = answers.includes(guess)
  const example = answers.find(word => starters.includes(word)) ?? answers[0]

  function edit(indices) {
    if (!indices) {
      setError('Use only the tiles on your rack.')
      return
    }
    setError('')
    setPicked(indices)
  }

  function reshuffle() {
    const next = shuffleRack(answers, rack)
    setRack(next)
    edit(tileIndices(next, guess))
  }

  function typeWord(event) {
    const word = event.target.value.toUpperCase().replace(/[^A-Z]/g, '')
    edit(tileIndices(rack, word))
  }

  function check(event) {
    event.preventDefault()
    if (guess.length < 7) setError('Use all seven tiles.')
    else if (!solved) setError(`${guess} isn’t playable. Try another order.`)
    else setFinished(true)
  }

  return (
    <>
      <p role="status">
        {finished ? (solved ? <strong>{guess} is a bingo! +50 bonus</strong> : 'Here’s what you can play.')
          : 'Make a seven-letter word. Tap the tiles or type your answer.'}
      </p>
      <div className="rack">
        {[...rack].map((letter, i) => (
          <button key={i} type="button" disabled={finished || picked.includes(i)}
            className={!finished && picked.includes(i) ? 'used' : ''}
            onClick={() => edit([...picked, i])}>
            {letter}
          </button>
        ))}
      </div>
      {finished ? (
        <>
          <div className="word-list">
            {answers.map(word => (
              <span key={word} className={guess === word ? 'correct' : ''}>{word}</span>
            ))}
          </div>
          <div className="actions">
            <span>{answers.length} possible {answers.length === 1 ? 'word' : 'words'}</span>
            <button className="primary" onClick={onNext}>Next rack →</button>
          </div>
        </>
      ) : (
        <form onSubmit={check}>
          <div className="answer">
            <input aria-label="Bingo answer" placeholder="Your word" value={guess}
              autoComplete="off" autoCapitalize="characters" spellCheck={false} onChange={typeWord} />
            <button type="button" aria-label="Delete last letter" disabled={!guess}
              onClick={() => edit(picked.slice(0, -1))}>⌫</button>
          </div>
          <div className="tools">
            <button type="button" onClick={reshuffle}>Shuffle</button>
            <button type="button" disabled={!guess} onClick={() => edit([])}>Clear</button>
            <button type="button" disabled={hint} onClick={() => setHint(true)}>Hint</button>
          </div>
          <div role="status">
            {hint && <div>One bingo starts with <strong>{example[0]}</strong>.</div>}
            {error && <div className="error">{error}</div>}
          </div>
          <div className="actions">
            <button type="button" onClick={() => { setPicked([]); setFinished(true) }}>Reveal</button>
            <button type="submit" className="primary">Check word</button>
          </div>
        </form>
      )}
    </>
  )
}

function BingoDeck({ mode, stem, onStem }) {
  const [deck] = useState(() => shuffle([...bingoDeck(racks, mode, stem)]))
  const [index, setIndex] = useState(0)
  const answers = deck[index]

  return (
    <section className="card practice" aria-label="Bingo quiz">
      {mode === 'By stem' && (
        <div className="stem">
          <select aria-label="Bingo stem" value={stem} onChange={event => onStem(event.target.value)}>
            {stems.map(name => <option key={name}>{name}</option>)}
          </select>
          <strong> + {extraTile(answers[0], stem)}</strong>
        </div>
      )}
      <div className="progress">
        Rack {index + 1} of {deck.length}
        {mode === 'Starter' && ' · Familiar words'}
        {mode === 'By stem' && ' · Same six letters, one new tile'}
      </div>
      <BingoRound key={index} answers={answers} onNext={() => setIndex((index + 1) % deck.length)} />
    </section>
  )
}

export default function Bingos() {
  const [mode, setMode] = useState('Starter')
  const [stem, setStem] = useState(stems[0])

  return (
    <>
      <div className="modes" role="group" aria-label="Bingo practice">
        {['Starter', 'All racks', 'By stem'].map(name => (
          <button key={name} aria-pressed={mode === name} onClick={() => setMode(name)}>{name}</button>
        ))}
      </div>
      <BingoDeck key={mode + stem} mode={mode} stem={stem} onStem={setStem} />
    </>
  )
}
