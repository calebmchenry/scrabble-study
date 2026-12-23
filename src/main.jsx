import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import wordList from '../two-letter-words.txt?raw'
import { fakeWords, letters, makeRound, modes } from './drill.js'
import './style.css'

const valid = new Set(wordList.trim().split(/\s+/))
const fakes = fakeWords(valid)

function Round({ mode, letter, onNext }) {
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
    <section className="card" aria-label={mode + ' ' + letter}>
      <p role="status">
        {submitted
          ? <><strong>{score} / {choices.length} correct</strong> · {missed.length} missed · {wrong.length} wrong</>
          : 'Select every valid Scrabble word. There may be none.'}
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
        {submitted ? (
          <>
            <button onClick={retry}>Try again</button>
            <button className="primary" onClick={onNext}>Next letter →</button>
          </>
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

function App() {
  const [mode, setMode] = useState('Contains')
  const [letter, setLetter] = useState('A')

  function move(step) {
    setLetter(letters[(letters.indexOf(letter) + step + letters.length) % letters.length])
  }

  return (
    <>
      <header><span aria-hidden="true">S</span> Scrabble Study</header>
      <main>
        <h1>Two-letter words</h1>
        <div className="modes" role="group" aria-label="Word position">
          {Object.keys(modes).map(name => (
            <button key={name} aria-pressed={mode === name} onClick={() => setMode(name)}>
              {name}
            </button>
          ))}
        </div>
        <nav aria-label="Practice letter">
          <button aria-label="Previous letter" onClick={() => move(-1)}>←</button>
          <select aria-label="Letter" value={letter} onChange={event => setLetter(event.target.value)}>
            {letters.map(item => <option key={item}>{item}</option>)}
          </select>
          <button aria-label="Next letter" onClick={() => move(1)}>→</button>
        </nav>
        <Round key={mode + letter} mode={mode} letter={letter} onNext={() => move(1)} />
      </main>
    </>
  )
}

createRoot(document.getElementById('root')).render(<App />)
