// Editorial × Spec — page wiring.
// Motion: one cover entrance, then two authored moments, each in its own
// section: the spec sheet resolving (About) and the word that grows (How I work).
// Reduced motion and phones get the resolved, final states as stills.
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { SplitText } from "gsap/SplitText";
import { SIGNATURE_EASE, SCRUB_EASE, ENTRANCE } from "./animations/motion-tokens.js";
import { canUse3D, initLanyard } from "./lanyard/index.js";

gsap.registerPlugin(ScrollTrigger, ScrollSmoother, SplitText);

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---- 3D press pass: mounts once the cover has entered (it costs ~1s of GPU
// work that would otherwise hold back the headline's first paint) ----------
let resolveCoverShown;
const coverShown = new Promise((resolve) => {
  resolveCoverShown = resolve;
  setTimeout(resolve, 3000);
});
if (!reduceMotion && canUse3D()) coverShown.then(() => initLanyard({}));

initLightbox();
initMast();

// The cover entrance plays once per page load: a breakpoint crossing re-runs
// the matchMedia callback, and the cover must not hide and re-enter on a resize.
// (Declared before mm.add, which calls coverEntrance synchronously.)
let coverEntered = false;

// Layout breakpoints the motion depends on. CSS media queries cannot read
// variables, so editorial.css repeats them; each matching @media block there
// names this table. Keep the two in step.
//   desktop: the stance pins (CSS phone layout is max-width: 720px)
//   wide:    the sheet pins where its two columns fit (CSS stacks it at max-width: 900px)
const BREAKPOINTS = { desktop: "(min-width: 721px)", wide: "(min-width: 901px)" };

// The sheet's revisions, in order: each holds until its progress mark.
// (Declared before mm.add, which reaches setRev synchronously.)
const REVISIONS = [
  { until: 0.3, rev: "A", note: "Sketched", issued: false },
  { until: 0.92, rev: "B", note: "Dimensioned", issued: false },
  { until: Infinity, rev: "C", note: "Issued", issued: true },
];


const mm = gsap.matchMedia();
mm.add(
  {
    motion: "(prefers-reduced-motion: no-preference)",
    desktop: BREAKPOINTS.desktop,
    wide: BREAKPOINTS.wide,
  },
  (ctx) => {
    const { motion, desktop, wide } = ctx.conditions;
    if (!motion) {
      showAll();
      resolveCoverShown();
      return;
    }
    // CSS smooth scroll must be off before the smoother exists: ScrollTrigger
    // records it when it first sees the scroller and puts it back after every
    // refresh, which turns ScrollSmoother's instant jumps (its keyboard-focus
    // centring) into a long native glide that leaves focus off screen.
    document.documentElement.style.scrollBehavior = "auto";
    const smoother = ScrollSmoother.create({
      wrapper: "#smooth-wrapper",
      content: "#smooth-content",
      smooth: 0.9,
      smoothTouch: false,
    });
    // only now does the motion layer own the reveals: if setup above threw,
    // the head script's failsafe still uncovers the page
    window.__cancelRevealFallback && window.__cancelRevealFallback();
    const onAnchor = (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a || a.getAttribute("href").length < 2) return;
      const el = document.querySelector(a.getAttribute("href"));
      if (!el) return;
      e.preventDefault();
      smoother.scrollTo(el, true, "top top");
    };
    document.addEventListener("click", onAnchor);

    coverEntrance();
    if (wide) specScrub();
    else showSpecResolved();
    if (desktop) stanceScrub(ctx);

    return () => {
      document.removeEventListener("click", onAnchor);
      document.documentElement.style.scrollBehavior = "";
    };
  }
);

// ---------------------------------------------------------------------------
function showAll() {
  window.__cancelRevealFallback && window.__cancelRevealFallback();
  gsap.set("[data-enter], [data-enter-lines]", { opacity: 1 });
  showSpecResolved();
}

function showSpecResolved() {
  const spec = document.querySelector("[data-spec]");
  if (!spec) return;
  spec.style.setProperty("--p", 1);
  spec.querySelectorAll("[data-req]").forEach((r) => r.style.setProperty("--t", 1));
  setRev(spec, 1);
}

function coverEntrance() {
  if (coverEntered) return;
  coverEntered = true;
  const title = document.querySelector("[data-enter-lines]");
  const rest = gsap.utils.toArray("[data-enter]");
  document.fonts.ready.then(() => {
    // built only once its tweens exist: an empty timeline completes on its
    // first tick, which would mount the 3D pass before the headline lands
    const tl = gsap.timeline({ defaults: { ease: SIGNATURE_EASE }, onComplete: resolveCoverShown });
    const split = SplitText.create(title, { type: "lines", mask: "lines", linesClass: "cover__line" });
    gsap.set(title, { opacity: 1 });
    tl.from(split.lines, { yPercent: 105, duration: ENTRANCE.lines, stagger: ENTRANCE.linesStagger })
      .fromTo(rest, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: ENTRANCE.rest, stagger: ENTRANCE.restStagger, clearProps: "transform" }, ENTRANCE.overlap);
  });
}

// About: the sketch resolves into a dimensioned drawing; each vague
// requirement is struck through and pinned down to its fact.
function specScrub() {
  const spec = document.querySelector("[data-spec]");
  const stage = spec?.querySelector("[data-spec-stage]");
  if (!spec || !stage) return;
  const reqs = gsap.utils.toArray(spec.querySelectorAll("[data-req]"));
  const ease = gsap.parseEase(SCRUB_EASE);
  const apply = (raw) => {
    const p = ease(raw);
    spec.style.setProperty("--p", p.toFixed(4));
    reqs.forEach((r, i) => {
      const t = gsap.utils.clamp(0, 1, (raw - 0.08 - i * 0.2) / 0.22);
      r.style.setProperty("--t", t.toFixed(4));
    });
    setRev(spec, raw);
  };
  apply(0);
  ScrollTrigger.create({
    trigger: stage,
    start: "top top",
    end: "+=160%",
    pin: true,
    scrub: 0.6,
    onUpdate: (self) => apply(self.progress),
  });
}

