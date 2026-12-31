
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import './styles/fonts.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';

import { App } from './app/App';
import { initializeDatabase } from './infrastructure/database/initialize';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Elemento root não encontrado.');
}

const root = createRoot(rootElement);

async function startApplication(): Promise<void> {
  try {
    await initializeDatabase();

    root.render(
      <StrictMode>
        <App />
      </StrictMode>,
    );
  } catch (error) {
    console.error('Falha ao inicializar o banco de dados:', error);
const currentRootElement = document.getElementById('root');

if (currentRootElement) {
  currentRootElement.textContent =
    'Não foi possível inicializar o banco de dados. ' +
    'Os dados foram protegidos e a aplicação não foi iniciada. ' +
    'Verifique o console para obter detalhes.';
}
  }
}

void startApplication();
