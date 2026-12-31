/**
 * @fileoverview Root component and route table.
 *
 * SudobilityAppWithFirebaseAuthAndEntities supplies the providers: i18n,
 * theme, TanStack Query, toasts, router, the Firebase Analytics page tracker,
 * Firebase Auth (through the auth_lib AuthProvider), the API context (`useApi()`:
 * a network client that adds the signed-in user's token), and
 * CurrentEntityProvider for the selected organization. There is no
 * subscription provider yet (pricing comes later). Every page lives under
 * `/:lang`, except the MCP approval page at `/oauth/authorize`; the dashboard
 * requires sign-in (asked in place, not by redirect).
 */
import { lazy, Suspense, type ReactNode } from 'react';
import { Navigate, Outlet, Route, Routes, useParams, useSearchParams } from 'react-router-dom';
import { SudobilityAppWithFirebaseAuthAndEntities } from '@sudobility/entity_pages';
import { LanguageRedirect, LanguageValidator } from '@sudobility/components';
import { SEOHead, SEOHeadProvider } from '@sudobility/seo_lib';
import i18n, { isLanguageSupported } from './i18n';
import { seoHeadConfig } from './seoHead';
import { AuthProvider } from '@/context/AuthContext';
import ProtectedRoute from './components/layout/ProtectedRoute';
import { SignInProvider } from './components/auth/SignInProvider';
import { CONSTANTS } from './config/constants';
import ScreenContainer from './components/layout/ScreenContainer';
import { ErrorBoundary } from './components/layout/ErrorBoundary';
import { Loading } from '@sudobility/raidr_ui';
import { useDocumentLanguage } from './hooks/useDocumentLanguage';
import { links, skillSlugFor } from './config/links';
import { RaidrUiHost } from './config/raidrUi';

