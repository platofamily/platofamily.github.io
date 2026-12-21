import type { Generation } from './content';

/* نموذج المحتوى: كل صفحة قائمة أقسام محدّدة النوع، وكل نوع له renderer بيستخدم نفس كلاسات الموقع. */

export type Tone = 'red' | 'gray' | 'gold';

export type Card = { title: string; href: string; tone?: Tone; image?: string };

export type ContactItem = { label: string; value: string; href?: string; ltr?: boolean };

export type BackLink = { label: string; href: string };

type Common = { id: string; heading?: string; flush?: boolean; back?: BackLink; anchor?: string };

export type Section =
  | (Common & { type: 'cardGrid'; cards: Card[] })
  | (Common & { type: 'contactList'; items: ContactItem[] })
  | (Common & { type: 'applyBlock'; title: string; line: string; shareTitle: string; open: boolean; closedText: string })
  | (Common & { type: 'farewellBlock'; text: string; shareTitle: string; back: BackLink })
  | (Common & { type: 'slogan'; sloganId: string })
  | (Common & { type: 'natureBlock'; label: string; line: string })
  | (Common & { type: 'textBlock'; heading?: string; paragraphs: { text: string; q?: boolean; link?: { phrase: string; href: string } }[]; sectionClass?: string; proseClass?: string; wrapClass?: string; q?: string; single?: boolean; firstClass?: string })
  | (Common & { type: 'numbers'; heading: string; items: { value: string | number; label: string }[] })
  | (Common & { type: 'finale'; text: string })
  | (Common & { type: 'posterGrid'; cards: { id: string; tone: string; icon: string; title: string; nature: string; work: string[]; workLabel: string; natureLabel?: string; moreLabel?: string }[] })
  | (Common & { type: 'branchMatcher' })
  | (Common & { type: 'albumGrid'; items: { title: string; count: string | number; cover: string }[] })
  | (Common & { type: 'photoFlow'; heading: string; photos: string[] })
  | (Common & { type: 'videoBlock'; heading: string; videos: { src: string; poster: string; title: string; note: string }[] })
  | (Common & { type: 'examMosaic'; heading: string; photos: string[] })
  | (Common & {
      type: 'stageList';
      stages: { id: string; title: string; image: string; paragraphs?: string[]; blocks?: { title: string; body: string }[]; album?: { cover: string; tiles: string[] } }[];
    })
  | (Common & { type: 'latestList'; heading: string; items: { kind: string; title: string; count: string; href: string }[] })
  | (Common & { type: 'shelfHero'; heading: string; label: string; year: string; head: string; vice: string; items: Generation[] })
  | (Common & { type: 'generations'; heading: string; items: Generation[]; note: string })
  | (Common & { type: 'pullQuote'; text: string; mark?: boolean })
  | (Common & { type: 'mosaic'; heading: string; items: { title: string; count: string }[] })
  | (Common & { type: 'hero'; tagline: string; primary: BackLink; secondary?: BackLink; art: string; artAlt: string })
  | (Common & { type: 'pullLines'; label: string; lines: string[]; hero?: boolean })
  | (Common & { type: 'seasonBar'; href: string; label: string })
  | (Common & { type: 'doors'; label: string; doors: { title: string; href: string; join?: boolean }[] })
  | (Common & { type: 'sages'; kicker: string; heading: string; lede?: string; paragraphs?: string[]; names: { name: string; line: string }[]; note?: string });

export type PageDef = {
  id: string;
  path: string;
  title: string;
  kicker?: string;
  sections: Section[];
};
