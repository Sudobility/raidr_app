/**
 * @fileoverview The one place this app plugs into `@sudobility/raidr_ui`:
 * its i18n (`app` namespace) mapped onto the library's texts, its heroicons,
 * links with the language prefix, localized navigation and the info
 * service's toasts. Mounted once, inside the router and i18n (App.tsx).
 */
import { useCallback, useMemo, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckIcon, ClipboardDocumentIcon } from '@heroicons/react/24/outline';
import { getInfoService } from '@sudobility/di_web';
import {
  DEFAULT_RAIDR_TEXTS,
  RaidrUiProvider,
  type IconComponent,
  type RaidrIconName,
  type RaidrTexts,
  type RaidrTextsOverride,
} from '@sudobility/raidr_ui';
import { useLocalizedNavigate } from '@/hooks/useLocalizedNavigate';

const ICONS: Partial<Record<RaidrIconName, IconComponent>> = {
  copy: ClipboardDocumentIcon,
  copied: CheckIcon,
};

/**
 * The i18n key of each library text. A text left out (key names, the schema
 * words, the API key placeholder) has no key in `public/locales` and keeps
 * the library's English.
 */
const KEYS: { [G in keyof RaidrTexts]?: Partial<Record<keyof RaidrTexts[G], string>> } = {
  pageState: {
    errorTitle: 'errors.api.title',
    errorDescription: 'errors.api.description',
  },
  pagination: {
    summaryOne: 'pagination.summary',
    summaryOther: 'pagination.summary',
    previous: 'pagination.previous',
    next: 'pagination.next',
  },
  signInPrompt: {
    title: 'signInPrompt.title',
    description: 'signInPrompt.description',
    action: 'signInPrompt.action',
    lang: 'signInPrompt.lang',
  },
  manifest: {
    noTools: 'manifest.noTools',
    tool: 'manifest.tool',
    request: 'manifest.request',
    inputs: 'manifest.inputs',
    description: 'manifest.description',
    mutates: 'manifest.mutates',
  },
  connect: {
    intro: 'connect.intro',
    manual: 'connect.manual',
    apiKeyLabel: 'connect.apiKeyLabel',
    createKey: 'connect.createKey',
    tokenLabel: 'connect.tokenLabel',
    tokenPlaceholder: 'connect.tokenPlaceholder',
    noAuth: 'connect.noAuth',
    fetch: 'connect.fetch',
    clientConfig: 'connect.clientConfig',
    credentialVar: 'connect.credentialVar',
  },
  auth: {
    user: 'api.auth.user',
    apiKey: 'api.auth.apiKey',
    none: 'api.auth.none',
  },
  cred: {
    none: 'api.cred.none',
    signIn: 'api.cred.signIn',
    signInHintExt: 'api.cred.signInHintExt',
    signInHint: 'api.cred.signInHint',
    waitingExt: 'api.cred.waitingExt',
    waiting: 'api.cred.waiting',
    capturedTitle: 'api.cred.capturedTitle',
    capturedUnverified: 'api.cred.capturedUnverified',
    capturedBody: 'api.cred.capturedBody',
    notSignedTitle: 'api.cred.notSignedTitle',
    notSignedBody: 'api.cred.notSignedBody',
    closedTitle: 'api.cred.closedTitle',
    closedBody: 'api.cred.closedBody',
    extTitle: 'api.cred.extTitle',
    extBody: 'api.cred.extBody',
    extLink: 'api.cred.extLink',
    whereTitle: 'api.cred.whereTitle',
    cookie: 'api.cred.cookie',
    header: 'api.cred.header',
    bearer: 'api.cred.bearer',
    paste: 'api.cred.paste',
    key: 'api.cred.key',
    query: 'api.cred.query',
    headerWord: 'api.cred.headerWord',
    remember: 'api.cred.remember',
    rememberHint: 'api.cred.rememberHint',
  },
  guide: {
    title: 'api.guide.title',
    signIn: 'api.guide.signIn',
    devtools: 'api.guide.devtools',
    or: 'api.guide.or',
    safari: 'api.guide.safari',
    cookieTab: 'api.guide.cookieTab',
    cookieList: 'api.guide.cookieList',
    cookieRow: 'api.guide.cookieRow',
    cookieCopy: 'api.guide.cookieCopy',
    network: 'api.guide.network',
    filter: 'api.guide.filter',
    pick: 'api.guide.pick',
    find: 'api.guide.find',
    copyAfter: 'api.guide.copyAfter',
    copyAll: 'api.guide.copyAll',
    noHeader: 'api.guide.noHeader',
    paste: 'api.guide.paste',
    safety: 'api.guide.safety',
  },
  flow: {
    empty: 'flow.empty',
    legendLogin: 'flow.legend.login',
    legendEndpoint: 'flow.legend.endpoint',
    legendGroup: 'flow.legend.group',
    legendExternal: 'flow.legend.external',
    legendLines: 'flow.legend.lines',
    less: 'flow.less',
    moreOne: 'flow.more',
    moreOther: 'flow.more',
    hiddenOne: 'flow.hidden',
    hiddenOther: 'flow.hidden',
  },
  param: {
    backToList: 'param.backToList',
    choose: 'param.choose',
    notSent: 'param.notSent',
    other: 'param.other',
    listHint: 'param.listHint',
  },
  result: {
    time: 'api.result.time',
    hideHeaders: 'api.result.hideHeaders',
    showHeaders: 'api.result.showHeaders',
    empty: 'api.result.empty',
    truncated: 'api.result.truncated',
  },
};

/**
 * The library's texts in the current language. Each keeps the library's
 * English as its default, and its `{{name}}` values come out as the
 * library's `{name}` placeholders; a `…One` / `…Other` pair is the same key
 * asked with a count of 1 and of 2.
 */
function useRaidrUiTexts(): RaidrTextsOverride {
  // `t` is a new function when the language changes or its texts load.
  const { t } = useTranslation();
  return useMemo(() => {
    const texts: Record<string, Record<string, string>> = {};
    for (const [group, keys] of Object.entries(KEYS)) {
      const defaults = DEFAULT_RAIDR_TEXTS[group as keyof RaidrTexts] as Record<string, string>;
      const mapped: Record<string, string> = {};
      for (const [name, key] of Object.entries(keys as Record<string, string>)) {
        const fallback = defaults[name] ?? '';
        const names = [...fallback.matchAll(/\{(\w+)\}/g)].map(match => match[1] ?? '');
        const count = name.endsWith('One') ? 1 : name.endsWith('Other') ? 2 : undefined;
        mapped[name] = t(key, {
          defaultValue: fallback.replace(/\{(\w+)\}/g, '{{$1}}'),
          ...(count === undefined ? {} : { count }),
          replace: Object.fromEntries(names.map(n => [n, `{${n}}`])),
        });
      }
      texts[group] = mapped;
    }
    return texts as RaidrTextsOverride;
  }, [t]);
}

export function RaidrUiHost({ children }: { children: ReactNode }) {
  const texts = useRaidrUiTexts();
  const { navigate, currentLanguage } = useLocalizedNavigate();
  const href = useCallback((path: string) => `/${currentLanguage}${path}`, [currentLanguage]);
  const go = useCallback((path: string) => navigate(path), [navigate]);
  return (
    <RaidrUiProvider
      texts={texts}
      icons={ICONS}
      href={href}
      navigate={go}
      notify={(...args) => getInfoService().show(...args)}
    >
      {children}
    </RaidrUiProvider>
  );
}
