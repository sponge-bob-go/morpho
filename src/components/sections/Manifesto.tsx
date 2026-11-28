import { useLanguage } from '../../app/LanguageProvider';
import { artwork } from '../../lib/assets';
import { Container } from '../ui/Container';
import { plainText } from '../ui/RichText';

/** A breathing space between product and features; words light up as the reader scrolls. */
export function Manifesto() {
  const { t } = useLanguage();
  const title = t('interludeTitle');
  const parts = title.split(/(\*[^*]+\*)/).filter(Boolean);
  return (
    <section
      data-scene="interlude"
      data-atmosphere="sky"
      aria-labelledby="interlude-title"
      className="relative isolate overflow-clip bg-[#a9b6ac]"
    >
      <div
        data-motion="interlude-landscape"
        aria-hidden="true"
        className="absolute inset-x-0 -inset-y-[12%] -z-10"
      >
        <img
          src={artwork.paintedValley}
          alt=""
          width={1672}
          height={941}
          loading="lazy"
          className="size-full max-w-none object-cover object-[47%_50%]"
        />
        <div className="night-veil absolute inset-0" />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(180deg,#0c1512_0%,#0c1512cc_8%,#0c151200_30%,transparent_72%,var(--color-paper)_100%)]"
      />
      <span
        data-butterfly-anchor="interlude"
        data-scale="0.62"
        data-scale-mobile="0.7"
        data-side="-1"
        data-focus="0.18"
        aria-hidden="true"
        className="absolute top-[13%] left-[87%] size-px max-sm:top-[12%] max-sm:left-[72%]"
      />
      <Container className="flex min-h-[110svh] flex-col items-center justify-center py-32 text-center text-ink">
        <h2 id="interlude-title" className="sr-only">
          {plainText(title)}
        </h2>
        <p
          aria-hidden="true"
          className="max-w-[1100px] text-[clamp(34px,8.4vw,52px)] leading-[1.04] font-[450] tracking-[-0.045em] sm:text-[clamp(52px,6.4vw,96px)]"
        >
          {parts.map((part, index) => {
            const accent = part.startsWith('*');
            const words = (accent ? part.slice(1, -1) : part).split(/(\s+)/);
            return (
              <span key={index} className={accent ? 'accent block pt-3 text-ink/85' : undefined}>
                {words.map((word, wordIndex) =>
                  /^\s+$/.test(word) ? (
                    word
                  ) : (
                    <span key={wordIndex} data-word className="inline-block">
                      {word}
                    </span>
                  ),
                )}
              </span>
            );
          })}
        </p>
        <p className="mt-10 max-w-[460px] text-[16px] leading-[1.65] text-ink/75">
          {t('manifestoNote')}
        </p>
      </Container>
    </section>
  );
}
