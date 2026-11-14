import { renderToString } from 'react-dom/server';
import { App } from './app/App';
import { LanguageProvider } from './app/LanguageProvider';

export function render() {
  return renderToString(
    <LanguageProvider>
      <App />
    </LanguageProvider>,
  );
}
