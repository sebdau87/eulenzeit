import { AnalogClock, Button, Icon, ScreenColumn, SpeechBubble, Tack } from '../components';
import { hrefFor } from '../app/useHashRoute';
import { LEVELS, STREAK_TO_UNLOCK, type LevelDef } from '../domain/levels';
import { isUnlocked, levelProgress, totalStars, type Progress } from '../domain/session';
import styles from './LevelSelectScreen.module.css';

export interface LevelSelectScreenProps {
  progress: Progress;
  onStart: (level: LevelDef['id']) => void;
  onParents: () => void;
}

/** Jedes Level bekommt reihum eine Pastellfarbe aus dem Designsystem. */
const LEVEL_COLORS = ['lavendel', 'sonne', 'rose', 'himmel', 'minze', 'pfirsich'] as const;
const colorOf = (level: LevelDef) => LEVEL_COLORS[(level.id - 1) % LEVEL_COLORS.length];

type StatusKind = 'soon' | 'locked' | 'done' | 'open';

function status(level: LevelDef, progress: Progress) {
  const lp = levelProgress(progress, level.id);
  const stars = `${lp.stars} ${lp.stars === 1 ? 'Stern' : 'Sterne'}`;
  if (!level.playable) return { kind: 'soon' as StatusKind, text: 'Kommt bald', lp };
  if (!isUnlocked(progress, level.id)) return { kind: 'locked' as StatusKind, text: 'Noch gesperrt', lp };
  if (lp.completed) return { kind: 'done' as StatusKind, text: `Geschafft · ${stars}`, lp };
  return { kind: 'open' as StatusKind, text: `${lp.streak} von ${STREAK_TO_UNLOCK} in Folge`, lp };
}

function greeting(current: LevelDef | undefined, stars: number): string {
  if (!current) return 'Du kannst alle Uhrzeiten! Such dir eins aus.';
  if (stars === 0 && current.id === 1) return 'Hallo, ich bin Tack! Fangen wir mit den vollen Stunden an?';
  return `Schön, dass du da bist! Weiter mit ${current.title}?`;
}

/** Serie als Punkte; der Text dazu steht für Screenreader im Status. */
function StreakDots({ streak }: { streak: number }) {
  return (
    <span className={styles.dots} aria-hidden="true">
      {Array.from({ length: STREAK_TO_UNLOCK }, (_, i) => (
        <span key={i} className={styles.dot} data-on={i < streak} />
      ))}
    </span>
  );
}

function LevelCard({
  level,
  progress,
  featured = false,
  onStart,
}: {
  level: LevelDef;
  progress: Progress;
  featured?: boolean;
  onStart: (level: LevelDef['id']) => void;
}) {
  const s = status(level, progress);
  const available = s.kind === 'open' || s.kind === 'done';
  const statusId = `level-${level.id}-status`;
  return (
    <button
      type="button"
      className={[styles.card, featured && styles.featured].filter(Boolean).join(' ')}
      data-status={s.kind}
      data-color={colorOf(level)}
      aria-disabled={!available}
      aria-describedby={statusId}
      onClick={() => available && onStart(level.id)}
    >
      {/* Die Mini-Uhr ist Schmuck: Titel und Beschreibung tragen den Inhalt. */}
      <span className={styles.clock} aria-hidden="true">
        <AnalogClock hour={level.preview.hour} minute={level.preview.minute} compact />
      </span>
      <span className={styles.text}>
        {/* Leerzeichen trennen die Teile im zugänglichen Namen („Level 1 Volle Stunden …“). */}
        <span className={styles.levelNo}>Level {level.id}</span>{' '}
        <span className={styles.title}>{level.title}</span>{' '}
        <span className={styles.description}>{level.description}</span>{' '}

        <span id={statusId} className="visually-hidden">
          {s.text}
        </span>
        {s.kind === 'open' && !featured && <StreakDots streak={s.lp.streak} />}
        {s.kind === 'done' && (
          <span className={styles.status} aria-hidden="true">
            <Icon name="check" className={styles.doneIcon} />
            Geschafft
            <Icon name="star" className={styles.starSmall} />
            {s.lp.stars}
          </span>
        )}
        {(s.kind === 'locked' || s.kind === 'soon') && (
          <span className={styles.status} aria-hidden="true">
            <Icon name="lock" />
            {s.text}
          </span>
        )}
      </span>
      {/* Eigene Zeile über die volle Kartenbreite: passt auch bei 320 px (WCAG 1.4.10). */}
      {featured && (
        <span className={styles.featuredRow}>
          {' '}
          <StreakDots streak={s.lp.streak} />{' '}
          <span className={styles.go}>Los geht’s</span>
        </span>
      )}
    </button>
  );
}

export function LevelSelectScreen({ progress, onStart, onParents }: LevelSelectScreenProps) {
  const stars = totalStars(progress);
  // Das erste freie, noch nicht geschaffte Level steht groß oben.
  const current = LEVELS.find((level) => status(level, progress).kind === 'open');
  const others = LEVELS.filter((level) => level !== current);

  return (
    <ScreenColumn>
      <header className={styles.header}>
        <h1>Eulenzeit</h1>
        <p className={styles.stars} role="img" aria-label={`${stars} ${stars === 1 ? 'Stern' : 'Sterne'} gesammelt`}>
          <Icon name="star" className={styles.starIcon} />
          <span aria-hidden="true">{stars}</span>
        </p>
      </header>

      <div className={styles.greeting}>
        <SpeechBubble className={styles.bubble}>{greeting(current, stars)}</SpeechBubble>
        <Tack />
      </div>

      {current && <LevelCard level={current} progress={progress} featured onStart={onStart} />}

      <section className={styles.section} aria-labelledby="alle-level">
        <h2 id="alle-level" className={styles.sectionTitle}>
          Alle Level
        </h2>
        <ul className={styles.grid}>
          {others.map((level) => (
            <li key={level.id}>
              <LevelCard level={level} progress={progress} onStart={onStart} />
            </li>
          ))}
        </ul>
      </section>

      <nav className={styles.footer} aria-label="Weitere Seiten">
        <Button variant="secondary" onClick={onParents}>
          Elternbereich
        </Button>
        <a className={styles.link} href={hrefFor({ name: 'ueber' })}>
          Über Eulenzeit
        </a>
      </nav>
    </ScreenColumn>
  );
}
