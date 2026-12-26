/**
 * @fileoverview Approval page for AI assistants connecting to raidr over MCP.
 *
 * raidr_api sends the browser here (`/oauth/authorize?request_id=`) when an
 * MCP client asks to act for a user. The page body and its calls to the API
 * come from @sudobility/mcp_pages; this file supplies the app's auth state
 * and its sign-in modal.
 *
 * The route sits outside `/:lang` on purpose: the API redirects to one fixed
 * URL, and the language redirect would drop the query string. That also puts
 * it outside `ScreenContainerLayout`, so it mounts its own `SignInProvider`:
 * the modal signs the visitor in over this page, which keeps the request.
 */
import { useSearchParams } from 'react-router-dom';
import { McpAuthorizePage } from '@sudobility/mcp_pages';
import { CONSTANTS } from '@/config/constants';
import { useAuth } from '@/context/AuthContext';
import { SignInProvider } from '@/components/auth/SignInProvider';
import { useSignInModal } from '@/components/auth/signInContext';

function Approval() {
  const [params] = useSearchParams();
  const { user, isLoading, getToken, signOut } = useAuth();
  const { openSignIn } = useSignInModal();
  // A guest session is not an account an assistant can act for.
  const signedIn = !!user && !user.isAnonymous;

  return (
    <McpAuthorizePage
      apiUrl={CONSTANTS.API_URL}
      requestId={params.get('request_id')}
      productName={CONSTANTS.APP_NAME}
      isSignedIn={signedIn}
      isAuthLoading={isLoading}
      userEmail={signedIn ? user.email : null}
      getToken={getToken}
      onSignIn={() => openSignIn()}
      onSwitchAccount={() => void signOut()}
      className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 dark:bg-gray-950"
    />
  );
}

export default function OAuthAuthorizePage() {
  return (
    <SignInProvider>
      <Approval />
    </SignInProvider>
  );
}
