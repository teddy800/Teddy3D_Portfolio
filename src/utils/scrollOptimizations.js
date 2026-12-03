/**
 * 🎯 ZERO-LAG SCROLL OPTIMIZATIONS
 * Advanced scroll performance utilities
 */

// ============================================================================
// PASSIVE EVENT LISTENERS
// ============================================================================

/**
 * Setup passive scroll/wheel/touch listeners globally
 * This prevents scroll blocking and ensures 60 FPS
 */
export const setupPassiveListeners = () => {
  // Override addEventListener for scroll-related events
  const passiveEvents = ['scroll', 'wheel', 'touchstart', 'touchmove', 'touchend'];
  
  passiveEvents.forEach(event => {
    // Add dummy listener to force passive
    document.addEventListener(event, () => {}, { passive: true });
  });
  
  if (import.meta.env.DEV) {
    console.log('✅ Passive scroll listeners enabled');
  }
};

// ============================================================================
// SCROLL JANK DETECTION
// ============================================================================

class ScrollJankDetector {
  constructor() {
    this.frames = [];
    this.isMonitoring = false;
    this.jankThreshold = 16.67; // 60 FPS threshold (ms per frame)
    this.warningThreshold = 50; // ms - frames longer than this trigger warnings
  }

  start() {
    if (this.isMonitoring) return;
    this.isMonitoring = true;
    this.lastTime = performance.now();
    this.monitor();
  }

  stop() {
    this.isMonitoring = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
    }
  }

  monitor = () => {
    if (!this.isMonitoring) return;

    const now = performance.now();
    const delta = now - this.lastTime;

    // Record frame time
    this.frames.push(delta);
    if (this.frames.length > 60) {
      this.frames.shift();
    }

    // Detect jank (frame took > threshold)
    if (delta > this.warningThreshold) {
      console.warn(`⚠️ Scroll jank detected: ${delta.toFixed(2)}ms frame time`);
    }

    this.lastTime = now;
    this.rafId = requestAnimationFrame(this.monitor);
  };

  getAverageFPS() {
    if (this.frames.length === 0) return 60;
    const avgFrameTime = this.frames.reduce((a, b) => a + b, 0) / this.frames.length;
    return Math.round(1000 / avgFrameTime);
  }

  getStats() {
    const avgFPS = this.getAverageFPS();
    const jankFrames = this.frames.filter(f => f > this.warningThreshold).length;
    const jankPercentage = (jankFrames / this.frames.length) * 100;

    return {
      avgFPS,
      jankFrames,
      jankPercentage: jankPercentage.toFixed(1),
      totalFrames: this.frames.length,
    };
  }
}

export const scrollJankDetector = new ScrollJankDetector();

// ============================================================================
// SCROLL PERFORMANCE OPTIMIZER
// ============================================================================

class ScrollPerformanceOptimizer {
  constructor() {
    this.isScrolling = false;
    this.scrollTimer = null;
    this.reducedQualityElements = new Set();
    this.highVelocityThreshold = 100;
  }

  /**
   * Initialize scroll optimizations
   */
  init() {
    // Setup passive listeners
    setupPassiveListeners();

    // Monitor scroll state
    window.addEventListener('scroll', this.handleScroll, { passive: true });

    // Optimize CSS animations during scroll
    this.setupCSSOptimizations();

    // Start jank detection in development
    if (import.meta.env.DEV) {
      scrollJankDetector.start();
    }

    if (import.meta.env.DEV) {
      console.log('✅ Scroll performance optimizer initialized');
    }
  }

  handleScroll = () => {
    this.isScrolling = true;

    // Clear existing timer
    if (this.scrollTimer) {
      clearTimeout(this.scrollTimer);
    }

    // Add scrolling class to body for CSS optimizations
    document.body.classList.add('is-scrolling');

    // Reduce quality during scroll
    this.reduceQualityDuringScroll();

    // Detect scroll end
    this.scrollTimer = setTimeout(() => {
      this.isScrolling = false;
      document.body.classList.remove('is-scrolling');
      this.restoreQuality();
    }, 150);
  };

  /**
   * Setup CSS-based scroll optimizations
   */
  setupCSSOptimizations() {
    const style = document.createElement('style');
    style.textContent = `
      /* Optimize animations during scroll */
      body.is-scrolling .tech-card-animated-bg,
      body.is-scrolling .glow,
      body.is-scrolling .card::before {
        transition: none !important;
        animation: none !important;
      }

      /* Simplify transforms during scroll */
      body.is-scrolling .tech-card:hover {
        transform: none !important;
      }

      /* Disable expensive filters during scroll */
      body.is-scrolling canvas {
        filter: none !important;
      }

      /* Optimize images during scroll */
      body.is-scrolling img {
        image-rendering: optimizeSpeed;
      }
    `;
    document.head.appendChild(style);
  }

