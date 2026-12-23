import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import wordList from '../two-letter-words.txt?raw'
import './style.css'

const words = wordList.trim().split(/\s+/)
const letters = [...new Set(words.map(word => word[0]))]

function App() {
  const [index, setIndex] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const letter = letters[index]
  const answers = words.filter(word => word.startsWith(letter))

  function move(step) {
    setIndex((index + step + letters.length) % letters.length)
    setRevealed(false)
  }

  return (
    <>
      <header><span aria-hidden="true">S</span> Scrabble Study</header>
      <main>
        <h1>Two-letter words</h1>
        <div className="card" aria-live="polite">
          <div className="tiles" aria-hidden="true">
            <span>{letter}</span><span>?</span>
          </div>
          <p>Can you name {answers.length === 1 ? 'the word' : 'all ' + answers.length + ' words'} starting with <strong>{letter}</strong>?</p>
          <button className="reveal" aria-expanded={revealed} onClick={() => setRevealed(!revealed)}>
            {revealed ? 'Hide' : 'Show'} answers
          </button>
          {revealed && (
            <ul>{answers.map(word => <li key={word}>{word}</li>)}</ul>
          )}
        </div>
        <nav aria-label="Practice letters">
          <button onClick={() => move(-1)}>← Previous</button>
          <span>{index + 1} / {letters.length}</span>
          <button onClick={() => move(1)}>Next →</button>
        </nav>
      </main>
    </>
  )
}

createRoot(document.getElementById('root')).render(<App />)
