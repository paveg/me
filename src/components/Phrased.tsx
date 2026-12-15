import { loadDefaultJapaneseParser } from 'budoux';
import { Fragment } from 'react';

const parser = loadDefaultJapaneseParser();

// 日本語を文節で区切り、間にだけ改行の候補（<wbr>）を置く。CSSのword-break: keep-allと組で使う
export const Phrased = ({ text }: { text: string }) => (
  <>
    {parser.parse(text).map((phrase, index) => (
      // oxlint-disable-next-line react/no-array-index-key -- 同じ文節が1文に2度出ることがある
      <Fragment key={index}>
        {index > 0 && <wbr />}
        {phrase}
      </Fragment>
    ))}
  </>
);
