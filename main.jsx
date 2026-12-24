import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './style.css'

const examples = [
  {
    question: 'Where is my order?',
    keywords: /track|deliver|ship|where|order|parcel/i,
    answer: 'Your sample order SH-204 is out for delivery. Expect it today between 2 and 5 pm.',
    icon: 'M3 6l9-4 9 4v12l-9 4-9-4z M3 6l9 4 9-4 M12 10v12 M8 4l9 4'
  },
  {
    question: 'How do I return an item?',
    keywords: /return|exchange|send back/i,
    answer: 'You have 30 days after delivery to return an item. In our sample shop, open Orders, select the item and choose Return.',
    icon: 'M9 4L3 10l6 6 M3 10h12a6 6 0 0 1 0 12h-3'
  },
  {
    question: 'When will I get my refund?',
    keywords: /refund|money|credit/i,
    answer: 'Once the shop receives your return, the refund usually takes 3 to 5 business days to reach your original payment method.',
    icon: 'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2 M2 10h20 M6 15h4'
  }
]

function Icon({ path }) {
  return <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={path} />
  </svg>
}

function App() {
  const [faqs, setFaqs] = useState([])
  const [source, setSource] = useState('Loading FAQs…')
  useEffect(() => {
    const url = import.meta.env.VITE_SUPABASE_URL?.trim()
    const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()
    if (!url && !key) {
      setFaqs(examples)
      setSource('Local examples')
      return
    }
    async function loadFaqs() {
      try {
        if (!key?.startsWith('sb_publishable_') || !url?.startsWith('https://')) {
          throw new Error('Check Supabase settings')
        }
        const endpoint = new URL('/rest/v1/faq_entries', url)
        endpoint.search = 'select=id,question,answer&is_published=eq.true&order=question.asc'
        const response = await fetch(endpoint, {
          headers: { apikey: key },
          signal: AbortSignal.timeout(10000)
        })
        if (!response.ok) throw new Error('FAQ request failed')
        const rows = await response.json()
        setFaqs(rows.map(row => {
          const topic = examples.findLast(item => item.keywords.test(row.question))
          return { ...row, keywords: topic?.keywords, icon: topic?.icon ?? examples[0].icon }
        }))
        setSource('Supabase')
      } catch {
        setFaqs(examples)
        setSource('Supabase unavailable · Local examples')
      }
    }
    loadFaqs()
  }, [])
  const [draft, setDraft] = useState('')
  const [messages, setMessages] = useState([
    { text: 'Hi! I’m Mira. Ask me about delivery, returns or refunds. You can also pick a question above.' }
  ])
  const log = useRef(null)
  useEffect(() => {
    log.current.scrollTop = log.current.scrollHeight
  }, [messages])

  function ask(text, selected) {
    if (!text.trim()) return
    const topic = examples.findLast(item => item.keywords.test(text))
    const match = selected ?? faqs.find(faq => faq.question.toLowerCase() === text.trim().toLowerCase())
      ?? faqs.find(faq => faq.keywords?.test(text) && faq.keywords === topic?.keywords)
    const reply = match?.answer ?? 'I couldn’t find an answer. Try selecting a question above.'
    setMessages(previous => [...previous, { text: text.trim(), mine: true }, { text: reply }])
  }

  return <>
    <header><strong><span className="mark">✳</span>Sahaay</strong><span className="badge">Demo data</span></header>
    <main>
      <h1>How can we help<span>?</span></h1>
      <p>{faqs.length ? 'Choose a common question or type your own below.' :
        source === 'Supabase' ? 'No published FAQs yet.' : 'Loading FAQs…'}</p>
      <section aria-label="Frequently asked questions">
        {faqs.map(faq => <button key={faq.id ?? faq.question} onClick={() => ask(faq.question, faq)}>
          <span className="icon"><Icon path={faq.icon} /></span>
          {faq.question}
          <span aria-hidden="true">↗</span>
        </button>)}
      </section>
      <article>
        <h2><span className="mark">✳</span> Chat with Mira</h2>
        <div className="log" role="log" aria-label="Support conversation" ref={log}>
          {messages.map((message, index) => <div key={index} className={message.mine ? 'mine' : 'reply'}>
            <b>{message.mine ? 'You' : 'Mira'}</b>{message.text}
          </div>)}
        </div>
        <form onSubmit={event => {
          event.preventDefault()
          ask(draft)
          setDraft('')
        }}>
          <input disabled={!faqs.length} aria-label="Message Mira" placeholder="Type a message…" value={draft}
            onChange={event => setDraft(event.target.value)} maxLength={300} />
          <button disabled={!draft.trim()}>Send <Icon path="M4 12h16m-7-7 7 7-7 7" /></button>
        </form>
      </article>
      <footer role="status">FAQ source · {source}<br />Fictional orders only · Messages clear when you refresh.</footer>
    </main>
  </>
}

createRoot(document.getElementById('root')).render(<App />)
