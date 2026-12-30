
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

import { supabase } from '../infrastructure/supabase/client';
import {
  getCampaignRole,
  type CampaignRole,
} from '../infrastructure/supabase/membership';

interface CampaignContextData {
  campaignId: string | null;
  role: CampaignRole | null;
  hasMasterAccess: boolean;
  loading: boolean;
  refreshRole: () => Promise<void>;
}

const CampaignContext = createContext<
  CampaignContextData | undefined
>(undefined);

export function CampaignProvider({
  campaignId,
  children,
}: {
  campaignId: string | null;
  children: ReactNode;
}) {
  const [role, setRole] = useState<CampaignRole | null>(null);
  const [hasMasterAccess, setHasMasterAccess] = useState(false);
  const [loading, setLoading] = useState(true);

  async function refreshRole() {
    setLoading(true);

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;

      if (!user) {
        setRole(null);
        setHasMasterAccess(false);
        return;
      }

      const { data: memberships, error } = await supabase
        .from('memberships')
        .select('role')
        .eq('user_id', user.id);

      if (error) throw error;

      setHasMasterAccess(
        (memberships ?? []).some(
          (membership) => membership.role === 'master',
        ),
      );

      if (campaignId) {
        setRole(await getCampaignRole(campaignId));
      } else {
        setRole(null);
      }
    } catch (error) {
      console.error('Erro ao consultar permissões:', error);
      setRole(null);
      setHasMasterAccess(false);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refreshRole();
  }, [campaignId]);

  return (
    <CampaignContext.Provider
      value={{
        campaignId,
        role,
        hasMasterAccess,
        loading,
        refreshRole,
      }}
    >
      {children}
    </CampaignContext.Provider>
  );
}

export function useCampaign() {
  const context = useContext(CampaignContext);

  if (!context) {
    throw new Error(
      'useCampaign precisa ser utilizado dentro de CampaignProvider.',
    );
  }

  return context;
}
