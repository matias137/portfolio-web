import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FALLBACK_CASE_DETAILS,
  PROJECTS,
  type ProjectCaseDetail,
  type ProjectItem,
  type ProjectSlug,
} from './data/portfolioData';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ProjectBoxes } from './components/ProjectBoxes';
import { CaseStudyPage } from './components/CaseStudyPage';
import { AboutSection } from './components/AboutSection';
import { FooterStackBanner } from './components/FooterStackBanner';

const API_URL = (import.meta.env.VITE_API_URL as string | undefined)?.trim() || '';
const VALID_SLUGS: ProjectSlug[] = ['eor', 'dash', 'base', 'operativas-mdm'];

function getInitialLens(): string | null {
  const params = new URLSearchParams(window.location.search);
  const lens = params.get('perfil')?.trim().toLowerCase();
  return lens || null;
}

function parseCaseSlug(pathname: string): ProjectSlug | null {
  const match = pathname.match(/^\/caso\/([a-z0-9-]+)\/?$/i);
  if (!match) return null;
  const candidate = match[1].toLowerCase() as ProjectSlug;
  return VALID_SLUGS.includes(candidate) ? candidate : null;
}

export function App() {
  const [projects, setProjects] = useState<ProjectItem[]>(PROJECTS);
  const [activeLens, setActiveLens] = useState<string | null>(() => getInitialLens());
  const [activeCaseSlug, setActiveCaseSlug] = useState<ProjectSlug | null>(() =>
    parseCaseSlug(window.location.pathname)
  );
  const [activeDetail, setActiveDetail] = useState<ProjectCaseDetail | null>(null);
  const [detailSource, setDetailSource] = useState<'postgres' | 'memory-seed' | 'fallback'>('fallback');
  const [activeSection, setActiveSection] = useState<string>('inicio');

  const detailCacheRef = useRef<
    Map<string, { detail: ProjectCaseDetail; source: 'postgres' | 'memory-seed' }>
  >(new Map());

  // Sincronización con Back/Forward del navegador
  useEffect(() => {
    const onPopState = () => {
      setActiveCaseSlug(parseCaseSlug(window.location.pathname));
      setActiveLens(getInitialLens());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Capa C1: Hidratación progresiva desde Backend Hot RAM
  useEffect(() => {
    if (!API_URL) return;
    const controller = new AbortController();
    const qs = activeLens ? `?perfil=${encodeURIComponent(activeLens)}` : '';

    fetch(`${API_URL}/api/portfolio${qs}`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.projects) && data.projects.length > 0) {
          setProjects(data.projects as ProjectItem[]);
        }
      })
      .catch(() => {
        // Mantiene fallback estático
      });

    return () => controller.abort();
  }, [activeLens]);

  // Capa C2 On-Demand: Consulta detalles y fixtures mockup SOLO al abrir /caso/:slug
  useEffect(() => {
    if (!activeCaseSlug) {
      setActiveDetail(null);
      return;
    }

    const cached = detailCacheRef.current.get(activeCaseSlug);
    if (cached) {
      setActiveDetail(cached.detail);
      setDetailSource(cached.source);
      return;
    }

    setActiveDetail(FALLBACK_CASE_DETAILS[activeCaseSlug]);
    setDetailSource('fallback');

    if (!API_URL) return;
    const controller = new AbortController();

    fetch(`${API_URL}/api/projects/${encodeURIComponent(activeCaseSlug)}/details`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.slug) {
          const entry = {
            detail: data as ProjectCaseDetail,
            source: (data.source === 'postgres' ? 'postgres' : 'memory-seed') as
              | 'postgres'
              | 'memory-seed',
          };
          detailCacheRef.current.set(activeCaseSlug, entry);
          setActiveDetail(entry.detail);
          setDetailSource(entry.source);
        }
      })
      .catch(() => {
        // Mantiene fallback local
      });

    return () => controller.abort();
  }, [activeCaseSlug]);

  useEffect(() => {
    if (activeCaseSlug) return;
    const sections = ['inicio', 'proyectos', 'sobre-mi'];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting);
        if (visible?.target.id) {
          setActiveSection(visible.target.id);
        }
      },
      { rootMargin: '-30% 0px -55% 0px' }
    );

    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [activeCaseSlug]);

  const orderedProjects = useMemo(() => {
    if (!activeLens) return projects;
    const core = projects
      .filter((p) => p.tier === 'core')
      .sort((a, b) => {
        const aScore = a.lensTags.includes(activeLens) ? 1 : 0;
        const bScore = b.lensTags.includes(activeLens) ? 1 : 0;
        return bScore - aScore;
      });
    const complementary = projects.filter((p) => p.tier === 'complementary');
    return [...core, ...complementary];
  }, [projects, activeLens]);

  const buildCaseHref = useCallback(
    (slug: ProjectSlug) => {
      const qs = activeLens ? `?perfil=${encodeURIComponent(activeLens)}` : '';
      return `/caso/${slug}${qs}`;
    },
    [activeLens]
  );

  const handleOpenCase = useCallback(
    (slug: ProjectSlug) => {
      window.history.pushState({}, '', buildCaseHref(slug));
      setActiveCaseSlug(slug);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [buildCaseHref]
  );

  const handleNavigateHome = useCallback(
    (sectionHash?: string) => {
      const qs = activeLens ? `?perfil=${encodeURIComponent(activeLens)}` : '';
      const targetUrl = `/${qs}${sectionHash ?? ''}`;
      window.history.pushState({}, '', targetUrl);
      setActiveCaseSlug(null);

      if (sectionHash) {
        const id = sectionHash.replace('#', '');
        window.requestAnimationFrame(() => {
          document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
        });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [activeLens]
  );

  const handleClearLens = () => {
    setActiveLens(null);
    const url = new URL(window.location.href);
    url.searchParams.delete('perfil');
    window.history.replaceState({}, '', url.toString());
  };

  const activeProject = activeCaseSlug
    ? orderedProjects.find((p) => p.slug === activeCaseSlug) ?? null
    : null;

  return (
    <>
      <a href={activeProject ? '#decisions-heading' : '#proyectos'} className="skip-link">
        {activeProject ? 'Saltar a decisiones de producto' : 'Saltar a los casos'}
      </a>
      <Navbar
        activeSection={activeSection}
        isCasePage={Boolean(activeProject)}
        onNavigateHome={handleNavigateHome}
      />
      <main>
        {activeProject ? (
          <CaseStudyPage
            project={activeProject}
            allProjects={orderedProjects}
            detail={activeDetail}
            detailSource={detailSource}
            onBack={() => handleNavigateHome('#proyectos')}
            onNavigateCase={handleOpenCase}
          />
        ) : (
          <>
            <Hero activeLens={activeLens} onClearLens={handleClearLens} />
            <ProjectBoxes
              projects={orderedProjects}
              buildCaseHref={buildCaseHref}
              onOpenCase={handleOpenCase}
            />
            <AboutSection />
          </>
        )}
      </main>
      <FooterStackBanner activeLens={activeLens} />
    </>
  );
}
