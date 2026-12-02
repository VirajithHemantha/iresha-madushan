import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useParams } from "react-router-dom";
import { MapPin, Calendar, Clock, Music, VolumeX, Heart, Feather } from "lucide-react";
import { WEDDING, COUPLE, GOOGLE_SCRIPT_URL, mapsLink, mapsEmbed, parseGuestSlug } from "./wedding";

/**
 * Wedding Invitation – Iresha & Madushan
 * Thursday, 31 December 2026
 * Theme: cream, sand & pampas (images in /public/a)
 */

const IMG = {
  envelope: "/a/envelope.webp", // cut-out of the envelope photo (original: /a/envelope.jpeg)
  background: "/a/background.jpeg", // tall pampas background
  frame: "/a/frame.jpeg", // gold frame card (whole, for the small card inside the envelope)
  frameTop: "/a/frame-top.webp", // slices of frame.jpeg for the tall cards
  frameBottom: "/a/frame-bottom.webp",
  couple: "/a/couple.webp", // transparent cut-out (original: /a/couple-cutout.png)
  monogram: "/a/monogram.webp", // "M i" monogram, transparent background (full size: /a/monogram.png)
};

const PAPER = "#ede5da"; // sampled from the pampas background

async function postToSheet(payload: Record<string, string>) {
  const res = await fetch(GOOGLE_SCRIPT_URL, {
    method: "POST",
    // text/plain avoids a CORS preflight, which Apps Script cannot answer
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload),
  });
  const json = await res.json().catch(() => null);
  if (json && json.status === "error") throw new Error(json.message);
}

/* ------------------------------------------------------------------ */
/* Background                                                          */
/* ------------------------------------------------------------------ */

function PampasBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" style={{ backgroundColor: PAPER }} aria-hidden="true">
      {/* Phones / portrait: the image fills the screen */}
      <img src={IMG.background} alt="" className="md:hidden absolute inset-0 w-full h-full object-cover" />
      {/* Wide screens: pampas on both sides, fading into the paper colour */}
      <img
        src={IMG.background}
        alt=""
        className="hidden md:block absolute left-0 top-0 h-full w-auto pampas-fade-right"
      />
      <img
        src={IMG.background}
        alt=""
        className="hidden md:block absolute right-0 top-0 h-full w-auto -scale-x-100 pampas-fade-right"
      />
    </div>
  );
}

