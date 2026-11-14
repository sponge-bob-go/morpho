import { useLanguage } from '../../app/LanguageProvider';
import { artwork } from '../../lib/assets';
import { Container } from '../ui/Container';
import { Multiline } from '../ui/Multiline';

export function LandscapeInterlude() {
  const { t } = useLanguage();
  return (
    <section
      data-scene="interlude"
      aria-labelledby="interlude-title"
      className="relative isolate h-[475px] overflow-clip bg-[#a5b4aa] sm:h-[500px] md:h-[560px]"
    >
      <div
        data-motion="interlude-landscape"
        aria-hidden="true"
        className="absolute inset-x-0 -inset-y-[50px] -z-10"
      >
        <img
          src={artwork.paintedValley}
          alt=""
          width={1672}
          height={941}
          loading="lazy"
          className="size-full max-w-none object-cover object-[47%_50%] sm:object-[50%_45%]"
        />
      </div>
      <Container className="relative pt-[46px] text-center text-[#223a32] sm:pt-[60px] md:pt-[68px]">
        <p
          id="interlude-title"
          className="font-serif text-[32px] leading-[1.22] tracking-[-.03em] sm:text-[40px] md:text-[clamp(35px,3.4vw,49px)] md:leading-[1.17]"
        >
          <Multiline text={t('interludeTitle')} />
        </p>
      </Container>
      <img
        data-motion="interlude-butterfly"
        src={artwork.butterfly}
        alt=""
        width={1024}
        height={1024}
        loading="lazy"
        className="absolute top-[45%] left-[57%] w-[120px] -rotate-[15deg] mix-blend-multiply drop-shadow-[8px_18px_15px_#27422d30] sm:top-[46%] sm:w-40"
      />
    </section>
  );
}
