import {
  CHATBOT_NAME,
  DEVELOPER_NAME,
  INFO_SECTIONS,
  PROJECT_LINKS,
  SOCIAL_LINKS,
  TAGLINE,
} from '../data/developerInfo'

interface InfoModalProps {
  onClose: () => void
}

export function InfoModal({ onClose }: InfoModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/70 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-modal-title"
    >
      <div
        className="bg-[#0f0f18] border border-cyan-500/30 rounded-t-2xl sm:rounded-2xl shadow-2xl shadow-cyan-500/10 max-w-2xl w-full max-h-[92vh] sm:max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5 sm:py-4 border-b border-cyan-500/20 shrink-0">
          <h2 id="info-modal-title" className="text-base sm:text-lg font-semibold text-cyan-400 truncate min-w-0">
            {CHATBOT_NAME} — {TAGLINE}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 min-w-[44px] min-h-[44px] flex items-center justify-center p-2 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 touch-manipulation"
            aria-label="Close"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="overflow-y-auto overflow-x-hidden flex-1 px-4 py-3 sm:px-5 sm:py-4 space-y-4 sm:space-y-5 overscroll-contain">
          <p className="text-sm text-slate-400">
            <strong className="text-cyan-400">2026 Comms</strong> — Always open for development. Accepting commission. Student-budget friendly.
          </p>
          {INFO_SECTIONS.map((section) => (
            <section key={section.title}>
              <h3 className="text-sm font-semibold text-cyan-400 mb-2">{section.title}</h3>
              <ul className="text-sm text-slate-300 space-y-1 list-disc list-inside">
                {section.items.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </section>
          ))}
          <section>
            <h3 className="text-sm font-semibold text-cyan-400 mb-2">Projects & demos</h3>
            <ul className="text-sm space-y-1">
              {PROJECT_LINKS.map(({ label, url }) => (
                <li key={url}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-cyan-400 hover:text-cyan-300 hover:underline break-all py-1.5 block"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h3 className="text-sm font-semibold text-cyan-400 mb-2">Connect</h3>
            <ul className="text-sm space-y-1">
              {SOCIAL_LINKS.map(({ label, url }) => (
                <li key={url}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-cyan-400 hover:text-cyan-300 hover:underline break-all"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
          <p className="text-xs text-slate-500 pt-2">
            {CHATBOT_NAME} · Developed by {DEVELOPER_NAME}
          </p>
        </div>
      </div>
    </div>
  )
}
