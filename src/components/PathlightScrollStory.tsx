import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowDown, ArrowRight, Loader2 } from "lucide-react";

const FRAME_COUNT = 150;
const FRAME_PATH = "/assets/book-journey/frame-";

interface PathlightScrollStoryProps {
  onExploreClick?: () => void;
  onCareersClick?: () => void;
  onScholarshipsClick?: () => void;
  onOpportunitiesClick?: () => void;
  onMyPathClick?: () => void;
}

const STORY_BEATS = [
  { title: "Find a path. Find a way in.", text: "A map, not a test. Start with what makes you curious.", link: "Explore your interests", section: "explore" },
  { title: "Your interests make a map.", text: "Skills, strengths, and experiences can point toward more than one kind of work.", link: "Meet the careers", section: "careers" },
  { title: "More than one future fits.", text: "Explore verified funding and real programmes at their official sources.", link: "Find scholarships", section: "scholarships" },
  { title: "Save a path. Take one next step.", text: "Keep useful paths and opportunities together in your own private map.", link: "Open My Path", section: "my-path" },
];

export default function PathlightScrollStory({
  onExploreClick,
  onCareersClick,
  onScholarshipsClick,
  onOpportunitiesClick,
  onMyPathClick,
}: PathlightScrollStoryProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cacheRef = useRef(new Map<number, HTMLImageElement>());
  const currentFrameRef = useRef(1);
  const drawRequestRef = useRef<number | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [activeBeat, setActiveBeat] = useState(0);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });

  const drawFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const frame = currentFrameRef.current;
    const cached = cacheRef.current;
    let image = cached.get(frame);
    if (!image?.complete || !image.naturalWidth) {
      let distance = Infinity;
      for (const [index, candidate] of cached) {
        if (candidate.complete && candidate.naturalWidth && Math.abs(index - frame) < distance) {
          image = candidate;
          distance = Math.abs(index - frame);
        }
      }
    }
    if (!image?.complete || !image.naturalWidth) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const pixelWidth = Math.round(bounds.width * dpr);
    const pixelHeight = Math.round(bounds.height * dpr);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    const context = canvas.getContext("2d");
    if (!context) return;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.fillStyle = "#101827";
    context.fillRect(0, 0, bounds.width, bounds.height);
    const scale = Math.max(bounds.width / image.naturalWidth, bounds.height / image.naturalHeight);
    const width = image.naturalWidth * scale;
    const height = image.naturalHeight * scale;
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.drawImage(image, (bounds.width - width) / 2, (bounds.height - height) / 2, width, height);
  }, []);

  const scheduleDraw = useCallback(() => {
    if (drawRequestRef.current !== null) return;
    drawRequestRef.current = requestAnimationFrame(() => {
      drawRequestRef.current = null;
      drawFrame();
    });
  }, [drawFrame]);

  const loadFrame = useCallback((index: number) => {
    if (index < 1 || index > FRAME_COUNT || cacheRef.current.has(index)) return;
    const image = new Image();
    cacheRef.current.set(index, image);
    image.onload = () => {
      if (index === 1 || index === currentFrameRef.current) setIsReady(true);
      scheduleDraw();
    };
    image.onerror = () => {
      if (index === 1) setHasError(true);
      cacheRef.current.delete(index);
    };
    image.src = `${FRAME_PATH}${String(index).padStart(3, "0")}.webp`;
  }, [scheduleDraw]);

  const showFrame = useCallback((index: number) => {
    const safeIndex = Math.max(1, Math.min(FRAME_COUNT, index));
    currentFrameRef.current = safeIndex;
    loadFrame(safeIndex);
    for (let offset = 1; offset <= 6; offset += 1) {
      loadFrame(safeIndex - offset);
      loadFrame(safeIndex + offset);
    }
    for (const key of cacheRef.current.keys()) {
      if (Math.abs(key - safeIndex) > 8) cacheRef.current.delete(key);
    }
    scheduleDraw();
  }, [loadFrame, scheduleDraw]);

  useEffect(() => {
    showFrame(reducedMotion ? Math.round(FRAME_COUNT * 0.5) : 1);
    window.addEventListener("resize", scheduleDraw);
    return () => {
      window.removeEventListener("resize", scheduleDraw);
      if (drawRequestRef.current !== null) cancelAnimationFrame(drawRequestRef.current);
    };
  }, [reducedMotion, scheduleDraw, showFrame]);

  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    if (reducedMotion) return;
    showFrame(Math.round(1 + Math.max(0, Math.min(1, progress)) * (FRAME_COUNT - 1)));
    const nextBeat = progress < 0.17 ? 0 : progress < 0.45 ? 1 : progress < 0.73 ? 2 : 3;
    setActiveBeat((current) => current === nextBeat ? current : nextBeat);
  });

  const line = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const actions = [onExploreClick, onCareersClick, onScholarshipsClick, onMyPathClick];
  const chapters = [
    ["Explore", onExploreClick], ["Careers", onCareersClick], ["Scholarships", onScholarshipsClick],
    ["Opportunities", onOpportunitiesClick], ["My Path", onMyPathClick],
  ] as const;
  const beat = STORY_BEATS[activeBeat];

  return (
    <section id="scroll-story" ref={sectionRef} aria-label="Pathlight camera journey" className={reducedMotion ? "relative min-h-[calc(100vh-72px)] w-full bg-[#101827]" : "relative h-[260vh] w-full bg-[#101827]"}>
      <div className={reducedMotion ? "relative min-h-[calc(100vh-72px)]" : "sticky top-0 h-screen min-h-[560px] w-full overflow-hidden"}>
        <canvas ref={canvasRef} role="img" aria-label="A scroll-driven journey from a closed book through an unfolding landscape toward a bright city." className="absolute inset-0 h-full w-full" />

        <nav aria-label="Journey chapters" className="absolute inset-x-0 top-20 z-20 px-4 sm:top-24 sm:px-8">
          <div className="journey-nav mx-auto flex max-w-7xl flex-wrap justify-center gap-2">
            {chapters.map(([label, action]) => (
              <button key={label} type="button" onClick={action} className="rounded-full border border-[#F4F5F7]/45 bg-[#101827]/25 px-3 py-2 text-xs font-medium text-[#F4F5F7] shadow-none backdrop-blur-none transition hover:bg-[#101827]/45 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7CCFD0] sm:px-4 sm:text-sm">
                {label}
              </button>
            ))}
          </div>
        </nav>

        {!isReady && !hasError && (
          <div role="status" aria-live="polite" className="absolute inset-0 z-20 grid place-items-center bg-[#101827] text-center text-[#F4F5F7]">
            <div><Loader2 className="mx-auto h-8 w-8 animate-spin text-[#F0B968]" aria-hidden="true" /><p className="mt-4 font-display text-xl">Opening the Pathlight journey</p></div>
          </div>
        )}
        {hasError && <div role="status" className="absolute inset-0 z-20 grid place-items-center bg-[#101827] px-6 text-center text-[#F4F5F7]"><p className="max-w-lg font-display text-2xl">The journey frames could not load.</p></div>}

        <div className="relative z-10 mx-auto flex h-full min-h-[560px] max-w-7xl flex-col justify-center px-6 pb-24 pt-32 sm:px-12 lg:px-20">
          {!reducedMotion ? (
            <motion.div key={beat.section} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.38, ease: "easeOut" }} className="journey-copy max-w-2xl p-2 sm:p-4">
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#F4F5F7]">Pathlight · Education &amp; Opportunity</p>
              {activeBeat === 0 ? <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.04] text-[#F4F5F7] drop-shadow sm:text-6xl lg:text-7xl">{beat.title}</h1> : <h2 className="mt-5 font-display text-4xl font-semibold leading-[1.04] text-[#F4F5F7] drop-shadow sm:text-6xl lg:text-7xl">{beat.title}</h2>}
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#F4F5F7] sm:text-lg">{beat.text}</p>
              {activeBeat === 0 && <p className="mt-3 font-display text-xl italic text-[#F4F5F7]">A map, not a test.</p>}
              <button type="button" onClick={actions[activeBeat]} className="mt-7 inline-flex min-h-12 items-center gap-3 rounded-full bg-[#F0B968] px-6 py-3 text-sm font-semibold text-[#101827] shadow-lg transition hover:-translate-y-0.5 hover:bg-[#D9A04E] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7CCFD0]">
                {beat.link}<ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              {activeBeat === 0 && <a href="/explore" className="ml-4 inline-flex items-center gap-2 text-sm font-medium text-[#F4F5F7] underline decoration-[#F4F5F7]/70 underline-offset-4 hover:decoration-[#F4F5F7]">See how it works</a>}
            </motion.div>
          ) : (
            <div className="max-w-3xl py-12 text-[#F4F5F7]">
              <p className="font-mono text-xs uppercase tracking-[0.22em]">Pathlight · Education &amp; Opportunity</p>
              <h1 className="mt-5 font-display text-4xl font-semibold leading-tight sm:text-6xl">Find a path. Find a way in.</h1>
              <p className="mt-4 max-w-xl text-lg">Scroll animation is paused because reduced motion is enabled. Use the chapter links above to explore at your own pace.</p>
            </div>
          )}
        </div>

        {!reducedMotion && isReady && <div className="journey-hint pointer-events-none absolute inset-x-0 bottom-0 z-10 p-6 sm:px-12 lg:px-20">
          <div className="mx-auto flex max-w-7xl items-center justify-between text-xs font-medium text-[#F4F5F7]"><span className="font-mono uppercase tracking-[0.18em]">Scroll to explore</span><a href="/explore" className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-[#F4F5F7]/45 bg-[#101827]/25 px-4 py-2 hover:bg-[#101827]/45">Begin with your interests <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" /></a></div>
          <div aria-hidden="true" className="mx-auto mt-4 h-px max-w-7xl bg-[#F4F5F7]/35"><motion.div style={{ scaleX: line, transformOrigin: "0% 50%" }} className="h-full bg-[#7CCFD0]" /></div>
        </div>}
      </div>
    </section>
  );
}


