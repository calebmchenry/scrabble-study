import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import triples from '../three-letter-words.txt?raw'
import decoys from '../three-letter-decoys.txt?raw'
import wordList from '../two-letter-words.txt?raw'
import { fakeWords, letters, makeRound, modes } from './drill.js'
import Hooks from './Hooks.jsx'
import Bingos from './Bingos.jsx'
import './style.css'

const pairs = new Set(wordList.trim().split(/\s+/))
const drills = {
  two: { title: 'Two-letter words', short: '2-letter', valid: pairs, fakes: fakeWords(pairs) },
  three: {
    title: 'Three-letter words',
    short: '3-letter',
    valid: new Set(triples.trim().split(/\s+/)),
    fakes: decoys.trim().split(/\s+/),
  },
  hooks: { title: 'Hooks' },
  bingos: { title: 'Bingos' },
}

function Round({ valid, fakes, mode, letter, onNext }) {
  const draw = () => makeRound(valid, fakes, mode, letter)
  const [choices, setChoices] = useState(draw)
  const [selected, setSelected] = useState([])
  const [submitted, setSubmitted] = useState(false)

  function toggle(word) {
    setSelected(selected.includes(word)
      ? selected.filter(item => item !== word)
      : [...selected, word])
  }

  function retry() {
    setChoices(draw())
    setSelected([])
    setSubmitted(false)
  }

  const missed = choices.filter(word => valid.has(word) && !selected.includes(word))
  const wrong = selected.filter(word => !valid.has(word))
  const score = choices.length - missed.length - wrong.length

  return (
    <section className="card" aria-label="Word quiz">
      <p role="status">
        {submitted
          ? <><strong>{score} / {choices.length} correct</strong> · {missed.length} missed · {wrong.length} wrong</>
          : <>Select every valid Scrabble word.{mode && ' There may be none.'}</>}
      </p>
      <div className="grid">
        {choices.map(word => {
          const picked = selected.includes(word)
          const result = valid.has(word) ? (picked ? 'correct' : 'missed') : (picked ? 'wrong' : '')
          return (
            <button key={word} disabled={submitted} aria-pressed={picked}
              className={submitted ? result : picked ? 'selected' : ''}
              onClick={() => toggle(word)}>
              {word}
              {submitted && result && <small>{{ correct: '✓', missed: 'Missed', wrong: '✕' }[result]}</small>}
            </button>
          )
        })}
      </div>
      <div className="actions">
        {submitted && onNext ? (
          <>
            <button onClick={retry}>Try again</button>
            <button className="primary" onClick={onNext}>Next letter →</button>
          </>
        ) : submitted ? (
          <button className="primary" onClick={retry}>Next round →</button>
        ) : (
          <>
            <span>{selected.length} selected</span>
            <button className="primary" onClick={() => setSubmitted(true)}>Submit answers</button>
          </>
        )}
      </div>
    </section>
  )
}

function TwoLetterDrill() {
  const [mode, setMode] = useState('Contains')
  const [letter, setLetter] = useState('A')

  function move(step) {
    setLetter(letters[(letters.indexOf(letter) + step + letters.length) % letters.length])
  }

  return (
    <>
      <div className="modes pair-modes" role="group" aria-label="Two-letter practice mode">
        {Object.keys(modes).map(name => (
          <button key={name} aria-pressed={mode === name} onClick={() => setMode(name)}>
            {name}
          </button>
        ))}
        <button aria-pressed={mode === null} onClick={() => setMode(null)}>Random</button>
      </div>
      {mode && (
        <nav aria-label="Practice letter">
          <button aria-label="Previous letter" onClick={() => move(-1)}>←</button>
          <select aria-label="Letter" value={letter} onChange={event => setLetter(event.target.value)}>
            {letters.map(item => <option key={item}>{item}</option>)}
          </select>
          <button aria-label="Next letter" onClick={() => move(1)}>→</button>
        </nav>
      )}
      <Round {...drills.two} key={mode + letter} mode={mode} letter={letter} onNext={mode ? () => move(1) : undefined} />
    </>
  )
}

function App() {
  const [drill, setDrill] = useState('two')

  return (
    <>
      <header>
        <span aria-hidden="true">S</span> Scrabble Study
        <nav aria-label="Drills">
          {Object.entries(drills).map(([id, { title, short }]) => (
            <button key={id} aria-pressed={drill === id} aria-label={title} onClick={() => setDrill(id)}>
              {short ? <><span className="long">{title}</span><span className="short">{short}</span></> : title}
            </button>
          ))}
        </nav>
      </header>
      <main>
        <h1>{drills[drill].title}</h1>
        {drill === 'two' && <TwoLetterDrill />}
        {drill === 'three' && <Round {...drills.three} />}
        {drill === 'hooks' && <Hooks pairs={pairs} triples={drills.three.valid} />}
        {drill === 'bingos' && <Bingos />}
      </main>
    </>
  )
}

createRoot(document.getElementById('root')).render(<App />)
