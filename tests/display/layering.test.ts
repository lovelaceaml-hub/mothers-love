import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

const gardenCss = readFileSync(resolve(process.cwd(), 'src/components/display/garden/Garden.module.css'), 'utf8');

function declaration(css: string, selector: string, property: string): string {
  const escapedSelector = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const block = css.match(new RegExp(`${escapedSelector}\\s*\\{([^}]*)\\}`))?.[1];
  expect(block, `Expected a CSS block for ${selector}`).toBeDefined();
  const value = block?.match(new RegExp(`${property}\\s*:\\s*([^;]+);`))?.[1].trim();
  expect(value, `Expected ${property} in ${selector}`).toBeDefined();
  return value ?? '';
}

describe('Garden decorative layering', () => {
  it('keeps Garden wash and effects behind readable cards', () => {
    const wash = Number(declaration(gardenCss, '.backgroundWash', 'z-index'));
    const sparkles = Number(declaration(gardenCss, '.sparkleField', 'z-index'));
    const constellation = Number(declaration(gardenCss, '.constellation', 'z-index'));
    const cards = Number(declaration(gardenCss, '.cards', 'z-index'));
    const waitingBuds = Number(declaration(gardenCss, '.waitingBuds', 'z-index'));

    expect(wash).toBeLessThan(sparkles);
    expect(sparkles).toBeLessThan(constellation);
    expect(constellation).toBeLessThan(cards);
    expect(cards).toBeLessThan(waitingBuds);
    expect(gardenCss).toMatch(/\.card\s*\{[\s\S]*?background:\s*rgba\(255, 253, 247, 0\.98\);/);
    expect(declaration(gardenCss, '.card', 'border-radius')).toBe('50%');
    expect(declaration(gardenCss, '.card', 'text-align')).toBe('center');
    expect(declaration(gardenCss, '.cardTrail', 'animation')).toBe('gardenTrail var(--garden-trail-duration, 9.5s) ease-in-out infinite');
    expect(gardenCss).toMatch(/\.card h3\s*\{[\s\S]*?display:\s*-webkit-box;[\s\S]*?white-space:\s*normal;/);
    expect(gardenCss).toMatch(/\.entrySeed \.card\s*\{[\s\S]*?border-radius:\s*50%;/);
    expect(gardenCss).toMatch(/\.entryRibbon \.card\s*\{[\s\S]*?border-radius:\s*50%;/);
    expect(gardenCss).toMatch(/\.entryBloom \.card\s*\{[\s\S]*?border-radius:\s*50%;/);
    expect(gardenCss).toContain('animation: backgroundBreathe var(--garden-background-duration, 16s) ease-in-out infinite;');
    expect(gardenCss).toContain('animation: sparkleTwinkle var(--garden-sparkle-duration, 6.5s) ease-in-out infinite;');
    expect(gardenCss).toContain('animation: budBreathe var(--garden-bud-duration, 5.5s) ease-in-out infinite;');
    expect(gardenCss).toContain('animation: gardenDrift var(--garden-drift-duration, 14s) ease-in-out infinite;');
    expect(gardenCss).toContain('@keyframes gardenTrail');
  });

  it('retains the Garden reduced-motion animation overrides while preserving an explicit Lively TV override', () => {
    expect(gardenCss).toMatch(/\.reducedMotion \.backgroundWash[\s\S]*?animation:\s*none;/);
    expect(gardenCss).toMatch(/@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.scene:not\(\[data-motion="lively"\]\) \.backgroundWash[\s\S]*?animation:\s*none;/);
  });
});
