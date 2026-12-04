'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUpRight, BookOpen, Code2, GraduationCap, Radar, ShieldCheck, Sparkles, X } from 'lucide-react'

const sections = ['Experience', 'Projects', 'Education', 'Skills', 'About'] as const
type Section = typeof sections[number]
type Entry = { category: string; title: string; subtitle: string; note: string; detail: string; icon: 'shield' | 'code' | 'school' | 'book' }

const entries: Record<Section, Entry[]> = {
  Experience: [
    { category: 'THE NEXT CHAPTER', title: 'On the lookout', subtitle: 'Aspiring SOC Analyst', note: 'Open to learning and opportunities', detail: 'I am building my foundation in security operations and looking forward to opportunities to learn, investigate, and grow.', icon: 'shield' },
    { category: 'AREA OF INTEREST', title: 'Security operations', subtitle: 'Investigate. Learn. Improve.', note: 'Blue team / cybersecurity', detail: 'The work of finding signals, understanding what happened, and helping systems become more resilient is what draws me to security operations.', icon: 'shield' },
    { category: 'ALSO EXPLORING', title: 'Machine learning', subtitle: 'Curiosity meets problem solving', note: 'Learning in progress', detail: 'I love exploring machine learning, figuring out why things break, and finding ways to make them better.', icon: 'code' },
  ],
  Projects: [
    { category: 'PROJECT LOG', title: 'More missions incoming', subtitle: 'A place for projects and experiments', note: 'Coming soon', detail: 'This space is ready for your security labs, machine learning experiments, and projects. Add a project title, a short description, and a link when you are ready.', icon: 'code' },
  ],
  Education: [
    { category: 'EDUCATION', title: 'Asia Pacific College', subtitle: 'Computer Science student', note: 'Currently learning', detail: 'Studying computer science and exploring the intersection of security, technology, and machine learning.', icon: 'school' },
  ],
  Skills: [
    { category: 'INTEREST', title: 'Cybersecurity', subtitle: 'Security operations & investigation', note: 'Always learning', detail: 'Exploring the fundamentals behind security operations and the process of understanding how systems work.', icon: 'shield' },
    { category: 'INTEREST', title: 'Machine learning', subtitle: 'Experiments, models & problem solving', note: 'Always curious', detail: 'Learning through experimentation, asking questions, and making things better one iteration at a time.', icon: 'code' },
    { category: 'FOUNDATION', title: 'Computer science', subtitle: 'Building a strong technical foundation', note: 'Asia Pacific College', detail: 'Developing a foundation in computer science through study and hands-on exploration.', icon: 'school' },
  ],
  About: [
    { category: 'BEHIND THE VISOR', title: 'Hello, I’m Lith', subtitle: 'CS student & aspiring SOC analyst', note: 'Nice to meet you', detail: 'I am a computer science student at Asia Pacific College. I love machine learning, figuring out why things break, and making them better.', icon: 'book' },
  ],
}

const sectionSubtitles: Record<Section, string> = {
  Experience: 'The journey so far', Projects: 'Things in the works', Education: 'Where it started', Skills: 'What I’m exploring', About: 'A little more about me',
}

function EntryIcon({ type }: { type: Entry['icon'] }) {
  const props = { size: 16, strokeWidth: 1.8, 'aria-hidden': true as const }
  if (type === 'shield') return <ShieldCheck {...props} />
  if (type === 'code') return <Code2 {...props} />
  if (type === 'school') return <GraduationCap {...props} />
  return <BookOpen {...props} />
}

function Profile({ onAbout }: { onAbout: () => void }) {
  const [waving, setWaving] = useState(false)
  return (
    <aside className="profile-panel">
      <div className="status"><span /> On board</div>
      <div className="profile-heading"><p className="eyebrow">CREWMATE PROFILE</p><h1 className="font-display">Lith</h1><p>Aspiring SOC Analyst</p></div>
      <button className={`portrait ${waving ? 'is-waving' : ''}`} onClick={() => { setWaving(true); window.setTimeout(() => setWaving(false), 900) }} aria-label="Wave to the space explorer">
        <img src="/astronaut.png" alt="A red space explorer with a duck on its head" />
        <span className="portrait-label">PLAYER 01</span><span className="wave-label">WAVE <span aria-hidden="true">↗</span></span>
      </button>
      <div className="profile-copy"><p>CS student at Asia Pacific College. I love machine learning, figuring out why things break, and making them better.</p>
        <button className="about-button" onClick={onAbout}>Behind the visor <ArrowUpRight size={16} /></button>
      </div>
      <div className="profile-facts"><div><span>BASE</span><strong>Asia Pacific College</strong></div><div><span>MISSION</span><strong>Keep learning</strong></div></div>
    </aside>
  )
}

