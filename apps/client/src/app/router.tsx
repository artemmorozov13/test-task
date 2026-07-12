import { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '@widgets/app-shell';
import { UiBox, UiLinearProgress } from '@shared/ui';

const ClientsPage = lazy(() => import('@pages/clients/ui/ClientsPage.lazy'));
const CatalogPage = lazy(() => import('@pages/catalog/ui/CatalogPage.lazy'));
const PledgesPage = lazy(() => import('@pages/pledges/ui/PledgesPage.lazy'));

export function AppRouter() {
  return (
    <AppShell>
      <Suspense
        fallback={
          <UiBox sx={{ pt: 1 }}>
            <UiLinearProgress />
          </UiBox>
        }
      >
        <Routes>
          <Route path="/" element={<Navigate to="/clients" replace />} />
          <Route path="/clients" element={<ClientsPage />} />
          <Route path="/catalog" element={<CatalogPage />} />
          <Route path="/pledges" element={<PledgesPage />} />
        </Routes>
      </Suspense>
    </AppShell>
  );
}
