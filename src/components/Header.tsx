import React from "react"
import { ClockIcon, SearchIcon, MoreIcon } from "./icons"

interface HeaderProps {
  onSearchChange: (query: string) => void
  searchQuery: string
}

export const Header: React.FC<HeaderProps> = ({ onSearchChange, searchQuery }) => {
  const [showSearch, setShowSearch] = React.useState(false)
  const [timeStr, setTimeStr] = React.useState("")

  React.useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      const year = now.getFullYear()
      const month = String(now.getMonth() + 1).padStart(2, "0")
      const date = String(now.getDate()).padStart(2, "0")
      const hours = String(now.getHours()).padStart(2, "0")
      const minutes = String(now.getMinutes()).padStart(2, "0")
      const seconds = String(now.getSeconds()).padStart(2, "0")
      setTimeStr(`${year}年${month}月${date}日 ${hours}:${minutes}:${seconds}`)
    }
    updateTime()
    const timer = setInterval(updateTime, 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="relative w-full h-[260px] md:h-[280px] rounded-b-[40px] overflow-hidden shadow-[0_15px_30px_rgba(0,0,0,0.03)] select-none">
      {/* Sky backdrop SVG illustration */}
      <div className="absolute inset-0 w-full h-full -z-10">
        <svg viewBox="0 0 400 280" className="w-full h-full object-cover" preserveAspectRatio="xMidYMax slice">
          <defs>
            {/* Sky Gradient */}
            <linearGradient id="skyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#87cefa" />
              <stop offset="40%" stopColor="#b0e2ff" />
              <stop offset="85%" stopColor="#e0f6ff" />
              <stop offset="100%" stopColor="#fff8e7" />
            </linearGradient>
            {/* Cloud Gradients */}
            <linearGradient id="cloudGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#f3f9fc" />
            </linearGradient>
            {/* Ledge Shadow */}
            <linearGradient id="ledgeGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#d1e3ed" />
              <stop offset="100%" stopColor="#a3b8cc" />
            </linearGradient>
          </defs>

          {/* Sky background */}
          <rect width="400" height="280" fill="url(#skyGrad)" />

          {/* Distant utility poles & power lines */}
          <g opacity="0.35" stroke="#4682b4" strokeWidth="0.5">
            {/* Pole 1 Left */}
            <line x1="20" y1="120" x2="20" y2="210" strokeWidth="1.5" />
            <line x1="10" y1="130" x2="30" y2="130" strokeWidth="1" />
            <line x1="12" y1="140" x2="28" y2="140" strokeWidth="1" />
            {/* Pole 2 Far Left */}
            <line x1="60" y1="140" x2="60" y2="210" strokeWidth="1" />
            <line x1="53" y1="148" x2="67" y2="148" strokeWidth="0.7" />
            {/* Power lines */}
            <path d="M-10 130 Q10 133 20 130 T60 148 T120 155" fill="none" />
            <path d="M-10 140 Q10 144 20 140 T60 148 T120 162" fill="none" />
          </g>

          {/* Soft background hills/trees */}
          <path d="M-10 215 Q60 205 140 215 T290 210 T410 218 L410 280 L-10 280 Z" fill="#e8f5e9" opacity="0.6" />
          <path d="M-10 218 Q40 212 90 218 T210 212 T410 220 L410 280 L-10 280 Z" fill="#c8e6c9" opacity="0.4" />

          {/* Fluffy Clouds */}
          {/* Cloud Left */}
          <path d="M-20 110 Q5 95 30 100 Q55 80 80 95 Q105 90 120 110 Q135 125 120 140 L-20 140 Z" fill="url(#cloudGrad)" opacity="0.85" />
          {/* Cloud Right */}
          <path d="M260 90 Q285 70 310 80 Q335 65 355 85 Q375 75 390 95 Q405 110 395 130 L260 130 Z" fill="url(#cloudGrad)" opacity="0.9" />
          {/* Cloud Mid-High */}
          <path d="M130 50 Q150 35 170 42 Q190 25 210 40 Q230 35 240 55 Q250 70 235 80 L130 80 Z" fill="url(#cloudGrad)" opacity="0.7" />

          {/* Concrete Ledge / Wall at the bottom */}
          <rect x="-10" y="210" width="420" height="75" fill="url(#ledgeGrad)" />
          <rect x="-10" y="210" width="420" height="2" fill="#ffffff" opacity="0.5" />

          {/* Potted Plant on Ledge */}
          <g transform="translate(250, 185)">
            {/* Pot */}
            <path d="M5 25 L8 38 A2 2 0 0 0 10 40 L20 40 A2 2 0 0 0 22 38 L25 25 Z" fill="#e0a96d" />
            <ellipse cx="15" cy="25" rx="10" ry="2" fill="#d19250" />
            {/* Soil */}
            <ellipse cx="15" cy="25" rx="8" ry="1.5" fill="#8d5b4c" />
            {/* Green Leaves */}
            <path d="M12 25 Q3 10 10 5 Q17 10 15 25" fill="#81c784" />
            <path d="M15 25 Q27 12 20 8 Q13 12 15 25" fill="#66bb6a" />
            <path d="M15 25 Q15 6 12 2 Q9 6 15 25" fill="#4caf50" />
            <path d="M10 25 Q-2 18 3 15 Q8 18 10 25" fill="#a5d6a7" />
          </g>

          {/* Cute Cat on Ledge */}
          <g transform="translate(290, 150)">
            {/* Cat Body */}
            <path d="M10 45 Q5 40 8 25 Q12 12 25 15 Q38 18 35 35 Q33 48 35 55 Q36 60 10 60 Z" fill="#ffffff" />
            {/* Cat head back view */}
            <ellipse cx="25" cy="22" rx="12" ry="10" fill="#ffffff" />
            {/* Left Ear */}
            <path d="M15 16 L12 5 L20 14 Z" fill="#ffffff" />
            <path d="M16 15 L14 7 L19 13 Z" fill="#ffcdd2" /> {/* pink inner */}
            {/* Right Ear */}
            <path d="M35 18 L38 7 L30 16 Z" fill="#ffffff" />
            <path d="M34 17 L36 9 L31 15 Z" fill="#ffcdd2" /> {/* pink inner */}
            {/* Brown patch on back/head */}
            <path d="M26 12 Q33 13 36 21 Q34 26 28 20 Z" fill="#f0a500" />
            <path d="M10 30 Q18 35 22 45 Q15 50 10 42 Z" fill="#f0a500" />
            {/* Tail */}
            <path d="M33 52 Q45 54 48 42 Q49 35 46 35 Q44 35 45 42 Q42 48 33 49" fill="#ffffff" />
            <path d="M46 35 Q44 35 45 40 Q47 38 46 35" fill="#f0a500" />
          </g>

          {/* Flying Bird */}
          <g transform="translate(210, 85)" opacity="0.7">
            <path
              d="M0 0 Q5 -10 12 -5 Q18 -15 25 -10 Q20 -2 15 -2 Q8 -2 0 0"
              fill="none"
              stroke="#546e7a"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </g>

          {/* Cherry blossoms/petals blowing in the wind */}
          <g opacity="0.6">
            <path d="M60 40 Q55 45 50 42 Q53 38 60 40" fill="#ffb74d" opacity="0.5" />
            <path d="M220 50 Q215 55 210 52 Q213 48 220 50" fill="#ffb74d" opacity="0.5" />
            <path d="M180 120 Q176 123 172 120 Q174 117 180 120" fill="#ff80ab" />
            <path d="M110 160 Q106 163 102 160 Q104 157 110 160" fill="#ff80ab" opacity="0.7" />
          </g>
        </svg>
      </div>

      {/* Floating Header UI overlay */}
      <div className="absolute inset-0 p-6 flex flex-col justify-between">
        {/* Top Action Bar */}
        <div className="flex justify-between items-center w-full">
          <div className="flex items-center gap-2 bg-slate-900/30 hover:bg-slate-900/40 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/20 text-white font-bold text-[11px] md:text-xs shadow-md transition-all">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]" />
            <span className="font-[Outfit] tracking-wide select-none">{timeStr || "加载中..."}</span>
          </div>

          <div className="flex gap-2">
            {/* Search Toggle Button */}
            <button
              onClick={() => setShowSearch(!showSearch)}
              className="w-9 h-9 rounded-full bg-white/70 hover:bg-white/95 backdrop-blur-md border border-slate-100 flex items-center justify-center text-slate-700 shadow-md transition-all duration-300 active:scale-95"
            >
              <SearchIcon size={18} />
            </button>
            {/* More Menu Button */}
            <button className="w-9 h-9 rounded-full bg-white/70 hover:bg-white/95 backdrop-blur-md border border-slate-100 flex items-center justify-center text-slate-700 shadow-md transition-all duration-300 active:scale-95">
              <MoreIcon size={18} />
            </button>
          </div>
        </div>

        {/* Dynamic Search Box (Fades In) */}
        {showSearch && (
          <div className="w-full mt-2 animate-fadeIn">
            <input
              type="text"
              placeholder="搜索事件或标签..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full px-4 py-2 bg-white/90 backdrop-blur-md rounded-2xl border border-slate-100 shadow-lg text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400/50 transition-all duration-300"
            />
          </div>
        )}

        {/* Brand/Title Header */}
        <div className="mt-auto">
          <div className="flex items-center gap-2 mb-1.5">
            <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2 font-[Outfit]">时间记录器</h1>
            <div className="w-8 h-8 rounded-full bg-orange-100/80 border border-orange-200/50 flex items-center justify-center text-orange-600 animate-wiggle">
              <ClockIcon size={18} />
            </div>
          </div>
          <p className="text-slate-600/90 font-medium text-xs flex items-center gap-1">
            记录重要的时刻，见证时间的流逝
            <span className="text-amber-500 animate-pulse text-[10px]">✨</span>
          </p>
        </div>
      </div>
    </div>
  )
}
export default Header
