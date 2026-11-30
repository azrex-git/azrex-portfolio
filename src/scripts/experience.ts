import type { LaptopScene } from './laptop-scene';
import { screenMatrix, type ScreenFrame } from './screen-projection';

/** One React mount owns one controller; disposal also cancels async scene startup. */
export function mountExperience(): () => void {
const lifetime = new AbortController();
const listenerOptions = { signal: lifetime.signal };
let disposed = false;
const root = document.documentElement;
const intro = document.querySelector<HTMLElement>('.intro')!;
const container = document.querySelector<HTMLElement>('#laptop-scene')!;
const copy = document.querySelector<HTMLElement>('.hero-copy')!;
const hero = document.querySelector<HTMLElement>('#hero')!;
const heroSurface = hero.querySelector<HTMLElement>('.hero-surface')!;
// Keep WebGL and its live HTML screen in the same compositor scroll layer.
const screenHost = document.createElement('div');
screenHost.className = 'screen-content profile-hero';
container.parentElement!.append(screenHost);
const toggle = document.querySelector<HTMLButtonElement>('#effects-toggle')!;
const note = document.querySelector<HTMLElement>('#render-note')!;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let scene: LaptopScene | undefined;
let pendingScene: AbortController | undefined;
let switching = false;
let cleanupAnimation: (() => void) | undefined;
let generation = 0;
let failed = false;
let wanted = root.dataset.effects !== 'off';

function isEnabled() { return !disposed && wanted && !reducedMotion.matches && !failed; }
function reset(disposeScene = true) {
  generation++;
  pendingScene?.abort(); pendingScene = undefined;
  cleanupAnimation?.(); cleanupAnimation = undefined;
  scene?.setActive(false);
  if (disposeScene) { scene?.dispose(); scene = undefined; }
  root.classList.remove('scene-ready', 'screen-projected');
  root.style.removeProperty('--screen-height');
  hero.append(heroSurface);
  heroSurface.style.cssText = '';
  heroSurface.inert = false;
  copy.style.cssText = '';
  copy.inert = false;
  hero.style.opacity = '';
  hero.inert = false;
  container.style.opacity = '';
  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach(card => { card.style.transform = ''; });
}
function updateToggle() {
  const enabled = isEnabled();
  toggle.hidden = false;
  toggle.setAttribute('aria-pressed', String(enabled));
  toggle.setAttribute('aria-label', enabled ? 'Turn off 3D effects' : 'Turn on 3D effects');
  toggle.querySelector('span')!.textContent = enabled ? '3D on' : '3D off';
  toggle.disabled = reducedMotion.matches || switching;
  toggle.setAttribute('aria-busy', String(switching));
  toggle.title = reducedMotion.matches ? 'Your device prefers reduced motion' : 'Toggle the 3D workspace';
  root.classList.toggle('experience-static', !enabled);
  document.querySelectorAll<HTMLAnchorElement>('[data-home]').forEach(link => { link.href = enabled ? '#top' : '#hero'; });
}
function fallback(error?: unknown) {
  failed = true; reset(); updateToggle();
  note.hidden = false;
  if (error) console.warn('3D workspace unavailable; showing the lightweight portfolio.', error);
}
function presentProgress(p: number) {
  const current = generation;
  scene?.setProgress(p);
  if (current !== generation || !isEnabled()) return;
  copy.style.opacity = String(Math.max(0, 1 - p * 4));
  copy.inert = p > 0.25;
  copy.style.transform = `translateY(${-p * 65}px)`;
  // Both the scene and hero remain opaque. The camera supplies the projection.
}
function projectHero(frame: ScreenFrame) {
  const { width, height, viewportHeight, expansion, corners, progress } = frame;
  const stageHeight = `${viewportHeight}px`;
  if (root.style.getPropertyValue('--screen-height') !== stageHeight) {
    root.style.setProperty('--screen-height', stageHeight);
  }
  heroSurface.style.setProperty('--screen-expand', String(expansion));
  if (heroSurface.style.width !== `${width}px` || heroSurface.style.height !== `${height}px`) {
    heroSurface.style.width = `${width}px`;
    heroSurface.style.height = `${height}px`;
  }
  // No viewport/flow-box subtraction: the sticky parent scrolls both surfaces
  // together, including Safari's asynchronous touch scrolling.
  heroSurface.style.transform = screenMatrix(width, height, corners);
  heroSurface.inert = progress < .999;
  root.classList.add('screen-projected');
}
function syncPresentation() {
  if (!isEnabled()) return;
  const rect = intro.getBoundingClientRect();
  presentProgress(Math.max(0, Math.min(1, -rect.top / Math.max(1, intro.offsetHeight - container.clientHeight))));
}
async function start() {
  if (disposed) return;
  reset(false); updateToggle(); note.hidden = true;
  if (!isEnabled()) return;
  screenHost.append(heroSurface);
  heroSurface.inert = true;
  syncPresentation();
  const current = generation;
  const controller = new AbortController();
  pendingScene = controller;
  let cancelStartup: (() => void) | undefined;
  const cancelled = new Promise<never>((_, reject) => {
    cancelStartup = () => reject(controller.signal.reason);
    controller.signal.addEventListener('abort', cancelStartup, { once: true });
  });
  const deadline = window.setTimeout(() => {
    controller.abort(new Error('The 3D workspace took too long to load.'));
  }, 20000);
  try {
    const [{ createLaptopScene }, { gsap }, { ScrollTrigger }] = await Promise.race([Promise.all([
      import('./laptop-scene'), import('gsap'), import('gsap/ScrollTrigger'),
    ]), cancelled]);
    if (current !== generation || !isEnabled()) return;
    gsap.registerPlugin(ScrollTrigger);
    const loading = scene ? Promise.resolve(scene) : createLaptopScene(container, {
      onScreenFrame: frame => {
        if (!controller.signal.aborted && !disposed && isEnabled()) projectHero(frame);
      },
      signal: controller.signal,
      onError: (error) => { if (!controller.signal.aborted && !disposed) fallback(error); },
    }).then(created => {
      // Decoding/compilation may finish after cancellation; never retain that scene.
      if (controller.signal.aborted || current !== generation || !isEnabled()) created.dispose();
      return created;
    });
    const created = await Promise.race([loading, cancelled]);
    if (current !== generation || !isEnabled()) { created.dispose(); return; }
    pendingScene = undefined;
    scene = created;
    // Keep decoded meshes, textures and compiled shaders across mode switches.
    // Reproject after restoring the layout before making the canvas visible.
    scene.resize();
    scene.setActive(true);
    const state = { progress: 0 };
    const render = () => { if (current === generation) presentProgress(state.progress); };
    const tween = gsap.to(state, {
      progress: 1, ease: 'none', onUpdate: render,
      scrollTrigger: { trigger: intro, start: 'top top', end: 'bottom bottom', scrub: 0.35, invalidateOnRefresh: true },
    });
    const bounds = intro.getBoundingClientRect();
    tween.progress(Math.max(0, Math.min(1, -bounds.top / Math.max(1, intro.offsetHeight - container.clientHeight))));
    render();
    if (current !== generation || !isEnabled()) {
      tween.scrollTrigger?.kill(); tween.kill();
      return;
    }
    const revealFrame = requestAnimationFrame(() => {
      if (current === generation) root.classList.add('scene-ready');
    });
    // Observe the actual sticky viewport, not its much taller scroll track.
    const visibility = () => {
      const rect = container.getBoundingClientRect();
      scene?.setActive(!document.hidden && rect.bottom > 0 && rect.top < window.innerHeight
        && rect.right > 0 && rect.left < window.innerWidth);
    };
    const observer = new IntersectionObserver(visibility);
    observer.observe(container);
    visibility();
    const desktopHover = matchMedia('(min-width: 768px) and (hover: hover) and (pointer: fine)');
    const pointer = (event: PointerEvent) => {
      if (!desktopHover.matches || event.pointerType !== 'mouse' || (event.target instanceof Element && event.target.closest('a, button, dialog'))) {
        scene?.clearPointer();
        return;
      }
      const rect = container.getBoundingClientRect();
      scene?.setPointer(((event.clientX - rect.left) / rect.width - .5) * 2,
        (.5 - (event.clientY - rect.top) / rect.height) * 2);
    };
    const leave = () => scene?.clearPointer();
    desktopHover.addEventListener('change', leave);
    const pointerOut = (event: PointerEvent) => { if (!event.relatedTarget) leave(); };
    window.addEventListener('pointermove', pointer, { passive: true });
    window.addEventListener('pointerout', pointerOut);
    window.addEventListener('blur', leave);
    document.addEventListener('visibilitychange', visibility);
    // Give the explicit entry action a deliberate dolly, without slowing wheel
    // or touch scrolling. User input immediately takes control back.
    const stepInside = document.querySelector<HTMLAnchorElement>('.hero-link')!;
    let entryTween: ReturnType<typeof gsap.to> | undefined;
    const cancelEntry = () => { entryTween?.kill(); entryTween = undefined; };
    const enter = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !isEnabled()) return;
      event.preventDefault();
      if (entryTween) return;
      const position = { y: window.scrollY };
      entryTween = gsap.to(position, {
        y: tween.scrollTrigger!.end, duration: 2.8, ease: 'power1.inOut',
        onUpdate: () => {
          window.scrollTo({ top: position.y, behavior: 'instant' });
          // The entry tween provides its own easing; finish the scroll scrub
          // each tick so the camera arrives with the 2.8-second button action.
          tween.scrollTrigger?.update();
          tween.scrollTrigger?.getTween()?.progress(1);
        },
        onComplete: () => {
          entryTween = undefined;
          if (location.hash !== '#hero') history.pushState(null, '', '#hero');
        },
      });
    };
    const cancelForLink = (event: MouseEvent) => {
      const control = event.target instanceof Element ? event.target.closest('a, button') : null;
      if (control && control !== stepInside) cancelEntry();
    };
    stepInside.addEventListener('click', enter);
    window.addEventListener('wheel', cancelEntry, { passive: true });
    window.addEventListener('touchstart', cancelEntry, { passive: true });
    window.addEventListener('keydown', cancelEntry);
    window.addEventListener('resize', cancelEntry);
    document.addEventListener('click', cancelForLink);
    cleanupAnimation = () => {
      cancelEntry();
      stepInside.removeEventListener('click', enter);
      window.removeEventListener('wheel', cancelEntry);
      window.removeEventListener('touchstart', cancelEntry);
      window.removeEventListener('keydown', cancelEntry);
      window.removeEventListener('resize', cancelEntry);
      document.removeEventListener('click', cancelForLink);
      desktopHover.removeEventListener('change', leave);
      cancelAnimationFrame(revealFrame); observer.disconnect();
      tween.scrollTrigger?.kill(); tween.kill();
      window.removeEventListener('pointermove', pointer);
      window.removeEventListener('pointerout', pointerOut);
      window.removeEventListener('blur', leave);
      document.removeEventListener('visibilitychange', visibility);
    };
  } catch (error) { if (current === generation) fallback(error); }
  finally {
    window.clearTimeout(deadline);
    if (cancelStartup) controller.signal.removeEventListener('abort', cancelStartup);
    if (pendingScene === controller) pendingScene = undefined;
  }
}
toggle.addEventListener('click', async () => {
  // Serialize renderer setup and its initial layout/scroll commit. Rapid clicks
  // cannot create concurrent GPU contexts or stack competing scroll restores.
  if (switching || reducedMotion.matches) return;
  switching = true;
  const sections = Array.from(document.querySelectorAll<HTMLElement>('main > section'));
  const visibleSection = sections.filter(section => section.getBoundingClientRect().top <= 110).at(-1) ?? intro;
  const anchor = visibleSection === intro ? hero : visibleSection;
  const previousTop = anchor.getBoundingClientRect().top;
  wanted = !wanted || failed; failed = false;
  root.dataset.effects = wanted ? 'on' : 'off';
  try { localStorage.setItem('portfolio-effects', wanted ? 'on' : 'off'); } catch {}
  const completion = start();
  const nextTop = anchor.getBoundingClientRect().top;
  window.scrollTo({ top: Math.max(0, window.scrollY + nextTop - (visibleSection === intro || visibleSection === hero ? 0 : previousTop)), behavior: 'instant' });
  syncPresentation();
  try {
    await completion;
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  } finally {
    switching = false;
    if (!disposed) updateToggle();
  }
}, listenerOptions);
reducedMotion.addEventListener('change', () => { void start(); }, listenerOptions);
void start();

