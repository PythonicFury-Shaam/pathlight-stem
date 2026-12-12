import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from "motion/react";
import { ArrowDown, ArrowRight, Loader2 } from "lucide-react";

const FRAME_COUNT = 150;
const INITIAL_BUFFER_FRAMES = 28;
const FRAME_PATH = "/assets/book-journey/frame-";
const MAX_CONCURRENT_FETCHES = 16;
const MAX_CONCURRENT_DECODES = 3;

interface PathlightScrollStoryProps {
  onExploreClick?: () => void;
  onCareersClick?: () => void;
  onScholarshipsClick?: () => void;
  onOpportunitiesClick?: () => void;
  onMyPathClick?: () => void;
}

const STORY_BEATS = [
  {
    title: "Your future belongs in STEM.",
    text: "Pathlight helps girls explore STEM careers, discover women’s stories and girls-focused opportunities, and choose a practical next step.",
    link: "Explore STEM pathways for girls",
    section: "explore",
  },
  { title: "Your interests make a map.", text: "Skills, strengths, and experiences can point toward more than one kind of work.", link: "Meet the careers", section: "careers" },
  { title: "More than one future fits.", text: "Explore verified funding and real programmes at their official sources.", link: "Find scholarships", section: "scholarships" },
  { title: "Save a path. Take one next step.", text: "Keep useful paths and opportunities together in your own private map.", link: "Open My Path", section: "my-path" },
];

function buildSequentialOrder(): number[] {
  return Array.from({ length: FRAME_COUNT }, (_, idx) => idx + 1);
}

