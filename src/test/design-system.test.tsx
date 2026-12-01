import { describe, expect, it, beforeEach } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '@/contexts/AuthContext';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { ToastProvider } from '@/contexts/ToastContext';
import { HelpPage } from '@/pages/HelpPage';
import { SellPage } from '@/pages/SellPage';
import { loginUser } from '@/services/authService';
import { DEMO_PASSWORD } from '@/data/demoSeed';

const SRC_DIR = join(process.cwd(), 'src');

/** Every .tsx / .ts file under src, excluding tests. */
function sourceFiles(dir: string = SRC_DIR): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      out.push(...sourceFiles(full));
    } else if (['.tsx', '.ts'].includes(extname(full)) && !full.includes(`${join('test', '')}`)) {
      out.push(full);
    }
  }
  return out;
}

describe('Design system invariants', () => {
  it('keeps colour literals out of application source', () => {
    const offenders: string[] = [];

    for (const file of sourceFiles()) {
      const contents = readFileSync(file, 'utf8');
      // Arbitrary Tailwind colour values: bg-[#fff], text-[rgba(...)].
      const arbitrary = contents.match(/(?:bg|text|border|ring|from|to|via|fill|stroke|divide|outline|decoration)-\[(?:#|rgba?)/g);
      if (arbitrary) offenders.push(`${file}: ${arbitrary.join(', ')}`);
    }

    expect(offenders).toEqual([]);
  });

  it('defines the palette as Tailwind theme tokens in index.css', () => {
    const css = readFileSync(join(SRC_DIR, 'index.css'), 'utf8');

    for (const token of [
      '--color-surface',
      '--color-on-surface',
      '--color-primary',
      '--color-primary-container',
      '--color-success',
      '--color-warning',
      '--color-danger',
      '--color-border',
      '--font-sans',
    ]) {
      expect(css).toContain(token);
    }

    // The font stack must lead with Inter and fall back to a Bangla face.
    expect(css).toMatch(/--font-sans:[\s\S]*?'Inter',\s*'Noto Sans Bengali'/);
  });

  it('honours the reduced-motion preference', () => {
    const css = readFileSync(join(SRC_DIR, 'index.css'), 'utf8');
    expect(css).toContain('prefers-reduced-motion: reduce');
  });

  it('provides a minimum 44px touch target utility', () => {
    const css = readFileSync(join(SRC_DIR, 'index.css'), 'utf8');
    expect(css).toMatch(/\.touch-target\s*\{[\s\S]*?min-height:\s*44px/);
  });
});

describe('Farmer accessibility', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  async function renderFarmer(ui: React.ReactElement) {
    await loginUser('farmer@traceroot.demo', DEMO_PASSWORD);
    localStorage.setItem('traceroot_mvp_lang_v1', 'en');
    render(
      <ToastProvider>
        <AuthProvider>
          <LanguageProvider>
            <MemoryRouter>{ui}</MemoryRouter>
          </LanguageProvider>
        </AuthProvider>
      </ToastProvider>,
    );
    await waitFor(() => {
      expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
    });
  }

  it('gives the help voice button an accessible name and pressed state', async () => {
    await renderFarmer(<HelpPage />);

    const speakButton = screen.getByRole('button', { name: /speak/i });
    expect(speakButton).toHaveAttribute('aria-pressed', 'false');

    const user = userEvent.setup();
    await user.click(speakButton);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /speak/i })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
    });
  });

  it('gives the quantity stepper buttons accessible names', async () => {
    await renderFarmer(<SellPage />);

    await waitFor(() => {
      expect(screen.getByText('Enter Quantity')).toBeInTheDocument();
    });

    expect(screen.getByRole('button', { name: 'Increase' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Decrease' })).toBeInTheDocument();
  });
});
