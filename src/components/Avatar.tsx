/**
 * Open-source anime-style avatar for the AI (SIOLENCE) and user avatar.
 * SVGs are inline — no external assets, fully responsive.
 */

import { useId } from 'react'

export const BOT_AVATAR_NAME = 'SIOLENCE'

/** Anime-style face: round face, large eyes, minimal style (open-source SVG). */
function AnimeAvatar({ className }: { className?: string }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden
    >
      <defs>
        <linearGradient id={`faceGrad-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#94a3b8" />
          <stop offset="100%" stopColor="#64748b" />
        </linearGradient>
        <linearGradient id={`hairGrad-${id}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>
      </defs>
      {/* Face */}
      <circle cx="32" cy="34" r="22" fill={`url(#faceGrad-${id})`} stroke="rgba(34,211,238,0.4)" strokeWidth="1.5" />
      {/* Hair (anime-style bangs) */}
      <path d="M12 28 Q20 18 32 22 Q44 18 52 28 L52 56 Q32 62 12 56 Z" fill={`url(#hairGrad-${id})`} />
      {/* Left eye */}
      <ellipse cx="24" cy="32" rx="5" ry="6" fill="#0f172a" />
      <circle cx="24" cy="31" r="2" fill="#e2e8f0" />
      {/* Right eye */}
      <ellipse cx="40" cy="32" rx="5" ry="6" fill="#0f172a" />
      <circle cx="40" cy="31" r="2" fill="#e2e8f0" />
      {/* Mouth */}
      <path d="M28 42 Q32 46 36 42" stroke="#475569" strokeWidth="2" strokeLinecap="round" fill="none" />
    </svg>
  )
}

/** Simple user avatar (person silhouette). */
function UserAvatar({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden>
      <circle cx="32" cy="20" r="10" fill="rgba(34,211,238,0.4)" stroke="rgba(34,211,238,0.6)" strokeWidth="1.5" />
      <path
        d="M12 58 Q12 36 32 36 Q52 36 52 58"
        fill="rgba(34,211,238,0.25)"
        stroke="rgba(34,211,238,0.5)"
        strokeWidth="1.5"
      />
    </svg>
  )
}

interface AvatarProps {
  role: 'user' | 'model'
  name?: string
  className?: string
}

export function Avatar({ role, name, className = '' }: AvatarProps) {
  const isBot = role === 'model'
  const displayName = isBot ? BOT_AVATAR_NAME : (name ?? 'You')
  const sizeClasses = 'w-9 h-9 sm:w-11 sm:h-11 shrink-0 rounded-full overflow-hidden border-2 border-cyan-400/40 bg-slate-800 shadow-[0_0_0_1px_rgba(34,211,238,0.2)]'

  return (
    <div className={`flex flex-col items-center gap-1 ${className}`}>
      <div className={`${sizeClasses} flex items-center justify-center p-0.5`} title={displayName}>
        {isBot ? (
          <AnimeAvatar className="w-full h-full rounded-full object-cover" />
        ) : (
          <UserAvatar className="w-full h-full rounded-full object-cover" />
        )}
      </div>
      <span className="text-[10px] sm:text-xs text-cyan-400 font-medium truncate max-w-[4rem] sm:max-w-[5rem] drop-shadow-sm" title={displayName}>
        {displayName}
      </span>
    </div>
  )
}
