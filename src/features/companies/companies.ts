import type { Role } from '../role/role-context.js';

// `featuredSlugs` — ordered list of FeaturedWork card slugs to show for
// this company. Slugs must match `PROJECTS` in featured-work.tsx
// (`caresignal-member-enrollment`, `caresignal-clinician-app`, `sqshbook`, `fracta`, …). When
// absent, FeaturedWork renders its canonical 4 in canonical order.
//
// `heroSlugs` — ordered projects to lead Featured Work as full-width,
// two-column hero cards stacked above the grid. The image side alternates
// by index: left at 0, right at 1, left at 2, … (always image-first when
// stacked on phones). Each must match a `PROJECTS` slug in
// featured-work.tsx; unknown slugs are skipped. Heroes are pulled out of the
// grid so they never show twice; they don't need to be listed in
// `featuredSlugs`. Their seals follow `featuredProjects` like any card.
// Unset/empty → no hero, just the grid.
//
// `featuredProjects` — slugs that get a rotating "Featured Project"
// seal stamp over the thumbnail. Supports multiple entries
// (every matching card gets its own stamp). Use to highlight the work
// most relevant to this company. Slugs that aren't also in
// `featuredSlugs` (or in the canonical 4 when `featuredSlugs` is
// absent) silently no-op.
//
// `role` — optional role override applied while this company's context
// is active. `'de'` → "Design Engineer", `'pd'` → "Product Designer".
// Takes precedence over the visitor's stored role but is subordinate to
// an explicit `/de` / `/pd` URL visit. When the company is dismissed
// (via the landing's dismiss affordance) the role falls back to the
// visitor's stored choice or the default.
// `colors` — the company's brand palette. `brand` is the primary brand
// hue; `light` / `dark` are the tints/shades used for surfaces + text on
// company-themed chrome. All CSS color strings (hex, rgb(), etc.).
export type CompanyColors = {
  brand: string;
  light: string;
  dark: string;
};

// `seal` — colors for the rotating "Featured Project" seal stamp. Consumed
// by RotatingSeal: `foreground_color` paints the curved + center text,
// `background_color` paints the disc (defaults to Hansa Yellow when the
// company has no `seal` set). Snake_case mirrors the source palette export.
export type SealColors = {
  foreground_color: string;
  background_color: string;
};

// `salutation_colors` — colors for the landing greeting chip.
// `foreground_color` paints the text, `background_color` the chip fill.
// When unset, the chip falls back to the brand palette (`colors.brand`
// background + `colors.dark` text). Set this to fix contrast for dark
// brands (e.g. Counsel, ambrook) where dark-on-brand is illegible.
export type SalutationColors = {
  foreground_color: string;
  background_color: string;
};

export type CompanyConfig = {
  name: string;
  // `salutation` — greeting shown in the per-company chip on the landing
  // page. When unset it defaults to `Hey! {name}` (the "hey.c" voice).
  // Set it to override per company, e.g. "Hey there, team Ramp".
  salutation?: string;
  // `salutation_colors` — override the greeting chip's colors. See
  // SalutationColors; defaults to the brand palette when unset.
  salutation_colors?: SalutationColors;
  blurb?: string;
  // `resume` — a custom URL for the Header's Resume link while this
  // company's context is active (e.g. a tailored résumé). When unset the
  // link falls back to the role-specific PDF (see role-context.ROLE_RESUME).
  resume?: string;
  // `cover_letter` — URL of a custom cover letter for this company (e.g.
  // '/cover-letters/C-Stavridis_{Company}_Cover-Letter.pdf'). Optional;
  // nothing renders it yet, so for now it only records the file.
  cover_letter?: string;
  featuredSlugs?: string[];
  heroSlugs?: string[];
  featuredProjects?: string[];
  role?: Role;
  colors?: CompanyColors;
  seal?: SealColors;
  // `seal_name` — short name for the rotating seal's curved perimeter text,
  // for companies whose full `name` is too long to fit (e.g. 'APFM' for
  // 'A Place for Mom'). Unset → the seal uses `name`. See sealNameOf.
  seal_name?: string;
};

// The text the rotating seal curves around its perimeter for a company.
export function sealNameOf(company: CompanyConfig): string {
  return company.seal_name ?? company.name;
}

