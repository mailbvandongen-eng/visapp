import { X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { RELEASES } from '../../data/releaseNotes'
import { currentVersion, useAppUpdateStore } from '../../lib/appUpdate'

export function ChangesModal() {
  const open = useAppUpdateStore(s => s.changesOpen)
  const close = useAppUpdateStore(s => s.closeChanges)

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-[1700] bg-black/50"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => close()}
          />
          <motion.div
            role="dialog" aria-modal="true" aria-labelledby="wijzigingen-titel" data-testid="wijzigingen"
            className="fixed inset-4 z-[1701] bg-white rounded-xl shadow-2xl overflow-hidden flex flex-col max-w-lg mx-auto my-auto max-h-[85vh]"
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
          >
            <div className="flex items-center justify-between px-4 py-2 bg-gradient-to-r from-orange-500 to-orange-600">
              <span id="wijzigingen-titel" className="font-medium text-white">Wat is er nieuw?</span>
              <button
                onClick={() => close()}
                aria-label="Sluiten"
                className="w-11 h-11 -mr-2 flex items-center justify-center rounded-lg bg-transparent hover:bg-orange-400/60 border-0 outline-none"
              >
                <X size={20} className="text-white" strokeWidth={2.5} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-5 text-sm">
              {RELEASES.map(r => (
                <section key={r.version}>
                  <h3 className="font-semibold text-gray-800">
                    {r.title}
                    <span className="ml-2 text-xs font-normal text-gray-400">v{r.version} · {r.date}</span>
                  </h3>
                  <ul className="mt-1.5 space-y-1.5 list-disc pl-5 text-gray-600">
                    {r.notes.map((n, i) => <li key={i}>{n}</li>)}
                  </ul>
                </section>
              ))}
            </div>
            <div className="flex gap-2 p-3 border-t border-gray-100">
              <button
                onClick={() => close(true)}
                className="flex-1 min-h-[44px] px-3 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-600 text-sm border-0 outline-none"
              >
                Niet meer tonen
              </button>
              <button
                onClick={() => close()}
                className="flex-1 min-h-[44px] px-3 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium border-0 outline-none"
              >
                Sluiten
              </button>
            </div>
            <p className="pb-2 text-center text-xs text-gray-400">Versie {currentVersion}</p>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
