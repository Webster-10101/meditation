import { useReducer, useEffect, useRef } from 'react';
import { appReducer, initialState, AppContext, loadFromStorage, saveToStorage } from './store';
import { Home } from './components/Home';
import { Session } from './components/Session';
import { SessionComplete } from './components/SessionComplete';
import { Templates } from './components/Templates';
import { TemplateEditor } from './components/TemplateEditor';

export default function App() {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const hydrated = useRef(false);

  // Load from localStorage on mount
  useEffect(() => {
    const saved = loadFromStorage();
    if (saved) {
      dispatch({ type: 'HYDRATE', state: saved });
    }
    hydrated.current = true;
  }, []);

  // Save to localStorage on meaningful changes
  useEffect(() => {
    if (!hydrated.current) return;
    saveToStorage(state);
  }, [state.customTemplates, state.sessionHistory, state.lastTemplateId]);

  const renderView = () => {
    switch (state.view) {
      case 'session':
        return <Session />;
      case 'complete':
        return <SessionComplete />;
      case 'templates':
        return <Templates />;
      case 'editor':
        return <TemplateEditor />;
      default:
        return <Home />;
    }
  };

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      <div className="app">
        {renderView()}
      </div>
    </AppContext.Provider>
  );
}
