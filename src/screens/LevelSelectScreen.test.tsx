import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { initialProgress, type Progress } from '../domain/session';
import { LevelSelectScreen } from './LevelSelectScreen';

const levelButton = (n: number) => screen.getByRole('button', { name: new RegExp(`^Level ${n} `) });

describe('LevelSelectScreen', () => {
  it('zeigt alle 8 Level, nur Level 1 ist anfangs frei und steht oben', async () => {
    const onStart = vi.fn();
    render(<LevelSelectScreen progress={initialProgress()} onStart={onStart} onParents={vi.fn()} />);
    expect(screen.getAllByRole('button', { name: /^Level \d / })).toHaveLength(8);
    // Level 1 ist die große „Weiter“-Karte, die übrigen stehen in der Liste.
    expect(screen.getAllByRole('listitem')).toHaveLength(7);
    expect(levelButton(1)).toHaveAccessibleName(/Los geht’s/);
    expect(levelButton(1)).toHaveAttribute('aria-disabled', 'false');
    expect(levelButton(2)).toHaveAttribute('aria-disabled', 'true');
    expect(levelButton(2)).toHaveAccessibleDescription('Noch gesperrt');
    expect(levelButton(8)).toHaveAccessibleDescription('Noch gesperrt');
    expect(screen.getByText('Hallo, ich bin Tack! Fangen wir mit den vollen Stunden an?')).toBeInTheDocument();

    await userEvent.click(levelButton(2));
    expect(onStart).not.toHaveBeenCalled();
    await userEvent.click(levelButton(1));
    expect(onStart).toHaveBeenCalledWith(1);
  });

  it('zeigt geschaffte Level, die Serie und die Sternsumme', () => {
    const progress: Progress = {
      unlocked: 2,
      levels: { 1: { streak: 0, stars: 6, completed: true }, 2: { streak: 2, stars: 3, completed: false } },
    };
    render(<LevelSelectScreen progress={progress} onStart={vi.fn()} onParents={vi.fn()} />);
    expect(screen.getByLabelText('9 Sterne gesammelt')).toBeInTheDocument();
    expect(levelButton(1)).toHaveAccessibleDescription('Geschafft · 6 Sterne');
    expect(levelButton(2)).toHaveAccessibleDescription('2 von 5 in Folge');
    expect(levelButton(2)).toHaveAccessibleName(/Los geht’s/);
    expect(screen.getByText('Schön, dass du da bist! Weiter mit Halbe Stunden?')).toBeInTheDocument();
  });

  it('ohne offenes Level gibt es keine „Weiter“-Karte', () => {
    const levels = Object.fromEntries(
      [1, 2, 3, 4, 5, 6, 7, 8].map((id) => [id, { streak: 0, stars: 5, completed: true }]),
    ) as Progress['levels'];
    render(<LevelSelectScreen progress={{ unlocked: 8, levels }} onStart={vi.fn()} onParents={vi.fn()} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(8);
    expect(screen.queryByText('Los geht’s')).not.toBeInTheDocument();
    expect(screen.getByText('Du kannst alle Uhrzeiten! Such dir eins aus.')).toBeInTheDocument();
  });

  it('führt zum Elternbereich und verlinkt die Über-Seite', async () => {
    const onParents = vi.fn();
    render(<LevelSelectScreen progress={initialProgress()} onStart={vi.fn()} onParents={onParents} />);
    expect(screen.getByRole('link', { name: 'Über Eulenzeit' })).toHaveAttribute('href', '#/ueber');
    await userEvent.click(screen.getByRole('button', { name: 'Elternbereich' }));
    expect(onParents).toHaveBeenCalledOnce();
  });
});