// One honest project preview, with native focus management and Escape support.
const dialog = document.querySelector<HTMLDialogElement>('#project-dialog')!;
document.querySelector('[data-project-open]')!.addEventListener('click', () => dialog.showModal(), listenerOptions);
document.querySelector('#dialog-close')!.addEventListener('click', () => dialog.close(), listenerOptions);
dialog.addEventListener('click', (event) => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
}, listenerOptions);

// Gentle glass-card tilt is decorative and disabled for touch/reduced motion.
document.querySelectorAll<HTMLElement>('[data-tilt]').forEach(card => {
  card.addEventListener('pointermove', (event) => {
    if (!isEnabled() || event.pointerType !== 'mouse') return;
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    card.style.transform = `perspective(1000px) rotateX(${-y * 7}deg) rotateY(${x * 7}deg)`;
    card.style.setProperty('--shine-x', `${(x + .5) * 100}%`);
    card.style.setProperty('--shine-y', `${(y + .5) * 100}%`);
  }, listenerOptions);
  card.addEventListener('pointerleave', () => { card.style.transform = ''; }, listenerOptions);
});
window.addEventListener('pagehide', () => reset(), listenerOptions);
window.addEventListener('pageshow', (event) => { if (event.persisted) void start(); }, listenerOptions);

return () => {
  if (disposed) return;
  disposed = true;
  lifetime.abort();
  reset();
  screenHost.remove();
  dialog.close();
  root.classList.add('experience-static');
  toggle.hidden = true;
};
}
