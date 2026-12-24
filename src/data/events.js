import { list, slug } from './eventList.js';
import work from './work.js';

// `ground` and `ink` re-skin the whole site while the event is active.
const files = import.meta.glob(['../assets/posters/*.webp', '../assets/shots/**/*.webp'], { eager: true, import: 'default' });
const picture = (name, src, width) => ({ src, set: `${src} ${width}w, ${files[`../assets/shots/large/${name}.webp`]} 1125w`, thumb: files[`../assets/shots/thumbs/${name}.webp`], width: 750, height: 1125 });

export const events = list.map(([id, date, en, zh, ground, ink, noteEn, noteZh]) => {
  const page = work[id];
  const poster = files[`../assets/posters/${id}.webp`];
  return {
    id, date, ground, ink, poster,
    art: picture(id, poster, 640),
    path: `/work/${slug(en)}`,
    playable: !page, // Dragon & Tiger has its own page with the demo.
    name: { en, 'zh-TW': zh },
    note: { en: noteEn, 'zh-TW': noteZh },
    end: page?.end,
    team: page?.team,
    text: page && { en: page.en, 'zh-TW': page.zh },
    pictures: page && [picture(id, poster, 640), ...page.en[2].map((_, i) => picture(`${id}-${i + 1}`, files[`../assets/shots/${id}-${i + 1}.webp`], 750))],
  };
});

export const featured = events.find((event) => event.playable);
