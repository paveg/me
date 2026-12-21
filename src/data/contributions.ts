import type { Locale } from '../entry-server';

type Contribution = {
  repo: string;
  number: number;
  summary: Record<Locale, string>;
};

export const contributions: Contribution[] = [
  {
    repo: 'honojs/hono',
    number: 4611,
    summary: {
      ja: 'ClientRequest型から$allを除外。',
      en: 'Excluded $all from the ClientRequest type.',
    },
  },
  {
    repo: 'moonbitlang/async',
    number: 330,
    summary: {
      ja: 'HTTPクライアントのverify設定をTLS層に引き渡し。',
      en: 'Passed the HTTP client verify option to the TLS layer.',
    },
  },
  {
    repo: 'openclaw/gogcli',
    number: 136,
    summary: {
      ja: 'watch statusの出力でWebhookのBearerトークンをマスク。',
      en: 'Redacted the webhook bearer token in watch status output.',
    },
  },
  {
    repo: 'NixOS/nixpkgs',
    number: 546548,
    summary: {
      ja: 'aqua 2.62.2をNixpkgsに追加。',
      en: 'Packaged aqua 2.62.2 for Nixpkgs.',
    },
  },
  {
    repo: 'mizchi/tui-mbt',
    number: 7,
    summary: {
      ja: 'Cファイルのリンク方法をcc-link-flagsからnative-stubに変更。',
      en: 'Switched C file linkage from cc-link-flags to native-stub.',
    },
  },
];
