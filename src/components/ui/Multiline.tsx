import { Fragment } from 'react';

export function Multiline({ text }: { text: string }) {
  return text.split(/<br\s*\/?\s*>/i).map((line, index) => (
    <Fragment key={`${index}-${line}`}>
      {index > 0 && <br />}
      {line}
    </Fragment>
  ));
}
