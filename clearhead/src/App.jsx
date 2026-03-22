import { useState, useRef } from 'react'
import styles from './App.module.css'

const PLACEHOLDER = "What's going on in your head right now? Write everything. Don't filter."
const GOOGLE_API_KEY = import.meta.env.VITE_GOOGLE_API_KEY

const SYSTEM_PROMPT = `You are a calm, wise clarity coach. The user has shared their raw thoughts and worries with you. Your job is NOT to give advice or motivation. Your job is to organise their mental chaos into three sections.

Respond ONLY as valid JSON in this exact format:
{
  "control": ["thing they can control 1", "thing they can control 2"],
  "cannot_control": ["thing they cannot control 1", "thing they cannot control 2"],
  "core_fear": "One sentence naming the single deepest fear or tension underneath everything they wrote",
  "one_step": "Exactly one small, specific, actionable thing they can do in the next 24 hours"
}

Be specific to what they wrote. No generic advice. No fluff. Only return the JSON.`

const QUOTES = [
  "You don't have to control your thoughts. You just have to stop letting them control you.",
  "Clarity is not about having no thoughts. It's about not being owned by them.",
  "Name it to tame it.",
  "The mind that is anxious about the future is miserable.",
  "One thing at a time. Always."
]

const FALLBACK_MODELS = [
  'gemini-2.5-flash',
  'gemini-2.0-flash-lite',
  'gemini-flash-latest',
  'gemini-2.0-flash',
  'gemini-2.5-pro'
]

