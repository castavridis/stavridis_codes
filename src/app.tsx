import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { useLocation, useRoute } from 'wouter';
import { routes } from './routes.js';
import { getProject } from './features/projects/projects.js';
import { Analytics } from '@vercel/analytics/react';
import LandingPage from './features/landing/index.js';
import SheetOverlay from './components/anim/SheetOverlay.js';
import GpuPausePill from './components/GpuPausePill.js';
import { getCompany, sealNameOf, type CompanyConfig, type SealColors } from './features/companies/companies.js';
import { getStoredCompany, setStoredCompany, clearStoredCompany } from './features/companies/company-context.js';
import {
  getStoredRole,
  setStoredRole,
  clearStoredRole,
  ROLE_LABEL,
  ROLE_TITLE,
  ROLE_RESUME,
  DEFAULT_ROLE_LABEL,
  DEFAULT_ROLE_TITLE,
  DEFAULT_ROLE_RESUME,
  type Role,
} from './features/role/role-context.js';
import { usePaintStore } from './lib/paint-store.js';

// Height of the landing's wash-shell section (logo + nav + Contact Me +
// washes canvas). Matches the `md:min-h-[660px]` in landing-page.tsx
// (the `<section>` that wraps the wash + glass card; it grows past 660
// when the intro copy wraps taller). Currently unused. The project
// SheetOverlay starts BELOW this band so the wash shell remains visible
// at the top of the viewport while a case study is open — see Path A
// in the project-overlay arch (single source of truth for the wash
// shell; the SheetOverlay leaves the area above it untouched).
const LANDING_WASH_SHELL_HEIGHT = 660;
// Click-project chain step 1 duration: window scrolls to top + the
// intro glass card fades down to opacity 0. We wait for that to settle
// before kicking off the SheetOverlay slide-up (step 2). Matches the
// glass-card spring (~280-300ms to land) so step 2 starts as step 1
// finishes — no overlap, no gap.
const PROJECT_CHAIN_STEP1_MS = 300;

const ProjectPost = lazy(() =>
  import('./features/projects/project-post.js').then((m) => ({ default: m.ProjectPost })),
);

const BlogIndex = lazy(() =>
  import('./features/blog/index.js').then((m) => ({ default: m.BlogIndex })),
);

const BlogPost = lazy(() =>
  import('./features/blog/index.js').then((m) => ({ default: m.BlogPost })),
);

const ExplorationsPage = lazy(() =>
  import('./features/explorations/explorations-page.js').then((m) => ({ default: m.ExplorationsPage })),
);

// Sandbox routes — dev-only. `import.meta.env.DEV` is statically replaced by
// Vite (true in dev, false in prod), so the dynamic imports below dead-
// code-eliminate from the production bundle.
const SlidesSandbox = import.meta.env.DEV
  ? lazy(() => import('./sandbox/slides-sandbox.js'))
  : undefined;
const WorkflowSandbox = import.meta.env.DEV
  ? lazy(() => import('./sandbox/workflow-sandbox.js'))
  : undefined;
const SectionSandbox = import.meta.env.DEV
  ? lazy(() => import('./sandbox/section-sandbox.js'))
  : undefined;
const SealSandbox = import.meta.env.DEV
  ? lazy(() => import('./sandbox/seal-sandbox.js'))
  : undefined;
const HoverSandbox = import.meta.env.DEV
  ? lazy(() => import('./sandbox/hover-sandbox.js'))
  : undefined;


