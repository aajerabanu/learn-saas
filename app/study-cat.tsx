import { SantaHat } from './santa-hat';
import { useDailyCat } from './daily';
import { PawPrint } from 'lucide-react';

export function Tabby({ reading = false }: { reading?: boolean }) {
  const { fur, stripe, pose } = useDailyCat();
  return (
    <g
      stroke="#512f25"
      strokeWidth="3.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        fill={fur}
        d="M15 68Q11 38 16 10Q18 2 27 7L62 29Q90 21 118 29L153 7Q162 2 164 10Q169 38 165 68C196 125 146 145 90 145S-16 125 15 68Z"
      />
      <path
        fill="#ff8b78"
        stroke="none"
        d="M26 51L27 20L51 36ZM154 51L153 20L129 36Z"
      />
      <path
        fill={stripe}
        stroke="none"
        d="M65 30Q79 67 78 28L85 27Q90 83 95 27L102 28Q101 67 115 30Q90 24 65 30M11 80Q54 87 9 92L9 99Q49 98 12 111M169 80Q126 87 171 92L171 99Q131 98 168 111"
      />
      <path
        fill="#fff1ce"
        stroke="none"
        d="M35 131C52 118 61 91 90 91S128 118 145 131Q90 155 35 131"
      />
      {[54, 126].map((x) => (
        <g key={x}>
          <ellipse
            cx={x}
            cy="105"
            rx="12"
            ry="6"
            fill="#ff8473"
            stroke="none"
          />
          <g transform={'translate(' + x + ' 83)'}>
            {pose === 'napping' ? (
              <path d="M-9 0Q0 10 9 0" fill="none" strokeWidth="5" />
            ) : (
              <g className="blink" stroke="none">
                <ellipse rx="7" ry="9" fill="#43271f" />
                <circle cx="-2" cy="-3" r="2.6" fill="#fff" />
              </g>
            )}
          </g>
          {reading && (
            <circle cx={x} cy="84" r="24" fill="#fff" fillOpacity=".12" />
          )}
        </g>
      ))}
      {reading && (
        <path fill="none" d="M78 83Q90 76 102 83M30 81L15 74M150 81L165 74" />
      )}
      <g transform="translate(2 2) scale(1.8)"><SantaHat /></g>
      <path fill="#704134" d="M85 99H95L90 104Z" />
      <path
        fill="none"
        d="M90 104Q83 115 76 107M90 104Q97 115 104 107M21 97L-3 93M22 105L0 111M159 97L183 93M158 105L180 111"
      />
    </g>
  );
}
export function CatMark() {
  const { tilt } = useDailyCat();
  return (
    <svg className="cat-mark" viewBox="-7 -25 194 180" aria-hidden="true">
      <g transform={`rotate(${tilt} 90 75)`}>
        <Tabby />
      </g>
    </svg>
  );
}
function Paw({ x, y, raised }: { x: number; y: number; raised: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx="24" ry={raised ? 25 : 16} fill="#fff2d4" />
      {raised ? (
        <g fill="#ef9985" stroke="none">
          <ellipse cy="7" rx="11" ry="8" />
          {[-12, 0, 12].map((cx) => (
            <circle key={cx} cx={cx} cy={cx ? -7 : -13} r="4" />
          ))}
        </g>
      ) : (
        <path d="M-7 15V7M7 15V7" />
      )}
    </g>
  );
}

