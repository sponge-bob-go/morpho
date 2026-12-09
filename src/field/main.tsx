import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { FieldApp } from './FieldApp';
import '../styles.css';
import '../workspace/workspace.css';

createRoot(document.getElementById('workspace')!).render(
  <StrictMode>
    <FieldApp />
  </StrictMode>,
);