function EntryCard({ entry, explored, onOpen }: { entry: Entry; explored: boolean; onOpen: () => void }) {
  return <button className="entry-card" onClick={onOpen}>
    <span className="entry-top"><span><EntryIcon type={entry.icon} /> {entry.category}</span><span className={`check-box ${explored ? 'checked' : ''}`} aria-label={explored ? 'Explored' : 'Not yet explored'}>{explored ? '✓' : ''}</span></span>
    <span className="entry-title">{entry.title}</span><span className="entry-subtitle">{entry.subtitle}</span>
    <span className="entry-bottom"><span>{entry.note}</span><ArrowUpRight size={18} aria-hidden="true" /></span>
  </button>
}

function DetailDialog({ entry, onClose }: { entry: Entry; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])
  return <dialog ref={dialog} className="detail-modal" aria-labelledby="detail-title" onCancel={event => { event.preventDefault(); onClose() }}>
    <div className="modal-top"><span><EntryIcon type={entry.icon} /> {entry.category}</span><button onClick={onClose} aria-label="Close details"><X size={20} /></button></div>
    <h2 id="detail-title" className="font-display">{entry.title}</h2><p className="modal-subtitle">{entry.subtitle}</p><p className="modal-copy">{entry.detail}</p><button className="modal-close" onClick={onClose}>BACK TO PROFILE</button>
  </dialog>
}

export function Portfolio() {
  const [section, setSection] = useState<Section>('Experience')
  const [selected, setSelected] = useState<Entry | null>(null)
  const [explored, setExplored] = useState<string[]>([])
  function openEntry(entry: Entry) { setSelected(entry); setExplored(previous => previous.includes(entry.title) ? previous : [...previous, entry.title]) }
  return <div className="site-shell">
    <header className="topbar"><a className="brand font-display" href="#top"><span className="brand-mark"><Radar size={19} /></span> LITH <span className="brand-divider">/</span> <span className="brand-small">PLAYER PROFILE</span></a><nav aria-label="Contact links"><a href="https://github.com/colelithpau" target="_blank" rel="noreferrer"><Code2 size={17} /> <span>GitHub</span><ArrowUpRight size={14} /></a></nav></header>
    <main id="top" className="console-shell">
      <Profile onAbout={() => setSection('About')} />
      <section className="main-panel" aria-label="Portfolio">
        <nav className="section-nav" aria-label="Portfolio sections">{sections.map(item => <button key={item} className={`nav-button font-display ${section === item ? 'active' : ''}`} aria-current={section === item ? 'page' : undefined} onClick={() => setSection(item)}>{item}</button>)}</nav>
        <div className="content-panel"><div className="section-heading"><div><p>{sectionSubtitles[section]}</p><h2 className="font-display">{section}</h2></div><span className="section-count font-display">{String(entries[section].length).padStart(2, '0')}</span></div>
          <div className="entry-list">{entries[section].map(entry => <EntryCard key={entry.title} entry={entry} explored={explored.includes(entry.title)} onOpen={() => openEntry(entry)} />)}</div>
          <p className="card-hint"><Sparkles size={14} /> Select a card to learn more.</p>
        </div>
      </section>
    </main>
    <footer className="footer"><div><span className="footer-dot" /> SYSTEM ONLINE <span className="footer-separator">/</span> MADE WITH CURIOSITY</div><span>SCROLL TO EXPLORE <ArrowDown size={13} /></span></footer>
    {selected && <DetailDialog entry={selected} onClose={() => setSelected(null)} />}
  </div>
}
