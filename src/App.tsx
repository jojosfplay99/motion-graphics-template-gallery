import React, { useEffect, useMemo, useState } from 'react';
import {
  TEMPLATE_CATEGORIES,
  TEMPLATE_REGISTRY,
  type TemplateCategory,
  type TemplateRegistryEntry,
} from './templates/registry';
import { GalleryCard } from './components/GalleryCard';
import { InspectorModal } from './components/InspectorModal';
import { BrandThemeDrawer } from './components/BrandThemeDrawer';
import {
  BRAND_THEME_STORAGE_KEY,
  CUSTOM_THEMES_STORAGE_KEY,
  DEFAULT_BRAND_THEME,
  themeToPropOverrides,
  type BrandTheme,
} from './types/brandTheme';

const STORAGE_KEY = 'remotion_gallery_saved_templates_v1';

export type SavedTemplatesMap = Record<
  string,
  { savedAt: string; props: Record<string, unknown> }
>;

export const App: React.FC = () => {
  const [category, setCategory] = useState<'All' | TemplateCategory>('All');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);
  const [activeTemplate, setActiveTemplate] = useState<TemplateRegistryEntry | null>(null);
  const [savedMap, setSavedMap] = useState<SavedTemplatesMap>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });
  const [brandTheme, setBrandTheme] = useState<BrandTheme>(() => {
    try {
      const raw = localStorage.getItem(BRAND_THEME_STORAGE_KEY);
      return raw ? { ...DEFAULT_BRAND_THEME, ...JSON.parse(raw) } : DEFAULT_BRAND_THEME;
    } catch {
      return DEFAULT_BRAND_THEME;
    }
  });
  const [customThemes, setCustomThemes] = useState<BrandTheme[]>(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_THEMES_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [applyThemeToGallery, setApplyThemeToGallery] = useState(true);
  const [themeDrawerOpen, setThemeDrawerOpen] = useState(false);

  // Persist active brand theme and update studio accent CSS variables
  useEffect(() => {
    try {
      localStorage.setItem(BRAND_THEME_STORAGE_KEY, JSON.stringify(brandTheme));
    } catch {}
    if (/^#[0-9A-Fa-f]{6}$/.test(brandTheme.accent)) {
      document.documentElement.style.setProperty('--lime', brandTheme.accent);
    }
    if (/^#[0-9A-Fa-f]{6}$/.test(brandTheme.accentDark)) {
      document.documentElement.style.setProperty('--lime-dark', brandTheme.accentDark);
    }
  }, [brandTheme]);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_THEMES_STORAGE_KEY, JSON.stringify(customThemes));
    } catch {}
  }, [customThemes]);

  const brandOverrides = useMemo(
    () => (applyThemeToGallery ? themeToPropOverrides(brandTheme) : undefined),
    [applyThemeToGallery, brandTheme]
  );

  // Hydrate saved templates from local disk (saved-templates.json) on load
  useEffect(() => {
    fetch('/__saved')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && typeof data === 'object') {
          setSavedMap(data);
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
          } catch {}
        }
      })
      .catch(() => {});
  }, []);

  const handleSaveTemplate = async (
    templateId: string,
    props: Record<string, unknown> | null
  ) => {
    const next: SavedTemplatesMap = { ...savedMap };
    if (props === null) {
      delete next[templateId];
    } else {
      next[templateId] = { savedAt: new Date().toISOString(), props };
    }
    setSavedMap(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}

    try {
      const resp = await fetch('/__saved', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ templateId, props }),
      });
      if (resp.ok) {
        const persisted = await resp.json();
        setSavedMap(persisted);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
      }
    } catch {
      // localStorage fallback already updated
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return TEMPLATE_REGISTRY.filter((t) => {
      if (category !== 'All' && t.category !== category) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)
      );
    });
  }, [category, search]);

  useEffect(() => {
    setPage(1);
  }, [category, search, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * pageSize;
  const paginated = useMemo(
    () => filtered.slice(startIndex, startIndex + pageSize),
    [filtered, startIndex, pageSize]
  );

  const visiblePageNumbers = useMemo(() => {
    const pages: Array<number | 'ellipsis'> = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
      return pages;
    }
    pages.push(1);
    if (currentPage > 3) pages.push('ellipsis');
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    if (currentPage < totalPages - 2) pages.push('ellipsis');
    pages.push(totalPages);
    return pages;
  }, [totalPages, currentPage]);

  const goToPage = (nextPage: number) => {
    const clamped = Math.max(1, Math.min(totalPages, nextPage));
    if (clamped === currentPage) return;
    setPage(clamped);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div className="brand-block">
          <div className="brand-dot" />
          <div>
            <h1>Remotion Template Gallery &amp; Live Overlay Preview</h1>
            <p>
              2.0-topic-span schema · Transparent alpha templates · Low-RAM grid (hover to play, click to inspect over video)
            </p>
          </div>
        </div>

        <div className="top-bar-actions">
          <button
            type="button"
            className="btn-brand-theme"
            onClick={() => setThemeDrawerOpen(true)}
            title="Open Branding Theme color combiner"
          >
            <span className="brand-dots-mini" aria-hidden="true">
              <span style={{ backgroundColor: brandTheme.accent }} />
              <span style={{ backgroundColor: brandTheme.lineColor }} />
              <span style={{ backgroundColor: brandTheme.surface }} />
              <span style={{ backgroundColor: brandTheme.pillBg }} />
            </span>
            <span>Brand Theme</span>
          </button>

          <div className="search-wrap">
            <input
              type="search"
              placeholder="Search templates by name, id, or category…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </header>

      <nav className="filter-tabs" aria-label="Template Categories">
        {TEMPLATE_CATEGORIES.map((cat) => (
          <button
            key={cat}
            className={`tab-btn ${category === cat ? 'active' : ''}`}
            onClick={() => setCategory(cat)}
          >
            {cat}
          </button>
        ))}
        <span className="count-pill">
          {filtered.length} template(s) · {Object.keys(savedMap).length} saved
        </span>
      </nav>

      <main className="gallery-grid">
        {paginated.map((tpl) => (
          <GalleryCard
            key={tpl.id}
            template={tpl}
            savedProps={savedMap[tpl.id]?.props}
            brandOverrides={savedMap[tpl.id]?.props ? undefined : brandOverrides}
            onSelect={setActiveTemplate}
          />
        ))}
        {filtered.length === 0 && (
          <div className="empty-state">No templates match &ldquo;{search}&rdquo;.</div>
        )}
      </main>

      {filtered.length > 0 && (
        <nav className="pagination-bar" aria-label="Gallery Pagination">
          <div className="pagination-info">
            Showing {startIndex + 1}–{Math.min(startIndex + pageSize, filtered.length)} of {filtered.length}
          </div>

          <div className="pagination-controls">
            <button
              type="button"
              className="page-btn"
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage <= 1}
            >
              Prev
            </button>
            {visiblePageNumbers.map((item, idx) =>
              item === 'ellipsis' ? (
                <span key={`ellipsis-${idx}`} className="page-ellipsis" aria-hidden="true">
                  …
                </span>
              ) : (
                <button
                  key={item}
                  type="button"
                  className={`page-btn ${currentPage === item ? 'active' : ''}`}
                  onClick={() => goToPage(item)}
                  aria-current={currentPage === item ? 'page' : undefined}
                >
                  {item}
                </button>
              )
            )}
            <button
              type="button"
              className="page-btn"
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage >= totalPages}
            >
              Next
            </button>
          </div>

          <label className="pagination-size">
            <span>Per page</span>
            <select
              className="res-select"
              value={pageSize}
              onChange={(e) => setPageSize(parseInt(e.target.value, 10))}
            >
              <option value={9}>9</option>
              <option value={12}>12</option>
              <option value={18}>18</option>
              <option value={24}>24</option>
            </select>
          </label>
        </nav>
      )}

      {activeTemplate && (
        <InspectorModal
          template={activeTemplate}
          savedProps={savedMap[activeTemplate.id]?.props}
          brandTheme={brandTheme}
          onSave={handleSaveTemplate}
          onClose={() => setActiveTemplate(null)}
        />
      )}

      {themeDrawerOpen && (
        <BrandThemeDrawer
          theme={brandTheme}
          customThemes={customThemes}
          applyToGallery={applyThemeToGallery}
          onChangeTheme={setBrandTheme}
          onToggleApplyToGallery={setApplyThemeToGallery}
          onSaveCustomTheme={(t) => setCustomThemes((prev) => [...prev, t])}
          onDeleteCustomTheme={(id) => {
            setCustomThemes((prev) => prev.filter((t) => t.id !== id));
            if (brandTheme.id === id) setBrandTheme(DEFAULT_BRAND_THEME);
          }}
          onClose={() => setThemeDrawerOpen(false)}
        />
      )}
    </div>
  );
};
