// The opening starts in index.html, before this script has arrived: a counter over thirteen dashes, one per event.
// Here the dashes light up as their posters load, then grow into the strip.
const root = document.documentElement;
const EASE = 'cubic-bezier(.16, 1, .3, 1)';
const LONGEST = 3500; // Never hold the page longer than this; late posters fade in by themselves.
const START = 20; // The page's own files count as the first fifth.
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const loaded = (img) => (img.complete && img.naturalWidth ? Promise.resolve() : new Promise((resolve) => { img.addEventListener('load', resolve, { once: true }); img.addEventListener('error', resolve, { once: true }); }));

export const opening = () => root.classList.contains('opening');

export function close() {
  if (window.opening) window.opening.stop = true;
  document.getElementById('opening')?.remove();
  root.classList.remove('opening', 'landing', 'inner');
}

// `targets` are the thirteen strip items the dashes stand for; `first` are the items whose posters are being waited for.
export async function land(targets, first, ready) {
  const meter = window.opening;
  const dashes = [...document.querySelectorAll('#opening i')];
  if (!meter?.to || !dashes.length) { close(); return; }
  meter.to(START);
  let done = 0;
  const posters = first.map((item) => loaded(item.querySelector('img')).then(() => {
    done += 1;
    const dash = dashes[targets.indexOf(item)];
    if (dash) { dash.classList.add('in'); meter.tell('', dash); }
    meter.to(START + ((99 - START) * done) / first.length);
  }));
  await Promise.race([Promise.all([...posters, document.fonts.ready]), pause(LONGEST)]);
  meter.to(100);
  await Promise.race([meter.full, pause(1500)]);
  meter.tell(...ready);
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { close(); return; }
  await pause(160);

  const box = ({ left, top, width, height }) => ({ left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` });
  const from = dashes.map((dash) => dash.getBoundingClientRect());
  root.classList.replace('opening', 'landing');
  const moves = dashes.map((dash, i) => {
    const item = targets[i];
    const spine = item?.querySelector('.spine');
    const to = spine?.getBoundingClientRect();
    const cut = spine && getComputedStyle(spine).clipPath.match(/^inset\((\d+)%/); // Waiting posters are cropped at the top.
    const end = to && { left: to.left, top: to.top + (cut ? (to.height * cut[1]) / 100 : 0), width: to.width, height: to.height * (cut ? 1 - cut[1] / 100 : 1) };
    const look = getComputedStyle(dash);
    const tint = item && getComputedStyle(item).getPropertyValue('--tint');
    return dash.animate([
      { ...box(from[i]), backgroundColor: look.backgroundColor, opacity: look.opacity, transform: 'none' },
      { ...box(end || from[i]), backgroundColor: tint || look.backgroundColor, opacity: !item || item.classList.contains('away') ? 0 : 1, transform: 'none' },
    ], { duration: 600, delay: 40 + Math.abs(i - 6) * 8, easing: EASE, fill: 'both' }).finished;
  });
  await Promise.race([Promise.all(moves), pause(2000)]);
  close();
}