function FloatingPampas({ disabled = false }: { disabled?: boolean }) {
  const [bits, setBits] = useState<
    Array<{ id: number; x: number; size: number; rotation: number; duration: number; delay: number; color: string; drift: number }>
  >([]);

  useEffect(() => {
    if (disabled) {
      setBits([]);
      return;
    }
    const colors = ["#e9dccb", "#d9c4a8", "#c4a582", "#f4ede3"];
    setBits(
      Array.from({ length: 16 }).map((_, i) => ({
        id: i,
        x: Math.random() * 100,
        size: Math.random() * 7 + 8,
        rotation: Math.random() * 360,
        duration: Math.random() * 11 + 16,
        delay: Math.random() * 20,
        color: colors[Math.floor(Math.random() * colors.length)],
        drift: Math.random() * 24 - 12,
      }))
    );
  }, [disabled]);

  if (disabled) return null;

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-40">
      {bits.map((b) => (
        <motion.div
          key={b.id}
          className="absolute"
          style={{ color: b.color }}
          initial={{ x: `${b.x}vw`, y: "-10vh", rotate: b.rotation, opacity: 0 }}
          animate={{ y: "110vh", x: `${b.x + b.drift}vw`, rotate: b.rotation + 540, opacity: [0, 0.9, 0.8, 0] }}
          transition={{ duration: b.duration, repeat: Infinity, delay: b.delay, ease: "linear" }}
        >
          <svg width={b.size} height={b.size} viewBox="0 0 24 24" fill="currentColor">
            <path d="M12,2C12,2 10,6 10,10C10,14 12,22 12,22C12,22 14,14 14,10C14,6 12,2 12,2Z" />
          </svg>
        </motion.div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Gold frame card                                                     */
/* ------------------------------------------------------------------ */

/**
 * frame.jpeg is split into three slices so the card can grow taller without
 * stretching the pampas: the flowered top and bottom keep their shape and the
 * plain middle strip (just the two gold lines) repeats in between.
 * Sizes use `cqw` (1% of card width) so the card scales like a printed card.
 */
function FramedCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="frame-card relative w-full bg-[#fbf1e5] shadow-[0_30px_70px_-25px_rgba(94,71,51,0.45)]">
      <div className="absolute inset-0 frame-middle" aria-hidden="true" />
      <img src={IMG.frameTop} alt="" aria-hidden="true" className="absolute top-0 left-0 w-full pointer-events-none" />
      <img src={IMG.frameBottom} alt="" aria-hidden="true" className="absolute bottom-0 left-0 w-full pointer-events-none" />
      {/* Text stays inside the clear area between the flowers */}
      <div className="relative z-10 flex flex-col items-center text-center px-[15cqw] pt-[26cqw] pb-[36cqw]">
        {children}
      </div>
    </div>
  );
}

const cardLine = "font-cinzel uppercase text-stone-600 tracking-[0.1em] leading-[1.6] text-[2.9cqw] [text-wrap:balance]";
const cardStrong = "font-cinzel uppercase text-stone-800 tracking-[0.08em] leading-[1.45] text-[3.3cqw] [text-wrap:balance]";

function CardDivider() {
  return (
    <div className="flex items-center justify-center gap-[2cqw] my-[4cqw] w-full" aria-hidden="true">
      <span className="h-px w-[12cqw] bg-gradient-to-r from-transparent to-[#c9a45c]" />
      <span className="w-[1.1cqw] h-[1.1cqw] rotate-45 bg-[#c9a45c]" />
      <span className="h-px w-[12cqw] bg-gradient-to-l from-transparent to-[#c9a45c]" />
    </div>
  );
}

function CardGuest({ guestName, fallback }: { guestName: string; fallback: string }) {
  return (
    <p className="font-playball text-theme-800 text-[6.6cqw] leading-[1.25] my-[1.8cqw] break-words">
      {guestName || fallback}
    </p>
  );
}

function CardDate() {
  return (
    <div className="w-full">
      <p className={cardLine}>{WEDDING.dayName}</p>
      <div className="flex items-center justify-center gap-[2.5cqw] w-full mt-[1cqw]">
        <span className="flex-1 border-y border-stone-400/70 py-[1cqw] font-cinzel uppercase tracking-[0.15em] text-[3cqw] text-stone-700">
          {WEDDING.monthName}
        </span>
        <span className="font-cinzel text-[11cqw] leading-none text-stone-800">{WEDDING.dayNumber}</span>
        <span className="flex-1 border-y border-stone-400/70 py-[1cqw] font-cinzel tracking-[0.15em] text-[3cqw] text-stone-700">
          {WEDDING.year}
        </span>
      </div>
    </div>
  );
}

function CardName({ first, last }: { first: string; last: string }) {
  return (
    <span className="flex flex-col items-center">
      <span className="font-cinzel text-stone-800 text-[10.5cqw] leading-none tracking-[0.08em]">{first.toUpperCase()}</span>
      <span className="font-cinzel text-stone-700 text-[4.4cqw] leading-none tracking-[0.3em] mt-[1.5cqw]">{last.toUpperCase()}</span>
    </span>
  );
}

function CeremonyCard({ guestName }: { guestName: string }) {
  return (
    <FramedCard>
      <p className={cardLine}>Together with their families, we invite you to celebrate the marriage of</p>

      <h1 className="mt-[4.5cqw] flex flex-col items-center">
        <CardName first={WEDDING.brideName} last={WEDDING.brideSurname} />
        <span className="font-playball text-theme-600 text-[7cqw] leading-none my-[2.5cqw]">and</span>
        <CardName first={WEDDING.groomName} last={WEDDING.groomSurname} />
      </h1>

      <CardDivider />

      <p className={cardLine}>Request the honour of</p>
      <CardGuest guestName={guestName} fallback="your presence" />
      <p className={cardLine}>at their marriage</p>

      <CardDivider />

      <CardDate />
      <p className={`${cardLine} mt-[3cqw]`}>{WEDDING.ceremony.time}</p>
      <p className={`${cardStrong} mt-[1.5cqw]`}>
        {WEDDING.ceremony.venue}
        <br />
        {WEDDING.ceremony.city}
      </p>
    </FramedCard>
  );
}

/* ------------------------------------------------------------------ */
/* Envelope opening                                                    */
/* ------------------------------------------------------------------ */

// Cut lines follow the flap edges of envelope.webp (percentages of the image)
const FLAP_CLIP = "polygon(0 0, 100% 0, 100% 33%, 87% 33%, 50.5% 67%, 14% 37%, 0 37%)";
const BODY_CLIP = "polygon(0 37%, 14% 37%, 50.5% 67%, 87% 33%, 100% 33%, 100% 100%, 0 100%)";

function EnvelopeOpener({ onStart, onOpened, quick }: { onStart: () => void; onOpened: () => void; quick: boolean }) {
  const [opening, setOpening] = useState(false);

  const open = () => {
    if (opening) return;
    setOpening(true);
    onStart();
    window.setTimeout(onOpened, quick ? 700 : 2900);
  };

  return (
    <motion.div
      className="relative w-[min(122vw,680px)] shrink-0 aspect-[3/2] cursor-pointer select-none"
      style={{ perspective: "1400px" }}
      onClick={open}
      role="button"
      tabIndex={0}
      aria-label="Open the invitation"
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && open()}
      animate={opening ? { y: 0 } : { y: [0, -8, 0] }}
      transition={opening ? { duration: 0.3 } : { duration: 4, repeat: Infinity, ease: "easeInOut" }}
    >
      {/* Inside of the envelope (revealed once the flap lifts) */}
      <div
        className="absolute z-10 rounded-sm"
        style={{
          left: "14.5%",
          right: "13.5%",
          top: "34%",
          bottom: "30%",
          background: "linear-gradient(180deg,#d9c4a8 0%,#e9dccb 60%,#f4ede3 100%)",
          opacity: opening ? 1 : 0,
          transition: "opacity .3s .3s",
        }}
      />

      {/* Invitation card sliding out */}
      <div className="absolute z-20 overflow-hidden" style={{ left: "24%", right: "24%", top: "-95%", bottom: "8%" }}>
        <motion.div
          className="absolute inset-x-0 bottom-0"
          initial={{ y: "102%" }}
          animate={opening ? { y: "0%" } : { y: "102%" }}
          transition={{ delay: quick ? 0 : 1.0, duration: quick ? 0.3 : 1.3, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="framed-card w-full" style={{ backgroundImage: `url(${IMG.frame})` }}>
            <div className="flex flex-col items-center justify-start text-center pt-[22%] px-[15%] h-full">
              <p className="uppercase tracking-[0.25em] text-[4cqw] text-stone-600">The wedding of</p>
              <p className="font-cinzel text-stone-800 text-[12cqw] leading-none mt-[4cqw]">{WEDDING.brideName.toUpperCase()}</p>
              <p className="font-playball text-theme-600 text-[8cqw] leading-none my-[1.5cqw]">and</p>
              <p className="font-cinzel text-stone-800 text-[12cqw] leading-none">{WEDDING.groomName.toUpperCase()}</p>
              <p className="uppercase tracking-[0.25em] text-[4cqw] text-stone-600 mt-[5cqw]">
                {WEDDING.dayNumber} · {WEDDING.monthNumber} · {WEDDING.year}
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Front of the envelope */}
      <img
        src={IMG.envelope}
        alt=""
        draggable={false}
        className="absolute inset-0 z-30 w-full h-full object-contain drop-shadow-[0_25px_35px_rgba(94,71,51,0.25)]"
        style={{ clipPath: BODY_CLIP }}
      />

      {/* Flap with the bouquet and wax seal: lifts away */}
      <motion.img
        src={IMG.envelope}
        alt="Wedding invitation envelope sealed with a gold wax seal"
        draggable={false}
        className="absolute inset-0 z-40 w-full h-full object-contain"
        style={{ clipPath: FLAP_CLIP, transformOrigin: "50% 34%" }}
        animate={opening ? { rotateX: 70, y: "-38%", opacity: 0, scale: 1.04 } : { rotateX: 0, y: "0%", opacity: 1, scale: 1 }}
        transition={{ duration: quick ? 0.3 : 1.1, delay: quick ? 0 : 0.35, ease: [0.65, 0, 0.35, 1] }}
      />

      {/* Seal glow / tap hint */}
      {!opening && (
        <span className="absolute z-50 left-[50.5%] top-[46%] -translate-x-1/2 -translate-y-1/2 w-[13%] aspect-square rounded-full pointer-events-none">
          <span className="absolute inset-0 rounded-full border-2 border-[#c9a45c] animate-ping opacity-60" />
        </span>
      )}
      {opening && (
        <motion.span
          className="absolute z-50 left-[50.5%] top-[46%] -translate-x-1/2 -translate-y-1/2 w-[13%] aspect-square rounded-full bg-[#f6e3b4] pointer-events-none"
          initial={{ opacity: 0.9, scale: 0.6 }}
          animate={{ opacity: 0, scale: 3 }}
          transition={{ duration: 0.7 }}
        />
      )}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Countdown                                                           */
/* ------------------------------------------------------------------ */

function CountdownTimer() {
  const targetDate = new Date(WEDDING.ceremonyDateTimeISO).getTime();
  const [timeLeft, setTimeLeft] = useState(targetDate - Date.now());

  useEffect(() => {
    const timer = setInterval(() => setTimeLeft(targetDate - Date.now()), 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  const t = Math.max(0, timeLeft);
  const stats = [
    { label: "Days", value: Math.floor(t / 86400000) },
    { label: "Hours", value: Math.floor((t % 86400000) / 3600000) },
    { label: "Minutes", value: Math.floor((t % 3600000) / 60000) },
    { label: "Seconds", value: Math.floor((t % 60000) / 1000) },
  ];

  return (
    <div className="flex flex-wrap gap-3 sm:gap-5 md:gap-8 justify-center w-full max-w-4xl mx-auto mt-10 md:mt-14 px-2">
      {stats.map((stat, i) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.12, type: "spring", stiffness: 80 }}
          className="relative w-[4.6rem] h-[6.4rem] sm:w-24 sm:h-32 md:w-32 md:h-44 bg-[#fbf8f3]/90 rounded-t-full border border-theme-200 shadow-[0_15px_35px_-12px_rgba(94,71,51,0.25)] flex flex-col items-center justify-center"
        >
          <div className="absolute inset-1.5 md:inset-2.5 border-[0.5px] border-[#c9a45c]/60 rounded-t-full pointer-events-none" />
          <span className="font-cinzel text-2xl sm:text-3xl md:text-5xl text-theme-800 leading-none mt-4">
            {stat.value.toString().padStart(2, "0")}
          </span>
          <span className="mt-3 md:mt-5 text-[7px] sm:text-[8px] md:text-[9px] uppercase tracking-[0.25em] text-theme-600 font-bold">
            {stat.label}
          </span>
        </motion.div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

function Ornament() {
  return (
    <div className="flex items-center gap-4 justify-center w-full opacity-80">
      <div className="h-px w-16 md:w-28 bg-gradient-to-r from-transparent to-[#c9a45c]" />
      <div className="w-1.5 h-1.5 rotate-45 bg-[#c9a45c] shrink-0" />
      <div className="h-px w-16 md:w-28 bg-gradient-to-l from-transparent to-[#c9a45c]" />
    </div>
  );
}

const sectionTitle = "font-cinzel uppercase text-theme-900 tracking-[0.2em] text-3xl md:text-5xl leading-tight";
const sectionKicker = "text-[10px] md:text-[11px] uppercase tracking-[0.5em] text-theme-600 font-bold";

export default function WeddingInvitation() {
  const { guest } = useParams();
  const guestName = parseGuestSlug(guest);

  const [isOpened, setIsOpened] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isLowPerformanceMode, setIsLowPerformanceMode] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const emptyRsvp = { fullName: guestName, attendance: "Attending", guests: "1", message: "" };
  const [rsvpData, setRsvpData] = useState(emptyRsvp);
  const [rsvpStatus, setRsvpStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  // Wishes are only sent to the Google Sheet – never displayed on the site
  const [wishData, setWishData] = useState({ name: guestName, message: "" });
  const [wishStatus, setWishStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  useEffect(() => {
    const motionMedia = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedMotion(motionMedia.matches);
      setIsLowPerformanceMode(motionMedia.matches || window.innerWidth < 768);
    };
    update();
    motionMedia.addEventListener("change", update);
    window.addEventListener("resize", update);
    return () => {
      motionMedia.removeEventListener("change", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  // Start music on the tap that opens the envelope (counts as a user gesture)
  const startMusic = () => {
    audioRef.current
      ?.play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false));
  };

  const toggleAudio = () => {
    if (!audioRef.current) return;
    if (isPlaying) audioRef.current.pause();
    else audioRef.current.play().catch(() => undefined);
    setIsPlaying(!isPlaying);
  };

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpData.fullName.trim()) return;
    setRsvpStatus("loading");
    try {
      await postToSheet({
        type: "RSVP",
        ...rsvpData,
        guests: rsvpData.attendance === "Attending" ? rsvpData.guests : "0",
        invitedAs: guestName,
      });
      setRsvpStatus("success");
      setRsvpData(emptyRsvp);
    } catch {
      setRsvpStatus("error");
    }
  };

  const handleWishSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wishData.name.trim() || !wishData.message.trim()) return;
    setWishStatus("loading");
    try {
      await postToSheet({ type: "Wishes", ...wishData, invitedAs: guestName });
      setWishStatus("success");
      setWishData({ name: guestName, message: "" });
    } catch {
      setWishStatus("error");
    }
  };

  const inputClass =
    "w-full bg-[#fbf8f3]/80 border-b border-theme-300 px-4 py-3.5 text-theme-900 placeholder:text-stone-400 focus:outline-none focus:border-theme-600 focus:bg-white transition-all font-cinzel text-base md:text-lg tracking-wide rounded-t-lg";
  const labelClass = "text-[8px] md:text-[10px] uppercase tracking-[0.35em] font-bold text-theme-600 ml-2";

  return (
    <main
      className={`h-[100dvh] w-full relative font-montserrat text-stone-800 ${
        isOpened ? "overflow-y-auto overflow-x-hidden smooth-mobile-scroll scroll-smooth" : "overflow-hidden flex items-center justify-center"
      }`}
    >
      <PampasBackground />
      <FloatingPampas disabled={isLowPerformanceMode} />
      <audio ref={audioRef} src="/Ed Sheeran - Perfect.mp3" loop preload="none" />

      {isOpened && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          onClick={toggleAudio}
          aria-label={isPlaying ? "Pause music" : "Play music"}
          className="fixed top-5 left-5 z-50 bg-[#fbf8f3]/90 p-3 rounded-full shadow-lg border border-theme-200 text-theme-800 hover:bg-white transition-colors"
        >
          {isPlaying ? <Music className="w-4 h-4 animate-pulse" /> : <VolumeX className="w-4 h-4" />}
        </motion.button>
      )}

      <AnimatePresence mode="wait">
        {!isOpened ? (
          <motion.div
            key="envelope-stage"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.12, transition: { duration: 0.7, ease: "easeInOut" } }}
            className="relative z-10 flex flex-col items-center justify-center w-full px-4"
          >
            <div className="text-center mb-4 md:mb-6">
              {guestName ? (
                <span className="inline-block px-5 py-2 rounded-full bg-[#fbf8f3]/90 border border-theme-200 text-[10px] uppercase tracking-[0.35em] text-theme-700 font-bold mb-5 shadow-sm">
                  For {guestName}
                </span>
              ) : (
                <span className="inline-block px-5 py-2 rounded-full bg-[#fbf8f3]/90 border border-theme-200 text-[10px] uppercase tracking-[0.45em] text-theme-700 font-bold mb-5">
                  You are invited
                </span>
              )}
              <img
                src={IMG.monogram}
                alt={`${COUPLE} monogram`}
                className="mx-auto h-24 md:h-32 w-auto mb-3"
                draggable={false}
              />
              <h1 className="font-cinzel text-3xl md:text-5xl text-stone-800 tracking-[0.12em]">{COUPLE}</h1>
              <p className="text-stone-500 text-xs md:text-sm tracking-[0.3em] mt-2 uppercase">
                {WEDDING.dayName}, {WEDDING.dayNumber} {WEDDING.monthName} {WEDDING.year}
              </p>
            </div>

            <EnvelopeOpener quick={reducedMotion} onStart={startMusic} onOpened={() => setIsOpened(true)} />

            <p className="mt-4 text-[10px] md:text-[11px] uppercase tracking-[0.5em] text-theme-700 font-bold animate-pulse">
              Tap the seal to open
            </p>
          </motion.div>
        ) : (
          <motion.div key="website-stage" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }} className="relative z-20 w-full">
            {/* Ceremony card */}
            <section className="min-h-[100dvh] w-full flex flex-col items-center justify-center px-4 py-16 md:py-20">
              <motion.div
                initial={{ opacity: 0, y: 60, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                className="w-[min(96vw,500px)]"
              >
                <CeremonyCard guestName={guestName} />
              </motion.div>
              <div className="mt-8 flex flex-col items-center gap-2">
                <span className="text-[9px] uppercase tracking-widest text-theme-700 font-bold">Scroll</span>
                <div className="w-px h-10 relative overflow-hidden bg-theme-200">
                  <motion.div animate={{ y: [-40, 60] }} transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }} className="w-full h-8 bg-theme-600" />
                </div>
              </div>
            </section>

            {/* Welcome & couple */}
            <section className="py-20 md:py-28 w-full flex flex-col items-center px-4 bg-[#fbf8f3]/75">
              <div className="max-w-[1000px] w-full flex flex-col items-center text-center">
                <motion.div initial={{ opacity: 0, y: -20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="flex flex-col items-center w-full max-w-2xl">
                  <p className={sectionKicker}>We cordially invite</p>
                  <h2 className="font-playball text-4xl md:text-6xl text-theme-900 my-4 md:my-6 px-4 leading-tight">{guestName || "you"}</h2>
                  <p className={sectionKicker}>to celebrate our special day with us</p>
                  {guestName && <p className="sr-only">We cordially invite {guestName} to celebrate our special day with us.</p>}
                </motion.div>

                <motion.img
                  src={IMG.couple}
                  alt={`${COUPLE}`}
                  loading="lazy"
                  draggable={false}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1 }}
                  className="couple-fade w-[min(78vw,360px)] md:w-[400px] mt-10 md:mt-14 -mb-6 md:-mb-10 drop-shadow-[0_20px_30px_rgba(94,71,51,0.18)]"
                />

                <div className="w-full flex flex-col md:flex-row items-center justify-center md:items-stretch gap-6 md:gap-10 mt-14 md:mt-20 px-2">
                  {[
                    { name: WEDDING.brideName, surname: WEDDING.brideSurname, family: WEDDING.families.bride },
                    { name: WEDDING.groomName, surname: WEDDING.groomSurname, family: WEDDING.families.groom },
                  ].map((p, i) => (
                    <React.Fragment key={p.name}>
                      {i === 1 && (
                        <div className="flex items-center justify-center">
                          <span className="font-playball text-5xl md:text-6xl text-theme-600">&amp;</span>
                        </div>
                      )}
                      <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.15 }}
                        className="relative bg-[#fbf8f3]/95 w-full max-w-[320px] px-6 py-12 md:py-16 border border-theme-200 rounded-t-full shadow-[0_25px_50px_-20px_rgba(94,71,51,0.3)] flex flex-col items-center"
                      >
                        <div className="absolute inset-2 border-[0.5px] border-[#c9a45c]/60 rounded-t-full pointer-events-none" />
                        <h3 className="text-4xl md:text-5xl font-cinzel text-theme-800 pt-8 tracking-[0.08em]">{p.name.toUpperCase()}</h3>
                        <p className="font-cinzel text-sm md:text-base text-stone-600 tracking-[0.3em] mt-2">{p.surname.toUpperCase()}</p>
                        <p className="text-xs md:text-sm font-cinzel text-stone-600 tracking-wide leading-relaxed mt-5">{p.family}</p>
                      </motion.div>
                    </React.Fragment>
                  ))}
                </div>

                <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="flex flex-col items-center gap-10 mt-16 md:mt-24 w-full">
                  <p className={sectionKicker}>As they unite in marriage</p>
                  <div className="flex flex-col md:flex-row items-center justify-center gap-10 md:gap-24 w-full max-w-4xl">
                    <div className="flex flex-col items-center">
                      <Calendar className="w-7 h-7 text-theme-500 mb-4" />
                      <p className="text-[9px] md:text-[10px] uppercase tracking-[0.35em] text-stone-500 font-bold mb-3">The Date</p>
                      <p className="font-cinzel text-xl md:text-3xl text-theme-900 tracking-widest uppercase whitespace-nowrap">
                        {WEDDING.dayName}, {WEDDING.dayNumber} {WEDDING.monthName}
                      </p>
                      <p className="font-cinzel text-lg md:text-xl text-theme-600 tracking-[0.3em] mt-2">{WEDDING.year}</p>
                    </div>
                    <div className="hidden md:block w-px h-28 bg-theme-300" />
                    <div className="flex flex-col items-center">
                      <Clock className="w-7 h-7 text-theme-500 mb-4" />
                      <p className="text-[9px] md:text-[10px] uppercase tracking-[0.35em] text-stone-500 font-bold mb-3">The Time</p>
                      <p className="font-cinzel text-xl md:text-3xl text-theme-900 tracking-widest whitespace-nowrap">{WEDDING.ceremony.time}</p>
                    </div>
                  </div>
                  <p className="text-stone-600 text-[10px] md:text-xs tracking-[0.3em] uppercase leading-loose max-w-xl px-4">
                    Your presence will make our day even more special
                  </p>
                </motion.div>
              </div>
            </section>

            {/* Countdown */}
            <section className="py-20 md:py-28 flex flex-col items-center px-4 bg-[#f6f0e7]/85 md:bg-transparent">
              <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="flex flex-col items-center text-center gap-5">
                <Ornament />
                <h2 className={sectionTitle}>Counting Down</h2>
                <p className={sectionKicker}>To our special day</p>
              </motion.div>
              <CountdownTimer />
            </section>

            {/* Venues */}
            <section className="py-20 md:py-28 relative bg-[#f6f0e7]/85 md:bg-transparent">
              <div className="container mx-auto px-6 max-w-6xl">
                <div className="flex flex-col items-center text-center gap-5 mb-14 md:mb-20">
                  <Ornament />
                  <h2 className={sectionTitle}>The Venue</h2>
                </div>

                <div className="flex justify-center">
                  {[{ ...WEDDING.ceremony, Icon: Heart }].map(({ title, time, venue, city, mapQuery, Icon }, i) => (
                    <motion.div
                      key={title}
                      initial={{ opacity: 0, y: 30 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.15 }}
                      className="flex flex-col items-center text-center"
                    >
                      <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#fbf8f3] shadow-sm border border-theme-200 mb-5">
                        <Icon className="w-5 h-5 text-theme-600" />
                      </div>
                      <p className={`${sectionKicker} mb-3`}>{title}</p>
                      <h3 className="font-cinzel text-2xl md:text-3xl text-theme-900 tracking-widest uppercase leading-snug">{venue}</h3>
                      <p className="font-cinzel text-lg md:text-xl text-stone-600 tracking-[0.3em] uppercase mt-1">{city}</p>
                      <p className="mt-4 text-[10px] md:text-xs uppercase tracking-[0.3em] text-stone-600 font-bold">
                        {WEDDING.dayName}, {WEDDING.dayNumber} {WEDDING.monthName} {WEDDING.year} · {time}
                      </p>

                      <div className="relative w-full max-w-[380px] aspect-[4/5] mt-10 rounded-t-full rounded-b-[2rem] shadow-[0_30px_60px_-20px_rgba(94,71,51,0.35)] border-[10px] border-[#fbf8f3] bg-theme-100 overflow-hidden">
                        <iframe
                          title={`${venue} map`}
                          src={mapsEmbed(mapQuery)}
                          width="100%"
                          height="100%"
                          style={{ border: 0 }}
                          loading="lazy"
                          referrerPolicy="no-referrer-when-downgrade"
                          className="w-full h-full sepia-[0.25]"
                        />
                      </div>

                      <a
                        href={mapsLink(mapQuery)}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-8 inline-flex items-center justify-center gap-3 bg-theme-800 text-white px-10 py-4 rounded-full font-bold uppercase tracking-[0.2em] text-[10px] md:text-xs hover:bg-theme-900 transition-colors"
                      >
                        <MapPin className="w-4 h-4" />
                        Get Directions
                      </a>
                    </motion.div>
                  ))}
                </div>
              </div>
            </section>

            {/* RSVP */}
            <section className="py-20 md:py-28 bg-[#fbf8f3]/80 flex flex-col items-center px-4">
              <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="w-full max-w-2xl flex flex-col items-center text-center">
                <Ornament />
                <h2 className={`${sectionTitle} mt-5`}>RSVP</h2>
                <p className="text-stone-600 text-sm md:text-base leading-relaxed mt-6 mb-12 tracking-wide max-w-md">
                  {WEDDING.rsvp.note}.
                </p>

                <div className="w-full bg-[#fbf8f3] p-6 sm:p-10 rounded-[2rem] border border-theme-200 shadow-[0_25px_50px_-20px_rgba(94,71,51,0.3)]">
                  {rsvpStatus === "success" ? (
                    <div className="py-10 space-y-3">
                      <h3 className="font-playball text-4xl text-theme-800">Thank You!</h3>
                      <p className="text-stone-500 tracking-widest text-sm uppercase">Your response has been received.</p>
                    </div>
                  ) : (
                    <form className="space-y-7 text-left" onSubmit={handleRsvpSubmit}>
                      <div className="space-y-2">
                        <label className={labelClass}>Full Name</label>
                        <input
                          type="text"
                          required
                          value={rsvpData.fullName}
                          onChange={(e) => setRsvpData({ ...rsvpData, fullName: e.target.value })}
                          placeholder="Your name"
                          className={inputClass}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className={labelClass}>Response</label>
                        <select
                          value={rsvpData.attendance}
                          onChange={(e) => setRsvpData({ ...rsvpData, attendance: e.target.value })}
                          className={`${inputClass} cursor-pointer`}
                        >
                          <option value="Attending">Joyfully Attending</option>
                          <option value="Regretfully Decline">Regretfully Decline</option>
                        </select>
                      </div>
                      {rsvpData.attendance === "Attending" && (
                        <div className="space-y-2">
                          <label className={labelClass}>Guests</label>
                          <select
                            value={rsvpData.guests}
                            onChange={(e) => setRsvpData({ ...rsvpData, guests: e.target.value })}
                            className={`${inputClass} cursor-pointer`}
                          >
                            {["1", "2", "3", "4", "5"].map((n) => (
                              <option key={n} value={n}>
                                {n} {n === "1" ? "Guest" : "Guests"}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                      <div className="space-y-2">
                        <label className={labelClass}>Note (optional)</label>
                        <input
                          type="text"
                          value={rsvpData.message}
                          onChange={(e) => setRsvpData({ ...rsvpData, message: e.target.value })}
                          placeholder="A short note to the couple"
                          className={inputClass}
                        />
                      </div>
                      <div className="pt-4 flex flex-col items-center gap-3">
                        <button
                          disabled={rsvpStatus === "loading"}
                          className="bg-theme-800 text-white px-12 py-4 rounded-full font-bold uppercase tracking-[0.3em] text-[10px] md:text-xs hover:bg-theme-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {rsvpStatus === "loading" ? "Sending..." : "Send Response"}
                        </button>
                        {rsvpStatus === "error" && <p className="text-red-600 text-xs">Failed to submit. Please try again.</p>}
                      </div>
                    </form>
                  )}
                </div>
              </motion.div>
            </section>

            {/* Wishes – form only; submitted wishes are not shown on the site */}
            <section className="py-20 md:py-28 flex flex-col items-center px-4 bg-[#f6f0e7]/85 md:bg-transparent">
              <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="w-full max-w-2xl flex flex-col items-center text-center">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#fbf8f3] border border-theme-200 mb-6">
                  <Feather className="w-6 h-6 text-theme-600" />
                </div>
                <h2 className={sectionTitle}>Best Wishes</h2>
                <p className="text-stone-600 text-sm md:text-base leading-relaxed max-w-lg mt-6 mb-12 px-2">
                  Leave a message for {COUPLE}. Your wishes will be delivered privately to the couple.
                </p>

                <div className="w-full bg-[#fbf8f3]/95 p-6 sm:p-10 border border-theme-200 rounded-tr-[4rem] rounded-bl-[4rem] shadow-[0_25px_50px_-20px_rgba(94,71,51,0.3)]">
                  {wishStatus === "success" ? (
                    <div className="py-10 space-y-3">
                      <h3 className="font-playball text-4xl text-theme-800">Thank You!</h3>
                      <p className="text-stone-500 tracking-widest text-sm uppercase">Your wishes have been delivered to {COUPLE}.</p>
                    </div>
                  ) : (
                    <form className="space-y-7 text-left" onSubmit={handleWishSubmit}>
                      <div className="space-y-2">
                        <label className={labelClass}>Your Name</label>
                        <input
                          type="text"
                          required
                          value={wishData.name}
                          onChange={(e) => setWishData({ ...wishData, name: e.target.value })}
                          placeholder="Your name"
                          className={inputClass}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className={labelClass}>Your Message</label>
                        <textarea
                          rows={4}
                          required
                          value={wishData.message}
                          onChange={(e) => setWishData({ ...wishData, message: e.target.value })}
                          placeholder="Wishing you a lifetime of happiness..."
                          className={`${inputClass} resize-none`}
                        />
                      </div>
                      <div className="pt-4 flex flex-col items-center gap-3">
                        <button
                          disabled={wishStatus === "loading"}
                          className="bg-theme-800 text-white px-12 py-4 rounded-full font-bold uppercase tracking-[0.3em] text-[10px] md:text-xs hover:bg-theme-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {wishStatus === "loading" ? "Sending..." : "Send Wishes"}
                        </button>
                        {wishStatus === "error" && <p className="text-red-600 text-xs">Failed to submit. Please try again.</p>}
                      </div>
                    </form>
                  )}
                </div>

                <div className="mt-24 flex flex-col items-center gap-4">
                  <img src={IMG.monogram} alt="" aria-hidden="true" className="h-44 md:h-56 w-auto" draggable={false} />
                  <p className={sectionKicker}>With Love</p>
                  <h3 className="font-cinzel text-4xl md:text-6xl text-theme-900 tracking-[0.12em]">{COUPLE}</h3>
                </div>
              </motion.div>
            </section>

            <footer className="py-10 bg-theme-900 text-center space-y-2 px-4">
              <img src={IMG.monogram} alt="" aria-hidden="true" className="mx-auto h-16 w-auto mb-3 opacity-90" draggable={false} />
              <p className="text-[9px] md:text-[10px] uppercase tracking-[0.4em] text-theme-100 font-bold">
                © {WEDDING.year} {COUPLE}
              </p>
              <p className="text-[#D4AF37] text-xs mt-2 font-sans tracking-wider">
                Want a beautiful wedding website like this? Create yours with{" "}
                <a target="_blank" rel="noreferrer" className="text-white hover:text-[#D4AF37] underline" href="https://wa.me/94707819074">
                  invitemint
                </a>
              </p>
            </footer>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