export function App() {
  const [, navigate] = useLocation();
  const [matchForCompanyBare, paramsBare] = useRoute(routes.forCompany.path);
  const [matchForCompanyVia, paramsVia] = useRoute(routes.forCompanyVia.path);
  // /for/:company and /for/:company/via/:source are the same page — the
  // source segment is only an analytics tag, so it is never persisted or
  // shown in the bookmark URL.
  const matchForCompany = matchForCompanyBare || matchForCompanyVia;
  const params = matchForCompanyBare ? paramsBare : matchForCompanyVia ? paramsVia : null;
  const [matchProject, projectParams] = useRoute(routes.project.path);
  const [matchBlogPost, blogPostParams] = useRoute(routes.blogPost.path);
  const [matchBlogIndex] = useRoute(routes.blogIndex.path);
  const [matchExplorations] = useRoute(routes.explorations.path);
  const [matchSandboxSlides] = useRoute('/sandbox/slides');
  const [matchSandboxWorkflow] = useRoute('/sandbox/workflow');
  const [matchSandboxSection] = useRoute('/sandbox/section');
  const [matchSandboxSeal] = useRoute('/sandbox/seal');
  const [matchSandboxHover] = useRoute('/sandbox/hover');
  const [matchRoleDe] = useRoute(routes.roleDe.path);
  const [matchRolePd] = useRoute(routes.rolePd.path);
  const [matchRoleClear] = useRoute(routes.roleClear.path);

  // Route-matched config (visitor is on /for/:company right now).
  const routeCompany: CompanyConfig | null = matchForCompany && params?.company
    ? getCompany(params.company)
    : null;

  // Persisted config (visitor was on /for/:company in a previous session).
  const [storedCompany, setStoredCompanyState] = useState<CompanyConfig | null>(() => {
    const stored = getStoredCompany();
    if (!stored) return null;
    return getCompany(stored.slug);
  });

  // On each /for/:company visit: write to localStorage (resets TTL).
  useEffect(() => {
    if (routeCompany && params?.company) {
      setStoredCompany(params.company, routeCompany.name);
      setStoredCompanyState(routeCompany);
    }
  }, [routeCompany, params?.company]);

  const company = routeCompany ?? storedCompany;
  // The slug behind the active company — `params.company` on a /for/:company
  // visit, otherwise the persisted slug. Used to show the /for/{slug} URL in
  // the dismiss-confirmation modal so the visitor can bookmark it.
  const companySlug =
    matchForCompany && params?.company
      ? params.company
      : storedCompany
        ? getStoredCompany()?.slug ?? null
        : null;

  const handleDismiss = useCallback(() => {
    clearStoredCompany();
    setStoredCompanyState(null);
    if (matchForCompany) navigate(routes.home.href());
  }, [matchForCompany, navigate]);

  // Role override. Four states:
  //   - no role (default)      → H1 "Designer and Engineer",
  //                              title "Product Designer & Design Engineer"
  //   - /de visited (persists) → H1 + title "Design Engineer"
  //   - /pd visited (persists) → H1 + title "Product Designer"
  //   - /clear visited         → reverts to default (clears storage)
  // The override sticks in localStorage until the visitor explicitly
  // switches via /de, /pd, or /clear, or until an active company's own
  // `role` field changes the active role while its context is in scope.
  const [storedRoleState, setStoredRoleState] = useState<Role | null>(() => getStoredRole());

  useEffect(() => {
    if (matchRolePd) {
      setStoredRole('pd');
      setStoredRoleState('pd');
    } else if (matchRoleDe) {
      setStoredRole('de');
      setStoredRoleState('de');
    } else if (matchRoleClear) {
      clearStoredRole();
      setStoredRoleState(null);
    }
  }, [matchRolePd, matchRoleDe, matchRoleClear]);

  // Role resolution precedence (highest → lowest):
  //   1. URL match (/pd or /de) — most explicit, no flash on first paint
  //   2. Active company's `role` field — companies can specify a preferred
  //      role while their context is in scope
  //   3. Visitor's stored role
  //   4. Default (null → "Designer and Engineer")
  // `/clear` is handled in the useEffect above, not here — clearing
  // storage falls through to null naturally.
  const role: Role | null = matchRolePd
    ? 'pd'
    : matchRoleDe
      ? 'de'
      : (company?.role ?? storedRoleState);
  const roleLabel = role ? ROLE_LABEL[role] : DEFAULT_ROLE_LABEL;
  const documentTitleSuffix = role ? ROLE_TITLE[role] : DEFAULT_ROLE_TITLE;
  // A company can point the Resume link at a custom URL (e.g. a tailored
  // résumé); otherwise it falls back to the role-specific PDF.
  const resumeHref =
    company?.resume ?? (role ? ROLE_RESUME[role] : DEFAULT_ROLE_RESUME);

  // The FeaturedWork cards pass v2 project slugs directly (`caresignal-
  // platform`, `fracta`, `sqshbook`, `caresignal-ai`), so we route on the
  // slug verbatim. No id → slug map needed in v2.
  const handleCardHover = useCallback((slug: string) => {
    void import('./features/projects/project-post.js').then(({ prefetchProject }) => {
      prefetchProject(slug);
    });
  }, []);

  const setProjectOpenInStore = usePaintStore((s) => s.setProjectOpen);
  const setPaintActiveInStore = usePaintStore((s) => s.setPaintActive);

  // Click-project transition chain (see tmp/click-project-transition/):
  //   Step 1 — scroll window to top + glass card fades to opacity 0.
  //            Driven by setting `projectOpen` in the paint store BEFORE
  //            navigating; landing-page reads the flag and runs the same
  //            fade/translate spring it uses for paint mode (the
  //            visual is shared; paint mode itself is NOT activated).
  //   Step 2 — once step 1 has had time to settle (300ms), navigate to
  //            the project route. wouter route match flips on, the
  //            SheetOverlay opens, and react-spring slides it up.
  //
  // We pre-arm the store flag before the actual route change so the
  // fade starts immediately on click — without waiting for the
  // ProjectPost lazy chunk to load. If the user was painting when
  // they clicked the card, we also close paint mode so the project
  // sheet can slide up without contending with the paint-sheet-down
  // animation gate (sheetOpen = projectOpen && !paintActive).
  const handleCardClick = useCallback(
    (slug: string) => {
      setProjectOpenInStore(true);
      setPaintActiveInStore(false);
      // Scroll the window, not via scrollIntoView (same reasoning as
      // PresetWidget): the landing root has overflow-hidden, so a
      // scrollIntoView would shift content within the clip instead of
      // moving the page viewport.
      window.scrollTo({ top: 0, behavior: 'smooth' });
      window.setTimeout(() => {
        navigate(routes.project.href({ slug }));
      }, PROJECT_CHAIN_STEP1_MS);
    },
    [navigate, setProjectOpenInStore, setPaintActiveInStore],
  );

  const projectSlug = matchProject ? projectParams?.slug ?? null : null;

  // Browser-tab title: "C Stavridis: {project title}" while a case study is
  // open, otherwise "C Stavridis: {role}".
  const projectTitle = projectSlug ? getProject(projectSlug)?.title ?? null : null;
  useEffect(() => {
    document.title = `C Stavridis: ${projectTitle ?? documentTitleSuffix}`;
  }, [projectTitle, documentTitleSuffix]);

  const projectOpen = projectSlug !== null;
  const paintActive = usePaintStore((s) => s.paintActive);
  // The project sheet is visually open ONLY when there's a project
  // route AND paint mode is off. Entering paint mode while a project
  // is open slides the sheet down (useTransition's leave animation)
  // to expose the wash for painting; closing paint mode (X) slides
  // the sheet back up. The actual route + renderedProjectSlug bridge
  // keep the content mounted across both transitions.
  const sheetOpen = projectOpen && !paintActive;

  // Keep the most recent non-null slug rendered while the SheetOverlay
  // is animating its close (slide down + fade out). Without this, the
  // moment the route flips back to `/`, `projectSlug` is null and the
  // sheet's children are unmounted instantly — so the leave animation
  // would slide an empty box down. We bridge `projectSlug` with a
  // delayed-null pattern: keep the prior slug rendered for the duration
  // of the sheet's close animation (600ms + small buffer), then drop it.
  const [renderedProjectSlug, setRenderedProjectSlug] = useState(projectSlug);
  useEffect(() => {
    if (projectSlug) {
      setRenderedProjectSlug(projectSlug);
      return;
    }
    const t = window.setTimeout(() => setRenderedProjectSlug(null), 700);
    return () => window.clearTimeout(t);
  }, [projectSlug]);

  // Mirror projectOpen into the paint store so downstream consumers
  // (PaintBrush, glass card, Header PaintToggle) gate themselves
  // uniformly. The `handleCardClick` path pre-arms this BEFORE the
  // route flips so step 1 of the chain starts immediately; this effect
  // covers the reverse direction (close, back-button, direct URL).
  useEffect(() => {
    setProjectOpenInStore(projectOpen);
  }, [projectOpen, setProjectOpenInStore]);

  const handleCloseProject = useCallback(() => {
    navigate(routes.home.href());
  }, [navigate]);

  // Blog routes ride the same SheetOverlay as projects so the landing stays
  // mounted beneath. Either the index (/blog) or a single post (/blog/:slug)
  // triggers the sheet; the inner content branches on which matched.
  const blogPostSlug = matchBlogPost ? blogPostParams?.slug ?? null : null;
  const blogOpen = Boolean(matchBlogIndex) || blogPostSlug !== null;

  const handleCloseBlog = useCallback(() => {
    navigate(routes.home.href());
  }, [navigate]);

  // /explorations rides the same SheetOverlay pattern as the blog.
  const explorationsOpen = Boolean(matchExplorations);

  const handleCloseExplorations = useCallback(() => {
    navigate(routes.home.href());
  }, [navigate]);

  const handleCloseBlogPost = useCallback(() => {
    navigate(routes.blogIndex.href());
  }, [navigate]);

  if (import.meta.env.DEV && matchSandboxSlides && SlidesSandbox) {
    return (
      <Suspense fallback={<RoutePending />}>
        <SlidesSandbox />
      </Suspense>
    );
  }

  if (import.meta.env.DEV && matchSandboxWorkflow && WorkflowSandbox) {
    return (
      <Suspense fallback={<RoutePending />}>
        <WorkflowSandbox />
      </Suspense>
    );
  }

  if (import.meta.env.DEV && matchSandboxSection && SectionSandbox) {
    return (
      <Suspense fallback={<RoutePending />}>
        <SectionSandbox />
      </Suspense>
    );
  }

  if (import.meta.env.DEV && matchSandboxSeal && SealSandbox) {
    return (
      <Suspense fallback={<RoutePending />}>
        <SealSandbox />
      </Suspense>
    );
  }

  if (import.meta.env.DEV && matchSandboxHover && HoverSandbox) {
    return (
      <Suspense fallback={<RoutePending />}>
        <HoverSandbox />
      </Suspense>
    );
  }

  return (
    <main className="font-light color-[#251900] overflow-x-hidden">
      {/* Landing page — always mounted beneath the project sheet overlay. */}
      <div className="w-full">
        <LandingPage
          paused={projectOpen || blogOpen || explorationsOpen}
          transitioning={projectOpen}
          onCardHover={handleCardHover}
          onCardClick={handleCardClick}
          company={company?.name}
          companySlug={companySlug ?? undefined}
          blurb={company?.blurb}
          onDismiss={company ? handleDismiss : undefined}
          featuredSlugs={company?.featuredSlugs}
          heroSlugs={company?.heroSlugs}
          featuredProjectSlugs={company?.featuredProjects}
          companySeal={company?.seal}
          companySealName={company ? sealNameOf(company) : undefined}
          companySalutation={company?.salutation}
          companySalutationColors={company?.salutation_colors}
          roleLabel={roleLabel}
          resumeHref={resumeHref}
          coverLetterHref={company?.cover_letter}
        />
      </div>

      {/* Project sheet — Path A: opens BELOW the landing wash shell so
          the cream-rounded-wash header (logo + nav + Contact Me) stays
          visible and interactive at the top of the viewport while a
          case study is open. Only the v2 case study chrome (MDXLayout)
          assumes the visible-landing-header context; the v1 chrome
          carries its own gradient header and is fine sitting under
          the same offset (it just gets clipped at the top edge by the
          remaining viewport — both shapes scroll cleanly within the
          inner scroll container). */}
      <SheetOverlay
        open={sheetOpen}
        onClose={handleCloseProject}
        topOffset={70}
      >
        {renderedProjectSlug ? (
          <ProjectSheetContent
            slug={renderedProjectSlug}
            onBack={handleCloseProject}
            stampCompanyName={
              company?.featuredProjects?.includes(renderedProjectSlug)
                ? sealNameOf(company)
                : undefined
            }
            stampSeal={
              company?.featuredProjects?.includes(renderedProjectSlug)
                ? company.seal
                : undefined
            }
          />
        ) : null}
      </SheetOverlay>

      {/* Blog sheet — Path A, same as the project sheet: opens BELOW the
          landing wash shell so the wash header stays visible at the top of
          the viewport while a post or the index is open. BlogIndex and
          BlogLayout both paint their own washes-paper backgrounds, so the
          sheet backdrop stays transparent and the landing wash bleeds
          through during the slide-up animation. */}
      <SheetOverlay open={blogOpen} onClose={handleCloseBlog} topOffset={70}>
        <BlogSheetContent
          postSlug={blogPostSlug}
          onBackToIndex={handleCloseBlogPost}
        />
      </SheetOverlay>

      {/* Explorations sheet — same Path A treatment as the blog sheet. */}
      <SheetOverlay open={explorationsOpen} onClose={handleCloseExplorations} topOffset={70}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            overflow: 'auto',
            scrollbarGutter: 'stable',
            backgroundColor: 'transparent',
          }}
        >
          <Suspense fallback={<RoutePending />}>
            <ExplorationsPage onClose={handleCloseExplorations} />
          </Suspense>
        </div>
      </SheetOverlay>

      <GpuPausePill />
      {/* GpuToggle (bottom-right GPU play/pause) is hidden for now — re-add
          <GpuToggle /> to show it. Shift+Alt+P and the pill still work. */}
      <Analytics />
    </main>
  );
}

