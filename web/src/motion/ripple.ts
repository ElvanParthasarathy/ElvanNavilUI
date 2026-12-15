import type React from 'react';

/**
 * Triggers a Jekel-style circular press wave inside buttons and navigation controls.
 * Pointer activations originate at the contact point; keyboard clicks center cleanly.
 */
export function triggerPressWave(event: React.PointerEvent | React.MouseEvent) {
  if ('button' in event && event.button !== 0) return;
  if (event.type === 'click' && 'detail' in event && event.detail !== 0) return;
  if (!(event.target instanceof Element)) return;
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  const control = event.target.closest<HTMLElement>(
    'button, summary, .button, [role="option"], .workspace-nav a, .workspace-nav .sidebar-tool-btn',
  );
  if (
    !control ||
    control.matches(':disabled, [aria-disabled="true"], .preference-pill button, [role="switch"]')
  ) {
    return;
  }
  if (typeof control.animate !== 'function') return;

  const rect = control.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;

  const isKeyboard = event.type === 'click';
  const x = isKeyboard ? rect.width / 2 : event.clientX - rect.left;
  const y = isKeyboard ? rect.height / 2 : event.clientY - rect.top;
  const radius = Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y));
  const diameter = Math.max(24, Math.ceil(radius * 2));

  const wave = document.createElement('i');
  wave.className = 'press-wave';
  wave.setAttribute('aria-hidden', 'true');
  wave.style.left = `${x}px`;
  wave.style.top = `${y}px`;
  wave.style.width = `${diameter}px`;
  wave.style.height = `${diameter}px`;
  control.append(wave);

  const animation = wave.animate(
    [
      { transform: 'translate(-50%, -50%) scale(0.06)', opacity: 0.22 },
      { transform: 'translate(-50%, -50%) scale(1)', opacity: 0 },
    ],
    { duration: 480, easing: 'cubic-bezier(.22, 1, .36, 1)' },
  );
  if (animation) {
    animation.onfinish = () => wave.remove();
    animation.oncancel = () => wave.remove();
  } else {
    wave.remove();
  }
}
