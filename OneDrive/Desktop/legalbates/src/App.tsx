import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ROUTES, getRoute } from './data/routesConfig';
import { PageLayout } from './components/PageLayout';

const HomePage = lazy(() => import('./pages/HomePage'));
const BatesNumberingPage = lazy(() => import('./pages/BatesNumberingPage'));
const PdfRedactionPage = lazy(() => import('./pages/PdfRedactionPage'));
const BatchBatesStampPage = lazy(() => import('./pages/BatchBatesStampPage'));
const RemovePdfMetadataPage = lazy(() => import('./pages/RemovePdfMetadataPage'));
const BatesNumberingDiscoveryPage = lazy(() => import('./pages/BatesNumberingDiscoveryPage'));
const FoiaRedactionToolPage = lazy(() => import('./pages/FoiaRedactionToolPage'));
const DsarRedactionToolPage = lazy(() => import('./pages/DsarRedactionToolPage'));
const RedactMedicalRecordsPage = lazy(() => import('./pages/RedactMedicalRecordsPage'));
const CourtExhibitStampingPage = lazy(() => import('./pages/CourtExhibitStampingPage'));
const AdobeAcrobatBatesAlternativePage = lazy(() => import('./pages/AdobeAcrobatBatesAlternativePage'));
const RedactableAlternativePage = lazy(() => import('./pages/RedactableAlternativePage'));

function LoadingFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="text-center">
        <div className="w-12 h-12 border-2 border-nordic-accent-navy border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-nordic-heading">Loading Legal PDF Tool...</p>
      </div>
    </div>
  );
}

function RouteWrapper({ routePath }: { routePath: string }) {
  const route = getRoute(routePath);
  if (!route) return <Navigate to="/" replace />;

  const pageMap: Record<string, React.ComponentType> = {
    '/': HomePage,
    '/bates-numbering': BatesNumberingPage,
    '/pdf-redaction': PdfRedactionPage,
    '/batch-bates-stamp': BatchBatesStampPage,
    '/remove-pdf-metadata': RemovePdfMetadataPage,
    '/bates-numbering-discovery': BatesNumberingDiscoveryPage,
    '/foia-redaction-tool': FoiaRedactionToolPage,
    '/dsar-redaction-tool': DsarRedactionToolPage,
    '/redact-medical-records': RedactMedicalRecordsPage,
    '/court-exhibit-stamping': CourtExhibitStampingPage,
    '/adobe-acrobat-bates-alternative': AdobeAcrobatBatesAlternativePage,
    '/redactable-alternative': RedactableAlternativePage,
  };

  const PageComponent = pageMap[routePath];

  return (
    <PageLayout route={route}>
      <Suspense fallback={<LoadingFallback />}>
        {PageComponent && <PageComponent />}
      </Suspense>
    </PageLayout>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {ROUTES.map((route) => (
          <Route
            key={route.path}
            path={route.path}
            element={<RouteWrapper routePath={route.path} />}
          />
        ))}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;