import { useEffect, useRef, useState } from 'react';
import { readLink, writeLink, type PageState } from './pageState.ts';

const TYPING_PAUSE_MS = 600;

/** A note the browser keeps with each step of the Back button. */
type Step = { panel?: 'open' | 'used' } | null;
const step = (): Step => history.state;

const linkTo = (state: PageState) => writeLink(state) || location.pathname;
const addStep = (next: Step, state: PageState) => history.pushState(next, '', linkTo(state));
const updateStep = (next: Step, state: PageState) => history.replaceState(next, '', linkTo(state));

/**
 * Holds the search, the filters and whether the filter panel is open, and keeps the link the
 * same as the page. `change` saves at once. `changeWhileTyping` waits for a pause, so the Back
 * button goes back one search and not one letter.
 */
export function usePageState() {
  const [state, setState] = useState(() => readLink(location.search));
  const [panelOpen, setPanelOpen] = useState(step()?.panel !== undefined);
  // The same two values, for code that runs later than the screen it was made for.
  const latest = useRef({ state, panelOpen });
  const timer = useRef<number>(undefined);

  function show(next: PageState) {
    latest.current.state = next;
    setState(next);
  }

  function showPanel(open: boolean) {
    latest.current.panelOpen = open;
    setPanelOpen(open);
  }

  function save() {
    clearTimeout(timer.current);
    const { state } = latest.current;
    if (writeLink(state) !== writeLink(readLink(location.search))) addStep(null, state);
  }

  useEffect(() => {
    const onBackOrForward = () => {
      clearTimeout(timer.current);
      const open = step()?.panel !== undefined;
      // Closing the panel keeps the filters that were chosen in it.
      if (latest.current.panelOpen && !open) updateStep(step(), latest.current.state);
      else show(readLink(location.search));
      showPanel(open);
    };
    addEventListener('popstate', onBackOrForward);
    return () => removeEventListener('popstate', onBackOrForward);
  }, []);

  return {
    state,
    panelOpen,
    change(next: PageState) {
      save(); // Keeps a search that was still waiting for a pause.
      show(next);
      const { panel } = step() ?? {};
      if (!panel) return save();
      // The first filter chosen in the panel gets its own step under the open panel, so that
      // Back closes the panel, and Back again undoes the filters.
      if (panel === 'open') {
        updateStep(null, next);
        addStep({ panel: 'used' }, next);
      } else {
        updateStep(step(), next);
      }
    },
    changeWhileTyping(next: PageState) {
      show(next);
      clearTimeout(timer.current);
      timer.current = window.setTimeout(save, TYPING_PAUSE_MS);
    },
    /** The open panel is a step of its own, so the Back button closes it. */
    openPanel() {
      save();
      addStep({ panel: 'open' }, latest.current.state);
      showPanel(true);
    },
    closePanel() {
      if (step()?.panel) history.back();
    },
  };
}
