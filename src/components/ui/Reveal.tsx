import { Fragment } from 'react';
import { RichText } from './RichText';

/** Heading lines, each in its own mask; useSceneMotion slides them up into view. */
export function RevealLines({ text }: { text: string }) {
  return text.split(/<br\s*\/?\s*>/i).map((line, index) => (
    <span key={`${index}-${line}`} className="reveal-line">
      <span data-reveal-line>
        <RichText text={line} />
      </span>
    </span>
  ));
}

/** A paragraph revealed word by word from below, like lines of type set one after another. */
export function RevealWords({ text }: { text: string }) {
  return text.split(' ').map((word, index) => (
    <Fragment key={`${index}-${word}`}>
      {index > 0 && ' '}
      <span className="inline-block overflow-hidden pb-[0.12em] indent-0 align-top -mb-[0.12em]">
        <span data-reveal-word className="inline-block">
          {word}
        </span>
      </span>
    </Fragment>
  ));
}
