import { useState } from 'react'
import { checkHooks, letters, shuffle } from './drill.js'
import hooks from '../four-letter-hooks.txt?raw'

const fours = new Set(hooks.trim().split(/\s+/))

function HookResults({ base, side, result }) {
  const { found, missed, wrong } = result
  const total = found.length + missed.length

  return (
    <>
      <p role="status">
        {total ? <strong>{found.length} of {total} hooks found</strong> :
          <strong>No {side.toLowerCase()} hooks for {base}</strong>}
        {' · '}{wrong.length} wrong
        {!missed.length && !wrong.length && ' · Perfect!'}
      </p>
      {Object.entries(result).map(([group, words]) => words.length > 0 && (
        <div key={group} className="hook-result">
          <h2>{{ found: 'Found', missed: 'Missed', wrong: 'Not playable' }[group]}</h2>
          <div className="word-list">
            {words.map(word => (
              <span key={word} className={group === 'found' ? 'correct' : group}>
                {side === 'Front'
                  ? <><b>{word[0]}</b>{base}</>
                  : <>{base}<b>{word.at(-1)}</b></>}
              </span>
            ))}
          </div>
        </div>
      ))}
    </>
  )
}

function HookRound({ base, side, valid, onNext }) {
  const [selected, setSelected] = useState([])
  const [result, setResult] = useState(null)

  function toggle(letter) {
    setSelected(selected.includes(letter)
      ? selected.filter(item => item !== letter)
      : [...selected, letter])
  }

  return result ? (
    <>
      <HookResults base={base} side={side} result={result} />
      <div className="actions">
        <button onClick={() => { setSelected([]); setResult(null) }}>Try again</button>
        <button className="primary" onClick={onNext}>Next word →</button>
      </div>
    </>
  ) : (
    <>
      <p>Select every letter that goes {side === 'Front' ? 'before' : 'after'} <strong>{base}</strong>. There may be none.</p>
      <div className="grid alphabet">
        {letters.map(letter => (
          <button key={letter} aria-pressed={selected.includes(letter)}
            className={selected.includes(letter) ? 'selected' : ''}
            onClick={() => toggle(letter)}>
            {letter}
          </button>
        ))}
      </div>
      <div className="actions">
        <span>{selected.length} selected</span>
        <button className="primary" onClick={() => setResult(checkHooks(base, side, valid, selected))}>
          Submit answers
        </button>
      </div>
    </>
  )
}

function HookDeck({ bases, valid, side, onSide }) {
  const [deck] = useState(() => shuffle([...bases]))
  // Start with a playable example. Empty answers still come up as the deck cycles.
  const [index, setIndex] = useState(() =>
    deck.findIndex(word => checkHooks(word, side, valid, []).missed.length > 0)
  )
  const base = deck[index]
  const blank = <span aria-hidden="true" className="blank">?</span>

  return (
    <section className="card practice" aria-label="Hook quiz">
      <div className="modes" role="group" aria-label="Hook position">
        {['Front', 'Back'].map(name => (
          <button key={name} aria-pressed={side === name} onClick={() => onSide(name)}>
            {name} hooks
          </button>
        ))}
      </div>
      <div className="hook-prompt">
        {side === 'Front' && blank}
        <select aria-label="Base word" value={base} onChange={event => setIndex(deck.indexOf(event.target.value))}>
          {[...bases].map(word => <option key={word}>{word}</option>)}
        </select>
        {side === 'Back' && blank}
      </div>
      <HookRound key={side + base} base={base} valid={valid} side={side}
        onNext={() => setIndex((index + 1) % deck.length)} />
    </section>
  )
}

export default function Hooks({ pairs, triples }) {
  const [length, setLength] = useState(2)
  const [side, setSide] = useState('Front')

  return (
    <>
      <div className="modes" role="group" aria-label="Hook length">
        {[2, 3].map(size => (
          <button key={size} aria-pressed={length === size} onClick={() => setLength(size)}>
            {size} → {size + 1} letters
          </button>
        ))}
      </div>
      <HookDeck key={length} side={side} onSide={setSide}
        bases={length === 2 ? pairs : triples} valid={length === 2 ? triples : fours} />
    </>
  )
}