const HomePage = lazy(() => import('./pages/HomePage'));
const ManifestListPage = lazy(() => import('./pages/ManifestListPage'));
const RoutePage = lazy(() => import('./pages/RoutePage'));
const ManifestDetailPage = lazy(() => import('./pages/ManifestDetailPage'));
const SkillListPage = lazy(() => import('./pages/SkillListPage'));
const SkillDetailPage = lazy(() => import('./pages/SkillDetailPage'));
const SiteListPage = lazy(() => import('./pages/SiteListPage'));
const DomainsPage = lazy(() => import('./pages/DomainsPage'));
const ApiPage = lazy(() => import('./pages/ApiPage'));
const EndpointPage = lazy(() => import('./pages/EndpointPage'));
const SiteDetailPage = lazy(() => import('./pages/SiteDetailPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const EntityRedirect = lazy(() => import('./components/layout/EntityRedirect'));
const DashboardLayout = lazy(() => import('./pages/dashboard/DashboardLayout'));
const ApiKeysPage = lazy(() => import('./pages/dashboard/ApiKeysPage'));
const WorkspacesPage = lazy(() => import('./pages/dashboard/WorkspacesPage'));
const MembersPage = lazy(() => import('./pages/dashboard/MembersPage'));
const InvitationsPage = lazy(() => import('./pages/dashboard/InvitationsPage'));
const OAuthAuthorizePage = lazy(() => import('./pages/OAuthAuthorizePage'));

/** Keeps `<html lang/dir>` in step with the active language. */
function DocumentLanguageSync({ children }: { children: ReactNode }) {
  useDocumentLanguage();
  return <>{children}</>;
}

/** `/manifests` is the browser; `/manifests?domain={apiHost}` the inspector. */
function ManifestsRoute() {
  const [params] = useSearchParams();
  const domain = params.get('domain');
  return domain ? <ManifestDetailPage apiHost={domain} /> : <ManifestListPage />;
}

/** `/skills` is the browser; `/skills?skill={slug}` the inspector. */
function SkillsRoute() {
  const [params] = useSearchParams();
  const slug = params.get('skill');
  return slug ? <SkillDetailPage slug={slug} /> : <SkillListPage />;
}

/** Old `/manifests/:apiHost` links. */
function LegacyMcpRedirect() {
  const { lang = 'en', apiHost = '' } = useParams();
  return <Navigate to={`/${lang}${links.manifest(apiHost)}`} replace />;
}

/** Old `/skills/:apiHost` links: the slug is derived from the host. */
function LegacySkillRedirect() {
  const { lang = 'en', apiHost = '' } = useParams();
  return <Navigate to={`/${lang}${links.skill(skillSlugFor(apiHost))}`} replace />;
}

/** Unknown path under a valid language: redirect to that language's 404 page. */
function NotFoundRedirect() {
  const { lang } = useParams();
  return <Navigate to={`/${lang ?? 'en'}/404`} replace />;
}

/**
 * Top bar + footer around every page. The inner ErrorBoundary and Suspense
 * keep the shell visible while a page chunk loads or fails. `SignInProvider`
 * mounts the one in-flow sign-in modal (see its file for the rule).
 */
function ScreenContainerLayout() {
  return (
    <SignInProvider>
      <ScreenContainer>
        <ErrorBoundary>
          <Suspense fallback={<Loading />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </ScreenContainer>
    </SignInProvider>
  );
}

/**
 * `/` and paths with an unsupported first segment go to LanguageRedirect;
 * LanguageValidator checks `:lang` and remembers it under the `language`
 * storage key (the same key i18n.ts reads).
 */
function AppRoutes() {
  return (
    <DocumentLanguageSync>
      <ErrorBoundary>
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route
              path="/"
              element={<LanguageRedirect isLanguageSupported={isLanguageSupported} />}
            />
            {/* MCP sign-in approval. raidr_api redirects to this fixed URL, so
                it is not language-prefixed (see OAuthAuthorizePage). */}
            <Route path="/oauth/authorize" element={<OAuthAuthorizePage />} />
            <Route
              path="/:lang"
              element={
                <LanguageValidator
                  isLanguageSupported={isLanguageSupported}
                  defaultLanguage="en"
                  storageKey="language"
                />
              }
            >
              <Route element={<ScreenContainerLayout />}>
                <Route index element={<HomePage />} />
                <Route path="domains" element={<DomainsPage />} />
                <Route path="api" element={<ApiPage />} />
                <Route path="endpoint" element={<EndpointPage />} />
                <Route path="route" element={<RoutePage />} />
                <Route path="manifests" element={<ManifestsRoute />} />
                <Route path="apiManifests/:apiHost" element={<LegacyMcpRedirect />} />
                <Route path="skills" element={<SkillsRoute />} />
                <Route path="skills/:apiHost" element={<LegacySkillRedirect />} />
                <Route path="sites" element={<SiteListPage />} />
                <Route path="sites/:origin" element={<SiteDetailPage />} />
                <Route path="login" element={<LoginPage />} />
                <Route
                  path="dashboard"
                  element={
                    <ProtectedRoute>
                      <EntityRedirect />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="dashboard/:entitySlug"
                  element={
                    <ProtectedRoute>
                      <DashboardLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<Navigate to="api-keys" replace />} />
                  <Route path="api-keys" element={<ApiKeysPage />} />
                  <Route path="workspaces" element={<WorkspacesPage />} />
                  <Route path="members" element={<MembersPage />} />
                  <Route path="invitations" element={<InvitationsPage />} />
                </Route>
                <Route path="404" element={<NotFoundPage />} />
                <Route path="*" element={<NotFoundRedirect />} />
              </Route>
            </Route>
            <Route
              path="*"
              element={<LanguageRedirect isLanguageSupported={isLanguageSupported} />}
            />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </DocumentLanguageSync>
  );
}

/** Root component, rendered by main.tsx once initializeApp() has resolved. */
export default function App() {
  return (
    <SudobilityAppWithFirebaseAuthAndEntities
      i18n={i18n}
      apiUrl={CONSTANTS.API_URL}
      AuthProviderWrapper={AuthProvider}
      LoadingFallback={Loading}
      storageKeyPrefix="raidr"
    >
      <SEOHeadProvider config={seoHeadConfig}>
        <SEOHead title={seoHeadConfig.appName} description={seoHeadConfig.appName} />
        <RaidrUiHost>
          <AppRoutes />
        </RaidrUiHost>
      </SEOHeadProvider>
    </SudobilityAppWithFirebaseAuthAndEntities>
  );
}