function setRev(spec, p) {
  const rev = spec.querySelector("[data-rev]");
  const note = spec.querySelector("[data-rev-note]");
  if (!rev || !note) return;
  const current = REVISIONS.find((r) => p < r.until);
  if (rev.textContent !== current.rev) {
    rev.textContent = current.rev;
    note.textContent = current.note;
    spec.dataset.issued = current.issued; // CSS fills the revision triangle
  }
}

// Approach: "It magnifies them." The word starts at the size of the sentence
// and grows to the full measure, the thing it names. FLIP between the inline
// ghost line and the final composition, scrubbed by scroll.
function stanceScrub(ctx) {
  const stage = document.querySelector("[data-stance-stage]");
  if (!stage) return;
  const word = stage.querySelector("[data-word]");
  const them = stage.querySelector("[data-them]");
  const it = stage.querySelector("[data-it]");
  const ghost = stage.querySelector("[data-ghost]");
  const gWord = ghost.querySelector("[data-ghost-word]");
  const gThem = ghost.querySelector("[data-ghost-them]");

  // where the word and "them." sit in the ghost line, relative to their final boxes
  const measure = () => {
    gsap.set([word, them], { clearProps: "transform" });
    const s = stage.getBoundingClientRect();
    const itR = it.getBoundingClientRect();
    ghost.style.left = `${itR.left - s.left}px`;
    ghost.style.top = `${itR.top - s.top}px`;
    const w = word.getBoundingClientRect();
    const gw = gWord.getBoundingClientRect();
    const t = them.getBoundingClientRect();
    const gt = gThem.getBoundingClientRect();
    // width carries the size; the word scales about its own baseline, which
    // the ghost line shares ("It" never moves), so only x changes
    const scale = gw.width / w.width;
    const baseY = stage.querySelector("[data-base]").getBoundingClientRect().top;
    word.style.transformOrigin = `0 ${baseY - w.top}px`;
    return {
      word: { x: gw.left - w.left, y: 0, scale },
      them: { x: gt.left - t.left, y: gt.top - t.top },
    };
  };

  // ctx.add keeps this async-built pin inside the matchMedia context, so
  // leaving the desktop query reverts it instead of leaving a dead pin
  document.fonts.ready.then(() => ctx.add(() => {
    let m = measure();
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: stage,
        start: "top top",
        end: "+=140%",
        pin: true,
        scrub: 0.7,
        invalidateOnRefresh: true,
        onRefreshInit: () => (m = measure()),
        // promote the word to its own layer only while it scrubs
        onToggle: (self) => (word.style.willChange = self.isActive ? "transform" : ""),
      },
      defaults: { ease: SCRUB_EASE },
    });
    tl.fromTo(word, { x: () => m.word.x, y: () => m.word.y, scale: () => m.word.scale }, { x: 0, y: 0, scale: 1, duration: 1 }, 0.12)
      .fromTo(them, { x: () => m.them.x, y: () => m.them.y }, { x: 0, y: 0, duration: 1 }, 0.12)
      .to({}, { duration: 0.25 }); // hold the full word before the pin releases
  }));
}

// ---------------------------------------------------------------------------
// Masthead: hairline once off the cover; inverts over the ink spreads.
function initMast() {
  const mast = document.querySelector("[data-mast]");
  if (!mast) return;
  const darks = [...document.querySelectorAll(".stance, .principles, .close, .colophon")];
  const content = document.querySelector("#smooth-content");
  // runs on the GSAP tick so it follows the smoothed (not native) scroll, but
  // only measures when the scroll, the smoothing transform or the size moved
  let last = "";
  const probe = () => {
    const key = `${window.scrollY}|${content?.style.transform}|${window.innerWidth}x${window.innerHeight}`;
    if (key === last) return;
    last = key;
    const y = mast.offsetHeight / 2;
    const over = darks.some((d) => {
      const r = d.getBoundingClientRect();
      return r.top <= y && r.bottom > y;
    });
    mast.classList.toggle("is-dark", over);
    mast.classList.toggle("is-scrolled", window.scrollY > 24);
  };
  gsap.ticker.add(probe);
}

// Talks photos open in a native <dialog>.
function initLightbox() {
  const dialog = document.querySelector("[data-lightbox-dialog]");
  if (!dialog) return;
  // the <img> is added by script and gets its src on open, so the markup never ships an empty src
  const img = document.createElement("img");
  img.className = "lightbox__img";
  // the photo fades in once decoded instead of popping in after the dialog
  img.addEventListener("load", () => img.classList.add("is-loaded"));
  const error = document.createElement("p");
  error.className = "lightbox__error";
  error.hidden = true;
  img.addEventListener("error", () => {
    img.hidden = true;
    error.textContent = `This photo didn't load (${img.getAttribute("src")}). Close it and try again, or check your connection.`;
    error.hidden = false;
  });
  dialog.append(img, error);
  document.querySelectorAll("[data-lightbox]").forEach((btn) => {
    btn.addEventListener("click", () => {
      img.classList.remove("is-loaded");
      img.hidden = false;
      error.hidden = true;
      img.src = btn.dataset.lightbox;
      img.alt = btn.getAttribute("aria-label").replace(/^Enlarge photo: /, "");
      dialog.showModal();
    });
  });
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });
}
