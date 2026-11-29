import { useLanguage } from '../../app/LanguageProvider';
import { getResearchSteps } from '../../data/research';

/**
 * One continuous zoom through the investigation. The highlighted pollen point stays in
 * the same place on every stage: first it is one dot in a field of signals, then the
 * moment where two lines diverge, then the balance of evidence, then a live thesis.
 */

const field = Array.from({ length: 46 }, (_, index) => {
  const x = (index * 97.3) % 460;
  const y = (index * 53.7 + (index % 7) * 19) % 200;
  return { x: x + 10, y: y + 20, r: 1.4 + ((index * 13) % 5) * 0.45 };
});

const focus = { x: 344, y: 96 };

function Signals() {
  return (
    <>
      {field.map((dot, index) => (
        <circle key={index} cx={dot.x} cy={dot.y} r={dot.r} fill="#e5ede2" opacity={0.18} />
      ))}
      <circle
        cx={focus.x}
        cy={focus.y}
        r={34}
        fill="none"
        stroke="#f4c36255"
        strokeDasharray="2 5"
      />
      <circle cx={focus.x} cy={focus.y} r={14} fill="none" stroke="#f4c362" strokeOpacity={0.6}>
        <animate attributeName="r" values="8;26" dur="2.4s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="1;0" dur="2.4s" repeatCount="indefinite" />
      </circle>
      <circle
        cx={focus.x}
        cy={focus.y}
        r={5}
        fill="#ffe6ad"
        className="drop-shadow-[0_0_8px_#f4c362]"
      />
      <text
        x={focus.x + 44}
        y={focus.y - 8}
        fill="#ffe6ad"
        fontSize={12}
        fontFamily="JetBrains Mono"
      >
        FERN
      </text>
      <text
        x={focus.x + 44}
        y={focus.y + 10}
        fill="#f4c362"
        fontSize={11}
        fontFamily="JetBrains Mono"
      >
        +86.4%
      </text>
    </>
  );
}

function Divergence({ label }: { label: string }) {
  const volume = 'M10 200 70 190 130 176 190 182 250 150 310 128 344 96 400 70 470 44';
  const liquidity = 'M10 202 70 198 130 194 190 190 250 184 310 176 344 170 400 162 470 154';
  return (
    <>
      <path
        d="M250 150 310 128 344 96 400 70 470 44 L470 154 400 162 344 170 310 176 250 184Z"
        fill="#f4c362"
        opacity={0.12}
      />
      <path d={liquidity} fill="none" stroke="#8cc0ff" strokeWidth={1.8} strokeDasharray="5 5" />
      <path
        d={volume}
        fill="none"
        stroke="#f4c362"
        strokeWidth={2.2}
        className="drop-shadow-[0_0_6px_#f4c36299]"
      />
      <line
        x1={focus.x}
        x2={focus.x}
        y1={focus.y}
        y2={170}
        stroke="#ffe6ad"
        strokeDasharray="2 4"
      />
      <circle
        cx={focus.x}
        cy={focus.y}
        r={5}
        fill="#ffe6ad"
        className="drop-shadow-[0_0_8px_#f4c362]"
      />
      <circle cx={focus.x} cy={170} r={3.5} fill="#8cc0ff" />
      <text x={focus.x - 10} y={136} textAnchor="end" fill="#ffe6ad" fontSize={11}>
        {label}
      </text>
    </>
  );
}

function Balance({ rows, doubt, support }: { rows: string[][]; doubt: string; support: string }) {
  const weights = [0.78, -0.46, -0.24];
  return (
    <>
      <line x1={240} x2={240} y1={22} y2={206} stroke="#ffffff26" />
      <text x={226} y={20} textAnchor="end" fill="#8fa497" fontSize={10.5}>
        {doubt}
      </text>
      <text x={254} y={20} fill="#8fa497" fontSize={10.5}>
        {support}
      </text>
      {rows.map(([label], index) => {
        const weight = weights[index] ?? 0;
        const width = Math.abs(weight) * 200;
        const y = 50 + index * 58;
        return (
          <g key={label}>
            <text
              x={weight > 0 ? 228 : 252}
              y={y - 8}
              textAnchor={weight > 0 ? 'end' : 'start'}
              fill="#e5ede2"
              fontSize={11.5}
            >
              {label}
            </text>
            <rect
              x={240}
              y={y}
              width={200}
              height={10}
              rx={5}
              fill="#ffffff0d"
              transform={weight < 0 ? 'translate(-200 0)' : undefined}
            />
            <rect
              x={weight > 0 ? 240 : 240 - width}
              y={y}
              width={width}
              height={10}
              rx={5}
              fill={weight > 0 ? '#f4c362' : index === 2 ? '#8fa497' : '#8cc0ff'}
              opacity={weight > 0 ? 0.95 : 0.7}
            />
          </g>
        );
      })}
      <circle
        cx={240 + 0.78 * 200}
        cy={55}
        r={5}
        fill="#ffe6ad"
        className="drop-shadow-[0_0_8px_#f4c362]"
      />
    </>
  );
}

function Watch({ rows, revisit, now }: { rows: string[][]; revisit: string; now: string }) {
  return (
    <>
      {rows.map(([label], index) => {
        const y = 52 + index * 56;
        const pulse = 120 + ((index * 83) % 200);
        return (
          <g key={label}>
            <text x={10} y={y + 4} fill="#8fa497" fontSize={11}>
              {label}
            </text>
            <path
              d={`M150 ${y}H${pulse}l8 -12 8 22 8 -10H470`}
              fill="none"
              stroke="#e5ede2"
              strokeOpacity={0.35}
              strokeWidth={1.4}
            />
            <circle r={3.5} fill="#ffe6ad" className="drop-shadow-[0_0_6px_#f4c362]">
              <animateMotion
                dur={`${3 + index}s`}
                repeatCount="indefinite"
                path={`M150 ${y}H${pulse}l8 -12 8 22 8 -10H470`}
              />
            </circle>
          </g>
        );
      })}
      <line x1={focus.x} x2={focus.x} y1={26} y2={196} stroke="#f4c362" strokeDasharray="3 4" />
      <text x={focus.x + 8} y={30} fill="#ffe6ad" fontSize={11}>
        {revisit}
      </text>
      <text x={466} y={214} textAnchor="end" fill="#8fa497" fontSize={10.5}>
        {now}
      </text>
    </>
  );
}

export function StageVisual({ step }: { step: number }) {
  const { t, language } = useLanguage();
  const steps = getResearchSteps(language);
  const captions =
    language === 'ru'
      ? [
          t('visualSignals'),
          'Объём и ликвидность · нормированные значения',
          'Баланс аргументов · условный сценарий',
          'История наблюдения · условный сценарий',
        ]
      : [
          t('visualSignals'),
          'Volume and liquidity · normalized values',
          'Balance of evidence · illustrative scenario',
          'Observation history · illustrative scenario',
        ];
  return (
    <figure className="m-0">
      <svg
        viewBox="0 0 480 240"
        role="img"
        aria-label={captions[step]}
        className="block h-auto w-full overflow-visible"
      >
        {step === 0 && <Signals />}
        {step === 1 && <Divergence label={t('visualDivergence')} />}
        {step === 2 && (
          <Balance rows={steps[2].rows} doubt={t('visualDoubt')} support={t('visualSupport')} />
        )}
        {step === 3 && (
          <Watch rows={steps[3].rows} revisit={t('visualRevisit')} now={t('visualNow')} />
        )}
      </svg>
      <figcaption className="mt-3 text-[11px] text-terminal-muted">{captions[step]}</figcaption>
    </figure>
  );
}
