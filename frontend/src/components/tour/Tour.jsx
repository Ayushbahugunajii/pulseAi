import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useLocation } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { usePulseStore } from "@/store/usePulseStore";
import { TOURS } from "@/lib/tours";
import Button from "@/components/ui/Button";
import { cx } from "@/lib/utils";

const PAD = 8; // breathing room around the highlighted element
const GAP = 14; // distance between highlight and tooltip
const EDGE = 12; // minimum distance from the screen edge

const clamp = (v, min, max) => Math.max(min, Math.min(v, max));

const toRect = (el) => {
  const r = el.getBoundingClientRect();
  return {
    top: r.top,
    left: r.left,
    width: r.width,
    height: r.height,
    right: r.right,
    bottom: r.bottom,
  };
};

const sameRect = (a, b) =>
  !!a &&
  !!b &&
  a.top === b.top &&
  a.left === b.left &&
  a.width === b.width &&
  a.height === b.height;

// Returns the element only if it exists AND is actually visible on screen.
const findTarget = (selector) => {
  const el = selector ? document.querySelector(selector) : null;
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return r.width === 0 && r.height === 0 ? null : el;
};

function computePos(rect, placement, tipW, tipH, vw, vh) {
  if (!rect) return { top: (vh - tipH) / 2, left: (vw - tipW) / 2 };

  const fits = {
    bottom: rect.bottom + PAD + GAP + tipH <= vh - EDGE,
    top: rect.top - PAD - GAP - tipH >= EDGE,
    right: rect.right + PAD + GAP + tipW <= vw - EDGE,
    left: rect.left - PAD - GAP - tipW >= EDGE,
  };
  const order = {
    bottom: ["bottom", "top", "right", "left"],
    top: ["top", "bottom", "right", "left"],
    right: ["right", "left", "bottom", "top"],
    left: ["left", "right", "bottom", "top"],
  }[placement || "bottom"];
  const side = order.find((s) => fits[s]) || placement || "bottom";

  let top;
  let left;
  if (side === "bottom") {
    top = rect.bottom + PAD + GAP;
    left = rect.left + rect.width / 2 - tipW / 2;
  } else if (side === "top") {
    top = rect.top - PAD - GAP - tipH;
    left = rect.left + rect.width / 2 - tipW / 2;
  } else if (side === "right") {
    left = rect.right + PAD + GAP;
    top = rect.top + rect.height / 2 - tipH / 2;
  } else {
    left = rect.left - PAD - GAP - tipW;
    top = rect.top + rect.height / 2 - tipH / 2;
  }
  return {
    top: clamp(top, EDGE, vh - tipH - EDGE),
    left: clamp(left, EDGE, vw - tipW - EDGE),
  };
}

