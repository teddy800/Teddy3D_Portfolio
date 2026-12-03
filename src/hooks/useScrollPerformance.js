/**
 * 🚀 ZERO-LAG SCROLL PERFORMANCE HOOK
 * Monitors and optimizes scroll performance in real-time
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import { getScrollVelocity } from '../utils/smoothScroll';

/**
 * Hook to monitor scroll performance and adapt quality
 * @param {Object} options Configuration options
 * @returns {Object} Performance metrics and controls
 */
export const useScrollPerformance = (options = {}) => {
  const {
    targetFPS = 55,
    degradationThreshold = 10, // FPS below target
    recoveryThreshold = 5, // FPS above target
    sampleSize = 30, // Frames to average
  } = options;

  const [isScrolling, setIsScrolling] = useState(false);
  const [scrollVelocity, setScrollVelocity] = useState(0);
  const [avgFPS, setAvgFPS] = useState(60);
  const [shouldReduceQuality, setShouldReduceQuality] = useState(false);

  const fpsBuffer = useRef([]);
  const scrollTimer = useRef(null);
  const lastFrameTime = useRef(performance.now());
  const rafId = useRef(null);

  // Measure FPS during scroll
  const measureFPS = useCallback(() => {
    const now = performance.now();
    const delta = now - lastFrameTime.current;
    const currentFPS = 1000 / delta;

    // Add to buffer
    fpsBuffer.current.push(currentFPS);
    if (fpsBuffer.current.length > sampleSize) {
      fpsBuffer.current.shift();
    }

    // Calculate average
    const avg = fpsBuffer.current.reduce((a, b) => a + b, 0) / fpsBuffer.current.length;
    setAvgFPS(Math.round(avg));

    // Determine if quality should be reduced
    if (avg < targetFPS - degradationThreshold) {
      setShouldReduceQuality(true);
    } else if (avg > targetFPS + recoveryThreshold) {
      setShouldReduceQuality(false);
    }

    // Update scroll velocity
    const velocity = getScrollVelocity ? getScrollVelocity() : 0;
    setScrollVelocity(velocity);

    lastFrameTime.current = now;

    if (isScrolling) {
      rafId.current = requestAnimationFrame(measureFPS);
    }
  }, [isScrolling, targetFPS, degradationThreshold, recoveryThreshold, sampleSize]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolling(true);

      // Clear existing timer
      if (scrollTimer.current) {
        clearTimeout(scrollTimer.current);
      }

      // Start measuring if not already
      if (!rafId.current) {
        rafId.current = requestAnimationFrame(measureFPS);
      }

      // Set timeout to detect scroll end
      scrollTimer.current = setTimeout(() => {
        setIsScrolling(false);
        if (rafId.current) {
          cancelAnimationFrame(rafId.current);
          rafId.current = null;
        }
        // Clear FPS buffer on scroll end
        fpsBuffer.current = [];
      }, 150);
    };

    // Use passive listener for better scroll performance
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (scrollTimer.current) {
        clearTimeout(scrollTimer.current);
      }
      if (rafId.current) {
        cancelAnimationFrame(rafId.current);
      }
    };
  }, [measureFPS]);

  return {
    isScrolling,
    scrollVelocity,
    avgFPS,
    shouldReduceQuality,
    isHighVelocity: scrollVelocity > 100,
  };
};

/**
 * Hook to pause 3D rendering during scroll for zero lag
 * @param {Function} pauseCallback Function to call when scroll starts
 * @param {Function} resumeCallback Function to call when scroll ends
 * @param {number} delay Delay before resuming (ms)
 */
export const useScrollPause3D = (pauseCallback, resumeCallback, delay = 100) => {
  const scrollTimer = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      // Pause immediately
      if (pauseCallback) {
        pauseCallback();
      }

      // Clear existing timer
      if (scrollTimer.current) {
        clearTimeout(scrollTimer.current);
      }

      // Resume after delay
      scrollTimer.current = setTimeout(() => {
        if (resumeCallback) {
          resumeCallback();
        }
      }, delay);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (scrollTimer.current) {
        clearTimeout(scrollTimer.current);
      }
    };
  }, [pauseCallback, resumeCallback, delay]);
};

/**
 * Hook to optimize animations during scroll
 * Disables expensive animations when scrolling fast
 */
export const useScrollOptimizedAnimations = () => {
  const { isScrolling, isHighVelocity } = useScrollPerformance();
  const [shouldAnimate, setShouldAnimate] = useState(true);

  useEffect(() => {
    if (isScrolling && isHighVelocity) {
      setShouldAnimate(false);
    } else {
      // Delay re-enabling animations
      const timer = setTimeout(() => {
        setShouldAnimate(true);
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [isScrolling, isHighVelocity]);

  return shouldAnimate;
};

/**
 * Hook to detect scroll direction
 */
export const useScrollDirection = () => {
  const [scrollDirection, setScrollDirection] = useState('up');
  const lastScrollY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      if (currentScrollY > lastScrollY.current) {
        setScrollDirection('down');
      } else if (currentScrollY < lastScrollY.current) {
        setScrollDirection('up');
      }
      
      lastScrollY.current = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return scrollDirection;
};

/**
 * Hook to detect when element is in viewport during scroll
 * Optimized for high-frequency scroll events
 */
export const useScrollInView = (ref, options = {}) => {
  const [isInView, setIsInView] = useState(false);
  const observerRef = useRef(null);

  useEffect(() => {
    const element = ref?.current;
    if (!element) return;

    observerRef.current = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      {
        threshold: options.threshold || 0.1,
        rootMargin: options.rootMargin || '0px',
      }
    );

    observerRef.current.observe(element);

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [ref, options.threshold, options.rootMargin]);

  return isInView;
};

export default useScrollPerformance;
