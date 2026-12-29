import type React from 'react';
import { BRAND_PALETTE } from '../types/cueSchema';
import { RveTemplatePropsSchema, wrapRveTemplate } from './RveTemplateWrapper';
import type { TemplateCategory, TemplateRegistryEntry } from './registry';

const RVE_MODULES = import.meta.glob<{ default: React.FC }>('./rve/*.tsx', { eager: true });

interface RveMeta {
  file: string;
  name: string;
  category: TemplateCategory;
  description: string;
  transparentDefault?: boolean;
}

const RVE_META: RveMeta[] = [
  // Charts & Data (9)
  { file: 'chart-animation.tsx', name: 'Bar Chart', category: 'Charts & Data', description: 'Animated SVG bar chart with staggered bar growth' },
  { file: 'line-chart.tsx', name: 'Line Chart', category: 'Charts & Data', description: 'SVG polyline drawing left-to-right with data points' },
  { file: 'pie-chart.tsx', name: 'Pie Chart', category: 'Charts & Data', description: 'Segmented circle with sequential segment reveals' },
  { file: 'donut-chart.tsx', name: 'Donut Chart', category: 'Charts & Data', description: 'Ring chart with animated segments and centre metric' },
  { file: 'area-chart.tsx', name: 'Area Chart', category: 'Charts & Data', description: 'Gradient-filled area under a line, revealing left to right' },
  { file: 'progress-bars.tsx', name: 'Progress Bars', category: 'Charts & Data', description: 'Horizontal bars filling to different widths' },
  { file: 'stat-counter.tsx', name: 'Stat Counter', category: 'Charts & Data', description: 'Large number counting up with comma formatting' },
  { file: 'comparison-chart.tsx', name: 'Comparison Chart', category: 'Charts & Data', description: 'Side-by-side before/after metric comparison' },
  { file: 'circular-progress.tsx', name: 'Circular Progress', category: 'Charts & Data', description: 'Animated progress ring with percentage' },

  // Text (9)
  { file: 'animated-text.tsx', name: 'Animated Text', category: 'Text', description: 'Character-by-character text reveal' },
  { file: 'bounce-text.tsx', name: 'Bounce Text', category: 'Text', description: 'Spring bounce entrance for titles' },
  { file: 'bubble-pop-text.tsx', name: 'Bubble Pop Text', category: 'Text', description: 'Characters pop in inside bubbles' },
  { file: 'floating-bubble-text.tsx', name: 'Floating Text Chip', category: 'Text', description: 'Floating label with sine-wave wobble' },
  { file: 'glitch-text.tsx', name: 'Glitch Text', category: 'Text', description: 'RGB split glitch with decay' },
  { file: 'popping-text.tsx', name: 'Popping Scale Text', category: 'Text', description: 'Spring-based scale pop entrance' },
  { file: 'pulsing-text.tsx', name: 'Pulsing Text', category: 'Text', description: 'Continuous scale pulse for emphasis' },
  { file: 'slide-text.tsx', name: 'Slide Text', category: 'Text', description: 'Directional slide-in text' },
  { file: 'typewriter-subtitle.tsx', name: 'Typewriter Subtitle', category: 'Text', description: 'Character-by-character typing with cursor' },

  // Content Animation (9)
  { file: 'animated-list.tsx', name: 'Animated List', category: 'Content', description: 'Staggered list item entrance' },
  { file: 'card-flip.tsx', name: 'Card Flip', category: 'Content', description: '3D card flip with front/back content' },
  { file: 'countdown-timer.tsx', name: 'Countdown Timer', category: 'Content', description: '5-4-3-2-1-GO with spring scale' },
  { file: 'notification-pop.tsx', name: 'Notification Pop', category: 'Content', description: 'Stacking notification toasts' },
  { file: 'particle-explosion.tsx', name: 'Particle Explosion', category: 'Content', description: 'Burst particles from centre' },
  { file: 'progress-steps.tsx', name: 'Progress Steps', category: 'Content', description: 'Step indicator filling in sequence' },
  { file: 'rotating-carousel.tsx', name: 'Rotating Carousel', category: 'Content', description: '3D rotating card carousel' },
  { file: 'sound-wave.tsx', name: 'Sound Wave', category: 'Content', description: 'Audio waveform bar visualiser' },
  { file: 'text-highlight.tsx', name: 'Text Highlight', category: 'Content', description: 'Sequential word highlighting' },

  // Background (9)
  { file: 'bokeh-circles.tsx', name: 'Bokeh Circles', category: 'Background', description: 'Floating soft circles with drift', transparentDefault: false },
  { file: 'geometric-patterns.tsx', name: 'Geometric Patterns', category: 'Background', description: 'Rotating/scaling geometric shapes', transparentDefault: false },
  { file: 'gradient-shift.tsx', name: 'Gradient Shift', category: 'Background', description: 'Slowly shifting ambient gradient', transparentDefault: false },
  { file: 'grid-pulse.tsx', name: 'Grid Pulse', category: 'Background', description: 'Dot grid with ripple wave pulse', transparentDefault: false },
  { file: 'liquid-wave.tsx', name: 'Liquid Wave', category: 'Background', description: 'Flowing SVG wave shapes', transparentDefault: false },
  { file: 'matrix-rain.tsx', name: 'Matrix Rain', category: 'Background', description: 'Falling code rain columns', transparentDefault: false },
  { file: 'noise-grain.tsx', name: 'Noise Grain', category: 'Background', description: 'Subtle film grain overlay' },
  { file: 'pixel-transition.tsx', name: 'Pixel Transition', category: 'Background', description: 'Pixelated grid reveal' },
  { file: 'starfield.tsx', name: 'Starfield', category: 'Background', description: 'Flying-through-space star effect', transparentDefault: false },

  // Cinematic (9)
  { file: 'camera-shake.tsx', name: 'Camera Shake', category: 'Cinematic', description: 'Decaying shake for impact moments' },
  { file: 'film-burn.tsx', name: 'Film Burn', category: 'Cinematic', description: 'Warm light leak overlay' },
  { file: 'ken-burns.tsx', name: 'Ken Burns', category: 'Cinematic', description: 'Pan and zoom for images', transparentDefault: false },
  { file: 'letterbox-reveal.tsx', name: 'Letterbox Reveal', category: 'Cinematic', description: 'Black bars retracting to reveal' },
  { file: 'parallax-pan.tsx', name: 'Parallax Pan', category: 'Cinematic', description: 'Multi-layer parallax scrolling', transparentDefault: false },
  { file: 'spotlight-reveal.tsx', name: 'Spotlight Reveal', category: 'Cinematic', description: 'Expanding circle clip-path reveal' },
  { file: 'vignette-pulse.tsx', name: 'Vignette Pulse', category: 'Cinematic', description: 'Pulsing darkened edges overlay' },
  { file: 'whip-pan.tsx', name: 'Whip Pan', category: 'Cinematic', description: 'Fast horizontal pan with motion blur' },
  { file: 'zoom-pulse.tsx', name: 'Zoom Pulse', category: 'Cinematic', description: 'Rhythmic zoom in/out pulse', transparentDefault: false },

  // Transition (9)
  { file: 'blinds-transition.tsx', name: 'Blinds Transition', category: 'Transition', description: 'Horizontal blinds opening' },
  { file: 'clock-wipe.tsx', name: 'Clock Wipe', category: 'Transition', description: 'Radial clock-hand sweep' },
  { file: 'cross-dissolve.tsx', name: 'Cross Dissolve', category: 'Transition', description: 'Classic cross-fade between scenes' },
  { file: 'fade-through-black.tsx', name: 'Fade Through Black', category: 'Transition', description: 'Dip to black between scenes' },
  { file: 'iris-transition.tsx', name: 'Iris Transition', category: 'Transition', description: 'Circular iris close/open' },
  { file: 'morph-transition.tsx', name: 'Morph Transition', category: 'Transition', description: 'Scale-and-fade morph' },
  { file: 'push-transition.tsx', name: 'Push Transition', category: 'Transition', description: 'New scene pushes old off-screen' },
  { file: 'slide-wipe.tsx', name: 'Slide Wipe', category: 'Transition', description: 'Spring-driven panel slide' },
  { file: 'zoom-through.tsx', name: 'Zoom Through', category: 'Transition', description: 'Zoom in then zoom out reveal' },

  // Logo & Branding (9)
  { file: 'logo-blur-reveal.tsx', name: 'Logo Blur Reveal', category: 'Logo & Branding', description: 'Focus-pull blur to sharp' },
  { file: 'logo-bounce-drop.tsx', name: 'Logo Bounce Drop', category: 'Logo & Branding', description: 'Drop from above with bounce' },
  { file: 'logo-fade-reveal.tsx', name: 'Logo Fade Reveal', category: 'Logo & Branding', description: 'Fade in with subtle scale-up' },
  { file: 'logo-glitch-reveal.tsx', name: 'Logo Glitch Reveal', category: 'Logo & Branding', description: 'RGB split glitch decaying to clean' },
  { file: 'logo-scale-rotate.tsx', name: 'Logo Scale Rotate', category: 'Logo & Branding', description: 'Spinning scale entrance' },
  { file: 'logo-spin-reveal.tsx', name: 'Logo Spin Reveal', category: 'Logo & Branding', description: '3D Y-axis spin reveal' },
  { file: 'logo-split-reveal.tsx', name: 'Logo Split Reveal', category: 'Logo & Branding', description: 'Left/right halves expanding' },
  { file: 'logo-stroke-draw.tsx', name: 'Logo Stroke Draw', category: 'Logo & Branding', description: 'SVG stroke drawing animation' },
  { file: 'logo-typewriter.tsx', name: 'Logo Typewriter', category: 'Logo & Branding', description: 'Icon + typed company name' },

  // Intro & Outro (9)
  { file: 'chapter-title.tsx', name: 'Chapter Title (RVE)', category: 'ChapterCard', description: 'Chapter number with extending lines' },
  { file: 'cinematic-title-intro.tsx', name: 'Cinematic Title Intro', category: 'TitleCard', description: 'Title spring-in with growing underline' },
  { file: 'countdown-intro.tsx', name: 'Countdown Intro', category: 'TitleCard', description: 'Ring countdown 3-2-1-GO' },
  { file: 'credits-roll.tsx', name: 'Credits Roll', category: 'CTA', description: 'Scrolling movie-style credits' },
  { file: 'end-card.tsx', name: 'End Card', category: 'CTA', description: 'Outro with subscribe CTA' },
  { file: 'lower-third.tsx', name: 'Lower Third (RVE)', category: 'LowerThird', description: 'News-style name/title bar' },
  { file: 'quote-card.tsx', name: 'Quote Card', category: 'Content', description: 'Animated quotation with attribution' },
  { file: 'subscribe-reminder.tsx', name: 'Subscribe Reminder', category: 'CTA', description: 'Floating subscribe overlay' },
  { file: 'title-split.tsx', name: 'Title Split', category: 'TitleCard', description: 'Split text meeting in centre' },

  // Image & Media (9)
  { file: 'gallery-grid.tsx', name: 'Gallery Grid', category: 'Image & Media', description: 'Staggered 2x3 grid reveal' },
  { file: 'image-carousel.tsx', name: 'Image Carousel', category: 'Image & Media', description: 'Horizontal sliding with centre focus' },
  { file: 'image-comparison-slider.tsx', name: 'Image Comparison Slider', category: 'Image & Media', description: 'Before/after sliding divider' },
  { file: 'image-zoom-reveal.tsx', name: 'Image Zoom Reveal', category: 'Image & Media', description: 'Zoom-out focus-pull reveal' },
  { file: 'masonry-gallery.tsx', name: 'Masonry Gallery', category: 'Image & Media', description: 'Pinterest-style staggered grid' },
  { file: 'photo-stack.tsx', name: 'Photo Stack', category: 'Image & Media', description: 'Overlapping frames with rotation' },
  { file: 'picture-in-picture.tsx', name: 'Picture in Picture', category: 'Image & Media', description: 'PiP overlay layout' },
  { file: 'polaroid-frame.tsx', name: 'Polaroid Frame', category: 'Image & Media', description: 'Polaroid-style photo with drop-in' },
  { file: 'split-screen.tsx', name: 'Split Screen', category: 'Image & Media', description: 'Two panels sliding to meet' },
];

