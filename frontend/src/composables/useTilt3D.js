import { ref, onMounted, onBeforeUnmount } from 'vue';

/**
 * Interactive cursor-tracking 3D tilt composable.
 * Respects pointer capability (disables on coarse/touch screens)
 * and prefers-reduced-motion. Zero layout shift.
 */
export function useTilt3D(options = {}) {
  const maxTilt = options.maxTilt ?? 6;
  const perspective = options.perspective ?? 900;
  const liftZ = options.liftZ ?? 14;
  const scale = options.scale ?? 1.015;

  const targetRef = ref(null);
  const styleState = ref({
    transform: `perspective(${perspective}px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0) scale(1)`,
    transition: 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)'
  });

  let enabled = false;

  function checkCapabilities() {
    if (typeof window === 'undefined') return false;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return finePointer && !reducedMotion;
  }

  function handleMouseMove(e) {
    if (!enabled || !targetRef.value) return;
    const rect = targetRef.value.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;

    const rotateY = (x - 0.5) * (maxTilt * 2);
    const rotateX = (0.5 - y) * (maxTilt * 2);

    styleState.value = {
      transform: `perspective(${perspective}px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translate3d(0, -2px, ${liftZ}px) scale(${scale})`,
      transition: 'transform 0.08s ease-out'
    };
  }

  function handleMouseLeave() {
    styleState.value = {
      transform: `perspective(${perspective}px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0) scale(1)`,
      transition: 'transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)'
    };
  }

  onMounted(() => {
    enabled = checkCapabilities();
  });

  onBeforeUnmount(() => {
    enabled = false;
  });

  return {
    targetRef,
    tiltStyle: styleState,
    onMouseMove: handleMouseMove,
    onMouseLeave: handleMouseLeave
  };
}
