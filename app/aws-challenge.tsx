import { LittleCat } from './little-cat';
import { useState } from 'react';
import { ArrowRight, Check, Cloud, RotateCcw, Trophy } from 'lucide-react';
import './aws-challenge.css';

const services = {
  S3: 'Amazon S3 stores files as objects in buckets.',
  Lambda:
    'AWS Lambda runs functions in response to events without managing servers.',
  DynamoDB:
    'Amazon DynamoDB stores key-value and document data with low-latency lookups.',
  SQS: 'Amazon SQS holds messages in a queue until workers process and delete them.',
  SNS: 'Amazon SNS publishes a message to multiple subscribers through a topic.',
  CloudFront:
    'Amazon CloudFront caches content at edge locations near viewers.',
  'Route 53': 'Amazon Route 53 resolves domain names through DNS.',
  CloudWatch:
    'Amazon CloudWatch tracks metrics and can trigger alarms when thresholds are crossed.',
  EC2: 'Amazon EC2 provides virtual machines with control over the operating system.',
  EBS: 'Amazon EBS provides persistent block volumes for EC2 instances.',
  RDS: 'Amazon RDS manages relational databases such as PostgreSQL.',
  'API Gateway':
    'Amazon API Gateway exposes HTTP endpoints and routes requests to backends.',
  Athena: 'Amazon Athena lets you query files in S3 using SQL.',
  EventBridge:
    'Amazon EventBridge routes matching events to targets using rules.',
  'Step Functions':
    'AWS Step Functions coordinates workflow steps with branching and retries.',
  EFS: 'Amazon EFS provides a shared file system that Linux instances can mount over NFS.',
};
type Service = keyof typeof services;
const missions: [string, [Service, string][]][] = [
  [
    'Photo studio',
    [
      [
        'S3',
        'A photographer uploads original images. Where should you keep them as durable objects?',
      ],
      [
        'Lambda',
        'Each new upload needs a thumbnail. Run a short function when the object arrives.',
      ],
      [
        'CloudFront',
        'Visitors around the world view the thumbnails. Which service caches them near viewers?',
      ],
    ],
  ],
  [
    'Flash sale',
    [
      [
        'API Gateway',
        'Shoppers submit orders through a public HTTP endpoint. Which managed service should expose it?',
      ],
      [
        'SQS',
        'Orders arrive faster than workers can handle them. Buffer each order until a worker is ready.',
      ],
      [
        'Lambda',
        'Process batches from the queue with a short function, without managing servers.',
      ],
    ],
  ],
  [
    'Midnight alerts',
    [
      [
        'EC2',
        'A legacy app needs a virtual machine with a custom operating system. Where should it run?',
      ],
      [
        'CloudWatch',
        'The app slows under load. Raise an alarm when CPU use exceeds 85% for five minutes.',
      ],
      [
        'SNS',
        'Send the alarm to several email subscribers through a single topic.',
      ],
    ],
  ],
  [
    'Cat café bookings',
    [
      [
        'API Gateway',
        'The café app needs an HTTPS endpoint for reservation requests. Which service can route them?',
      ],
      [
        'Lambda',
        'Check each request with a short event-driven function. Avoid managing a server fleet.',
      ],
      [
        'RDS',
        'Store bookings in managed PostgreSQL so staff can join customer and reservation tables.',
      ],
    ],
  ],
  [
    'Learning portal',
    [
      [
        'Route 53',
        'Students type the school domain into a browser. Which DNS service directs them to the site?',
      ],
      [
        'CloudFront',
        'The school wants to cache course videos at edge locations around the world.',
      ],
      [
        'S3',
        'On a cache miss, the distribution needs an origin that stores video files as objects.',
      ],
    ],
  ],
  [
    'Game leaderboard',
    [
      [
        'EventBridge',
        'A game publishes many events. Route only completed matches to the scoring function using a rule.',
      ],
      [
        'Lambda',
        'Run scoring code on each matching event without provisioning virtual machines.',
      ],
      [
        'DynamoDB',
        'Save each player’s score in a managed key-value table for fast lookup by player ID.',
      ],
    ],
  ],
  [
    'Data detective',
    [
      [
        'S3',
        'Analysts receive daily CSV files. Keep the raw objects in a bucket for future analysis.',
      ],
      [
        'Athena',
        'Query those files directly with SQL, without loading them into a database.',
      ],
      [
        'SNS',
        'After reviewing the results, an analyst wants to publish one summary to a topic with multiple subscribers.',
      ],
    ],
  ],
  [
    'Rendering lab',
    [
      [
        'EC2',
        'Artists need a fleet of GPU virtual machines with custom graphics drivers.',
      ],
      [
        'EBS',
        'Each machine needs its own persistent block volume for local project data.',
      ],
      [
        'EFS',
        'All Linux workers also need to mount the same shared folder over NFS.',
      ],
    ],
  ],
  [
    'Document pipeline',
    [
      [
        'EventBridge',
        'Filter incoming business events so only new invoices start processing.',
      ],
      [
        'Step Functions',
        'Coordinate validation, approval and retries using a state machine.',
      ],
      [
        'SQS',
        'Put approved invoices in a durable queue for a slower billing worker.',
      ],
    ],
  ],
];