export default function PathlightScrollStory({
  onExploreClick,
  onCareersClick,
  onScholarshipsClick,
  onOpportunitiesClick,
  onMyPathClick,
}: PathlightScrollStoryProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);
  const cacheRef = useRef(new Map<number, HTMLImageElement>());
  const fetchingSetRef = useRef(new Set<number>());
  const fetchQueueRef = useRef<number[]>(buildSequentialOrder());
  const decodeQueueRef = useRef<{ index: number; image: HTMLImageElement }[]>([]);
  const activeDecodesRef = useRef(0);
  const exactFrameRef = useRef(1);
  const lastDrawnKeyRef = useRef<string>("");
  const drawRequestRef = useRef<number | null>(null);
  const sizeRef = useRef({ width: 0, height: 0, dpr: 1 });
  const unmountedRef = useRef(false);
  const isReadyRef = useRef(false);

  const [isReady, setIsReady] = useState(false);
  const [loadPercent, setLoadPercent] = useState(0);
  const [hasError, setHasError] = useState(false);
  const [activeBeat, setActiveBeat] = useState(0);
  const reducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 26,
    mass: 0.45,
    restDelta: 0.0002,
  });

  const findNearestReady = useCallback((targetIndex: number): { index: number; image: HTMLImageElement } | null => {
    const cached = cacheRef.current;
    const direct = cached.get(targetIndex);
    if (direct?.complete && direct.naturalWidth) {
      return { index: targetIndex, image: direct };
    }

    let bestIndex = -1;
    let bestImage: HTMLImageElement | null = null;
    let bestDistance = Infinity;
    for (const [index, candidate] of cached) {
      if (candidate.complete && candidate.naturalWidth) {
        const distance = Math.abs(index - targetIndex);
        if (distance < bestDistance) {
          bestDistance = distance;
          bestIndex = index;
          bestImage = candidate;
        }
      }
    }
    return bestImage ? { index: bestIndex, image: bestImage } : null;
  }, []);

  const drawFrame = useCallback((force = false) => {
    const canvas = canvasRef.current;
    const { width, height, dpr } = sizeRef.current;
    if (!canvas || !width || !height) return;

    const targetIndex = Math.max(1, Math.min(FRAME_COUNT, Math.round(exactFrameRef.current)));
    const entry = findNearestReady(targetIndex);
    if (!entry) return;

    const drawKey = `${entry.index}:${width}x${height}@${dpr}`;
    if (!force && lastDrawnKeyRef.current === drawKey) return;

    let context = contextRef.current;
    if (!context) {
      context = canvas.getContext("2d", { alpha: false });
      contextRef.current = context;
    }
    if (!context) return;

    const pixelWidth = Math.round(width * dpr);
    const pixelHeight = Math.round(height * dpr);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }

    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";

    const img = entry.image;
    const scale = Math.max(width / img.naturalWidth, height / img.naturalHeight);
    const drawWidth = img.naturalWidth * scale;
    const drawHeight = img.naturalHeight * scale;
    context.drawImage(img, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight);
    lastDrawnKeyRef.current = drawKey;
  }, [findNearestReady]);

  const scheduleDraw = useCallback((force = false) => {
    if (force) lastDrawnKeyRef.current = "";
    if (drawRequestRef.current !== null) return;
    drawRequestRef.current = requestAnimationFrame(() => {
      drawRequestRef.current = null;
      drawFrame(force);
    });
  }, [drawFrame]);

  const checkReadyProgress = useCallback(() => {
    const count = cacheRef.current.size;
    setLoadPercent(Math.round((count / FRAME_COUNT) * 100));

    if (!isReadyRef.current) {
      if (reducedMotion) {
        const mid = Math.round(FRAME_COUNT * 0.5);
        if (cacheRef.current.has(mid)) {
          isReadyRef.current = true;
          setIsReady(true);
          scheduleDraw(true);
        }
      } else {
        const initialReady = count >= INITIAL_BUFFER_FRAMES && cacheRef.current.has(1);
        if (initialReady) {
          isReadyRef.current = true;
          setIsReady(true);
          scheduleDraw(true);
        }
      }
    }
  }, [reducedMotion, scheduleDraw]);

  const pumpDecodeQueue = useCallback(() => {
    if (unmountedRef.current) return;

    while (activeDecodesRef.current < MAX_CONCURRENT_DECODES && decodeQueueRef.current.length > 0) {
      const item = decodeQueueRef.current.shift()!;
      if (cacheRef.current.has(item.index)) continue;

      activeDecodesRef.current += 1;
      const done = () => {
        activeDecodesRef.current = Math.max(0, activeDecodesRef.current - 1);
        if (unmountedRef.current) return;
        cacheRef.current.set(item.index, item.image);
        checkReadyProgress();
        if (Math.abs(item.index - exactFrameRef.current) <= 1) {
          scheduleDraw(true);
        }
        pumpDecodeQueue();
      };

      if (typeof item.image.decode === "function") {
        item.image.decode().then(done).catch(done);
      } else {
        done();
      }
    }
  }, [checkReadyProgress, scheduleDraw]);

  const pumpFetchQueue = useCallback(() => {
    if (unmountedRef.current) return;

    while (fetchingSetRef.current.size < MAX_CONCURRENT_FETCHES && fetchQueueRef.current.length > 0) {
      const index = fetchQueueRef.current.shift()!;
      if (cacheRef.current.has(index) || fetchingSetRef.current.has(index)) continue;

      fetchingSetRef.current.add(index);
      const image = new Image();
      image.decoding = "async";
      image.src = `${FRAME_PATH}${String(index).padStart(3, "0")}.webp`;

      image.onload = () => {
        fetchingSetRef.current.delete(index);
        if (unmountedRef.current) return;
        if (Math.abs(index - exactFrameRef.current) <= 4) {
          decodeQueueRef.current.unshift({ index, image });
        } else {
          decodeQueueRef.current.push({ index, image });
        }
        pumpDecodeQueue();
        pumpFetchQueue();
      };

      image.onerror = () => {
        fetchingSetRef.current.delete(index);
        if (index === 1 && !unmountedRef.current) setHasError(true);
        pumpFetchQueue();
      };
    }
  }, [pumpDecodeQueue]);

  const prioritizeWindow = useCallback((centerIndex: number) => {
    const priorityFrames: number[] = [];
    const safeCenter = Math.max(1, Math.min(FRAME_COUNT, Math.round(centerIndex)));
    for (let offset = 0; offset <= 24; offset += 1) {
      const forward = safeCenter + offset;
      const backward = safeCenter - offset;
      if (forward <= FRAME_COUNT && !cacheRef.current.has(forward) && !fetchingSetRef.current.has(forward)) {
        priorityFrames.push(forward);
      }
      if (offset > 0 && backward >= 1 && !cacheRef.current.has(backward) && !fetchingSetRef.current.has(backward)) {
        priorityFrames.push(backward);
      }
    }
    if (priorityFrames.length > 0) {
      const prioritySet = new Set(priorityFrames);
      fetchQueueRef.current = [...priorityFrames, ...fetchQueueRef.current.filter((item) => !prioritySet.has(item))];
      pumpFetchQueue();
    }
  }, [pumpFetchQueue]);

  useEffect(() => {
    unmountedRef.current = false;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const updateSize = () => {
      const bounds = canvas.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      sizeRef.current = {
        width: bounds.width,
        height: bounds.height,
        dpr: Math.min(window.devicePixelRatio || 1, 1.5),
      };
      scheduleDraw(true);
    };

    updateSize();
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(updateSize) : null;
    observer?.observe(canvas);
    window.addEventListener("resize", updateSize);

    const startFrame = reducedMotion ? Math.round(FRAME_COUNT * 0.5) : 1;
    exactFrameRef.current = startFrame;
    prioritizeWindow(startFrame);
    pumpFetchQueue();

    return () => {
      unmountedRef.current = true;
      observer?.disconnect();
      window.removeEventListener("resize", updateSize);
      if (drawRequestRef.current !== null) {
        cancelAnimationFrame(drawRequestRef.current);
        drawRequestRef.current = null;
      }
    };
  }, [prioritizeWindow, pumpFetchQueue, reducedMotion, scheduleDraw]);

  useMotionValueEvent(smoothProgress, "change", (progress) => {
    if (reducedMotion) return;
    const clamped = Math.max(0, Math.min(1, progress));
    const exact = 1 + clamped * (FRAME_COUNT - 1);
    exactFrameRef.current = exact;
    prioritizeWindow(exact);
    drawFrame();
  });

  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    if (reducedMotion) return;
    const nextBeat = progress < 0.17 ? 0 : progress < 0.45 ? 1 : progress < 0.73 ? 2 : 3;
    setActiveBeat((current) => (current === nextBeat ? current : nextBeat));
  });

  const actions = [onExploreClick, onCareersClick, onScholarshipsClick, onMyPathClick];
  const chapters = [
    ["Explore", onExploreClick], ["Careers", onCareersClick], ["Scholarships", onScholarshipsClick],
    ["Opportunities", onOpportunitiesClick], ["My Path", onMyPathClick],
  ] as const;
  const beat = STORY_BEATS[activeBeat];

  return (
    <section id="scroll-story" ref={sectionRef} aria-label="Pathlight camera journey" className={reducedMotion ? "relative min-h-[calc(100vh-72px)] w-full bg-[#101827]" : "relative h-[320vh] w-full bg-[#101827]"}>
      <div className={reducedMotion ? "relative min-h-[calc(100vh-72px)]" : "sticky top-0 h-screen min-h-[560px] w-full overflow-hidden"}>
        <canvas ref={canvasRef} role="img" aria-label="A scroll-driven journey from a closed book through an unfolding landscape toward a bright city." className="absolute inset-0 h-full w-full will-change-transform" />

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
            <div className="w-64">
              <Loader2 className="mx-auto h-8 w-8 animate-spin text-[#F0B968]" aria-hidden="true" />
              <p className="mt-4 font-display text-xl">Opening the Pathlight journey</p>
              <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-[#34445A]">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: Math.min(1, loadPercent / ((INITIAL_BUFFER_FRAMES / FRAME_COUNT) * 100)) }}
                  transition={{ duration: 0.15, ease: "easeOut" }}
                  style={{ transformOrigin: "0% 50%" }}
                  className="h-full w-full bg-[#F0B968]"
                />
              </div>
            </div>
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
              <h1 className="mt-5 font-display text-4xl font-semibold leading-tight sm:text-6xl">Your future belongs in STEM.</h1>
              <p className="mt-4 max-w-xl text-lg">Scroll animation is paused because reduced motion is enabled. Use the chapter links above to explore at your own pace.</p>
            </div>
          )}
        </div>

        {!reducedMotion && isReady && <div className="journey-hint pointer-events-none absolute inset-x-0 bottom-0 z-10 p-6 sm:px-12 lg:px-20">
          <div className="mx-auto flex max-w-7xl items-center justify-between text-xs font-medium text-[#F4F5F7]">
            <span className="font-mono uppercase tracking-[0.18em]">
              Scroll to explore{loadPercent < 100 ? ` · ${loadPercent}%` : ""}
            </span>
            <a href="/explore" className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-[#F4F5F7]/45 bg-[#101827]/25 px-4 py-2 hover:bg-[#101827]/45">Begin with your interests <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" /></a>
          </div>
          <div aria-hidden="true" className="mx-auto mt-4 h-px max-w-7xl bg-[#F4F5F7]/35"><motion.div style={{ scaleX: smoothProgress, transformOrigin: "0% 50%" }} className="h-full bg-[#7CCFD0]" /></div>
        </div>}
      </div>
    </section>
  );
}
