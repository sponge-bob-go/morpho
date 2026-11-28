import { Fragment } from 'react';

/**
 * Renders copy with two lightweight markers used in the content files:
 * `<br>` for a deliberate line break and `*text*` for the italic serif accent.
 */
export function RichText({
  text,
  accentClassName = 'accent',
}: {
  text: string;
  accentClassName?: string;
}) {
  return text.split(/<br\s*\/?\s*>/i).map((line, lineIndex) => (
    <Fragment key={`${lineIndex}-${line}`}>
      {lineIndex > 0 && <br />}
      {line.split(/(\*[^*]+\*)/).map((part, index) =>
        part.startsWith('*') && part.endsWith('*') ? (
          <em key={index} className={accentClassName}>
            {part.slice(1, -1)}
          </em>
        ) : (
          <Fragment key={index}>{part}</Fragment>
        ),
      )}
    </Fragment>
  ));
}

export function plainText(text: string) {
  return text.replace(/<br\s*\/?\s*>/gi, ' ').replace(/\*/g, '');
}