export function AwsChallenge({ day }: { day: number }) {
  const [step, advance] = useState(0);
  const [answers, setAnswers] = useState<Service[]>([]);
  const [score, setScore] = useState(0);
  const [title, steps] = missions[day % missions.length];
  const done = step === steps.length;
  const [correct, prompt] = steps[Math.min(step, steps.length - 1)];
  const solved = answers.includes(correct);
  const pool = (Object.keys(services) as Service[]).filter(
    (s) => s !== correct,
  );
  const seed = day + step * 7;
  const choices = [pool[seed % pool.length], pool[(seed + 5) % pool.length]];
  choices.splice((day + step * 2 + Math.floor(day / 3)) % 3, 0, correct);
  const last = answers.at(-1);
  return (
    <section id="aws-challenge" className="card stack mission">
      <LittleCat spot="cloud" />
      <header className="actions">
        <Cloud size={22} />
        <h2>AWS daily challenge</h2>
        <button
          className="secondary"
          onClick={() => {
            advance(0);
            setAnswers([]);
            setScore(0);
          }}
        >
          <RotateCcw size={15} /> Replay
        </button>
      </header>
      <div className="actions">
        <h3>{title}</h3>
        <small>{done ? 'Complete' : `Step ${step + 1} of 3`}</small>
      </div>
      <ol aria-label="Your AWS architecture">
        {steps.map(([name], i) => {
          const filled = i < step || (i === step && solved);
          return (
            <li
              key={name}
              aria-current={!filled && i === step ? 'step' : undefined}
            >
              {i > 0 && <ArrowRight size={14} />}
              <span>
                {filled ? (
                  <>
                    <Check size={15} />
                    {name}
                  </>
                ) : (
                  `Step ${i + 1}`
                )}
              </span>
            </li>
          );
        })}
      </ol>
      {done ? (
        <div role="status" className="mission-end">
          <Trophy />
          <h3>Architecture complete!</h3>
          <p>{score} of 3 correct on the first try.</p>
          {steps.map(([name]) => (
            <p key={name}>{services[name]}</p>
          ))}
        </div>
      ) : (
        <>
          <strong>{prompt}</strong>
          <div className="service-options">
            {choices.map((name, i) => (
              <button
                key={name}
                disabled={solved || answers.includes(name)}
                className="secondary"
                aria-pressed={answers.includes(name)}
                onClick={() => {
                  if (!answers.length && name === correct) setScore(score + 1);
                  setAnswers([...answers, name]);
                }}
              >
                <b>{String.fromCharCode(65 + i)}</b>
                {name}
                {answers.includes(name) &&
                  (name === correct ? (
                    <Check size={17} />
                  ) : (
                    <small>Try again</small>
                  ))}
              </button>
            ))}
          </div>
          <div role="status">
            {last
              ? (solved ? 'Correct! ' : '') + services[last]
              : 'Choose a service to fill the highlighted step.'}
          </div>
          {solved && (
            <button
              className="primary"
              onClick={() => {
                advance(step + 1);
                setAnswers([]);
              }}
            >
              {step === 2 ? 'See results' : 'Next step'}
              <ArrowRight size={15} />
            </button>
          )}
        </>
      )}
    </section>
  );
}