export function StudyCat() {
  const { fur, stripe, pose, tilt } = useDailyCat();
  const low = pose === 'napping' || pose === 'stretching';
  const playing = pose === 'playing';
  const headX = low ? 193 : playing ? 214 : 233;
  const headY = low ? 138 : playing ? 112 : 89;
  const angle = tilt + (low ? -12 : playing ? 13 : pose === 'waving' ? -6 : 0);
  const tail = low
    ? 'M292 205Q393 237 408 175Q417 142 389 151'
    : 'M298 209Q370 217 379 157C387 112 341 119 356 147';
  return (
    <svg
      className="study-cat"
      data-pose={pose}
      aria-hidden="true"
      viewBox="0 0 470 260"
      fill="none"
      stroke="#512f25"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g stroke="none" fill="#fff6dc">
        <path d="M0 98Q2 75 27 76C34 35 94 38 99 77Q130 72 133 98Z" />
        <path d="M342 76Q346 58 363 59C367 24 421 23 429 59Q450 58 456 76Z" />
      </g>
      {[
        [28, 150],
        [127, 35],
        [350, 102],
        [432, 158],
      ].map(([x, y], i) => (
        <g key={x} transform={'translate(' + x + ' ' + y + ')'}>
          <path
            className="glint"
            style={{ animationDelay: i * 0.7 + 's' }}
            fill="#fff9d5"
            strokeWidth="2.4"
            d="M0 -13Q1 -2 10 0Q1 2 0 13Q-2 2 -10 0Q-2 -2 0 -13Z"
          />
        </g>
      ))}
      <ellipse
        cx="234"
        cy="233"
        rx="213"
        ry="13"
        fill="#dc8751"
        opacity=".25"
        stroke="none"
      />
      <path d={tail} strokeWidth="31" />
      <path d={tail} stroke={fur} strokeWidth="24" />
      <path
        d={tail}
        stroke={stripe}
        strokeWidth="23"
        strokeDasharray="0 45 9 32 9 200"
        strokeLinecap="butt"
      />
      {low ? (
        <ellipse
          cx="268"
          cy={pose === 'stretching' ? 152 : 175}
          rx="97"
          ry={pose === 'stretching' ? 74 : 51}
          fill={fur}
        />
      ) : (
        <path fill={fur} d="M138 228Q130 120 232 120T326 228Z" />
      )}
      {!low && (
        <ellipse
          cx="233"
          cy="193"
          rx="53"
          ry="35"
          fill="#fff2d4"
          stroke="none"
        />
      )}
      <g
        transform={`translate(${headX} ${headY}) rotate(${angle}) translate(-90 -75)`}
      >
        <Tabby reading={pose === 'reading'} />
      </g>
      {pose === 'reading' ? (
        <>
          <path
            fill="#fff8df"
            d="M139 142Q183 132 233 158Q280 132 327 142V208H139Z"
          />
          <path
            fill="var(--day-action)"
            d="M131 148Q178 140 233 164Q288 140 335 148L325 219Q278 215 233 234Q188 215 141 219Z"
          />
          <path
            d="M233 165V231M144 156Q187 154 221 171M245 171Q280 154 322 156"
            stroke="var(--day-mid)"
            strokeWidth="2.5"
          />
          <PawPrint
            x="169"
            y="171"
            width="28"
            height="28"
            color="#fff5ca"
            fill="#fff5ca"
          />
          {[0, 1].map((i) => (
            <g key={i} transform={i ? 'translate(466 0) scale(-1 1)' : ''}>
              <path
                fill="#fff2d4"
                d="M123 178C135 157 168 174 157 189Q162 204 142 206Q117 203 123 178Z"
              />
              <path d="M156 189L148 187M152 199L145 196" />
            </g>
          ))}
          <path
            fill="#fff6e3"
            d="M38 215H135V232H38Q23 223 38 215ZM47 197H126V215H47Q33 206 47 197Z"
          />
          <path
            d="M135 214H39Q22 223 39 232H136"
            stroke="#ad6759"
            strokeWidth="6"
          />
          <path
            d="M126 196H48Q32 206 48 214H126"
            stroke="#698fa0"
            strokeWidth="6"
          />
          <path d="M64 151C28 136 36 184 65 181" fill="#fffcde" />
          <path
            fill="#fff8e3"
            d="M58 143H115L111 182Q109 194 96 194H77Q64 194 63 182Z"
          />
          <path
            fill="#f28c68"
            stroke="none"
            d="M87 180C54 158 85 151 87 163C92 150 116 162 87 180"
          />
          <path
            className="steam"
            d="M78 132C88 122 67 118 79 108M95 130Q103 125 96 118"
            stroke="#fffdf2"
            strokeWidth="5"
          />
        </>
      ) : (
        <>
          {[-1, 1].map((side) => {
            const raised =
              pose === 'cheering' || (pose === 'waving' && side === 1);
            const x = raised
              ? 233 + side * 103
              : low
                ? headX + side * (pose === 'stretching' ? 93 : 42)
                : playing
                  ? 222 + side * 73
                  : 233 + side * 40;
            const y = raised ? 107 : playing && side === 1 ? 183 : 216;
            const arm = `M${headX + side * 62} 185 Q${x} 183 ${x} ${y}`;
            return (
              <g key={side}>
                {(raised || low || playing) && (
                  <>
                    <path d={arm} strokeWidth="41" />
                    <path d={arm} strokeWidth="34" stroke={fur} />
                  </>
                )}
                <Paw x={x} y={y} raised={raised} />
              </g>
            );
          })}
          {playing && (
            <g transform="translate(317 211)">
              <path d="M12 12Q45 29 74 12" />
              <circle r="25" fill="var(--day-action)" />
              <path
                d="M-22 10Q-4 -12 16 -18M-15 19Q4 -4 23 -8M-19 -15L-10 -3M-9 -22L1 -11M4 3L16 17"
                strokeWidth="2"
              />
            </g>
          )}
          {pose === 'napping' && (
            <path
              d="M286 76h16l-16 18h16M315 38h24l-24 26h24"
              strokeWidth="5"
            />
          )}
        </>
      )}
    </svg>
  );
}
