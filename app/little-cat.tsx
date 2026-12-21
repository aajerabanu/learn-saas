import { SantaHat } from './santa-hat';
import { useToday } from './daily';
import { useState } from 'react';
import './little-cat.css';

const kittens = {
  tuxedo: ['Oreo', '#fffaf2', '#565163', 'bow'],
  calico: ['Mochi', '#fff9ef', '#ec9453', 'wink'],
  point: ['Chai', '#f8dfbf', '#b88470', 'blue'],
  snow: ['Luna', '#fffaff', '#dfa0bc', 'flower'],
  reader: ['Maple', '#ffba71', '#d47438', 'glasses'],
  nap: ['Misty', '#bfc8e3', '#7884ab', 'sleep'],
  game: ['Peaches', '#fff1cd', '#ec9853', 'wink'],
  cloud: ['Bean', '#d3b6ef', '#996bbb', 'wave'],
  quote: ['Cocoa', '#f4c3a7', '#ad6954', 'smile'],
} as const;

const coats: Record<keyof typeof kittens, string> = {
  reader: 'Ginger tabby',
  game: 'Cream tabby',
  nap: 'Silver tabby',
  cloud: 'Lilac tabby',
  quote: 'Cinnamon tabby',
  tuxedo: 'Tuxedo',
  calico: 'Calico',
  point: 'Siamese',
  snow: 'White cat',
};
export function LittleCat({ spot }: { spot: keyof typeof kittens }) {
  const [name, fur, mark, pose] = kittens[spot];
  const [pets, pet] = useState(0);
  return (
    <button
      type="button"
      className={'little-cat kitty-' + spot}
      aria-label={'Pet ' + name}
      title={name + ' · ' + coats[spot] + ' · Tap to pet'}
      onClick={() => pet((n) => n + 1)}
    >
      <svg
        viewBox="0 -15 100 86"
        aria-hidden="true"
        stroke="#452f36"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <g className="kitten-rise">
          <g key={pets} className={pets ? 'kitten-nuzzle' : ''}>
            <g
              transform={
                pose === 'sleep'
                  ? 'translate(3 11) rotate(9 50 45)'
                  : pose === 'wink'
                    ? 'rotate(-9 50 42)'
                    : 'rotate(3 50 42)'
              }
            >
              <path
                fill={fur}
                d="M16 33L17 8Q18 2 24 6L38 16Q50 13 62 16L76 6Q82 2 83 8L84 33Q99 62 50 63Q1 62 16 33Z"
              />
              <path
                fill="#ff968e"
                stroke="none"
                d="M22 26L22 11L33 20ZM78 26L78 11L67 20Z"
              />
              {spot === 'tuxedo' || spot === 'calico' ? (
                <>
                  <path
                    fill={mark}
                    stroke="none"
                    d="M18 32L19 9Q19 4 24 8L38 18L49 16Q39 23 41 33Q40 47 20 42L16 39Z"
                  />
                  <path
                    fill={spot === 'calico' ? '#62565b' : mark}
                    stroke="none"
                    d="M51 16L62 18L76 8Q81 4 81 10L82 32L85 39Q64 49 59 33Q58 23 51 16Z"
                  />
                </>
              ) : spot === 'point' ? (
                <path
                  fill={mark}
                  stroke="none"
                  d="M23 32Q30 21 50 35Q71 21 77 32Q82 48 50 55Q18 48 23 32Z"
                />
              ) : (
                spot !== 'snow' && (
                  <path
                    fill={mark}
                    stroke="none"
                    d="M40 17Q45 34 46 16L49 16Q52 37 54 16L57 17Q58 31 62 18Q50 15 40 17M16 37Q32 40 15 42M84 37Q68 40 85 42"
                  />
                )
              )}
              {spot === 'snow' && (
                <g transform="translate(73 18)" strokeWidth="1.4">
                  {[0, 72, 144, 216, 288].map((angle) => (
                    <ellipse
                      key={angle}
                      rx="4"
                      ry="6"
                      cy="-5"
                      transform={'rotate(' + angle + ')'}
                      fill="#ff97bc"
                    />
                  ))}
                  <circle r="4" fill="#ffdd72" />
                </g>
              )}
              <ellipse
                fill="#fff6e3"
                stroke="none"
                cx="50"
                cy="51"
                rx="16"
                ry="10"
              />
              {[34, 66].map((x) => (
                <g key={x}>
                  <ellipse
                    fill="#f38b85"
                    stroke="none"
                    cx={x}
                    cy="47"
                    rx="5"
                    ry="2.5"
                  />
                  {pose === 'sleep' ||
                  pose === 'smile' ||
                  pose === 'flower' ||
                  (pose === 'wink' && x === 66) ? (
                    <path
                      fill="none"
                      d={`M${x - 4} 38q4 ${pose === 'sleep' ? 6 : -7} 8 0`}
                    />
                  ) : (
                    <g>
                      <ellipse
                        cx={x}
                        cy="38"
                        rx="3.7"
                        ry="4.5"
                        fill={pose === 'blue' ? '#16507c' : '#35232a'}
                        style={
                          pose === 'bow'
                            ? { stroke: 'white', strokeWidth: 1.5 }
                            : undefined
                        }
                        stroke="none"
                      />
                      <circle
                        cx={x - 1}
                        cy="36"
                        r="1.1"
                        fill="white"
                        stroke="none"
                      />
                    </g>
                  )}
                  {pose === 'glasses' && (
                    <circle cx={x} cy="38" r="10" fill="none" />
                  )}
                </g>
              ))}
              {pose === 'glasses' && <path d="M44 37h12" />}
              <path d="M48 44h4l-2 2Z" fill="#452f36" />
              <path
                d="M50 46q-4 7-8 2m8-2q4 7 8 2M20 43L7 41M20 48L8 51M80 43L93 41M80 48L92 51"
                fill="none"
              />
              <SantaHat color={['tuxedo', 'cloud', 'point'].includes(spot) ? '#218064' : '#cd3047'} />
            </g>
          </g>
        </g>
        {[0, 1].map((i) => (
          <g key={i} transform={i ? 'translate(100 0) scale(-1 1)' : ''}>
            <g className={i && pose === 'wave' ? 'kitten-wave' : ''}>
              <rect
                x="19"
                y="52"
                width="21"
                height="16"
                rx="8"
                fill="#fff4da"
              />
              <path d="M26 67v-4m7 4v-4" />
            </g>
          </g>
        ))}
        {pose === 'bow' && (
          <g fill="#ff748d">
            <path d="M50 61L40 55Q35 60 40 67L50 63L60 67Q65 60 60 55Z" />
            <circle cx="50" cy="62" r="3" />
          </g>
        )}
        {pose === 'sleep' && (
          <path d="M81 0h6l-6 6h6M88-12h9l-9 9h9" fill="none" />
        )}
        {pets > 0 && (
          <path
            key={'love' + pets}
            className="kitten-love"
            stroke="#9e384f"
            fill="#ff718c"
            d="M50 14C29 0 47 -5 50 3C54 -5 71 0 50 14Z"
          />
        )}
      </svg>
    </button>
  );
}

const characters = [
  'reader',
  'calico',
  'nap',
  'tuxedo',
  'game',
  'point',
  'cloud',
  'snow',
  'quote',
] as const;

export function PageCat({
  page,
  start = 0,
  count = 3,
}: {
  page: string;
  start?: number;
  count?: number;
}) {
  const today = useToday();
  const offset = Array.from(page).reduce(
    (sum, c) => (sum * 31 + c.charCodeAt(0)) % 997,
    0,
  );
  const team = Array.from(
    { length: count },
    (_, i) => characters[(today + offset + start + i) % characters.length],
  );
  return (
    <div className="page-buddy" role="group" aria-label="Study companions">
      {team.map((spot) => (
        <div key={spot} className="cat-name">
          <LittleCat spot={spot} />
          <span>{kittens[spot][0]}</span>
        </div>
      ))}
    </div>
  );
}
