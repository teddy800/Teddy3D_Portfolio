/**
 * 🧹 ULTRA-PERFORMANCE CLEANUP SYSTEM
 * Automatic memory management and performance optimization
 */

// ============================================================================
// AUTOMATIC WILL-CHANGE CLEANUP
// ============================================================================

/**
 * Automatically remove will-change after animations complete
 * Frees GPU memory and improves performance
 */
export const setupWillChangeCleanup = () => {
  // Monitor for animation end
  document.addEventListener('animationend', (e) => {
    const element = e.target;
    if (element.style.willChange) {
      requestAnimationFrame(() => {
        element.style.willChange = 'auto';
      });
    }
  }, { passive: true });

  // Monitor for transition end
  document.addEventListener('transitionend', (e) => {
    const element = e.target;
    if (element.style.willChange) {
      requestAnimationFrame(() => {
        element.style.willChange = 'auto';
      });
    }
  }, { passive: true });

  if (import.meta.env.DEV) {
    console.log('✅ Will-change cleanup enabled');
  }
};

// ============================================================================
// IDLE MEMORY CLEANUP
// ============================================================================

/**
 * Force garbage collection during idle time
 */
export const setupIdleCleanup = () => {
  if (!('requestIdleCallback' in window)) return;

  const cleanup = () => {
    requestIdleCallback(() => {
      // Clear any cached data that's not needed
      if (performance.memory) {
        const { usedJSHeapSize, jsHeapSizeLimit } = performance.memory;
        const usage = (usedJSHeapSize / jsHeapSizeLimit) * 100;

        // If memory usage > 80%, suggest cleanup
        if (usage > 80 && window.gc) {
          window.gc();
          if (import.meta.env.DEV) {
            console.log('🧹 Memory cleanup executed:', `${usage.toFixed(1)}% usage`);
          }
        }
      }

      // Schedule next cleanup
      setTimeout(cleanup, 30000); // Every 30 seconds
    });
  };

  cleanup();

  if (import.meta.env.DEV) {
    console.log('✅ Idle memory cleanup enabled');
  }
};

// ============================================================================
// REMOVE UNUSED EVENT LISTENERS
// ============================================================================

const eventListeners = new WeakMap();

/**
 * Track and cleanup event listeners
 */
export const smartAddEventListener = (element, event, handler, options) => {
  if (!element) return () => {};

  // Track listener
  if (!eventListeners.has(element)) {
    eventListeners.set(element, []);
  }
  
  const listeners = eventListeners.get(element);
  listeners.push({ event, handler, options });

  // Add listener
  element.addEventListener(event, handler, options);

  // Return cleanup function
  return () => {
    element.removeEventListener(event, handler, options);
    const index = listeners.findIndex(l => 
      l.event === event && l.handler === handler
    );
    if (index > -1) {
      listeners.splice(index, 1);
    }
  };
};

/**
 * Cleanup all listeners on an element
 */
export const cleanupElementListeners = (element) => {
  if (!element || !eventListeners.has(element)) return;

  const listeners = eventListeners.get(element);
  listeners.forEach(({ event, handler, options }) => {
    element.removeEventListener(event, handler, options);
  });
  
  eventListeners.delete(element);
};

// ============================================================================
// OPTIMIZE IMAGES AFTER LOAD
// ============================================================================

/**
 * Optimize images after they load
 */
export const setupImageOptimization = () => {
  const optimizeImage = (img) => {
    // Remove will-change after load
    if (img.style.willChange) {
      img.style.willChange = 'auto';
    }

    // Add loaded class for fade-in
    img.classList.add('loaded');

    // Use faster rendering after load
    img.style.imageRendering = 'auto';
  };

  // Optimize already loaded images
  document.querySelectorAll('img').forEach(img => {
    if (img.complete) {
      optimizeImage(img);
    } else {
      img.addEventListener('load', () => optimizeImage(img), { once: true, passive: true });
    }
  });

  // Monitor for new images
  const observer = new MutationObserver((mutations) => {
    mutations.forEach(mutation => {
      mutation.addedNodes.forEach(node => {
        if (node.tagName === 'IMG') {
          if (node.complete) {
            optimizeImage(node);
          } else {
            node.addEventListener('load', () => optimizeImage(node), { once: true, passive: true });
          }
        }
      });
    });
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });

  if (import.meta.env.DEV) {
    console.log('✅ Image optimization enabled');
  }
};

// ============================================================================
// DEBOUNCE RESIZE EVENTS
// ============================================================================

let resizeTimer;
const resizeCallbacks = new Set();

/**
 * Optimized resize handler with debouncing
 */
export const onResize = (callback, delay = 150) => {
  resizeCallbacks.add(callback);

  // Setup global resize handler (once)
  if (resizeCallbacks.size === 1) {
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resizeCallbacks.forEach(cb => cb());
      }, delay);
    }, { passive: true });
  }

  // Return cleanup function
  return () => {
    resizeCallbacks.delete(callback);
  };
};

// ============================================================================
// REDUCE MOTION FOR PERFORMANCE
// ============================================================================

/**
 * Automatically reduce animations if performance drops
 */
export const setupAdaptiveMotion = () => {
  let lowPerformanceDetected = false;
  let frameCount = 0;
  let lastTime = performance.now();

  const checkPerformance = () => {
    frameCount++;
    const now = performance.now();
    const delta = now - lastTime;

    // Check FPS every second
    if (delta >= 1000) {
      const fps = Math.round((frameCount * 1000) / delta);
      
      // If FPS consistently low, reduce animations
      if (fps < 45 && !lowPerformanceDetected) {
        lowPerformanceDetected = true;
        document.body.classList.add('reduce-motion');
        
        if (import.meta.env.DEV) {
          console.warn('⚠️ Low performance detected, reducing animations');
        }
      } else if (fps > 55 && lowPerformanceDetected) {
        lowPerformanceDetected = false;
        document.body.classList.remove('reduce-motion');
        
        if (import.meta.env.DEV) {
          console.log('✅ Performance recovered, restoring animations');
        }
      }

      frameCount = 0;
      lastTime = now;
    }

    requestAnimationFrame(checkPerformance);
  };

  requestAnimationFrame(checkPerformance);

  if (import.meta.env.DEV) {
    console.log('✅ Adaptive motion reduction enabled');
  }
};

// ============================================================================
// INITIALIZE ALL CLEANUP SYSTEMS
// ============================================================================

/**
 * Initialize all performance cleanup systems
 */
export const initializePerformanceCleanup = () => {
  setupWillChangeCleanup();
  setupIdleCleanup();
  setupImageOptimization();
  setupAdaptiveMotion();

  if (import.meta.env.DEV) {
    console.log('✅ All cleanup systems initialized');
  }
};

// ============================================================================
// EXPORT ALL
// ============================================================================

export default {
  setupWillChangeCleanup,
  setupIdleCleanup,
  smartAddEventListener,
  cleanupElementListeners,
  setupImageOptimization,
  onResize,
  setupAdaptiveMotion,
  initializePerformanceCleanup,
};
