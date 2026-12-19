import { useState } from 'react';
import Link from './workspace-link';
import { ArrowUpRight, ChevronDown, GraduationCap, Search } from 'lucide-react';
import training from '../curriculum/aws-training.json';
import { lessonPath } from './insights';
import type { Entry } from './catalog';
import './aws-training.css';

const courses: Record<string, typeof training.courses.cloud> = training.courses;
const days: Record<string, (typeof training.days)['1']> = training.days;
type Tracking = {
  records: Record<string, string>;
  busy: boolean;
  saveStatus: (key: string, status: string) => void;
};
const statusKey = (key: string) => 'aws-training:' + key;

function Course({ id, tracking }: { id: string; tracking: Tracking }) {
  const course = courses[id];
  const educate = course.provider === 'AWS Educate';
  const key = statusKey(id);
  return (
    <section className="aws-unit">
      <div className="aws-attributes">
        <span>{course.provider}</span>
        <span>
          {course.format}
          {course.duration && ' · ' + course.duration}
        </span>
        <b data-paid={course.access === 'Subscription'}>{course.access}</b>
      </div>
      <h4>{course.title}</h4>
      {educate && (
        <p>
          Sign in to AWS Educate and search for “{course.title}” in the course
          catalog.{' '}
          <a
            href="https://aws.amazon.com/education/awseducate/"
            target="_blank"
            rel="noreferrer"
          >
            Create a free account ↗
          </a>
        </p>
      )}
      <div className="aws-actions">
        <a
          className="secondary"
          target="_blank"
          rel="noreferrer"
          href={course.url}
        >
          {educate
            ? 'Open AWS Educate'
            : course.format === 'Guide'
              ? 'Read guide'
              : 'Open training'}{' '}
          <ArrowUpRight size={15} />
        </a>
        <select
          aria-label={'My status for ' + course.title}
          disabled={tracking.busy}
          value={tracking.records[key] || ''}
          onChange={(e) => tracking.saveStatus(key, e.target.value)}
        >
          <option value="">Track progress</option>
          <option>Saved</option>
          <option>Studying</option>
          <option>Completed</option>
        </select>
        {course.provider === 'AWS Skill Builder' && (
          <a
            className="aws-fallback"
            href={
              'https://skillbuilder.aws/search?searchText=' +
              encodeURIComponent(course.title)
            }
            target="_blank"
            rel="noreferrer"
          >
            Find in catalog ↗
          </a>
        )}
      </div>
    </section>
  );
}

export function LessonTraining({
  day,
  tracking,
}: {
  day: string;
  tracking: Tracking;
}) {
  const match = days[day];
  if (!match) return null;
  const [first, ...others] = match.courses;
  const course = courses[first];
  return (
    <details className="aws-lesson">
      <summary>
        <GraduationCap size={22} />
        <span>
          Official AWS training
          <small>
            {course.title} · {course.access}
          </small>
        </span>
        <ChevronDown size={17} />
      </summary>
      <p>{match.focus}</p>
      <Course id={first} tracking={tracking} />
      {others.map((id) => (
        <Course key={id} id={id} tracking={tracking} />
      ))}
      <small>
        Choose the relevant sections. Durations cover the full AWS offering.
        Update progress here manually.
      </small>
      <Link className="aws-browse" href="/learning-hub">
        Browse all 60 days →
      </Link>
    </details>
  );
}

export function TrainingMap({
  lessons,
  tracking,
  current,
}: {
  lessons: Entry[];
  tracking: Tracking;
  current: string;
}) {
  const [query, search] = useState('');
  const [access, filter] = useState('');
  const [status, track] = useState('');
  const [selected, select] = useState(current);
  const titles = new Map(
    lessons.map((l) => [l.data.day, l.data.title.replace(/^Day \d+ · /, '')]),
  );
  const term = query.trim().toLowerCase();
  const matches = Object.entries(days).flatMap(([day, d]) => {
    const title = titles.get(day) || 'Day ' + day;
    const whole = /^(day\s*)?\d+$/.test(term)
      ? day === String(Number(term.replace(/^day\s*/, '')))
      : [title, d.focus].join(' ').toLowerCase().includes(term);
    const ids = d.courses.filter((id) => {
      const c = courses[id];
      return (
        (whole ||
          [c.title, c.provider, c.format]
            .join(' ')
            .toLowerCase()
            .includes(term)) &&
        (!access ||
          (access === 'no-plan'
            ? c.access !== 'Subscription'
            : c.provider === access)) &&
        (!status || tracking.records[statusKey(id)] === status)
      );
    });
    return ids.length ? [{ day, title, ids }] : [];
  });
  const active = matches.find((m) => m.day === selected) || matches[0];
  return (
    <section className="card stack aws-map">
      <h2>Official AWS training by study day</h2>
      <p>
        Find the AWS course, lab or exam practice that goes with each CloudPath
        lesson. Sign in on AWS to enroll. Progress here is self-reported and
        shared across days that use the same course.
      </p>
      <div className="aws-filter">
        <label>
          <Search size={16} />
          <input
            type="search"
            value={query}
            onChange={(e) => search(e.target.value)}
            aria-label="Search mapped training"
            placeholder="Search day, topic or course"
          />
        </label>
        <select
          value={access}
          onChange={(e) => filter(e.target.value)}
          aria-label="Provider or access"
        >
          <option value="">All training</option>
          <option value="no-plan">No subscription</option>
          <option>AWS Skill Builder</option>
          <option>AWS Educate</option>
        </select>
        <select
          value={status}
          onChange={(e) => track(e.target.value)}
          aria-label="Course status"
        >
          <option value="">All progress</option>
          <option>Saved</option>
          <option>Studying</option>
          <option>Completed</option>
        </select>
      </div>
      {active ? (
        <div className="aws-columns">
          <nav aria-label="Training days" key={term + access + status}>
            {matches.map((m) => (
              <button
                type="button"
                key={m.day}
                aria-current={m === active ? 'true' : undefined}
                ref={(node) => {
                  if (node && m === active && node.parentElement) {
                    const list = node.parentElement;
                    if (
                      node.offsetTop < list.scrollTop ||
                      node.offsetTop + node.offsetHeight >
                        list.scrollTop + list.clientHeight
                    )
                      list.scrollTop = node.offsetTop;
                  }
                }}
                onClick={() => select(m.day)}
              >
                <b>Day {m.day}</b>
                <span>{m.title}</span>
              </button>
            ))}
          </nav>
          <div className="aws-selection">
            <label>
              Study day
              <select
                value={active.day}
                onChange={(e) => select(e.target.value)}
              >
                {matches.map((m) => (
                  <option key={m.day} value={m.day}>
                    Day {m.day} · {m.title}
                  </option>
                ))}
              </select>
            </label>
            <Link href={lessonPath(active.day)}>
              Day {active.day} · Open lesson →
            </Link>
            <h3>{active.title}</h3>
            <p>{days[active.day].focus}</p>
            {active.ids.map((id) => (
              <Course key={id} id={id} tracking={tracking} />
            ))}
          </div>
        </div>
      ) : (
        <p role="status">
          No days match these filters.{' '}
          <button
            className="secondary"
            onClick={() => {
              search('');
              filter('');
              track('');
            }}
          >
            Clear filters
          </button>
        </p>
      )}
      <small>
        Catalog checked {training.checked}. Times refer to the entire AWS course
        or activity. Access and availability can change.
      </small>
    </section>
  );
}
