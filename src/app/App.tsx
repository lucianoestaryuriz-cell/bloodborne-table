import { Dashboard } from '../features/dashboard/Dashboard';
import { Panel } from '../ui/Panel';
import { AppShell } from './AppShell';
import { useHashRoute } from './useHashRoute';

export function App() {
  const current = useHashRoute();
  return (
    <AppShell current={current}>
      {current === 'painel' ? <Dashboard /> : (
        <Panel><p>Esta seção ainda não tem conteúdo. Ela será construída nas próximas etapas.</p></Panel>
      )}
    </AppShell>
  );
}