// NOTE: `colors` is populated only where a real brand value could be
// sourced. Still missing (no public palette found — add manually from the
// brand's CSS/logo SVG): civai, atomicdust, vvd, counsel, hume, sapiom,
// instrumentl. The two seal-rendering companies (civai, counsel) are among
// these, so their seals currently fall back to the Hansa Yellow default.
// `seal` is intentionally unset everywhere for now — see RotatingSeal.
export const companies: Record<string, CompanyConfig> = {
  counterpart_health: {
    name: 'Counterpart Health',
    seal_name: 'Counterpart',
    salutation_colors: {
      foreground_color: 'rgb(255, 255, 255)',
      background_color: 'rgb(68, 74, 211)', // logo + "Book a demo" indigo; APCA Lc 87.2
    },
    resume: '/resumes/C-Stavridis_Counterpart-Health_Resume.pdf',
    cover_letter: '/cover-letters/C-Stavridis_Counterpart-Health_Cover-Letter.pdf',
    featuredSlugs: ['caresignal-clinician-app', 'caresignal-member-enrollment', 'caresignal-ai', 'sqshbook'],
    featuredProjects: ['caresignal-clinician-app'],
    heroSlugs: ['caresignal-clinician-app', 'caresignal-member-enrollment'],
    role: 'pd',
    colors: {
      brand: 'rgb(68, 74, 211)', // logo + primary button indigo; as text on white Lc 82.1
      light: 'rgb(219, 221, 255)', // announcement-bar periwinkle
      dark: 'rgb(49, 51, 124)', // navy, Counterpart Assistant product header
    },
    seal: {
      foreground_color: 'rgb(49, 51, 124)', // navy
      background_color: 'rgb(177, 250, 255)', // logo cyan; APCA Lc 84.9
    },
  },  simplify_jobs: {
    name: 'Simplify Jobs',
    seal_name: 'Simplify',
    // salutation unset → defaults to "Hey! Simplify"
    salutation_colors: {
      foreground_color: 'rgb(12, 48, 58)', // deep teal (nav buttons)
      background_color: 'rgb(130, 222, 239)', // hero-ring cyan; APCA Lc 73.5
    },
    resume: '/resumes/C-Stavridis_Simplify-Jobs_Resume.pdf', // CHECK path
    featuredSlugs: ['caresignal-member-enrollment', 'caresignal-clinician-app', 'sqshbook', 'fracta'],
    featuredProjects: ['caresignal-member-enrollment'],
    heroSlugs: ['caresignal-member-enrollment', 'caresignal-clinician-app'],
    role: 'pd',
    colors: {
      brand: 'rgb(11, 88, 104)', // "Join now" button teal; white on top Lc 92.2, as text on white Lc 87.5
      light: 'rgb(204, 246, 255)', // pale cyan
      dark: 'rgb(12, 48, 58)', // deep teal
    },
    seal: {
      foreground_color: 'rgb(130, 222, 239)', // hero-ring cyan
      background_color: 'rgb(0, 21, 33)', // footer navy; APCA Lc 77.6
    },
  },
  oop: {
    name: 'Out-Of-Pocket Health',
    seal_name: 'OOP Health',
    // salutation unset → defaults to "Hey! Out-Of-Pocket"
    salutation_colors: {
      foreground_color: 'rgb(17, 17, 17)', // site ink
      background_color: 'rgb(69, 220, 251)', // nav-bar blue; APCA Lc 75.4
    },
    resume: '/resumes/C-Stavridis_OOP-Health_Resume.pdf', // CHECK path
    featuredSlugs: ['caresignal-clinician-app', 'caresignal-member-enrollment', 'sqshbook', 'fracta'],
    featuredProjects: ['caresignal-clinician-app'],
    heroSlugs: ['caresignal-clinician-app', 'caresignal-member-enrollment'],
    role: 'pd',
    colors: {
      brand: 'rgb(254, 140, 194)', // hot pink, their main button color
      light: 'rgb(250, 241, 140)', // highlighter yellow
      dark: 'rgb(17, 17, 17)', // site ink
    },
    seal: {
      foreground_color: 'rgb(17, 17, 17)', // site ink
      background_color: 'rgb(250, 241, 140)', // highlighter yellow; APCA Lc 95.1
    },
  },  rula: {
    name: 'Rula',
    // salutation unset → defaults to "Hey! Rula"
    salutation_colors: {
      foreground_color: 'rgb(255, 255, 255)',
      background_color: 'rgb(70, 33, 158)', // --btn-primary-bg; APCA Lc 97.8
    },
    resume: '/resumes/C-Stavridis_Rula_Resume.pdf', // match your path convention
    cover_letter: '/cover-letters/C-Stavridis_Rula_Cover-Letter.pdf',
    featuredSlugs: ['caresignal-clinician-app', 'caresignal-member-enrollment', 'sqshbook', 'fracta'],
    featuredProjects: ['caresignal-clinician-app'],
    heroSlugs: ['caresignal-clinician-app', 'caresignal-member-enrollment'],
    role: 'pd',
    colors: {
      brand: 'rgb(70, 33, 158)', // --btn-primary-bg, Rula's primary purple
      light: 'rgb(233, 229, 255)', // --border-color / --color-0, pale lavender
      dark: 'rgb(41, 21, 81)', // --bg-color, deep purple
    },
    seal: {
      foreground_color: 'rgb(18, 51, 49)', // --primary-color-60, dark teal
      background_color: 'rgb(183, 226, 224)', // --primary-color-30, mint; APCA Lc 78.2, WCAG 9.7:1
    },
  },  apfm: {
    name: 'A Place for Mom',
    seal_name: 'APFM',
    // salutation unset → defaults to "Hey! A Place for Mom"
    salutation_colors: {
      foreground_color: 'rgb(255, 255, 255)',
      background_color: 'rgb(51, 79, 169)', // --rebrand-blue-800; APCA Lc 90.3
    },
    resume: '/resumes/C-Stavridis_APFM_Resume.pdf', // match your path convention
    cover_letter: '/cover-letters/C-Stavridis_APFM_Cover-Letter.pdf',
    featuredSlugs: ['caresignal-member-enrollment', 'caresignal-clinician-app', 'sqshbook', 'fracta'],
    featuredProjects: ['caresignal-member-enrollment'],
    heroSlugs: ['caresignal-member-enrollment', 'caresignal-clinician-app'],
    role: 'pd',
    colors: {
      brand: 'rgb(79, 106, 197)', // --rebrand-blue-500, APFM's most-used brand blue
      light: 'rgb(230, 240, 255)', // --rebrand-cornflower-bg
      dark: 'rgb(31, 48, 102)', // --rebrand-blue-900
    },
    seal: {
      foreground_color: 'rgb(51, 51, 51)', // CTA text
      background_color: 'rgb(245, 194, 113)', // gold CTA ("Search" button); APCA Lc 68.3, WCAG 7.7:1
    },
  },
  twin_health: {
    name: 'Twin Health',
    // salutation unset → defaults to "Hey! Twin Health"
    salutation_colors: {
      foreground_color: 'rgb(255, 255, 255)',
      background_color: 'rgb(55, 48, 73)', // wordmark plum; APCA Lc 101.8
    },
    resume: '/resumes/C-Stavridis_Twin-Health_Resume.pdf', // CHECK path convention
    cover_letter: '/cover-letters/C-Stavridis_Twin-Health_Cover-Letter.pdf',
    featuredSlugs: ['caresignal-member-enrollment', 'caresignal-clinician-app', 'sqshbook', 'fracta'],
    featuredProjects: ['caresignal-member-enrollment'],
    heroSlugs: ['caresignal-member-enrollment', 'caresignal-clinician-app'],
    role: 'pd',
    colors: {
      brand: 'rgb(32, 107, 219)', // logo blue
      light: 'rgb(233, 240, 251)', // 10% tint of brand
      dark: 'rgb(55, 48, 73)', // wordmark plum
    },
    seal: {
      foreground_color: 'rgb(255, 255, 255)',
      background_color: 'rgb(173, 37, 118)', // magenta diamond; APCA Lc 85.4
    },
  },
  honor: {
    name: 'Honor',
    role: 'pd',
    cover_letter: '/cover-letters/C-Stavridis_Honor_Cover-Letter.pdf',
    resume: '/resumes/C-Stavridis_Honor_Resume.pdf',
    featuredSlugs: ['caresignal-member-enrollment','caresignal-clinician-app', 'sqshbook', 'fracta'],
    featuredProjects: ['caresignal-member-enrollment'],
    heroSlugs: ['caresignal-member-enrollment', 'caresignal-clinician-app'],
    seal: {
      foreground_color: 'rgb(253,253,252)',
      background_color: 'rgb(79,193,171)',
    },
    salutation_colors: {
      foreground_color: 'rgb(253,253,252)',
      background_color: 'rgb(231,97,36)',
    },
  },
  mayo_clinic: {
    name: 'Mayo Clinic',
    role: 'pd',
    cover_letter: '/cover-letters/C-Stavridis_Mayo-Clinic_Cover-Letter.pdf',
    resume: '/resumes/C-Stavridis_Mayo-Clinic_Resume.pdf',
    heroSlugs: ['caresignal-clinician-app'],
    featuredSlugs: ['caresignal-clinician-app', 'fracta', 'sqshbook'],
    featuredProjects: ['caresignal-clinician-app'],
    salutation_colors: {
      foreground_color: '#FFFFFF',
      background_color: 'rgb(13,13,51)',
    },
    seal: {
      foreground_color: '#FFFFFF',
      background_color: 'rgb(19,113,231)',
    },
  },
  hagerty: {
    name: 'Hagerty',
    featuredSlugs: ['caresignal-clinician-app', 'sqshbook', 'fracta', 'caresignal-ai'],
    featuredProjects: ['caresignal-clinician-app'],
    salutation_colors: {
      foreground_color: '#ffffff',
      background_color: 'rgb(6, 141, 202)',
    },
    seal: {
      foreground_color: '#FFFFFF',
      background_color: '#000000',
    },
  },
  little_plains: {
    name: 'Little Plains',
    featuredSlugs: ['caresignal-ai', 'caresignal-brand', 'caresignal-clinician-app', 'sqshbook'],
    featuredProjects: ['caresignal-ai', 'caresignal-brand'],
    salutation_colors: {
      foreground_color: '#FFFFFF',
      background_color: '#0398fa',
    },
    seal: {
      foreground_color: 'rgb(0, 33, 66)',
      background_color: 'rgb(255, 234, 2)',
    },
    role: 'de',
  },
   thatch: {
    name: 'Thatch',
    // salutation unset → defaults to "Hey! Thatch"
    salutation_colors: {
      foreground_color: 'rgb(252, 251, 248)', // cream, their button text
      background_color: 'rgb(243, 22, 22)', // --brand-500, logo and "Get started" red; APCA Lc 69.7
    },
    resume: '/resumes/C-Stavridis_Thatch_Resume.pdf', // CHECK path
    featuredSlugs: ['caresignal-member-enrollment', 'caresignal-clinician-app', 'sqshbook', 'fracta'],
    featuredProjects: ['caresignal-member-enrollment'],
    heroSlugs: ['caresignal-member-enrollment', 'caresignal-clinician-app'],
    role: 'pd',
    colors: {
      brand: 'rgb(243, 22, 22)', // --brand-500; as text on white Lc 66.8
      light: 'rgb(255, 232, 231)', // --red-100
      dark: 'rgb(48, 43, 40)', // warm charcoal, their dark surfaces and logo on light
    },
    seal: {
      foreground_color: 'rgb(252, 251, 248)', // cream
      background_color: 'rgb(48, 43, 40)', // warm charcoal; APCA Lc 101.0
    },
  },
  nexhealth: {
    name: 'NexHealth',
    featuredProjects: ['caresignal-clinician-app'],
    salutation_colors: {
      foreground_color: 'rgb(255,255,255)',
      background_color: 'rgb(0,0,0)',
    },
    seal: {
      foreground_color: 'rgb(26,30,35)',
      background_color: 'rgb(26,229,194)',
    },
    role: 'pd',
  },
  upstatement: {
    name: 'Upstatement',
    featuredSlugs: ['caresignal-ai', 'caresignal-clinician-app', 'fracta', 'sqshbook'],
    featuredProjects: ['caresignal-ai'],
    salutation_colors: {
      foreground_color: 'rgb(255,255,255)',
      background_color: 'rgb(0,0,0)',
    },
    seal: {
      foreground_color: 'rgb(255,255,255)',
      background_color: '#1f1f1f',
    },
  },
  decimals: {
    name: 'Decimals',
    featuredSlugs: ['caresignal-clinician-app', 'fracta', 'sqshbook', 'caresignal-ai'],
    featuredProjects: ['caresignal-clinician-app'],
    salutation_colors: {
      foreground_color: '#4d4638',
      background_color: 'rgb(233,195,185)',
    },
    seal: {
      foreground_color: 'rgb(256,241,233)',
      background_color: 'rgb(90,75,61)',
    },
  },
  civai: {
    name: 'CivAI',
    featuredSlugs: ['caresignal-ai', 'caresignal-clinician-app', 'fracta'],
    featuredProjects: ['fracta'],
    role: 'pd',
  },
  ramp: {
    name: 'Ramp',
    colors: { brand: '#E4F222', light: '#FFFFFF', dark: '#1F1F1F' },
    featuredProjects: ['caresignal-clinician-app'],
    role: 'de',
  },
  li: {
    name: 'You',
    featuredSlugs:['caresignal-member-enrollment', 'caresignal-clinician-app', 'sqshbook'],
    featuredProjects: ['caresignal-member-enrollment'],
    heroSlugs: ['caresignal-member-enrollment'],
    salutation_colors: {
      foreground_color: 'rgb(255,255,255)',
      background_color: 'rgb(45,100,188)',
    },
    seal: {
      background_color: 'rgb(255,255,255)',
      foreground_color: 'rgb(45,100,188)',
    },
  },
  riffle: {
    name: 'Riffle',
    featuredProjects: ['caresignal-clinician-app'],
    salutation_colors: {
      foreground_color: 'rgb(255,255,255)',
      background_color: 'rgb(0,0,0)',
    },
    seal: {
      foreground_color: 'rgb(255,255,255)',
      background_color: 'rgb(33,82,211)',
    },
  },
  stripe: {
    name: 'Stripe',
    colors: { brand: '#635BFF', light: '#F6F9FC', dark: '#0A2540' },
    featuredSlugs: ['caresignal-ai', 'caresignal-clinician-app', 'fracta', 'sqshbook'],
    role: 'pd',
  },
  atomicdust: {
    name: 'Atomicdust',
    featuredSlugs: ['caresignal-clinician-app', 'caresignal-ai', 'sqshbook', 'fracta'],
  },
  instrumentl: {
    name: 'Instrumentl',
    featuredSlugs: ['caresignal-clinician-app', 'caresignal-brand', 'sqshbook', 'caresignal-ai'],
    featuredProjects: ['caresignal-clinician-app', 'caresignal-brand'],
    role: 'pd',
    // colors: {
    //   brand: 'rgb(255, 79, 43)',
    //   light: 'rgb(255, 255, 255)',
    //   dark: 'rgb(0, 0, 0)',
    // },
    salutation_colors: {
      foreground_color: 'rgb(255, 255, 255)',
      background_color: 'rgb(255, 79, 43)',
    },
    seal: {
      foreground_color: 'rgb(51, 51, 51)',
      background_color: 'rgb(225, 255, 141)',
    },
  },

  // ── Design Engineer targets ──
  // Canonical order already leads with the CareSignal design system,
  // which is the strongest signal for these, so most are role-only.
  ashby: {
    name: 'Ashby',
    colors: { brand: '#5D4ED6', light: '#FFFFFF', dark: '#141415' },
    featuredSlugs: ['caresignal-clinician-app', 'caresignal-ai', 'fracta', 'sqshbook'],
    role: 'de', // also has a Senior PD role — flip to 'pd' if applying to that
  },
  vercel: {
    name: 'Vercel',
    colors: { brand: '#000000', light: '#FFFFFF', dark: '#171717' },
    role: 'de',
  },
  infisical: {
    name: 'Infisical',
    colors: { brand: '#E0ED34', light: '#FCFCE8', dark: '#19191C' },
    role: 'de',
  },
  vvd: {
    name: 'vvd',
    featuredSlugs: ['caresignal-ai', 'caresignal-clinician-app', 'fracta', 'sqshbook'],
    role: 'de',
  },
  weedmaps: {
    name: 'Weedmaps',
    colors: { brand: '#00CDBE', light: '#FFFFFF', dark: '#252935' },
    role: 'de',
  },
  a16z: {
    name: 'a16z',
    // medium confidence — verify against a16z.com
    colors: { brand: '#ED8B00', light: '#FFFFFF', dark: '#4B5058' },
    role: 'de', // Design Systems Lead — flip to 'pd' if the role leans pure-design
  },

  // ── Health / clinical / AI ── lead with the AI + health work
  maven_clinic: {
    name: 'Maven Clinic',
    resume: '/resumes/C-Stavridis-Resume_Maven-Clinic.pdf',
    colors: { brand: '#09866f', light: 'rgb(237, 233, 227)', dark: 'rgb(1, 49, 38)' },
    salutation_colors: {
      foreground_color: 'rgb(255,255,255)',
      background_color: '#09866F',
    },
    seal: {
      foreground_color: 'rgb(88, 237, 162)',
      background_color: 'rgb(3, 87, 72)',
    },
    featuredSlugs: ['caresignal-clinician-app', 'caresignal-brand', 'caresignal-ai', 'sqshbook', 'fracta'],
    featuredProjects: ['caresignal-clinician-app', 'caresignal-brand'],
    role: 'pd',
  },
  counsel_health: {
    name: 'Counsel Health',
    resume: '/resumes/C-Stavridis-Resume_Counsel-Health.pdf',
    featuredSlugs: ['caresignal-member-enrollment', 'caresignal-clinician-app', 'fracta', 'sqshbook'],
    featuredProjects: ['caresignal-clinician-app'],
    heroSlugs: ['caresignal-clinician-app', 'caresignal-member-enrollment'],
    colors: {
      brand: '#243866',
      light: 'rgb(215, 221, 197)',
      dark: 'rgb(36, 56, 102)',
    },
    salutation_colors: {
      background_color: 'rgb(215, 221, 197)',
      foreground_color: 'rgb(36, 56, 102)',
    },
    seal: {
      foreground_color: 'rgb(36, 56, 102)',
      background_color: 'rgb(176, 213, 18)',
    },
    role: 'pd',
  },
  flatiron: {
    name: 'Flatiron Health',
    // medium confidence — verify against brand.flatiron.com
    colors: { brand: '#5051DB', light: '#3882F5', dark: '#5051DB' },
    featuredSlugs: ['caresignal-clinician-app', 'caresignal-ai', 'fracta', 'sqshbook'],
    role: 'pd',
  },
  headway: {
    name: 'Headway',
    // low confidence — palette only, verify against headway.co
    colors: { brand: '#74E4C4', light: '#A3B9E2', dark: '#213843' },
    featuredSlugs: ['caresignal-ai', 'caresignal-clinician-app', 'fracta', 'sqshbook'],
    role: 'pd',
  },
  hume: {
    name: 'Hume AI',
    featuredSlugs: ['caresignal-ai', 'caresignal-clinician-app', 'fracta', 'sqshbook'],
    role: 'pd',
  },

  // ── Other product-design targets ── canonical order
  sapiom: {
    name: 'Sapiom',
    role: 'pd',
  },

  // elicit: { name: 'Elicit', role: 'de' }, // posting was closed last we checked — re-add if it reopens
  
	ambrook: {
		name: 'Ambrook',
		resume: '/resumes/C-Stavridis-Resume_Ambrook.pdf',
		featuredSlugs: ['caresignal-clinician-app', 'fracta', 'caresignal-brand', 'sqshbook'],
		featuredProjects: ['fracta'],
		colors: {
			brand: 'rgb(67, 79, 64)',
			light: 'rgb(252, 250, 241)',
			dark: 'rgb(33, 27, 21)',
		},
		salutation_colors: {
		  foreground_color: 'rgb(255,255,255)',
		  background_color: 'rgb(48, 57, 45)',
		},
		seal: {
			foreground_color: 'rgb(37, 42, 35)',
			background_color: 'rgb(232, 182, 114)',
		},
	}
};

export function getCompany(slug: string): CompanyConfig | null {
  return companies[slug.toLowerCase()] ?? null;
}
