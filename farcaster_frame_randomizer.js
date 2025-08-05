// ✅ Farcaster Frame mini-app on Vercel
// 🎯 Randomizer with 90/10 chance + Leaderboard

// -------- server/api/generate.js --------

let results = [] // simple in-memory store

export default function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  // Generate random number
  const roll = Math.random()
  const number = roll < 0.9
    ? Math.floor(Math.random() * 31)       // 0–30 (90%)
    : Math.floor(Math.random() * 69) + 31  // 31–99 (10%)

  // Save result with timestamp
  const result = {
    number,
    timestamp: new Date().toISOString(),
  }
  results.push(result)

  // Limit history to 100
  if (results.length > 100) results.shift()

  res.status(200).json({ number })
}

// -------- server/api/leaderboard.js --------

export function leaderboardHandler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  const top = [...results]
    .sort((a, b) => b.number - a.number)
    .slice(0, 10)

  res.status(200).json({ leaderboard: top })
}

// export with alias for Vercel
export const config = { api: { bodyParser: true } }
export const GET = leaderboardHandler


// -------- pages/index.js --------

import { useState } from 'react'

export default function Home() {
  const [number, setNumber] = useState(null)

  const handleClick = async () => {
    const res = await fetch('/api/generate', { method: 'POST' })
    const data = await res.json()
    setNumber(data.number)
  }

  return (
    <main style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
      <h1>🎲 Random Number Generator</h1>
      <button onClick={handleClick} style={{ padding: '1rem', fontSize: '1.2rem' }}>
        Get a number
      </button>
      {number !== null && <p>Your number: <strong>{number}</strong></p>}
    </main>
  )
}


// -------- public/frame.html --------

<!-- This file is used if you embed as Farcaster Frame -->
<html>
  <head><title>Frame</title></head>
  <body>
    <meta property="fc:frame" content="vNext" />
    <meta property="fc:frame:image" content="https://your-vercel-app.vercel.app/preview.png" />
    <meta property="fc:frame:button:1" content="Roll a number" />
    <meta property="fc:frame:post_url" content="https://your-vercel-app.vercel.app/api/generate" />
  </body>
</html>
