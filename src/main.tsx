import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// STT provider debug harness: open the app with ?test. Kept out of the normal UI.
const TestSTT = lazy(() => import('./test-stt'));
const showTest = new URLSearchParams(window.location.search).has('test');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {showTest ? (
      <Suspense fallback={null}>
        <TestSTT />
      </Suspense>
    ) : (
      <App />
    )}
  </StrictMode>
);
