import React, { useEffect, useMemo, useState } from 'react';
import {
  TEMPLATE_CATEGORIES,
  TEMPLATE_REGISTRY,
  type TemplateCategory,
  type TemplateRegistryEntry,
} from './templates/registry';
import { GalleryCard, type TemplateMetaOverride } from './components/GalleryCard';
import { InspectorModal } from './components/InspectorModal';
import { BrandThemeDrawer } from './components/BrandThemeDrawer';
import {
  BRAND_IDENTITY_STORAGE_KEY,
  BRAND_THEME_STORAGE_KEY,
  CUSTOM_THEMES_STORAGE_KEY,
  DEFAULT_BRAND_IDENTITY,
  DEFAULT_BRAND_THEME,
  readableTextOn,
  themeToPropOverrides,
  type BrandIdentity,
  type BrandTheme,
} from './types/brandTheme';
import {
  deleteSavedTemplate,
  getSetting,
  isIndexedDbAvailable,
  loadAllSavedTemplates,
  migrateLocalStorageToIdb,
  putSavedTemplate,
  setSetting,
} from './utils/idbStorage';

const STORAGE_KEY = 'remotion_gallery_saved_templates_v1';
const META_STORAGE_KEY = 'remotion_gallery_template_meta_v1';

export type SavedTemplatesMap = Record<
  string,
  { savedAt: string; props: Record<string, unknown> }
>;

export type TemplateMetaMap = Record<string, TemplateMetaOverride>;

type GalleryView = 'all' | 'saved';

