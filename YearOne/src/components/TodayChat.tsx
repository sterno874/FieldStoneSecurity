import { useEffect, useRef, useState } from 'react'
import { handleDayChat } from '../lib/dayChat.ts'
import { createSpeechRecognition, isAppleMobile, speechRecognitionSupported } from '../lib/speech.ts'
import type { DayPlan } from '../engine/index.ts'
import type { AppState } from '../state/appState.ts'

type Props = {
  day: DayPlan
  state: AppState
  setState: (value: AppState | ((prev: AppState) => AppState)) => void
}

export function TodayChat({ day, state, setState }: Props) {
  const [draft, setDraft] = useState('')
  const [listening, setListening] = useState(false)
  const [speechNote, setSpeechNote] = useState('')
  const recognitionRef = useRef<ReturnType<typeof createSpeechRecognition>>(null)
  const speechAvailable = speechRecognitionSupported()
  const entries = state.chatLog[day.date] ?? []

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop()
    }
  }, [])

  function submit(text: string) {
    const message = text.trim()
    if (!message) return
    setState((prev) => handleDayChat(prev, day, message).state)
    setDraft('')
  }

  function toggleListen() {
    if (listening) {
      recognitionRef.current?.stop()
      setListening(false)
      return
    }
    const recognition = createSpeechRecognition()
    if (!recognition) {
      setSpeechNote('Speech input is not available in this browser. Type the message, or use the iPhone keyboard dictation button.')
      return
    }
    recognitionRef.current = recognition
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript?.trim()
      if (transcript) submit(transcript)
    }
    recognition.onerror = () => {
      setListening(false)
      setSpeechNote('Speech input failed. Type the message instead.')
    }
    recognition.onend = () => setListening(false)
    try {
      recognition.start()
      setListening(true)
      setSpeechNote('')
    } catch {
      setListening(false)
      setSpeechNote('Speech input could not start. Type the message instead.')
    }
  }

  return (
    <section className="card today-chat">
      <h2>Today chat</h2>
      <p className="muted">
        Type or speak what you ate, drank, worked out, or skipped. You can also ask about today’s
        meals or workout, such as how many eggs or what the plan lists for bread. Updates save with
        the rest of today’s progress.
      </p>
      <div className="chat-log" aria-live="polite">
        {entries.length === 0 ? (
          <p className="muted">No messages yet for {day.date}.</p>
        ) : (
          entries.map((entry) => (
            <article className="chat-entry" key={`${entry.at}-${entry.text}`}>
              <p className="chat-user">{entry.text}</p>
              <p className="chat-reply">{entry.reply}</p>
            </article>
          ))
        )}
      </div>
      <form
        className="chat-composer"
        onSubmit={(event) => {
          event.preventDefault()
          submit(draft)
        }}
      >
        <label className="field">
          Message
          <textarea
            rows={3}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="I ate breakfast and 32 oz of water. How many eggs?"
            enterKeyHint="send"
          />
        </label>
        <div className="chat-actions">
          <button className="primary" type="submit">
            Send
          </button>
          {speechAvailable ? (
            <button className="chip" type="button" onClick={toggleListen}>
              {listening ? 'Stop listening' : 'Speak'}
            </button>
          ) : null}
        </div>
      </form>
      <p className="muted">
        {speechAvailable
          ? 'Speak uses this browser’s speech recognition when it is allowed.'
          : 'Speech recognition is not available here. Typing still works.'}{' '}
        {isAppleMobile()
          ? 'On iPhone, Safari often has no in-page speech recognition. Use the keyboard microphone to dictate into the message box, then tap Send.'
          : null}
      </p>
      {speechNote ? <p className="muted">{speechNote}</p> : null}
    </section>
  )
}