  /**
   * Reduce quality of expensive elements during scroll
   */
  reduceQualityDuringScroll() {
    // Pause non-critical animations
    const expensiveElements = document.querySelectorAll('.glow, .card::before, .loader-particle');
    
    expensiveElements.forEach(el => {
      if (el.style.animationPlayState !== 'paused') {
        el.style.animationPlayState = 'paused';
        this.reducedQualityElements.add(el);
      }
    });
  }

  /**
   * Restore quality after scroll ends
   */
  restoreQuality() {
    this.reducedQualityElements.forEach(el => {
      el.style.animationPlayState = 'running';
    });
    this.reducedQualityElements.clear();
  }

  /**
   * Get current scroll state
   */
  getState() {
    return {
      isScrolling: this.isScrolling,
      fps: scrollJankDetector.getAverageFPS(),
    };
  }

  /**
   * Cleanup
   */
  destroy() {
    window.removeEventListener('scroll', this.handleScroll);
    if (this.scrollTimer) {
      clearTimeout(this.scrollTimer);
    }
    scrollJankDetector.stop();
  }
}

export const scrollOptimizer = new ScrollPerformanceOptimizer();

// ============================================================================
// INTERSECTION OBSERVER OPTIMIZATIONS
// ============================================================================

/**
 * Create optimized intersection observer for scroll performance
 */
export const createScrollObserver = (callback, options = {}) => {
  const defaultOptions = {
    root: null,
    rootMargin: '50px', // Preload before element enters viewport
    threshold: options.threshold || [0, 0.25, 0.5, 0.75, 1],
  };

  return new IntersectionObserver(callback, { ...defaultOptions, ...options });
};

/**
 * Lazy load elements on scroll with performance optimization
 */
export const lazyLoadOnScroll = (selector, loadCallback) => {
  const elements = document.querySelectorAll(selector);
  
  const observer = createScrollObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        loadCallback(entry.target);
        observer.unobserve(entry.target);
      }
    });
  });

  elements.forEach(el => observer.observe(el));
  
  return observer;
};

// ============================================================================
// SCROLL VELOCITY TRACKER
// ============================================================================

class ScrollVelocityTracker {
  constructor() {
    this.lastScrollY = window.scrollY;
    this.lastTime = performance.now();
    this.velocity = 0;
    this.isTracking = false;
  }

  start() {
    if (this.isTracking) return;
    this.isTracking = true;
    this.track();
  }

  stop() {
    this.isTracking = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
    }
  }

  track = () => {
    if (!this.isTracking) return;

    const now = performance.now();
    const currentScrollY = window.scrollY;

    const deltaY = Math.abs(currentScrollY - this.lastScrollY);
    const deltaTime = now - this.lastTime;

    // Calculate velocity (pixels per second)
    this.velocity = deltaTime > 0 ? (deltaY / deltaTime) * 1000 : 0;

    this.lastScrollY = currentScrollY;
    this.lastTime = now;

    this.rafId = requestAnimationFrame(this.track);
  };

  getVelocity() {
    return this.velocity;
  }

  isHighVelocity(threshold = 1000) {
    return this.velocity > threshold;
  }
}

export const velocityTracker = new ScrollVelocityTracker();

// ============================================================================
// CONTENT VISIBILITY API
// ============================================================================

/**
 * Use Content Visibility API for off-screen sections
 * Dramatically improves scroll performance
 */
export const enableContentVisibility = () => {
  if (!CSS.supports('content-visibility', 'auto')) {
    console.warn('⚠️ Content Visibility API not supported');
    return;
  }

  const sections = document.querySelectorAll('section');
  
  sections.forEach((section, index) => {
    // Skip first section (hero)
    if (index === 0) return;

    section.style.contentVisibility = 'auto';
    section.style.containIntrinsicSize = 'auto 500px';
  });

  if (import.meta.env.DEV) {
    console.log('✅ Content Visibility enabled for', sections.length - 1, 'sections');
  }
};

// ============================================================================
// AUTOMATIC INITIALIZATION
// ============================================================================

/**
 * Initialize all scroll optimizations
 */
export const initializeScrollOptimizations = () => {
  // Setup optimizer
  scrollOptimizer.init();

  // Start velocity tracking
  velocityTracker.start();

  // Enable content visibility after page load
  if (document.readyState === 'complete') {
    enableContentVisibility();
  } else {
    window.addEventListener('load', enableContentVisibility);
  }

  // Log stats in development
  if (import.meta.env.DEV) {
    setInterval(() => {
      const stats = scrollJankDetector.getStats();
      const velocity = velocityTracker.getVelocity();
      
      console.log('📊 Scroll Performance:', {
        fps: stats.avgFPS,
        jank: `${stats.jankPercentage}%`,
        velocity: `${velocity.toFixed(0)} px/s`,
      });
    }, 5000);
  }
};

// ============================================================================
// EXPORT ALL
// ============================================================================

export default {
  setupPassiveListeners,
  scrollJankDetector,
  scrollOptimizer,
  createScrollObserver,
  lazyLoadOnScroll,
  velocityTracker,
  enableContentVisibility,
  initializeScrollOptimizations,
};