export const App: React.FC = () => {
  const [view, setView] = useState<GalleryView>('all');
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
  const [applyLogoToTemplates, setApplyLogoToTemplates] = useState(true);
  const [brandIdentity, setBrandIdentity] = useState<BrandIdentity>(() => {
    try {
      const raw = localStorage.getItem(BRAND_IDENTITY_STORAGE_KEY);
      return raw ? { ...DEFAULT_BRAND_IDENTITY, ...JSON.parse(raw) } : DEFAULT_BRAND_IDENTITY;
    } catch {
      return DEFAULT_BRAND_IDENTITY;
    }
  });
  const [themeDrawerOpen, setThemeDrawerOpen] = useState(false);
  const [dbReady, setDbReady] = useState(false);
  const [dbAvailable, setDbAvailable] = useState(false);
  const [dbNoticeDismissed, setDbNoticeDismissed] = useState(false);
  const [templateMetaMap, setTemplateMetaMap] = useState<TemplateMetaMap>(() => {
    try {
      const raw = localStorage.getItem(META_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  // Hydrate persistently from IndexedDB (migrating legacy localStorage on first run)
  useEffect(() => {
    let active = true;
    (async () => {
      let idbTemplates: SavedTemplatesMap = {};
      if (isIndexedDbAvailable()) {
        try {
          await migrateLocalStorageToIdb({
            templatesKey: STORAGE_KEY,
            brandThemeKey: BRAND_THEME_STORAGE_KEY,
            customThemesKey: CUSTOM_THEMES_STORAGE_KEY,
          });
          const [
            loadedTemplates,
            storedTheme,
            storedCustomThemes,
            storedApply,
            storedDismissed,
            storedIdentity,
            storedApplyLogo,
            storedMetaMap,
          ] = await Promise.all([
            loadAllSavedTemplates(),
            getSetting<BrandTheme>('brand_theme'),
            getSetting<BrandTheme[]>('custom_themes'),
            getSetting<boolean>('apply_theme_to_gallery'),
            getSetting<boolean>('db_notice_dismissed'),
            getSetting<BrandIdentity>('brand_identity'),
            getSetting<boolean>('apply_logo_to_templates'),
            getSetting<TemplateMetaMap>('template_meta_overrides'),
          ]);
          if (!active) return;
          idbTemplates = Object.fromEntries(
            Object.entries(loadedTemplates).map(([id, entry]) => [
              id,
              entry?.props ? { ...entry, props: stripTempVideoUrls(entry.props) } : entry,
            ])
          );
          setDbAvailable(true);
          if (Object.keys(idbTemplates).length > 0) {
            setSavedMap(idbTemplates);
          }
          if (storedTheme && typeof storedTheme === 'object') {
            setBrandTheme({ ...DEFAULT_BRAND_THEME, ...storedTheme });
          }
          if (Array.isArray(storedCustomThemes)) {
            setCustomThemes(storedCustomThemes);
          }
          if (typeof storedApply === 'boolean') {
            setApplyThemeToGallery(storedApply);
          }
          if (typeof storedDismissed === 'boolean') {
            setDbNoticeDismissed(storedDismissed);
          }
          if (storedIdentity && typeof storedIdentity === 'object') {
            setBrandIdentity({ ...DEFAULT_BRAND_IDENTITY, ...storedIdentity });
          }
          if (typeof storedApplyLogo === 'boolean') {
            setApplyLogoToTemplates(storedApplyLogo);
          }
          if (storedMetaMap && typeof storedMetaMap === 'object') {
            setTemplateMetaMap(storedMetaMap);
          }
        } catch {
          if (active) setDbAvailable(false);
        }
      }

      // Optionally merge any local disk presets from Vite dev middleware (/__saved)
      try {
        const resp = await fetch('/__saved');
        const ct = resp.headers.get('content-type') || '';
        if (resp.ok && ct.includes('application/json')) {
          const diskData = (await resp.json()) as SavedTemplatesMap;
          if (active && diskData && typeof diskData === 'object') {
            const merged: SavedTemplatesMap = { ...diskData };
            for (const [id, entry] of Object.entries(idbTemplates)) {
              if (!merged[id] || entry.savedAt >= merged[id].savedAt) {
                merged[id] = entry;
              }
            }
            setSavedMap(merged);
            for (const [id, entry] of Object.entries(merged)) {
              if (!idbTemplates[id] && entry?.props) {
                await putSavedTemplate(id, entry.savedAt || new Date().toISOString(), entry.props).catch(() => {});
              }
            }
          }
        }
      } catch {
        // Static hosting (e.g. Vercel) relies solely on IndexedDB
      } finally {
        if (active) setDbReady(true);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  // Persist active brand theme and update studio accent CSS variables with readable contrast
  useEffect(() => {
    if (/^#[0-9A-Fa-f]{6}$/.test(brandTheme.accent)) {
      document.documentElement.style.setProperty('--accent', brandTheme.accent);
      document.documentElement.style.setProperty('--accent-contrast', readableTextOn(brandTheme.accent));
    }
    if (/^#[0-9A-Fa-f]{6}$/.test(brandTheme.accentDark)) {
      document.documentElement.style.setProperty('--accent-dark', brandTheme.accentDark);
    }
    if (!dbReady) return;
    if (dbAvailable) {
      void setSetting('brand_theme', brandTheme).catch(() => {});
    } else {
      try {
        localStorage.setItem(BRAND_THEME_STORAGE_KEY, JSON.stringify(brandTheme));
      } catch {}
    }
  }, [brandTheme, dbReady, dbAvailable]);

  useEffect(() => {
    if (!dbReady) return;
    if (dbAvailable) {
      void setSetting('custom_themes', customThemes).catch(() => {});
    } else {
      try {
        localStorage.setItem(CUSTOM_THEMES_STORAGE_KEY, JSON.stringify(customThemes));
      } catch {}
    }
  }, [customThemes, dbReady, dbAvailable]);

  useEffect(() => {
    if (!dbReady || !dbAvailable) return;
    void setSetting('apply_theme_to_gallery', applyThemeToGallery).catch(() => {});
  }, [applyThemeToGallery, dbReady, dbAvailable]);

  useEffect(() => {
    if (!dbReady) return;
    if (dbAvailable) {
      void setSetting('brand_identity', brandIdentity).catch(() => {});
    } else {
      try {
        localStorage.setItem(BRAND_IDENTITY_STORAGE_KEY, JSON.stringify(brandIdentity));
      } catch {}
    }
  }, [brandIdentity, dbReady, dbAvailable]);

  useEffect(() => {
    if (!dbReady || !dbAvailable) return;
    void setSetting('apply_logo_to_templates', applyLogoToTemplates).catch(() => {});
  }, [applyLogoToTemplates, dbReady, dbAvailable]);

  useEffect(() => {
    if (!dbReady) return;
    if (dbAvailable) {
      void setSetting('template_meta_overrides', templateMetaMap).catch(() => {});
    } else {
      try {
        localStorage.setItem(META_STORAGE_KEY, JSON.stringify(templateMetaMap));
      } catch {}
    }
  }, [templateMetaMap, dbReady, dbAvailable]);

  const handleUpdateTemplateMeta = (
    templateId: string,
    next: TemplateMetaOverride | null
  ) => {
    setTemplateMetaMap((prev) => {
      const updated = { ...prev };
      if (!next || (!next.name && next.description === undefined)) {
        delete updated[templateId];
      } else {
        updated[templateId] = next;
      }
      return updated;
    });
  };

  const handleDismissDbNotice = () => {
    setDbNoticeDismissed(true);
    if (dbAvailable) {
      void setSetting('db_notice_dismissed', true).catch(() => {});
    }
  };

  const brandOverrides = useMemo(
    () => (applyThemeToGallery ? themeToPropOverrides(brandTheme) : undefined),
    [applyThemeToGallery, brandTheme]
  );

  const stripTempVideoUrls = (props: Record<string, unknown>): Record<string, unknown> => {
    const clean: Record<string, unknown> = { ...props };
    for (const [k, v] of Object.entries(clean)) {
      if (
        typeof v === 'string' &&
        (v.startsWith('blob:') || (k.endsWith('_video_url') && v.startsWith('data:video/')))
      ) {
        clean[k] = '';
      }
    }
    return clean;
  };

  const handleSaveTemplate = async (
    templateId: string,
    props: Record<string, unknown> | null
  ) => {
    const savedAt = new Date().toISOString();
    const cleanProps = props === null ? null : stripTempVideoUrls(props);
    const next: SavedTemplatesMap = { ...savedMap };
    if (cleanProps === null) {
      delete next[templateId];
    } else {
      next[templateId] = { savedAt, props: cleanProps };
    }
    setSavedMap(next);

    if (dbAvailable) {
      try {
        if (cleanProps === null) {
          await deleteSavedTemplate(templateId);
        } else {
          await putSavedTemplate(templateId, savedAt, cleanProps);
        }
      } catch {
        // Fallback below
      }
    } else {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {}
    }

    try {
      const resp = await fetch('/__saved', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ templateId, props: cleanProps }),
      });
      const ct = resp.headers.get('content-type') || '';
      if (resp.ok && ct.includes('application/json')) {
        await resp.json();
      }
    } catch {
      // IndexedDB already persisted changes
    }
  };

  const savedCount = Object.keys(savedMap).length;
  const hasActiveFilters = search.trim().length > 0 || category !== 'All';

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return TEMPLATE_REGISTRY.filter((t) => {
      if (view === 'saved' && !savedMap[t.id]) return false;
      if (category !== 'All' && t.category !== category) return false;
      if (!q) return true;
      const custom = templateMetaMap[t.id];
      const displayName = (custom?.name || t.name).toLowerCase();
      const displayDesc = (custom?.description ?? t.description).toLowerCase();
      return (
        displayName.includes(q) ||
        t.name.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        displayDesc.includes(q) ||
        t.description.toLowerCase().includes(q)
      );
    });
  }, [view, savedMap, category, search, templateMetaMap]);

  useEffect(() => {
    setPage(1);
  }, [view, category, search, pageSize]);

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

  const resetFilters = () => {
    setSearch('');
    setCategory('All');
  };

  const handleGoHome = () => {
    setView('all');
    setCategory('All');
    setSearch('');
    setPage(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div className="top-bar-inner">
          <button
            type="button"
            className="brand-link"
            onClick={handleGoHome}
            title="Back to all templates"
          >
            {brandIdentity.logoUrl ? (
              <img
                src={brandIdentity.logoUrl}
                alt={brandIdentity.companyName || 'Company logo'}
                className="header-brand-logo"
              />
            ) : (
              <span className="brand-mark" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <rect x="3" y="4" width="18" height="16" rx="3" stroke="currentColor" strokeWidth="2.2" />
                  <path d="M10 9.5L15.5 12L10 14.5V9.5Z" fill="currentColor" />
                </svg>
              </span>
            )}
            <span className="brand-wordmark">
              {brandIdentity.companyName || 'Motion Gallery'}
            </span>
          </button>

          <nav className="top-nav" aria-label="Workspace view">
            <button
              type="button"
              className={`nav-pill ${view === 'all' ? 'active' : ''}`}
              onClick={() => setView('all')}
              aria-pressed={view === 'all'}
            >
              All Templates
              <span className="nav-count">{TEMPLATE_REGISTRY.length}</span>
            </button>
            <button
              type="button"
              className={`nav-pill ${view === 'saved' ? 'active' : ''}`}
              onClick={() => setView('saved')}
              aria-pressed={view === 'saved'}
            >
              Saved
              <span className="nav-count">{savedCount}</span>
            </button>
          </nav>

          <div className="top-bar-actions">
            <button
              type="button"
              className="btn-brand-theme"
              onClick={() => setThemeDrawerOpen(true)}
              title="Customize your colors, company name, and logo"
            >
              <span className="brand-dots-mini" aria-hidden="true">
                <span style={{ backgroundColor: brandTheme.accent }} />
                <span style={{ backgroundColor: brandTheme.lineColor }} />
                <span style={{ backgroundColor: brandTheme.surface }} />
              </span>
              <span>Brand Theme</span>
            </button>
          </div>
        </div>
      </header>

      <main className="workspace-main">
        <section className="workspace-hero">
          <div className="workspace-hero-text">
            <h1>
              {view === 'saved'
                ? 'Saved Templates'
                : brandIdentity.companyName
                ? `${brandIdentity.companyName} Templates`
                : 'Motion Graphics Studio'}
            </h1>
            <p>
              {view === 'saved'
                ? 'Templates you customized and saved in this browser. Click any card to keep editing or export.'
                : brandIdentity.tagline ||
                  'Browse, customize colors and text, preview live over your own video, and export transparent overlays.'}
            </p>
          </div>
          <div className="workspace-stats">
            <strong>{filtered.length}</strong> of {view === 'saved' ? savedCount : TEMPLATE_REGISTRY.length} shown
            {savedCount > 0 && view === 'all' ? ` · ${savedCount} saved` : ''}
          </div>
        </section>

        {dbReady && dbAvailable && !dbNoticeDismissed && (
          <div className="db-notice-banner" role="status" aria-live="polite">
            <div className="db-notice-content">
              <div className="db-notice-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <ellipse cx="12" cy="5" rx="8" ry="3" stroke="currentColor" strokeWidth="2" />
                  <path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5" stroke="currentColor" strokeWidth="2" />
                  <path d="M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3" stroke="currentColor" strokeWidth="2" />
                </svg>
              </div>
              <span>
                <strong>Saved automatically in this browser (IndexedDB).</strong> Your customized templates, uploaded logos, icons, and brand themes stay safe across refreshes.
              </span>
            </div>
            <button
              type="button"
              className="btn btn-secondary db-notice-dismiss"
              onClick={handleDismissDbNotice}
            >
              Got it
            </button>
          </div>
        )}

        <section className="workspace-toolbar" aria-label="Search and filter templates">
          <div className="toolbar-search-row">
            <div className="search-wrap">
              <svg
                className="search-icon"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
                <path d="M20 20L16.5 16.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <input
                type="search"
                placeholder="Search by name, style, or category…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search templates"
              />
              {search && (
                <button
                  type="button"
                  className="search-clear-btn"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </button>
              )}
            </div>

            {hasActiveFilters && (
              <div className="toolbar-meta">
                <button
                  type="button"
                  className="btn-reset-filters"
                  onClick={resetFilters}
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>

          <nav className="filter-tabs" aria-label="Template Categories">
            {TEMPLATE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`tab-btn ${category === cat ? 'active' : ''}`}
                onClick={() => setCategory(cat)}
                aria-pressed={category === cat}
              >
                {cat}
              </button>
            ))}
          </nav>
        </section>

        <section className="gallery-grid" aria-label="Templates">
          {paginated.map((tpl) => {
            const shape = tpl.schema.shape;
            const logoOverrides: Record<string, string> = {};
            if (applyLogoToTemplates && brandIdentity.logoUrl) {
              if ('logo_url' in shape) logoOverrides.logo_url = brandIdentity.logoUrl;
              if ('custom_icon_url' in shape) logoOverrides.custom_icon_url = brandIdentity.logoUrl;
            }
            const combinedOverrides =
              brandOverrides || Object.keys(logoOverrides).length > 0
                ? { ...(brandOverrides ?? {}), ...logoOverrides }
                : undefined;
            return (
              <GalleryCard
                key={tpl.id}
                template={tpl}
                savedProps={savedMap[tpl.id]?.props}
                brandOverrides={savedMap[tpl.id]?.props ? undefined : combinedOverrides}
                customMeta={templateMetaMap[tpl.id]}
                onUpdateMeta={handleUpdateTemplateMeta}
                onSelect={setActiveTemplate}
              />
            );
          })}

          {filtered.length === 0 && (
            <div className="empty-state">
              <div className="empty-state-icon" aria-hidden="true">
                {view === 'saved' && savedCount === 0 ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M19 21L12 16L5 21V5C5 3.9 5.9 3 7 3H17C18.1 3 19 3.9 19 5V21Z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
                    <path d="M20 20L16.5 16.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                )}
              </div>
              {view === 'saved' && savedCount === 0 ? (
                <>
                  <h3>No saved templates yet</h3>
                  <p>
                    Open any template, tweak its text, colors, or icon, and click Save Template to keep it here.
                  </p>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setView('all')}
                  >
                    Browse All Templates
                  </button>
                </>
              ) : (
                <>
                  <h3>No matching templates</h3>
                  <p>
                    Try a different keyword or clear your filters to view all available motion graphics.
                  </p>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={resetFilters}
                  >
                    Clear Filters
                  </button>
                </>
              )}
            </div>
          )}
        </section>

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
      </main>

      {activeTemplate && (
        <InspectorModal
          template={activeTemplate}
          savedProps={savedMap[activeTemplate.id]?.props}
          brandTheme={brandTheme}
          brandIdentity={brandIdentity}
          applyLogoToTemplates={applyLogoToTemplates}
          customMeta={templateMetaMap[activeTemplate.id]}
          onUpdateMeta={handleUpdateTemplateMeta}
          onSave={handleSaveTemplate}
          onClose={() => setActiveTemplate(null)}
        />
      )}

      {themeDrawerOpen && (
        <BrandThemeDrawer
          theme={brandTheme}
          identity={brandIdentity}
          customThemes={customThemes}
          applyToGallery={applyThemeToGallery}
          applyLogoToTemplates={applyLogoToTemplates}
          onChangeTheme={setBrandTheme}
          onChangeIdentity={setBrandIdentity}
          onToggleApplyToGallery={setApplyThemeToGallery}
          onToggleApplyLogoToTemplates={setApplyLogoToTemplates}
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
