import { useEffect, useRef, useState } from 'react';
import { readLink, writeLink, type PageState } from './pageState.ts';

const TYPING_PAUSE_MS = 600;

/**
 * Holds the search and filters, and keeps the link the same as the page.
 * `change` saves at once. `changeWhileTyping` waits for a pause, so the Back button
 * goes back one search and not one letter.
 */
export function usePageState() {
  const [state, setState] = useState(() => readLink(location.search));
  const latest = useRef(state);
  const timer = useRef<number>(undefined);

  function save() {
    clearTimeout(timer.current);
    const link = writeLink(latest.current);
    if (link !== writeLink(readLink(location.search))) {
      history.pushState(null, '', link || location.pathname);
    }
  }

  function show(next: PageState) {
    latest.current = next;
    setState(next);
  }

  useEffect(() => {
    const onBackOrForward = () => {
      clearTimeout(timer.current);
      show(readLink(location.search));
    };
    addEventListener('popstate', onBackOrForward);
    return () => removeEventListener('popstate', onBackOrForward);
  }, []);

  return {
    state,
    change(next: PageState) {
      save(); // Keeps a search that was still waiting for a pause.
      show(next);
      save();
    },
    changeWhileTyping(next: PageState) {
      show(next);
      clearTimeout(timer.current);
      timer.current = window.setTimeout(save, TYPING_PAUSE_MS);
    },
  };
}