function TourRun({ steps, onFinish }) {
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState(null);
  const [resolved, setResolved] = useState(false);
  const [shown, setShown] = useState(false);
  const [tipH, setTipH] = useState(190);
  const [vp, setVp] = useState({ w: window.innerWidth, h: window.innerHeight });

  const elRef = useRef(null);
  const tipRef = useRef(null);
  const dirRef = useRef(1);
  const doneRef = useRef(false);
  const finishRef = useRef(onFinish);
  finishRef.current = onFinish;

  const step = steps[index];
  const isLast = index === steps.length - 1;

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    finishRef.current();
  }, []);

  const go = (delta) => {
    const next = index + delta;
    if (next >= steps.length) {
      finish();
      return;
    }
    if (next < 0) return;
    dirRef.current = delta;
    setIndex(next);
  };

  // fade the whole overlay in on mount
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, []);

  // find the target for the current step (skips the step if it isn't on screen)
  useEffect(() => {
    let cancelled = false;
    let timer;
    let tries = 0;

    const resolve = () => {
      if (cancelled) return;
      if (!step.target) {
        elRef.current = null;
        setRect(null);
        setResolved(true);
        return;
      }
      const el = findTarget(step.target);
      if (el) {
        elRef.current = el;
        el.scrollIntoView({
          block: "center",
          inline: "center",
          behavior: "smooth",
        });
        setRect(toRect(el));
        setResolved(true);
      } else if (tries < 4) {
        tries += 1;
        timer = setTimeout(resolve, 100);
      } else {
        go(dirRef.current); // target missing: skip this step
      }
    };

    resolve();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [index]);

  // keep the spotlight glued to the element while the page scrolls / resizes
  useEffect(() => {
    const update = () => {
      setVp((v) =>
        v.w === window.innerWidth && v.h === window.innerHeight
          ? v
          : { w: window.innerWidth, h: window.innerHeight },
      );
      const el = elRef.current;
      if (el && document.contains(el)) {
        const next = toRect(el);
        setRect((prev) => (sameRect(prev, next) ? prev : next));
      }
    };
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    const interval = setInterval(update, 300);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
      clearInterval(interval);
    };
  }, []);

  // keyboard: Esc = skip, arrows = next/back
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") finish();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index]);

  // measure the tooltip so it can be positioned precisely
  useLayoutEffect(() => {
    const h = tipRef.current?.offsetHeight;
    if (h && h !== tipH) setTipH(h);
  });

  const tipW = Math.min(340, vp.w - EDGE * 2);
  const pos = computePos(rect, step.placement, tipW, tipH, vp.w, vp.h);
  const Icon = step.icon;

  // With no target, the spotlight shrinks to a point in the centre, so the dark
  // backdrop stays and the highlight appears to melt in and out between steps.
  const spot = rect
    ? {
        top: rect.top - PAD,
        left: rect.left - PAD,
        width: rect.width + PAD * 2,
        height: rect.height + PAD * 2,
        boxShadow: "0 0 0 9999px rgba(36,36,35,0.55)",
      }
    : {
        top: vp.h / 2,
        left: vp.w / 2,
        width: 0,
        height: 0,
        boxShadow: "0 0 0 9999px rgba(36,36,35,0.55)",
      };

  return (
    <div
      className={cx(
        "fixed inset-0 z-[100] transition-opacity duration-300",
        shown ? "opacity-100" : "opacity-0",
      )}
    >
      <div
        className={cx(
          "fixed pointer-events-none transition-all duration-300 ease-out",
          rect && "rounded-xl ring-2 ring-accent",
        )}
        style={spot}
      />

      {resolved && (
        <div
          ref={tipRef}
          role="dialog"
          aria-live="polite"
          className="fixed liquid-glass rounded-[20px] p-5 transition-[top,left] duration-300 ease-out text-textPrimary"
          style={{ top: pos.top, left: pos.left, width: tipW }}
        >
          <div key={index} className="animate-fade-in">
            {Icon && (
              <span className="w-10 h-10 rounded-[10px] bg-accentTint text-textPrimary flex items-center justify-center mb-3">
                <Icon size={18} />
              </span>
            )}
            <h3 className="text-[17px] leading-[22px] font-semibold">
              {step.title}
            </h3>
            <p className="text-[15px] leading-[20px] text-textSecondary mt-1.5">
              {step.body}
            </p>
          </div>

          <div className="flex items-center gap-1.5 mt-4">
            {steps.map((_, i) => (
              <span
                key={i}
                className={cx(
                  "h-1.5 rounded-full hig-transition",
                  i === index ? "w-5 bg-btnBg dark:bg-white" : "w-1.5 bg-nested",
                )}
              />
            ))}
          </div>

          <div className="flex items-center gap-2 mt-5">
            {!isLast && (
              <button
                type="button"
                onClick={finish}
                className="min-h-[44px] px-2 text-[13px] leading-[18px] font-medium text-textSecondary hover:text-textPrimary hig-transition cursor-pointer"
              >
                Skip tour
              </button>
            )}
            <div className="ml-auto flex items-center gap-2">
              {index > 0 && (
                <Button variant="primary" onClick={() => go(-1)}>
                  <ArrowLeft size={14} />
                  Back
                </Button>
              )}
              <Button onClick={() => go(1)}>
                {isLast ? "Finish" : index === 0 ? "Let's go" : "Next"}
                {isLast ? <Check size={14} /> : <ArrowRight size={14} />}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Mounted once inside AppLayout. Only shows a tour that belongs to the current page.
export default function Tour() {
  const tourActive = usePulseStore((s) => s.tourActive);
  const finishTour = usePulseStore((s) => s.finishTour);
  const { pathname } = useLocation();

  const tour = tourActive ? TOURS[tourActive] : null;
  if (!tour || !tour.path(pathname)) return null;

  return (
    <TourRun
      key={tourActive}
      steps={tour.steps}
      onFinish={() => finishTour(tourActive)}
    />
  );
}
