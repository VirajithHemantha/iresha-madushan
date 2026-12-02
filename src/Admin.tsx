import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link as LinkIcon, Copy, Check, User, ChevronDown, MessageCircle } from "lucide-react";
import {
  PREFIXES,
  Prefix,
  COUPLE,
  buildDisplayName,
  buildGreeting,
  buildInviteLink,
  buildInviteMessage,
} from "./wedding";

export default function Admin() {
  const [prefix, setPrefix] = useState<Prefix>("Mr.");
  const [name, setName] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [generatedLink, setGeneratedLink] = useState("");
  const [toast, setToast] = useState("");

  const message = generatedLink ? buildInviteMessage(displayName, generatedLink) : "";
  const hasLink = Boolean(generatedLink);

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    const dn = buildDisplayName(prefix, name);
    if (!dn) return;
    setDisplayName(dn);
    setGeneratedLink(buildInviteLink(window.location.origin, dn));
    // prefix + name are intentionally preserved
  };

  // If the inputs change after generating, the old link no longer matches
  const resetGenerated = () => {
    setGeneratedLink("");
    setDisplayName("");
  };

  const copy = async (text: string, label: string) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback for older browsers / non-secure contexts
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setToast(label);
    window.setTimeout(() => setToast(""), 2000);
  };

  const livePreview = buildDisplayName(prefix, name);

  return (
    // html/body don't scroll (see index.css), so this page is its own scroll container.
    // my-auto centres the card when it fits and lets it scroll when it doesn't.
    <div className="h-[100dvh] overflow-y-auto overflow-x-hidden smooth-mobile-scroll bg-[#fdfaf5] font-montserrat flex flex-col items-center p-4 py-10 relative">
      <div className="fixed inset-0 opacity-[0.03] paper-grain pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="my-auto shrink-0 w-full max-w-lg bg-white rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.06)] border border-theme-100 p-6 sm:p-8 relative z-10"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-theme-50 text-theme-600 mb-4 border border-theme-100">
            <LinkIcon className="w-6 h-6" />
          </div>
          <h1 className="font-playball text-4xl text-theme-900 mb-2">Invitation Links</h1>
          <p className="text-[10px] uppercase tracking-[0.2em] text-theme-500 font-bold">{COUPLE} · Wedding</p>
        </div>

        <form onSubmit={handleGenerate} className="space-y-5">
          <div className="space-y-2">
            <label htmlFor="prefix" className="text-[10px] uppercase tracking-widest font-bold text-stone-500 ml-1">
              Select Prefix
            </label>
            <div className="relative">
              <select
                id="prefix"
                value={prefix}
                onChange={(e) => {
                  setPrefix(e.target.value as Prefix);
                  resetGenerated();
                }}
                className="w-full appearance-none bg-stone-50 border border-theme-200 rounded-xl px-4 py-3.5 text-stone-700 focus:outline-none focus:ring-2 focus:ring-theme-400 focus:border-transparent cursor-pointer font-medium"
              >
                {PREFIXES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-400 pointer-events-none" />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="guest" className="text-[10px] uppercase tracking-widest font-bold text-stone-500 ml-1">
              Guest Name
            </label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-400" />
              <input
                id="guest"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  resetGenerated();
                }}
                placeholder="e.g. Sanjaya"
                className="w-full bg-stone-50 border border-theme-200 rounded-xl pl-11 pr-4 py-3.5 text-stone-700 focus:outline-none focus:ring-2 focus:ring-theme-400 focus:border-transparent placeholder:text-stone-300 font-medium"
                required
              />
            </div>
            {livePreview && (
              <p className="text-xs text-stone-500 ml-1">
                Greeting: <span className="font-semibold text-theme-800">{buildGreeting(livePreview)}</span>
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={!livePreview}
            className="w-full bg-theme-600 hover:bg-theme-700 text-white font-bold tracking-widest uppercase text-xs py-4 rounded-xl transition-all shadow-[0_4px_14px_0_rgba(141,111,31,0.39)] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Generate Link
          </button>
        </form>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={!hasLink}
            onClick={() => copy(generatedLink, "Link copied!")}
            className="flex items-center justify-center gap-2 py-3 rounded-xl border border-theme-200 text-theme-700 text-[11px] font-bold uppercase tracking-wider hover:bg-theme-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Copy className="w-4 h-4" /> Copy Link Only
          </button>
          <button
            type="button"
            disabled={!hasLink}
            onClick={() => copy(message, "Message copied!")}
            className="flex items-center justify-center gap-2 py-3 rounded-xl bg-theme-800 text-white text-[11px] font-bold uppercase tracking-wider hover:bg-theme-900 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <MessageCircle className="w-4 h-4" /> Copy Full Message
          </button>
        </div>

        {hasLink && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 pt-6 border-t border-theme-100 space-y-5"
          >
            <div>
              <p className="text-[10px] uppercase tracking-widest font-bold text-theme-600 mb-2">Generated Link</p>
              <a
                href={generatedLink}
                target="_blank"
                rel="noreferrer"
                className="block bg-theme-50 border border-theme-200 rounded-xl px-4 py-3 text-sm text-theme-800 font-medium break-all hover:underline"
              >
                {generatedLink}
              </a>
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-widest font-bold text-theme-600 mb-2">Message Preview</p>
              <pre className="whitespace-pre-wrap font-montserrat text-[13px] leading-relaxed text-stone-700 bg-stone-50 border border-stone-200 rounded-xl p-4 max-h-80 overflow-y-auto">
                {message}
              </pre>
            </div>
          </motion.div>
        )}
      </motion.div>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 bg-stone-900 text-white text-sm px-5 py-3 rounded-full shadow-lg"
            role="status"
          >
            <Check className="w-4 h-4 text-green-400" /> {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