function toPascalId(slug: string): string {
  return (
    'Rve' +
    slug
      .split('-')
      .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
      .join('')
  );
}

export const RVE_TEMPLATE_ENTRIES: TemplateRegistryEntry<any>[] = RVE_META.flatMap((meta) => {
  const mod = RVE_MODULES[`./rve/${meta.file}`];
  if (!mod || !mod.default) return [];
  const slug = meta.file.replace(/\.tsx$/, '');
  return [
    {
      id: `rve_${slug.replace(/-/g, '_')}`,
      compositionId: toPascalId(slug),
      name: meta.name,
      category: meta.category,
      description: `${meta.description} (RVE MIT)`,
      heroFrame: 45,
      component: wrapRveTemplate(mod.default),
      schema: RveTemplatePropsSchema,
      defaultProps: {
        topic_label: meta.name,
        start_time: 10.0,
        duration_sec: 4.0,
        exit_buffer_sec: 0.4,
        exit_reason: 'topic_complete',
        enable_transition_in: true,
        enable_transition_out: true,
        easing_curve: 'ease_out_cubic',
        bezier_x1: 0.22,
        bezier_y1: 1.0,
        bezier_x2: 0.36,
        bezier_y2: 1.0,
        font_family: 'Inter',
        headline_font_size: 48,
        sub_font_size: 16,
        letter_spacing: 0,
        text_color: BRAND_PALETTE.white,
        line_length: 0,
        line_thickness: 4,
        line_color: BRAND_PALETTE.lime,
        border_width: 2,
        border_radius: 12,
        accent_color: BRAND_PALETTE.lime,
        surface_color: BRAND_PALETTE.darkSlate,
        pill_bg_color: BRAND_PALETTE.lime,
        pill_text_color: BRAND_PALETTE.deepCharcoal,
        pos_x: 0,
        pos_y: 0,
        headline_x: 0,
        headline_y: 0,
        pill_x: 0,
        pill_y: 0,
        scale: 1,
        box_width_pct: 100,
        box_height_pct: 100,
        box_padding: 24,
        transparent_bg: meta.transparentDefault ?? true,
      },
    },
  ];
});
