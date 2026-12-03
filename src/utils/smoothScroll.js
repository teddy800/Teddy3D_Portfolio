/**
 * 🚀 ZERO-LAG SMOOTH SCROLL SYSTEM
 * Ultra-optimized Lenis + GSAP integration with performance monitoring
 */
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

// Detect device capabilities for adaptive scroll behavior
const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
const isLowEnd = navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 4
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Adaptive scroll configuration based on device
const getScrollConfig = () => {
  if (prefersReducedMotion) {
    return {
      duration: 0.5,
      easing: (t) => t, // Linear - no easing for reduced motion
      smoothWheel: false,
      smoothTouch: false,
    }
  }

  if (isMobile) {
    return {
      duration: 0.8,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: false, // Native scroll on mobile for better performance
      smoothTouch: false,
      wheelMultiplier: 1,
      touchMultiplier: 1.5,
    }
  }

  if (isLowEnd) {
    return {
      duration: 0.9,
      easing: (t) => 1 - Math.pow(1 - t, 3), // Simpler easing
      smoothWheel: true,
      smoothTouch: false,
      wheelMultiplier: 1,
      touchMultiplier: 1.5,
    }
  }

  // High-end desktop - full smooth scroll
  return {
    duration: 1.1,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    smoothTouch: false,
    wheelMultiplier: 1,
    touchMultiplier: 1.5,
  }
}

// Initialize Lenis with adaptive config
const lenis = new Lenis({
  ...getScrollConfig(),
  infinite: false,
  autoRaf: false, // GSAP ticker drives RAF — no double loop
  syncTouch: false, // Disable touch momentum sync for better mobile performance
  touchInertiaMultiplier: 25, // Smooth touch inertia
})

// Performance monitoring
let lastScrollY = 0
let scrollVelocity = 0
let frameCount = 0
let fpsSum = 0

// Single RAF loop via GSAP ticker with performance monitoring
gsap.ticker.add((time) => {
  const start = performance.now()
  
  // Update Lenis
  lenis.raf(time * 1000)
  
  // Calculate scroll velocity
  const currentY = lenis.scroll || 0
  scrollVelocity = Math.abs(currentY - lastScrollY)
  lastScrollY = currentY
  
  // Track FPS (optional - can be disabled in production)
  if (import.meta.env.DEV) {
    const delta = performance.now() - start
    const fps = 1000 / delta
    fpsSum += fps
    frameCount++
    
    if (frameCount >= 60) {
      const avgFps = fpsSum / frameCount
      if (avgFps < 55) {
        console.warn(`⚠️ Scroll FPS: ${avgFps.toFixed(1)} - Performance degradation detected`)
      }
      frameCount = 0
      fpsSum = 0
    }
  }
})

// Disable lag smoothing — Lenis owns timing
gsap.ticker.lagSmoothing(0)

// Keep ScrollTrigger positions in sync with throttling for better performance
let scrollTriggerUpdateQueued = false
lenis.on('scroll', () => {
  if (!scrollTriggerUpdateQueued) {
    scrollTriggerUpdateQueued = true
    requestAnimationFrame(() => {
      ScrollTrigger.update()
      scrollTriggerUpdateQueued = false
    })
  }
})

// Optimize ScrollTrigger for performance
ScrollTrigger.config({
  autoRefreshEvents: 'visibilitychange,DOMContentLoaded,load', // Minimal refresh events
  ignoreMobileResize: true, // Don't refresh on mobile keyboard
})

// Pause scroll during 3D interactions to prevent lag
let isPaused = false
export const pauseScroll = () => {
  if (!isPaused) {
    lenis.stop()
    isPaused = true
  }
}

export const resumeScroll = () => {
  if (isPaused) {
    lenis.start()
    isPaused = false
  }
}

// Get current scroll velocity (useful for adaptive quality)
export const getScrollVelocity = () => scrollVelocity

// Smooth scroll to element
export const scrollToElement = (target, options = {}) => {
  const element = typeof target === 'string' ? document.querySelector(target) : target
  
  if (element) {
    lenis.scrollTo(element, {
      offset: options.offset || 0,
      duration: options.duration || 1.2,
      easing: options.easing || undefined,
      immediate: options.immediate || false,
      lock: options.lock || false,
      force: options.force || false,
      onComplete: options.onComplete || null,
    })
  }
}

// Destroy scroll (cleanup)
export const destroyScroll = () => {
  lenis.destroy()
  gsap.ticker.remove(lenis.raf)
}

// Log configuration in development
if (import.meta.env.DEV) {
  console.log('🎯 Scroll System Initialized:', {
    mobile: isMobile,
    lowEnd: isLowEnd,
    reducedMotion: prefersReducedMotion,
    config: getScrollConfig(),
  })
}

export default lenis
