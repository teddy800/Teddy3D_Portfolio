// src/main.jsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// ============================================================================
// PERFORMANCE INITIALIZATION (CRITICAL - LOAD FIRST)
// ============================================================================

// 1. Initialize advanced performance optimizations
import { initializePerformanceOptimizations } from './utils/advancedPerformance.js';
initializePerformanceOptimizations();

// 2. Initialize automatic cleanup systems
import { initializePerformanceCleanup } from './utils/performanceCleanup.js';
initializePerformanceCleanup();

// 3. Initialize zero-lag scroll optimizations (lazy loaded to avoid duplicate import)
setTimeout(() => {
  import('./utils/scrollOptimizations.js').then(module => {
    module.initializeScrollOptimizations();
  });
}, 0);

// ============================================================================
// REACT APP RENDERING
// ============================================================================

// Render app first — Lenis must NOT block React mount
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)

// ============================================================================
// POST-RENDER INITIALIZATIONS
// ============================================================================

// Initialize Lenis + GSAP ticker sync AFTER React mounts
import('./utils/smoothScroll.js').then(() => {
  if (import.meta.env.DEV) {
    console.log('✅ Smooth scroll system loaded');
  }
}).catch((error) => {
  console.error('❌ Failed to load smooth scroll:', error);
});

// ============================================================================
// IMAGE & ASSET OPTIMIZATIONS
// ============================================================================

if (typeof window !== 'undefined') {
  // Image load handler — mark images as loaded for fade-in
  document.addEventListener('load', (e) => {
    if (e.target.tagName === 'IMG') {
      e.target.classList.add('loaded');
      
      // Remove will-change after load to free GPU memory
      requestAnimationFrame(() => {
        e.target.style.willChange = 'auto';
      });
    }
  }, true);

  // ============================================================================
  // SERVICE WORKER REGISTRATION
  // ============================================================================
  
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js', { scope: '/' })
        .then(() => {
          if (import.meta.env.DEV) {
            console.log('✅ Service worker registered');
          }
        })
        .catch(() => {
          // Silent fail - service worker optional
        });
    });
  }

  // ============================================================================
  // PERFORMANCE MONITORING (DEV ONLY)
  // ============================================================================
  
  if (import.meta.env.DEV) {
    // Log Web Vitals
    window.addEventListener('load', () => {
      setTimeout(() => {
        const paint = performance.getEntriesByType('paint');
        const fcp = paint.find(entry => entry.name === 'first-contentful-paint');
        
        if (fcp) {
          console.log('🎨 First Contentful Paint:', `${fcp.startTime.toFixed(0)}ms`);
        }

        // Log performance metrics
        const memory = performance.memory;
        if (memory) {
          console.log('💾 Memory Usage:', {
            used: `${(memory.usedJSHeapSize / 1048576).toFixed(2)} MB`,
            total: `${(memory.totalJSHeapSize / 1048576).toFixed(2)} MB`,
            limit: `${(memory.jsHeapSizeLimit / 1048576).toFixed(2)} MB`,
          });
        }
      }, 1000);
    });

    // Log cleanup on page hide
    window.addEventListener('pagehide', () => {
      console.log('📊 Page Hide - Cleanup triggered');
    });
  }

  // ============================================================================
  // CLEANUP ON PAGE UNLOAD
  // ============================================================================
  
  window.addEventListener('pagehide', () => {
    // Cleanup scroll optimizations
    import('./utils/scrollOptimizations.js').then(module => {
      module.scrollOptimizer.destroy();
      module.velocityTracker.stop();
      module.scrollJankDetector.stop();
    });

    // Cleanup smooth scroll
    import('./utils/smoothScroll.js').then(module => {
      if (module.destroyScroll) {
        module.destroyScroll();
      }
    });
  });
}
