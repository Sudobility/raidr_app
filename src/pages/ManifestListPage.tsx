import { useTranslation } from 'react-i18next';
import { Badge, Card, Heading, Text } from '@sudobility/components';
import { useManifestCatalog } from '@sudobility/raidr_lib';
import { LocalizedLink } from '@/components/layout/LocalizedLink';
import {
  EmptyState,
  ErrorState,
  Loading,
  Pagination,
  SearchBar,
  Section,
} from '@sudobility/raidr_ui';
import { useApi } from '@sudobility/building_blocks/firebase';
import { links } from '@/config/links';

/** `/:lang/manifests`: searchable API catalog. */
export default function ManifestListPage() {
  const { t } = useTranslation();
  const api = useApi();
  const catalog = useManifestCatalog(api);

  return (
    <Section spacing="lg">
      <Heading level={1} size="3xl" className="mb-2">
        {t('manifests.title', 'API manifests')}
      </Heading>
      <Text color="muted" className="mb-6">
        {t(
          'manifests.subtitle',
          'One hosted UTCP endpoint per API host, generated from observed traffic.'
        )}
      </Text>
      <SearchBar
        search={catalog.search}
        onSearch={catalog.setSearch}
        placeholder={t('manifests.search', 'Search by host or title')}
      />
      {catalog.isLoading ? (
        <Loading />
      ) : catalog.error ? (
        <ErrorState error={catalog.error} />
      ) : catalog.items.length === 0 ? (
        <EmptyState
          title={t('manifests.empty', 'No API manifests yet')}
          description={t('manifests.emptyHint', 'Publish one with raidr-crawler.')}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 mt-6 [&>*]:min-w-0">
          {catalog.items.map(m => (
            <LocalizedLink key={m.api_host} to={links.manifest(m.api_host)} className="block">
              <Card
                variant="bordered"
                padding="md"
                className="h-full hover:border-primary transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <Text weight="semibold" truncate>
                    {m.title ?? m.api_host}
                  </Text>
                  <Badge variant="info" size="sm" pill>
                    {t('manifests.toolCount', '{{count}} tools', { count: m.tool_count })}
                  </Badge>
                </div>
                <code className="font-mono text-xs text-muted-foreground">{m.api_host}</code>
                {m.description ? (
                  <Text size="sm" color="muted" className="mt-2" lineClamp={2}>
                    {m.description}
                  </Text>
                ) : null}
              </Card>
            </LocalizedLink>
          ))}
        </div>
      )}
      <Pagination
        page={catalog.page}
        pageCount={catalog.pageCount}
        totalCount={catalog.totalCount}
        hasNextPage={catalog.hasNextPage}
        hasPreviousPage={catalog.hasPreviousPage}
        onPage={catalog.setPage}
      />
    </Section>
  );
}
