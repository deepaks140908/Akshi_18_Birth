/**
 * Adaptive performance profiles for Akshi's World.
 * Targets 30 FPS & low VRAM/RAM usage on Intel Core i3 / 8GB RAM / integrated graphics
 * while preserving full visual fidelity on higher-end GPUs.
 */

export const PERFORMANCE_MODES = {
  AUTO: 'auto',
  QUALITY: 'quality',
  PERFORMANCE: 'performance',
};

let cachedTier = null;

/**
 * Detects whether the current device should default to 'performance' or 'quality'.
 */
export function detectHardwareTier() {
  if (cachedTier) return cachedTier;
  if (typeof window === 'undefined') return 'performance';

  const cores = navigator.hardwareConcurrency || 4;
  const memory = navigator.deviceMemory || 8;
  const isMobileViewport = window.innerWidth < 768;
  const isCoarsePointer =
    window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

  let isIntegratedGPU = false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (gl) {
      const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
      if (debugInfo) {
        const renderer = String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)).toLowerCase();
        isIntegratedGPU =
          renderer.includes('intel') ||
          renderer.includes('uhd') ||
          renderer.includes('iris') ||
          renderer.includes('hd graphics') ||
          renderer.includes('swiftshader') ||
          renderer.includes('llvmpipe');
      }
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  } catch {
    isIntegratedGPU = true;
  }

  // Intel Core i3 / <=4 cores / <=8GB RAM / integrated graphics / mobile -> performance profile
  cachedTier =
    cores <= 4 || memory <= 8 || isIntegratedGPU || isMobileViewport || isCoarsePointer
      ? 'performance'
      : 'quality';
  return cachedTier;
}

/**
 * Returns resolved rendering & particle settings for the active performance mode.
 */
export function getPerformanceSettings(mode = PERFORMANCE_MODES.AUTO, prefersReducedMotion = false) {
  const resolvedTier =
    mode === PERFORMANCE_MODES.AUTO ? detectHardwareTier() : mode;

  if (resolvedTier === PERFORMANCE_MODES.PERFORMANCE || prefersReducedMotion) {
    return {
      tier: 'performance',
      dpr: [1, 1.15],
      shadows: false,
      enablePostProcessing: false,
      enableReflector: false,
      reflectorResolution: 256,
      starCounts: [380, 140, 45],
      fireflyCount: 24,
      dustCount: 48,
      targetFps: 30,
      use3DBookHero: false,
    };
  }

  return {
    tier: 'quality',
    dpr: [1, 1.5],
    shadows: true,
    enablePostProcessing: true,
    enableReflector: true,
    reflectorResolution: 512,
    starCounts: [700, 260, 70],
    fireflyCount: 42,
    dustCount: 96,
    targetFps: 60,
    use3DBookHero: true,
  };
}
