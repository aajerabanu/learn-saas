import Markdown from 'react-markdown';
import { useState } from 'react';
import { Cat, ChevronDown, Send } from 'lucide-react';
import type { RequestAction } from './player';

const suggestions = {
  Theory: ['Explain this simply', 'Give a real-world example'],
  Lab: ['Walk me through the next step', 'How can I verify my work?'],
  Assignment: ['Help me get started', 'What should my answer cover?'],
  Assessment: ['Give me a practice question', 'What should I revise?'],
  Review: ['Explain the reasoning', 'Give me a similar question'],
};

export function ActivityCoach({
  activity,
  day,
  request,
  context,
  draft,
  tip,
}: {
  activity: keyof typeof suggestions;
  day?: string;
  request: RequestAction;
  context: string;
  draft?: string;
  tip: string;
}) {
  const [open, show] = useState(false);
  const [text, setText] = useState('');
  const [busy, wait] = useState(false);
  const [result, setResult] = useState<{ question: string; reply?: string }>();
  async function ask(question: string, review = false) {
    if (busy || !question.trim()) return;
    wait(true);
    setResult(undefined);
    try {
      const data = await request({
        op: 'tutor',
        mode: activity,
        activity,
        days: day ? [day] : [],
        prompt: question,
        material: context,
        draft: review ? draft : undefined,
      });
      setResult({ question, reply: data.reply?.trim() });
    } catch {
      setResult({ question });
    } finally {
      wait(false);
    }
  }
  return (
    <div className="activity-coach">
      <button
        type="button"
        className="coach-toggle"
        aria-expanded={open}
        onClick={() => show(!open)}
      >
        <Cat size={20} /> Ask Catmate <small>AI · {activity}</small>
        <ChevronDown size={16} />
      </button>
      {open && (
        <div className="coach-body">
          <div className="actions">
            {suggestions[activity].map((q) => (
              <button
                type="button"
                className="secondary"
                key={q}
                disabled={busy}
                onClick={() => ask(q)}
              >
                {q}
              </button>
            ))}
            {draft?.trim() && (
              <button
                type="button"
                className="secondary"
                disabled={busy}
                onClick={() =>
                  ask('Review my draft and suggest one improvement.', true)
                }
              >
                Review my draft
              </button>
            )}
          </div>
          <div className="coach-input">
            <input
              aria-label={'Ask about ' + activity}
              value={text}
              maxLength={600}
              placeholder="Ask your own question…"
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  void ask(text);
                }
              }}
            />
            <button
              type="button"
              className="primary"
              disabled={busy || !text.trim()}
              aria-label="Send question"
              onClick={() => ask(text)}
            >
              <Send size={16} />
            </button>
          </div>
          <small>
            AI can make mistakes. Check the lesson. Keep private details out of
            questions{activity === 'Assignment' ? ' and drafts' : ''}.
          </small>
          <div role="status" aria-live="polite">
            {busy
              ? 'Catmate is thinking…'
              : result && (
                  <>
                    <strong>{result.question}</strong>
                    {result.reply ? (
                      <Markdown
                        allowedElements={[
                          'p',
                          'strong',
                          'em',
                          'ul',
                          'li',
                          'ol',
                          'code',
                          'pre',
                          'br',
                        ]}
                        unwrapDisallowed
                      >
                        {result.reply}
                      </Markdown>
                    ) : (
                      <p>AI unavailable. Study tip · {tip}</p>
                    )}
                  </>
                )}
          </div>
        </div>
      )}
    </div>
  );
}
