import Markdown from 'react-markdown';
import { Globe, Server, Database, ArrowLeftRight } from 'lucide-react';

export function LessonReader({
  body,
  first,
}: {
  body: string;
  first: boolean;
}) {
  const sections = body
    .split(/^## /m)
    .filter((s) => s.trim())
    .map((part) => {
      const [title, ...rest] = part.split('\n');
      return { title: title.trim(), text: rest.join('\n').trim() };
    });
  return (
    <div className="reading-copy">
      {sections.map(({ title, text }, i) => {
        if (title === 'Exercise') return null;
        if (title === 'Interview practice' || title === 'Recall')
          return (
            <details key={i}>
              <summary>{title}</summary>
              <Markdown>{text}</Markdown>
            </details>
          );
        if (first && title === 'What you’ll learn')
          return (
            <section key={i}>
              <h2>What happens when you open a website?</h2>
              <p>
                Your browser asks a server for a page. The server processes the
                request, reads any files it needs and sends a response back to
                your browser.
              </p>
              <figure
                className="request-path"
                aria-label="A browser exchanges requests and responses with a server, which can read or write stored files"
              >
                <span>
                  <Globe />
                  Browser
                </span>
                <ArrowLeftRight />
                <span>
                  <Server />
                  Server
                </span>
                <ArrowLeftRight />
                <span>
                  <Database />
                  Storage
                </span>
              </figure>
            </section>
          );
        if (title === 'Key concepts') {
          const paragraphs = text.split(/\n\n+/);
          const terms = paragraphs.map((p) =>
            p.match(/^\*\*(.+?)\*\* — (.+)$/),
          );
          return (
            <section key={i}>
              <h2>{title}</h2>
              <dl>
                {terms.map(
                  (m, j) =>
                    m && (
                      <div key={j}>
                        <dt>{m[1]}</dt>
                        <dd>{m[2]}</dd>
                      </div>
                    ),
                )}
              </dl>
              {paragraphs.map(
                (p, j) => !terms[j] && <Markdown key={j}>{p}</Markdown>,
              )}
            </section>
          );
        }
        return (
          <section
            key={i}
            className={title === 'In practice' ? 'reading-example' : ''}
          >
            {text ? (
              <>
                <h2>{title}</h2>
                <Markdown>{text}</Markdown>
              </>
            ) : (
              <Markdown>{title}</Markdown>
            )}
          </section>
        );
      })}
    </div>
  );
}
