import { Component, useEffect, useRef, type ErrorInfo, type ReactNode } from 'react';
import { Button, ScreenColumn, TackRow } from '../components';
import styles from './ErrorBoundary.module.css';

export interface ErrorBoundaryProps {
  /** Wechselt der Schlüssel (z. B. die Route), wird der Fehlerzustand zurückgesetzt. */
  resetKey: string;
  /** „Zurück zur Levelauswahl“. */
  onHome: () => void;
  children: ReactNode;
}

interface State {
  failed: boolean;
}

/**
 * Auffangnetz für Laufzeitfehler (DECISIONS D43): Statt einer weißen Seite
 * sieht das Kind Tack und einen Weg zurück zur Levelauswahl.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, State> {
  override state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  override componentDidCatch(error: unknown, info: ErrorInfo): void {
    // Nur lokal in der Konsole – kein Tracking, keine Requests (D34).
    console.error('Eulenzeit: unerwarteter Fehler', error, info.componentStack);
  }

  override componentDidUpdate(prev: ErrorBoundaryProps): void {
    if (this.state.failed && prev.resetKey !== this.props.resetKey) {
      this.setState({ failed: false });
    }
  }

  private readonly home = () => {
    this.setState({ failed: false });
    this.props.onHome();
  };

  override render() {
    return this.state.failed ? <ErrorScreen onHome={this.home} /> : this.props.children;
  }
}

function ErrorScreen({ onHome }: { onHome: () => void }) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headingRef.current?.focus(), []);

  return (
    <ScreenColumn className={styles.screen}>
      <h1 ref={headingRef} tabIndex={-1} className={styles.title}>
        Ups!
      </h1>
      <TackRow plumage="sonne">Da ist etwas schiefgegangen. Komm, wir fangen nochmal bei den Levels an.</TackRow>
      <Button variant="primary" icon="back" fullWidth onClick={onHome}>
        Zurück zur Levelauswahl
      </Button>
    </ScreenColumn>
  );
}
