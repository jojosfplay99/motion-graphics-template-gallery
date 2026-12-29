import type React from 'react';
import { BRAND_PALETTE } from '../types/cueSchema';
import { RveTemplatePropsSchema, wrapRveTemplate } from './RveTemplateWrapper';
import type { TemplateCategory, TemplateRegistryEntry } from './registry';

import AnimatedList from './rve/animated-list';
import AnimatedText from './rve/animated-text';
import AreaChart from './rve/area-chart';
import BlindsTransition from './rve/blinds-transition';
import BokehCircles from './rve/bokeh-circles';
import BounceText from './rve/bounce-text';
import BubblePopText from './rve/bubble-pop-text';
import CameraShake from './rve/camera-shake';
import CardFlip from './rve/card-flip';
import ChapterTitle from './rve/chapter-title';
import ChartAnimation from './rve/chart-animation';
import CinematicTitleIntro from './rve/cinematic-title-intro';
import CircularProgress from './rve/circular-progress';
import ClockWipe from './rve/clock-wipe';
import ComparisonChart from './rve/comparison-chart';
import CountdownIntro from './rve/countdown-intro';
import CountdownTimer from './rve/countdown-timer';
import CreditsRoll from './rve/credits-roll';
import CrossDissolve from './rve/cross-dissolve';
import DonutChart from './rve/donut-chart';
import EndCard from './rve/end-card';
import FadeThroughBlack from './rve/fade-through-black';
import FilmBurn from './rve/film-burn';
import FloatingBubbleText from './rve/floating-bubble-text';
import GalleryGrid from './rve/gallery-grid';
import GeometricPatterns from './rve/geometric-patterns';
import GlitchText from './rve/glitch-text';
import GradientShift from './rve/gradient-shift';
import GridPulse from './rve/grid-pulse';
import ImageCarousel from './rve/image-carousel';
import ImageComparisonSlider from './rve/image-comparison-slider';
import ImageZoomReveal from './rve/image-zoom-reveal';
import IrisTransition from './rve/iris-transition';
import KenBurns from './rve/ken-burns';
import LetterboxReveal from './rve/letterbox-reveal';
import LineChart from './rve/line-chart';
import LiquidWave from './rve/liquid-wave';
import LogoBlurReveal from './rve/logo-blur-reveal';
import LogoBounceDrop from './rve/logo-bounce-drop';
import LogoFadeReveal from './rve/logo-fade-reveal';
import LogoGlitchReveal from './rve/logo-glitch-reveal';
import LogoScaleRotate from './rve/logo-scale-rotate';
import LogoSpinReveal from './rve/logo-spin-reveal';
import LogoSplitReveal from './rve/logo-split-reveal';
import LogoStrokeDraw from './rve/logo-stroke-draw';
import LogoTypewriter from './rve/logo-typewriter';
import LowerThird from './rve/lower-third';
import MasonryGallery from './rve/masonry-gallery';
import MatrixRain from './rve/matrix-rain';
import MorphTransition from './rve/morph-transition';
import NoiseGrain from './rve/noise-grain';
import NotificationPop from './rve/notification-pop';
import ParallaxPan from './rve/parallax-pan';
import ParticleExplosion from './rve/particle-explosion';
import PhotoStack from './rve/photo-stack';
import PictureInPicture from './rve/picture-in-picture';
import PieChart from './rve/pie-chart';
import PixelTransition from './rve/pixel-transition';
import PolaroidFrame from './rve/polaroid-frame';
import PoppingText from './rve/popping-text';
import ProgressBars from './rve/progress-bars';
import ProgressSteps from './rve/progress-steps';
import PulsingText from './rve/pulsing-text';
import PushTransition from './rve/push-transition';
import QuoteCard from './rve/quote-card';
import RotatingCarousel from './rve/rotating-carousel';
import SlideText from './rve/slide-text';
import SlideWipe from './rve/slide-wipe';
import SoundWave from './rve/sound-wave';
import SplitScreen from './rve/split-screen';
import SpotlightReveal from './rve/spotlight-reveal';
import Starfield from './rve/starfield';
import StatCounter from './rve/stat-counter';
import SubscribeReminder from './rve/subscribe-reminder';
import TextHighlight from './rve/text-highlight';
import TitleSplit from './rve/title-split';
import TypewriterSubtitle from './rve/typewriter-subtitle';
import VignettePulse from './rve/vignette-pulse';
import WhipPan from './rve/whip-pan';
import ZoomPulse from './rve/zoom-pulse';
import ZoomThrough from './rve/zoom-through';

