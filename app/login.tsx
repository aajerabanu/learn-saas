import { festival } from './festival';
import { PageCat, LittleCat } from './little-cat';
import { useDailyCat } from './daily';
import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, LockKeyhole, UserRound, PawPrint } from 'lucide-react';
import './login.css';
import { CatMark } from './study-cat';

export function Kitten({ hide, look }: { hide: boolean; look: number }) {
  const { fur, stripe, tilt, pose } = useDailyCat();
  return (
    <svg
      className={'kitten ' + (hide ? 'shy' : '')}
      viewBox="0 0 320 200"
      aria-hidden="true"
      fill={fur}
      stroke="#52322c"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g
        className="head"
        transform={hide ? undefined : `rotate(${tilt} 160 125)`}
      >
        <path d="M60 160Q37 135 57 91L55 25Q56 10 70 17L118 45Q160 35 202 45L250 17Q264 10 265 25L263 91Q283 135 260 160Z" />
        <path
          fill="#ff907f"
          stroke="none"
          d="M72 71L71 34L102 54ZM248 71L249 34L218 54Z"
        />
        <path
          fill={stripe}
          stroke="none"
          d="M134 44Q146 91 148 43L156 42Q160 100 166 42L175 43Q176 91 187 45Q160 39 134 44M54 105Q106 111 52 117L52 126Q104 126 54 138M266 105Q214 111 268 117L268 126Q216 126 266 138"
        />
        <ellipse
          cx="160"
          cy="140"
          rx="54"
          ry="32"
          stroke="none"
          fill="#fff4d8"
        />
        {[111, 209].map((x) => (
          <g key={x}>
            <ellipse
              cx={x}
              cy="127"
              rx="16"
              ry="8"
              fill="#ff8871"
              stroke="none"
            />
            <g transform={'translate(' + (x + look) + ' 101)'}>
              <g className="blink" stroke="none">
                <ellipse rx="10" ry="13" fill="#412923" />
                <circle cx="-3" cy="-5" r="3.5" fill="white" />
              </g>
            </g>
          </g>
        ))}
        <path d="M152 113Q160 109 168 113L160 120Z" fill="#623531" />
        <path
          fill="none"
          d="M160 120Q149 137 140 124M160 120Q171 137 180 124M69 125L27 118M71 136L32 144M251 125L293 118M249 136L288 144"
        />
        <g className="party-cap">
          <path d="M112 46L153-32L203 45Z" fill="#6964ce"/>
          <path d="M129 19L165-9M150 43L183 16" stroke="#ffdb86" strokeWidth="9"/>
          <circle cx="153" cy="-32" r="11" fill="#ffda77"/>
        </g>
        <g className="santa-cap">
          <path fill="#c52640" d="M98 44Q119-34 181-25Q220-20 231 11L212 16L190 2L219 49Z"/>
          <path fill="#fffaf0" d="M99 37Q156 22 216 38C236 42 227 68 211 62Q153 49 104 62C85 67 80 42 99 37Z"/>
          <circle cx="230" cy="12" r="16" fill="#fffaf0"/>
        </g>
      </g>
      {[0, 1].map((i) => (
        <g key={i} transform={i ? 'translate(320 0) scale(-1 1)' : ''}>
          <g
            className="paw"
            style={
              !hide && (pose === 'cheering' || (pose === 'waving' && i === 1))
                ? { transform: 'translateY(-32px)' }
                : undefined
            }
          >
            <path
              fill="#fff2d4"
              d="M57 162C53 122 119 122 119 159Q119 185 101 182Q86 190 77 182Q60 184 57 162Z"
            />
            <path d="M77 180L76 168M101 181L100 168" />
          </g>
        </g>
      ))}
    </svg>
  );
}
export default function Login({
  dayEnd,
  hosted,
  authenticate,
  busy,
  message,
}: {
  dayEnd: number;
  hosted: boolean;
  authenticate: (e: FormEvent<HTMLFormElement>) => void;
  busy: boolean;
  message: string;
}) {
  const { newYear, hue } = festival(dayEnd);
  const [focus, focusField] = useState('');
  const [show, reveal] = useState(false);
  const [look, move] = useState(0);
  const [error, report] = useState('');
  const [pending, wait] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (hosted) return authenticate(e);
    wait(true);
    report('');
    try {
      const response = await fetch('/api/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))),
      });
      if (response.ok) {
        try {
          localStorage.setItem('cloudpath-account-change', String(Date.now()));
        } catch {}
        location.replace('/');
        return;
      }
      report(
        response.status === 401
          ? 'Incorrect username or password. Try again.'
          : 'Sign-in is unavailable. Ask the site owner to check the server configuration.',
      );
    } catch {
      report('Could not connect. Please try again.');
    }
    wait(false);
  }
  return (
    <main className={newYear ? 'cat-login midnight' : 'cat-login evergreen'}
      style={{ backgroundColor: `hsl(${hue} 58% 19%)` }}>
      <div className="peek left-cat"><LittleCat spot="reader" /></div>
      <div className="peek right-cat"><LittleCat spot="calico" /></div>
      {newYear && <div className="fireworks" aria-hidden="true"><i/><i/><i/></div>}
      <PageCat page="login" />
      <div className="cat-brand">
        <CatMark /> Aajera Space’s
      </div>
      <div className="holiday-lights" aria-hidden="true">
        {Array.from({ length: 13 }, (_, i) => <i key={i} />)}
      </div>
      <svg className="sky" viewBox="0 0 1440 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <defs>
          <g id="fir">
            <path fill="#103d36" d="M0 0L-48 94H-28L-74 167H-46L-99 250H99L46 167H74L28 94H48Z"/>
            <path fill="#e0f5ea" d="M0 0L-32 63L-12 54L0 67L14 54L32 63ZM-49 127Q0 155 49 127L68 158Q0 181-68 158ZM-79 218Q0 246 79 218L99 250Q0 273-99 250Z"/>
            <path fill="none" stroke="#e5b452" strokeWidth="4" d="M-36 80Q0 104 36 80M-51 180Q0 216 51 180"/>
            <g fill="#e94550"><circle cx="-19" cy="89" r="8"/><circle cx="32" cy="192" r="9"/></g>
            <path fill="#ffda79" d="M0-26L6-9L24-9L10 2L16 20L0 10L-16 20L-10 2L-24-9L-6-9Z"/>
          </g>
        </defs>
        {[0,1].map(side => (
          <g key={side} transform={side ? 'translate(1440 0) scale(-1 1)' : undefined}>
            <use href="#fir" transform="translate(335 155) scale(.73)" opacity=".65"/>
            <use href="#fir" transform="translate(40 40) scale(1.25)"/>
            <use href="#fir" transform="translate(206 112)"/>
          </g>
        ))}
        <path fill="#bcded4" d="M0 277Q400 418 800 329T1440 295V400H0Z"/>
        <path fill="#fffaf1" d="M0 340Q350 272 740 363Q1080 424 1440 310V400H0Z"/>
      </svg>
      {[12, 25, 76, 87, 18, 81].map((x, i) => (
        <span
          aria-hidden="true"
          className="twinkle"
          key={x}
          style={{
            left: x + '%',
            top: [30, 17, 23, 42, 57, 64][i] + '%',
            animationDelay: -i * 0.65 + 's',
          }}
        >
          {i % 2 ? '✧' : '✦'}
        </span>
      ))}
      <section className="cat-panel">
        <Kitten
          hide={focus === 'password' && !show}
          look={focus === 'username' ? look : 0}
        />
        <h1>{newYear ? 'Happy New Year 2027!' : 'Merry Christmas!'}</h1>
        <p>Sign in to Aajera Space’s</p>
        <form onSubmit={submit}>
          <label>
            {hosted ? 'Email' : 'Username'}
            <span>
              <UserRound />
              <input
                name={hosted ? 'email' : 'username'}
                type={hosted ? 'email' : 'text'}
                autoComplete="username"
                autoCapitalize="none"
                placeholder={
                  hosted ? 'Enter your email' : 'Enter your username'
                }
                required
                onFocus={() => focusField('username')}
                onBlur={() => focusField('')}
                onChange={(e) => move(Math.min(6, e.target.value.length - 5))}
              />
            </span>
          </label>
          <div>
            <label htmlFor="cat-password">Password</label>
            <span>
              <LockKeyhole />
              <input
                id="cat-password"
                name="password"
                type={show ? 'text' : 'password'}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                onFocus={() => focusField('password')}
                onBlur={() => focusField('')}
              />
              <button
                type="button"
                aria-label={show ? 'Hide password' : 'Show password'}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => reveal(!show)}
              >
                {show ? <EyeOff /> : <Eye />}
              </button>
            </span>
          </div>
          {(error || message) && <p role="alert">{error || message}</p>}
          <button className="cat-submit" disabled={busy || pending}>
            {pending || busy ? 'Signing in…' : 'Sign in'}{' '}
            <PawPrint fill="currentColor" size={19} />
          </button>
          {hosted && (
            <div className="actions">
              <a href="/register">Create account</a>
              <a href="/forgot-password">Forgot password?</a>
            </div>
          )}
        </form>
      </section>
    </main>
  );
}
