import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from './ErrorBoundary';

let shouldThrow = true;
function Bomb() {
  if (shouldThrow) throw new Error('kaputt');
  return <p>alles gut</p>;
}

describe('ErrorBoundary', () => {
  beforeEach(() => {
    shouldThrow = true;
    // React und die Fehlergrenze loggen den absichtlichen Fehler; im Test stumm schalten.
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => vi.restoreAllMocks());

  it('zeigt ohne Fehler die Kinder', () => {
    shouldThrow = false;
    render(
      <ErrorBoundary resetKey="#/" onHome={vi.fn()}>
        <Bomb />
      </ErrorBoundary>,
    );
    expect(screen.getByText('alles gut')).toBeInTheDocument();
  });

  it('zeigt bei einem Fehler Tack und einen Weg zurück, mit Fokus auf der Überschrift', () => {
    render(
      <ErrorBoundary resetKey="#/" onHome={vi.fn()}>
        <Bomb />
      </ErrorBoundary>,
    );
    expect(screen.getByRole('heading', { name: 'Ups!' })).toHaveFocus();
    expect(screen.getByTestId('tack-helper')).toHaveTextContent('Da ist etwas schiefgegangen');
    expect(screen.getByRole('button', { name: 'Zurück zur Levelauswahl' })).toBeInTheDocument();
  });

  it('führt zurück und rendert die Kinder neu', async () => {
    const onHome = vi.fn();
    render(
      <ErrorBoundary resetKey="#/" onHome={onHome}>
        <Bomb />
      </ErrorBoundary>,
    );
    shouldThrow = false;
    await userEvent.click(screen.getByRole('button', { name: 'Zurück zur Levelauswahl' }));
    expect(onHome).toHaveBeenCalledOnce();
    expect(screen.getByText('alles gut')).toBeInTheDocument();
  });

  it('setzt sich zurück, wenn die Route wechselt', () => {
    const { rerender } = render(
      <ErrorBoundary resetKey="#/level/1" onHome={vi.fn()}>
        <Bomb />
      </ErrorBoundary>,
    );
    expect(screen.getByRole('heading', { name: 'Ups!' })).toBeInTheDocument();
    shouldThrow = false;
    rerender(
      <ErrorBoundary resetKey="#/" onHome={vi.fn()}>
        <Bomb />
      </ErrorBoundary>,
    );
    expect(screen.getByText('alles gut')).toBeInTheDocument();
  });
});