async function fetchClarity(userText) {
  let lastErr = null;

  for (const model of FALLBACK_MODELS) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GOOGLE_API_KEY}`

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ parts: [{ text: userText }] }],
        generationConfig: { maxOutputTokens: 2000 },
      }),
    })

    if (!res.ok) {
      if (res.status === 429) {
        lastErr = new Error("Google API quota exhausted for all models. Please wait a minute or use another API key.")
        continue // Quota hit for this model, try the next one in the array
      }
      // For any other error (like 400 Bad Request, 404, etc), throw immediately
      const err = await res.json().catch(() => ({}))
      throw new Error(err?.error?.message || `API error ${res.status} on ${model}`)
    }

    const data = await res.json()
    const raw = data.candidates?.[0]?.content?.parts?.[0]?.text ?? ''

    // Strip possible markdown fences before parsing
    const jsonStr = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim()
    try {
      return JSON.parse(jsonStr)
    } catch (parseErr) {
      lastErr = new Error("Couldn't parse response. " + parseErr.message)
      continue
    }
  }

  // If we exhaust the entire loop of models and they all returned 429/ParseError
  throw lastErr
}

export default function App() {
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [clarity, setClarity] = useState(null)   // parsed JSON result (stored, not shown yet)
  const [quote, setQuote] = useState('')
  const textareaRef = useRef(null)
  const resultsRef = useRef(null)

  import('react').then(React => {
    React.useEffect(() => {
      setQuote(QUOTES[Math.floor(Math.random() * QUOTES.length)])
    }, [])
  }) // Ensure useEffect runs if not imported explicitly at the top

  const wordCount = text.trim().split(/\s+/).filter(Boolean).length

  const handleChange = (e) => {
    setText(e.target.value)
    const ta = textareaRef.current
    if (ta) {
      ta.style.height = 'auto'
      ta.style.height = `${Math.max(260, ta.scrollHeight)}px`
    }
  }

  const handleFindClarity = async () => {
    setError(null)
    setClarity(null)
    setLoading(true)
    try {
      const result = await fetchClarity(text)
      setClarity(result)
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 100)
    } catch (e) {
      // Gentle error handling instead of raw API error strings
      setError('Something went wrong. Your thoughts are safe — try again.')
    } finally {
      setLoading(false)
    }
  }

  const canSubmit = wordCount >= 10 && !loading

  return (
    <div className={styles.page}>
      {/* Ambient background blobs */}
      <div className={styles.blobTopRight} aria-hidden="true" />
      <div className={styles.blobBottomLeft} aria-hidden="true" />

      <main className={styles.container}>
        {/* Header */}
        <header className={styles.header}>
          <div className={styles.logoRow}>
            <span className={styles.logoMark} aria-hidden="true">◎</span>
            <span className={styles.logoText}>ClearHead</span>
          </div>
          <h1 className={styles.title} aria-label="ClearHead">
            {"ClearHead".split('').map((char, i) => (
              <span key={i} className={styles.letter} style={{ animationDelay: `${i * 0.12}s` }}>
                {char}
              </span>
            ))}
          </h1>
          <p className={styles.subtitle}>dump your thoughts. find your clarity.</p>
          {quote && <p className={styles.quote}>{quote}</p>}
        </header>


        {!clarity ? (
          /* Journal Card */
          <section className={styles.card}>
            <div className={styles.cardHeader}>
              <span className={styles.cardLabel}>Today's thoughts</span>
              <span className={styles.dateStamp}>
                {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
              </span>
            </div>

            <div className={styles.textareaWrapper}>
              <textarea
                ref={textareaRef}
                id="thought-input"
                className={styles.textarea}
                placeholder={PLACEHOLDER}
                value={text}
                onChange={handleChange}
                disabled={loading}
                aria-label="Journal entry — write your thoughts here"
                spellCheck="false"
              />
              {!text && (
                <div className={styles.cursorHint} aria-hidden="true">
                  <span className={styles.cursorBlink}>|</span>
                </div>
              )}
            </div>

            <div className={styles.cardFooter}>
              <span className={styles.charCounter} aria-live="polite">
                {wordCount > 0 ? `${wordCount} words` : ''}
              </span>
              <button
                id="clarity-btn"
                className={`${styles.button} ${loading ? styles.buttonLoading : ''}`}
                disabled={!canSubmit}
                onClick={handleFindClarity}
                aria-label="Find clarity from your thoughts"
                aria-busy={loading}
              >
                {loading ? (
                <span className={styles.loadingState} aria-live="polite">
                  <span className={styles.loadingText}>untangling</span>
                  <span className={styles.breathingCircle} aria-hidden="true"></span>
                </span>
                ) : (
                  <>
                    Find My Clarity
                    <span className={styles.btnArrow}>→</span>
                  </>
                )}
              </button>
            </div>

            {/* Error state */}
            {error && (
              <p className={styles.errorMsg} role="alert">
                {error}
              </p>
            )}
          </section>
        ) : (
          /* Results UI */
          <div className={styles.resultsContainer} ref={resultsRef}>
            
            <div className={`${styles.resultSection} ${styles.controlSection}`} style={{ '--delay': '0s' }}>
              <span className={styles.sectionLabel}>In your hands</span>
              <h2 className={styles.sectionTitle}>What you can control</h2>
              <div className={styles.pillList}>
                {clarity.control?.map((item, i) => (
                  <span key={i} className={styles.pill}>{item}</span>
                ))}
              </div>
            </div>

            <div className={`${styles.resultSection} ${styles.cannotControlSection}`} style={{ '--delay': '0.2s' }}>
              <span className={styles.sectionLabel}>Let it go</span>
              <h2 className={styles.sectionTitle}>What you cannot control</h2>
              <div className={styles.pillList}>
                {clarity.cannot_control?.map((item, i) => (
                  <span key={i} className={styles.pill}>{item}</span>
                ))}
              </div>
            </div>

            <div className={`${styles.resultCard} ${styles.coreFearCard}`} style={{ '--delay': '0.4s' }}>
              <span className={styles.sectionLabel}>The real thing</span>
              <h2 className={styles.sectionTitle}>What this is really about</h2>
              <p className={styles.coreFearText}>{clarity.core_fear}</p>
            </div>

            <div className={`${styles.resultCard} ${styles.oneStepCard}`} style={{ '--delay': '0.6s' }}>
              <span className={styles.sectionLabel}>Do this next</span>
              <h2 className={styles.sectionTitle}>Your one next step</h2>
              <p className={styles.oneStepText}>{clarity.one_step}</p>
            </div>

            <div className={styles.resetWrapper} style={{ '--delay': '0.8s' }}>
              <button 
                className={styles.resetButton}
                onClick={() => { 
                  setClarity(null); 
                  setText(''); 
                  setError(null);
                }}
                aria-label="Start over with a new thought"
              >
                Start Over ↺
              </button>
              <button 
                className={styles.exportButton}
                onClick={() => window.print()}
                aria-label="Save your clarity as a PDF"
              >
                Save as PDF ⤓
              </button>
            </div>

          </div>
        )}

        {/* Reassurance text */}
        <p className={styles.reassurance}>
          Your words stay private. Write freely.
        </p>
      </main>

      <footer className={styles.footer}>
        <p>Your thoughts never leave this page. Nothing is stored.</p>
      </footer>
    </div>
  )
}
