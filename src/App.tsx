import { useReducer, useEffect, useRef } from 'react';
import { appReducer, initialState, AppContext, loadFromStorage, saveToStorage } from './store';
import { Home } from './components/Home';
import { Session } from './components/Session';
import { Complete } from './components/Complete';
import { Settings } from './components/Settings';
import { Tracker } from './components/Tracker';
import { useAudio } from './hooks/useAudio';
import { useHaptics } from './hooks/useHaptics';
import { useSpeech } from './hooks/useSpeech';

export default function App() {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const hydrated = useRef(false);

  // Platform hooks live at the top so audio/speech unlock on the Begin gesture
  // (iOS requires the AudioContext be created/resumed inside a user gesture).
  const audio = useAudio();
  const haptics = useHaptics();
  const speech = useSpeech();

  useEffect(() => {
    const saved = loadFromStorage();
    if (saved) dispatch({ type: 'HYDRATE', state: saved });
    hydrated.current = true;
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    saveToStorage(state);
    // Persist only when the durable slices change (not on view navigation).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.settings, state.history]);

  useEffect(() => {
    audio.setVolume(state.settings.volume);
  }, [audio, state.settings.volume]);

  const begin = () => {
    audio.warmUp();
    speech.warmUp();
    dispatch({ type: 'NAVIGATE', view: 'session' });
  };

  const renderView = () => {
    switch (state.view) {
      case 'session':
        return <Session audio={audio} haptics={haptics} speech={speech} />;
      case 'complete':
        return <Complete />;
      case 'settings':
        return <Settings />;
      case 'tracker':
        return <Tracker />;
      default:
        return <Home onBegin={begin} />;
    }
  };

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {renderView()}
    </AppContext.Provider>
  );
}
