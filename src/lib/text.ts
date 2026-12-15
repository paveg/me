import type { Locale } from '../entry-server';

export const joinLines = (text: string, locale: Locale): string => {
  return text.trim().replace(/\s*\n\s*/g, locale === 'ja' ? '' : ' ');
};

const SHORT_SENTENCE = 20;

// 日本語は「。」、英語は「. 」までの最初の1文を返す。短すぎる1文には次の1文も添える
export const firstSentence = (text: string): string => {
  const sentences = text.match(/.+?(?:。|\.(?=\s|$))\s*/g) ?? [text];
  const first = sentences[0] ?? text;
  const picked = first.trim().length < SHORT_SENTENCE ? first + (sentences[1] ?? '') : first;
  return picked.trim();
};
