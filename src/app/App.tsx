import { Dashboard } from '../features/dashboard/Dashboard';
import { Demo } from '../features/demo/Demo';
import { Panel } from '../ui/Panel';
import { ErrorBoundary } from '../ui/ErrorBoundary';
import { AppShell } from './AppShell';
import { useHashRoute } from './useHashRoute';

export function App() {
  const current = useHashRoute();
  return (
    <AppShell current={current}>
      <ErrorBoundary key={current}>
      {import.meta.env.DEV && current === 'demo' ? <Demo /> : current === 'painel' ? <Dashboard /> : (
        <Panel><p>Esta seção ainda não tem conteúdo. Ela será construída nas próximas etapas.</p></Panel>
      )}
      </ErrorBoundary>
    </AppShell>
  );
}
