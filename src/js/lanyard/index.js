// a 750x1000 copy of src/assets/profile.jpg: the card shows it ~350px tall
import profileUrl from "../../assets/profile-badge.jpg?url";
import strapUrl from "../../assets/logo-band-ink.png?url";
import logoMarkUrl from "../../assets/logo-mark.png?url";
import { LANYARD_MOUNT, HERO } from "../dom.js";

// Whether to mount the live WebGL badge. Phones / narrow / no-WebGL get the
// static card instead. (Vendoring the libs locally means Brave desktop now
// passes this — the old esm.sh block is gone.) Probed once per load: main.js
// and initLanyard both ask, and each probe costs a WebGL context.
let use3D;
export function canUse3D() {
  if (use3D === undefined) use3D = probe3D();
  return use3D;
}

function probe3D() {
  if (typeof window === "undefined") return false;
  if (
    window.matchMedia &&
    (window.matchMedia("(pointer: coarse)").matches ||
      window.matchMedia("(max-width: 900px)").matches)
  ) {
    return false;
  }
  try {
    const c = document.createElement("canvas");
    const gl =
      window.WebGLRenderingContext &&
      (c.getContext("webgl2") || c.getContext("webgl") || c.getContext("experimental-webgl"));
    if (!gl) return false;
    const software = isSoftwareRenderer(gl);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return !software;
  } catch (e) {
    return false;
  }
}

// WebGL drawn on the CPU (no usable GPU): the physics + render loop then
// blocks the main thread for seconds, so those machines keep the static card.
const SOFTWARE_RENDERERS = /swiftshader|llvmpipe|softpipe|software|basic render/i;

function isSoftwareRenderer(gl) {
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const renderer = info
    ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL)
    : gl.getParameter(gl.RENDERER);
  return SOFTWARE_RENDERERS.test(String(renderer));
}

// Lazy-load + mount the 3D badge over the static one. Resolves true once the
// live badge is on screen, false if 3D isn't used or fails — the load
// choreography (M3) awaits this to fade the canvas in.
export function initLanyard({ onReady } = {}) {
  const mountEl = document.querySelector(LANYARD_MOUNT);
  const hero = document.querySelector(HERO);
  if (!mountEl || !canUse3D()) return Promise.resolve(false);

  return import("./LanyardBadge.js")
    .then(({ mount }) => {
      return new Promise((resolve) => {
        mount(mountEl, {
          image: profileUrl,
          strapImage: strapUrl,
          backLogo: logoMarkUrl,
          cardColor: "#15130f",
          clipColor: "#8a8a82",
          strapColor: "#15130f",
          onReady: () => {
            if (hero) hero.classList.add("is-3d");
            onReady && onReady();
            resolve(true);
          },
          // the drag hint shows on is-3d (CSS); is-live marks the intro turn's end
          onSpinDone: () => {
            if (hero) hero.classList.add("is-live");
          },
        });
      });
    })
    .catch((err) => {
      console.warn("lanyard 3D unavailable, keeping static badge:", err);
      return false;
    });
}