// Wraps ProjectPost with a Suspense boundary. The backdrop branches on the
// project shape:
//
// - v1 posts (legacy chrome — gradient header + prose column) assume a full
//   cream surface as their chrome, so we paint the cream backdrop here so
//   there's no flash on lazy load.
// - v2 posts (frontmatter has `headline` + `introduction`, rendered through
//   MDXLayout) own their own in-page cream-paper background. The sheet
//   backdrop here is left transparent so the landing wash beneath the sheet
//   stays visible as the project slides up.
function ProjectSheetContent({
  slug,
  onBack,
  stampCompanyName,
  stampSeal,
}: {
  slug: string;
  onBack: () => void;
  stampCompanyName?: string;
  stampSeal?: SealColors;
}) {
  const project = getProject(slug);
  // Mirrors `isV2Project` in project-post.tsx.
  const isV2 = Boolean(project?.headline && project?.introduction);
  const backgroundColor = isV2 ? 'transparent' : (project?.background ?? '#fbf6ea');
  return (
    <div
      // scrollbar-gutter: stable reserves a lane for the scrollbar so it
      // stays visible (scroll affordance) but no longer overlaps content
      // (the top-right Close button) or the rounded right edge.
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'auto',
        scrollbarGutter: 'stable',
        backgroundColor,
      }}
    >
      <Suspense fallback={<RoutePending />}>
        <ProjectPost slug={slug} onBack={onBack} stampCompanyName={stampCompanyName} stampSeal={stampSeal} />
      </Suspense>
    </div>
  );
}

// Mirrors ProjectSheetContent (v2) for the blog: transparent sheet backdrop
// so the landing wash shows through the slide-up. BlogIndex and BlogLayout
// own their own washes-paper backgrounds, so we don't need to paint one
// here. `postSlug === null` renders the index (/blog); a slug renders the
// single post (/blog/:slug). The sheet is opened by the parent for either
// route, so this just branches on payload.
function BlogSheetContent({
  postSlug,
  onBackToIndex,
}: {
  postSlug: string | null;
  onBackToIndex: () => void;
}) {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'auto',
        scrollbarGutter: 'stable',
        backgroundColor: 'transparent',
      }}
    >
      <Suspense fallback={<RoutePending />}>
        {postSlug ? <BlogPost slug={postSlug} onBack={onBackToIndex} /> : <BlogIndex />}
      </Suspense>
    </div>
  );
}

function RoutePending() {
  return <p className="text-sm text-gray-500 p-8">Loading...</p>;
}
