'use client'
import { useEffect, useState } from 'react'

// "…searching on Google / Google Maps / Instagram …" — the words take turns.
// Stays on the first word for people who prefer less motion.
export default function SearchWords({ words }: { words: string[] }) {
  const [i, setI] = useState(0)
  const [out, setOut] = useState(false)
  useEffect(() => {
    if (words.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let t: ReturnType<typeof setTimeout>
    const id = setInterval(() => {
      setOut(true)
      t = setTimeout(() => { setI(n => (n + 1) % words.length); setOut(false) }, 300)
    }, 2200)
    return () => { clearInterval(id); clearTimeout(t) }
  }, [words.length])
  if (!words.length) return null
  return <span className={`rot${out ? ' out' : ''}`}>{words[i % words.length]}</span>
}
