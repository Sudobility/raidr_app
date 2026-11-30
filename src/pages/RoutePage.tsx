import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge, Card, Heading, Text } from '@sudobility/components';
import { useRoute } from '@sudobility/raidr_lib';
import type { RouteServerGroup } from '@sudobility/raidr_types';
import { EmptyState, ErrorState, Loading, Section } from '@sudobility/raidr_ui';
import { useApi } from '@sudobility/building_blocks/firebase';

/** `/:lang/route`: describe a task, get the ranked MCP servers/tools for it. */
export default function RoutePage() {
  const { t } = useTranslation();
  const api = useApi();
  const routing = useRoute(api);
  const [query, setQuery] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (q) void routing.route(q).catch(() => {});
  };

  return (
    <Section spacing="lg">
      <Heading level={1} size="3xl" className="mb-2">
        {t('route.title', 'Find tools')}
      </Heading>
      <Text color="muted" className="mb-6">
        {t(
          'route.subtitle',
          'Describe what you want to do; raidr picks the MCP servers and tools.'
        )}
      </Text>
      <form onSubmit={submit} className="flex gap-2 mb-6">
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder={t('route.placeholder', 'e.g. find and download a song')}
          className="flex-1 rounded border px-3 py-2"
        />
        <button
          type="submit"
          className="rounded bg-primary px-4 py-2 text-white disabled:opacity-50"
          disabled={routing.isPending || query.trim().length === 0}
        >
          {t('route.go', 'Route')}
        </button>
      </form>
      {routing.isPending ? (
        <Loading />
      ) : routing.error ? (
        <ErrorState error={routing.error} />
      ) : !routing.result ? null : routing.result.servers.length === 0 ? (
        <EmptyState
          title={t('route.empty', 'No matching tools')}
          description={t('route.emptyHint', 'Try describing the task differently.')}
        />
      ) : (
        <div className="grid gap-4 mt-6">
          {routing.result.servers.map(server => (
            <ServerCard
              key={server.apiHost}
              server={server}
              onSignIn={() => routing.signIn(server)}
              signInLabel={t('route.signIn', 'Sign in')}
              rankedLabel={t('route.ranked', 'ranked')}
              dependencyLabel={t('route.dependency', 'needed')}
            />
          ))}
        </div>
      )}
    </Section>
  );
}

function ServerCard({
  server,
  onSignIn,
  signInLabel,
  rankedLabel,
  dependencyLabel,
}: {
  server: RouteServerGroup;
  onSignIn: () => void;
  signInLabel: string;
  rankedLabel: string;
  dependencyLabel: string;
}) {
  return (
    <Card variant="bordered" padding="md" className="h-full">
      <div className="flex items-start justify-between gap-2">
        <Text weight="semibold" truncate>
          {server.title || server.apiHost}
        </Text>
        <Badge variant={server.auth.satisfied ? 'success' : 'warning'} size="sm" pill>
          {server.auth.style}
        </Badge>
      </div>
      <code className="font-mono text-xs text-muted-foreground">{server.apiHost}</code>
      {server.description ? (
        <Text size="sm" color="muted" className="mt-2" lineClamp={2}>
          {server.description}
        </Text>
      ) : null}
      {!server.auth.satisfied && server.auth.domain ? (
        <button
          type="button"
          onClick={onSignIn}
          className="mt-3 rounded border px-3 py-1 text-sm"
        >
          {signInLabel} · {server.auth.domain}
        </button>
      ) : null}
      <ul className="mt-3 space-y-1">
        {server.tools.map(tool => (
          <li key={tool.toolName} className="flex items-center gap-2 text-sm">
            <Badge
              variant={tool.reason === 'ranked' ? 'info' : 'default'}
              size="sm"
              pill
            >
              {tool.reason === 'ranked' ? rankedLabel : dependencyLabel}
            </Badge>
            <code className="font-mono text-xs">{tool.toolName}</code>
            <span className="text-muted-foreground truncate">{tool.description}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
