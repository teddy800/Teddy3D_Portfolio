/**
 * 🎯 TypeScript Type Definitions
 * Global types for the portfolio project
 */

import type { ReactNode } from 'react';
import type * as THREE from 'three';

// ============================================================================
// COMMON TYPES
// ============================================================================

export interface BaseComponentProps {
  className?: string;
  children?: ReactNode;
}

// ============================================================================
// NAVIGATION
// ============================================================================

export interface NavLink {
  name: string;
  link: string;
}

// ============================================================================
// HERO SECTION
// ============================================================================

export interface Word {
  text: string;
  imgPath: string;
}

export interface CounterItem {
  value: number;
  suffix: string;
  label: string;
}

// ============================================================================
// ABILITIES/FEATURES
// ============================================================================

export interface Ability {
  imgPath: string;
  title: string;
  desc: string;
}

// ============================================================================
// TECH STACK
// ============================================================================

export interface TechStackImg {
  name: string;
  imgPath: string;
}

export interface TechStackIcon {
  name: string;
  modelPath: string;
  scale: number;
  rotation: [number, number, number];
}

// ============================================================================
// EXPERIENCE
// ============================================================================

export interface ExpCard {
  review: string;
  imgPath: string;
  logoPath: string;
  title: string;
  company?: string;
  date: string;
  responsibilities: string[];
}

export interface ExpLogo {
  name: string;
  imgPath: string;
}

// ============================================================================
// TESTIMONIALS
// ============================================================================

export interface Testimonial {
  name: string;
  mentions: string;
  review: string;
  imgPath: string;
}

// ============================================================================
// SOCIAL MEDIA
// ============================================================================

export interface SocialImg {
  name: string;
  imgPath: string;
  link?: string;
}

export interface LogoIcon {
  imgPath: string;
}

// ============================================================================
// 3D COMPONENTS
// ============================================================================

export interface Optimized3DCanvasProps extends BaseComponentProps {
  camera?: {
    position?: [number, number, number];
    fov?: number;
    near?: number;
    far?: number;
  };
  shadows?: boolean;
  postProcessing?: boolean;
  frameloop?: 'always' | 'demand' | 'never';
  onCreated?: (state: any) => void;
}

export interface Model3DProps {
  modelPath: string;
  scale?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  onClick?: () => void;
}

// ============================================================================
// PERFORMANCE
// ============================================================================

export type DeviceTier = 'high' | 'mid' | 'low';

export interface DeviceCapabilities {
  cores: number;
  deviceMemory: number;
  gpu: 'high' | 'mid' | 'low';
  connection: any;
  effectiveType: string;
  downlink: number;
  dpr: number;
  width: number;
  height: number;
  battery: any;
  memory: any;
  tier: DeviceTier;
}

export interface QualitySettings {
  pixelRatio: number;
  antialias: boolean;
  shadows: boolean;
  shadowMapSize: number;
  particleCount: number;
  bloomIntensity: number;
  postProcessing: boolean;
  precision: 'highp' | 'mediump' | 'lowp';
  animationQuality: 'high' | 'medium' | 'low';
  gsapEase: string;
  staggerDelay: number;
  lazyLoadThreshold: string;
  prefetchEnabled: boolean;
}

export interface PerformanceMetrics {
  fps: number[];
  memory: Array<{
    usedJSHeapSize: number;
    totalJSHeapSize: number;
    jsHeapSizeLimit: number;
  }>;
  loadTime: number;
  fcp: number;
  lcp: number;
  tti: number;
  cls: number;
  currentFPS: number;
  avgFPS: number;
  currentMemory: {
    usedJSHeapSize: number;
    totalJSHeapSize: number;
    jsHeapSizeLimit: number;
  } | null;
}

// ============================================================================
// IMAGE OPTIMIZATION
// ============================================================================

export interface OptimizedImageProps extends BaseComponentProps {
  src: string;
  alt: string;
  sizes?: string;
  priority?: boolean;
  placeholder?: 'blur' | 'shimmer' | 'none';
  onLoad?: () => void;
}

export interface ImageSource {
  type: string;
  src: string;
}

// ============================================================================
// FORM & CONTACT
// ============================================================================

export interface ContactForm {
  name: string;
  email: string;
  message: string;
  honeypot?: string;
}

export interface RateLimitResult {
  allowed: boolean;
  remainingAttempts: number;
  message: string;
}

// ============================================================================
// TOAST NOTIFICATIONS
// ============================================================================

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
  duration?: number;
}

export interface ToastContextValue {
  addToast: (message: string, type?: ToastType, duration?: number) => void;
  removeToast: (id: string) => void;
  toasts: Toast[];
}

// ============================================================================
// HOOKS
// ============================================================================

export interface UseInViewOptions {
  rootMargin?: string;
  threshold?: number | number[];
  triggerOnce?: boolean;
}

export type UseInViewReturn = [
  React.RefObject<HTMLDivElement>,
  boolean
];

// ============================================================================
// UTILITY TYPES
// ============================================================================

export type Prettify<T> = {
  [K in keyof T]: T[K];
} & {};

export type RequireAtLeastOne<T, Keys extends keyof T = keyof T> =
  Pick<T, Exclude<keyof T, Keys>>
  & {
    [K in Keys]-?: Required<Pick<T, K>> & Partial<Pick<T, Exclude<Keys, K>>>
  }[Keys];

export type Optional<T, K extends keyof T> = Pick<Partial<T>, K> & Omit<T, K>;

// ============================================================================
// THREE.JS EXTENSIONS
// ============================================================================

export interface ExtendedMesh extends THREE.Mesh {
  material: THREE.Material | THREE.Material[];
}

export interface ExtendedMaterial extends THREE.Material {
  map?: THREE.Texture;
  normalMap?: THREE.Texture;
  roughnessMap?: THREE.Texture;
  metalnessMap?: THREE.Texture;
}

// ============================================================================
// ANIMATION
// ============================================================================

export interface GSAPAnimation {
  from?: any;
  to: any;
  duration?: number;
  ease?: string;
  stagger?: number;
  delay?: number;
  onComplete?: () => void;
}

export interface MotionVariants {
  initial: any;
  animate: any;
  exit?: any;
  transition?: any;
}
