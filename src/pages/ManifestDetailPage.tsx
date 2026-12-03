import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Badge, Button, Heading, Text } from '@sudobility/components';
import { useManifest, useSiteCatalog } from '@sudobility/raidr_lib';
import { useCurrentEntityOptional } from '@sudobility/entity_client';
import { LocalizedLink } from '@/components/layout/LocalizedLink';
import { useLocalizedNavigate } from '@/hooks/useLocalizedNavigate';
import { useSignInModal } from '@/components/auth/signInContext';
import {
  ConnectDocs,
  EmptyState,
  ErrorState,
  Loading,
  Section,
  SignInPrompt,
  ToolsTable,
} from '@sudobility/raidr_ui';
import { useApi } from '@sudobility/building_blocks/firebase';
import { useAuth } from '@/context/AuthContext';
import { links } from '@/config/links';

/**
 * `/:lang/manifests?domain={apiHost}`. Everyone sees the public summary; signed-in users
 * also get the tools and connection setup, everyone else a sign-in prompt.
 * The typed API key and site token only rebuild the snippets via useManifest.
 */
export default function ManifestDetailPage({ apiHost }: { apiHost: string }) {
  const { t } = useTranslation();
  const { networkClient, baseUrl } = useApi();
  const { navigate } = useLocalizedNavigate();
  const { openSignIn } = useSignInModal();
  const { user, isLoading: authLoading } = useAuth();
  const entitySlug = useCurrentEntityOptional()?.currentEntitySlug;
  const apiKeysPath = entitySlug ? `/dashboard/${entitySlug}/api-keys` : '/dashboard';
  const [apiKey, setApiKey] = useState('');
  const [siteToken, setSiteToken] = useState('');
  const { summary, manifest, tools, skill, connect, requiresSignIn, isLoading, notFound, error } =
    useManifest({
      networkClient,
      baseUrl,
      apiHost,
      isAuthenticated: !!user && !user.isAnonymous,
      apiKey,
      siteToken,
    });
  const sites = useSiteCatalog({ networkClient, baseUrl, apiHost });

  if (isLoading || authLoading) return <Loading />;
  if (error) return <ErrorState error={error} />;
  if (notFound || !summary) {
    return (
      <EmptyState
        title={t('manifest.notFound', 'No API manifest published for {{host}}', { host: apiHost })}
      />
    );
  }

  return (
    <>
      <Section spacing="lg">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <Heading level={1} size="3xl">
              {summary.title ?? summary.api_host}
            </Heading>
            <code className="font-mono text-sm text-muted-foreground">{summary.api_host}</code>
            {summary.description ? (
              <Text color="muted" className="mt-3 max-w-3xl">
                {summary.description}
              </Text>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            <LocalizedLink to={links.api(apiHost)}>
              <Button size="sm" variant="outline">
                {t('manifest.apiLink', 'API')}
              </Button>
            </LocalizedLink>
            {skill ? (
              <LocalizedLink to={links.skill(skill.name)}>
                <Button size="sm" variant="outline">
                  {t('manifest.skillLink', 'Skill')}
                </Button>
              </LocalizedLink>
            ) : null}
            {manifest ? (
              <Badge variant="default" pill>
                {t('manifest.auth', 'auth: {{style}}', { style: manifest.auth.style })}
              </Badge>
            ) : null}
            <Badge variant="info" pill>
              {t('manifests.toolCount', '{{count}} tools', { count: summary.tool_count })}
            </Badge>
            {summary.version ? (
              <Badge variant="default" pill>
                v{summary.version}
              </Badge>
            ) : null}
          </div>
        </div>
        {skill ? (
          <Alert
            variant="info"
            className="mt-6"
            title={t('manifest.skillTitle', 'A skill explains how to get a token for this API')}
          >
            <LocalizedLink to={links.skill(skill.name)}>
              <Button size="sm" variant="outline">
                {t('manifest.openSkill', 'Open the skill')}
              </Button>
            </LocalizedLink>
          </Alert>
        ) : null}
      </Section>

      {requiresSignIn || !manifest ? (
        <Section spacing="md">
          <SignInPrompt onSignIn={() => openSignIn()} />
        </Section>
      ) : (
        <>
          <Section spacing="md">
            <Heading level={2} size="2xl" className="mb-4">
              {t('manifest.connectTitle', 'Connect')}
            </Heading>
            <ConnectDocs
              connect={connect}
              needsSiteToken={manifest.auth.style !== 'none'}
              onApiKeyChange={setApiKey}
              onSiteTokenChange={setSiteToken}
              onOpenApiKeys={() => navigate(apiKeysPath)}
            />
          </Section>

          <Section spacing="md">
            <Heading level={2} size="2xl" className="mb-4">
              {t('manifest.toolsTitle', 'Tools')}
            </Heading>
            <ToolsTable tools={tools} />
          </Section>

          <Section spacing="md">
            <Heading level={2} size="xl" className="mb-3">
              {t('manifest.sitesTitle', 'Sites using this API')}
            </Heading>
            {sites.items.length === 0 ? (
              <Text color="muted">{t('manifest.noSites', 'None recorded yet.')}</Text>
            ) : (
              <ul className="space-y-1">
                {sites.items.map(site => (
                  <li key={site.origin}>
                    <LocalizedLink
                      to={`/sites/${encodeURIComponent(site.origin)}`}
                      className="text-primary underline"
                    >
                      {site.title ?? site.origin}
                    </LocalizedLink>
                  </li>
                ))}
              </ul>
            )}
            <Text size="xs" color="muted" className="mt-6">
              {t(
                'manifest.source',
                'Generated {{when}} from {{bundle}} by raidr-crawler {{version}}.',
                {
                  when: new Date(manifest.generatedAt).toLocaleDateString(),
                  bundle: manifest.source.bundleName,
                  version: manifest.source.crawlerVersion,
                }
              )}
            </Text>
          </Section>
        </>
      )}
    </>
  );
}