const RVE_COMPONENTS: Record<string, React.FC> = {
  'animated-list.tsx': AnimatedList,
  'animated-text.tsx': AnimatedText,
  'area-chart.tsx': AreaChart,
  'blinds-transition.tsx': BlindsTransition,
  'bokeh-circles.tsx': BokehCircles,
  'bounce-text.tsx': BounceText,
  'bubble-pop-text.tsx': BubblePopText,
  'camera-shake.tsx': CameraShake,
  'card-flip.tsx': CardFlip,
  'chapter-title.tsx': ChapterTitle,
  'chart-animation.tsx': ChartAnimation,
  'cinematic-title-intro.tsx': CinematicTitleIntro,
  'circular-progress.tsx': CircularProgress,
  'clock-wipe.tsx': ClockWipe,
  'comparison-chart.tsx': ComparisonChart,
  'countdown-intro.tsx': CountdownIntro,
  'countdown-timer.tsx': CountdownTimer,
  'credits-roll.tsx': CreditsRoll,
  'cross-dissolve.tsx': CrossDissolve,
  'donut-chart.tsx': DonutChart,
  'end-card.tsx': EndCard,
  'fade-through-black.tsx': FadeThroughBlack,
  'film-burn.tsx': FilmBurn,
  'floating-bubble-text.tsx': FloatingBubbleText,
  'gallery-grid.tsx': GalleryGrid,
  'geometric-patterns.tsx': GeometricPatterns,
  'glitch-text.tsx': GlitchText,
  'gradient-shift.tsx': GradientShift,
  'grid-pulse.tsx': GridPulse,
  'image-carousel.tsx': ImageCarousel,
  'image-comparison-slider.tsx': ImageComparisonSlider,
  'image-zoom-reveal.tsx': ImageZoomReveal,
  'iris-transition.tsx': IrisTransition,
  'ken-burns.tsx': KenBurns,
  'letterbox-reveal.tsx': LetterboxReveal,
  'line-chart.tsx': LineChart,
  'liquid-wave.tsx': LiquidWave,
  'logo-blur-reveal.tsx': LogoBlurReveal,
  'logo-bounce-drop.tsx': LogoBounceDrop,
  'logo-fade-reveal.tsx': LogoFadeReveal,
  'logo-glitch-reveal.tsx': LogoGlitchReveal,
  'logo-scale-rotate.tsx': LogoScaleRotate,
  'logo-spin-reveal.tsx': LogoSpinReveal,
  'logo-split-reveal.tsx': LogoSplitReveal,
  'logo-stroke-draw.tsx': LogoStrokeDraw,
  'logo-typewriter.tsx': LogoTypewriter,
  'lower-third.tsx': LowerThird,
  'masonry-gallery.tsx': MasonryGallery,
  'matrix-rain.tsx': MatrixRain,
  'morph-transition.tsx': MorphTransition,
  'noise-grain.tsx': NoiseGrain,
  'notification-pop.tsx': NotificationPop,
  'parallax-pan.tsx': ParallaxPan,
  'particle-explosion.tsx': ParticleExplosion,
  'photo-stack.tsx': PhotoStack,
  'picture-in-picture.tsx': PictureInPicture,
  'pie-chart.tsx': PieChart,
  'pixel-transition.tsx': PixelTransition,
  'polaroid-frame.tsx': PolaroidFrame,
  'popping-text.tsx': PoppingText,
  'progress-bars.tsx': ProgressBars,
  'progress-steps.tsx': ProgressSteps,
  'pulsing-text.tsx': PulsingText,
  'push-transition.tsx': PushTransition,
  'quote-card.tsx': QuoteCard,
  'rotating-carousel.tsx': RotatingCarousel,
  'slide-text.tsx': SlideText,
  'slide-wipe.tsx': SlideWipe,
  'sound-wave.tsx': SoundWave,
  'split-screen.tsx': SplitScreen,
  'spotlight-reveal.tsx': SpotlightReveal,
  'starfield.tsx': Starfield,
  'stat-counter.tsx': StatCounter,
  'subscribe-reminder.tsx': SubscribeReminder,
  'text-highlight.tsx': TextHighlight,
  'title-split.tsx': TitleSplit,
  'typewriter-subtitle.tsx': TypewriterSubtitle,
  'vignette-pulse.tsx': VignettePulse,
  'whip-pan.tsx': WhipPan,
  'zoom-pulse.tsx': ZoomPulse,
  'zoom-through.tsx': ZoomThrough,
};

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
  const Component = RVE_COMPONENTS[meta.file];
  if (!Component) return [];
  const slug = meta.file.replace(/\.tsx$/, '');
  return [
    {
      id: `rve_${slug.replace(/-/g, '_')}`,
      compositionId: toPascalId(slug),
      name: meta.name,
      category: meta.category,
      description: `${meta.description} (RVE MIT)`,
      heroFrame: 45,
      component: wrapRveTemplate(Component),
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
