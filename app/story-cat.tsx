import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { BookOpen, GlassWater, StretchHorizontal, X } from 'lucide-react';
import { StudyCat } from './study-cat';
import { midnight } from './festival';
import './story-cat.css';

const tales = [
  ['A bell in the snow', 'Little Nila heard a tiny jingle under the snow. I dug with my paws while she scooped with her mittens. Out popped a lost puppy with a bell on his collar. We walked him home together.', 'Even a quiet sound is worth listening to.'],
  ['The upside-down map', 'Nila and I passed the same purple gate three times. “Maybe the road is going in circles,” I said. Nila turned our map around. There was the library, right behind us!', 'When you feel stuck, try looking another way.'],
  ['The shy star', 'Nila made a paper star for the tallest branch. It was a little crooked, so she hid it. I hung it by my bed. Every night its five funny points made five dancing shadows.', 'Something you make can bring joy before it feels perfect.'],
  ['A bridge for one ant', 'A puddle blocked an ant carrying a crumb. Nila tried to lift a big stone, but it was too heavy. I nudged a leaf toward her. She laid it across the water and the ant marched home.', 'A small idea can solve a big problem.'],
  ['The moon in my bowl', 'I tried to catch the moon in my water bowl. Splash! It vanished. Nila sat beside me and we waited. When the ripples settled, the moon came back, round and bright.', 'Sometimes a little pause helps you see clearly.'],
  ['Two warm paws', 'Nila had one mitten left. She slipped it over my cold paws. On the walk home, I tucked my fluffy tail around her bare hand. We both arrived warm.', 'Kindness can travel both ways.'],
  ['The missing beat', 'Nila kept stumbling over one bar of her song. I tapped that bit slowly with my tail. She played it once, twice, then all the way through. I took a very grand bow.', 'Practice the tricky part slowly.'],
  ['The tiny green flag', 'Every morning Nila checked her seed pot. For six mornings she saw only soil. On the seventh, a little green flag waved at us. All that time, the seed had been growing roots.', 'Progress can happen before you see it.'],
  ['The runaway ribbon', 'A red ribbon sailed out of our window. I chased it down the lane. Nila stopped to see which way the leaves were blowing. She found it tangled in the rose bush before I got there.', 'Look for clues before rushing ahead.'],
  ['A pocket of questions', 'Nila was too shy to ask why clouds float. She tucked the question into her pocket. At story time she read it aloud. Six little hands went up. They had wondered too!', 'Your question might help someone else learn.'],
  ['The blanket fort', 'Our blanket fort fell on my whiskers. Nila laughed, then moved one chair closer. The roof stayed up! That evening we read three stories under our very own sky.', 'Change one thing and see what happens.'],
  ['The last lantern', 'Nila wanted to light every lantern on the path at once. I carried the first one to the gate. From there we could see the next hook. Soon the whole path glowed.', 'Start with the step you can see.'],
  ['The blue paw print', 'I stepped in blue paint and walked across Nila’s drawing. Oh dear! She added fins to each paw print. Soon a school of tiny fish swam across the page.', 'A mistake can be the start of something creative.'],
  ['The little teacher', 'Nila showed me how to fold a paper boat. Halfway through, she forgot a fold. We opened the paper and followed the creases. By sunset we had a whole fleet in the bathtub.', 'Teaching a friend helps you learn too.'],
];

type Visit = 'story' | 'water' | 'stretch';

export function StoryCat({ owner, page, minutes, running, blocked, replay }: {
  owner: string; page: string; minutes: number; running: boolean; blocked: boolean; replay: number;
}) {
  const [visit, show] = useState<Visit | null>(null);
  const [end, setEnd] = useState(0);
  const safe = !blocked && !['assessments', 'mock-exams', 'revision'].includes(page);
  useEffect(() => {
    if (!safe) return;
    const date = midnight();
    setEnd(date);
    const key = 'aajera:story:' + owner;
    try {
      if (page === 'dashboard' && localStorage.getItem(key) !== String(date)) {
        show('story');
        localStorage.setItem(key, String(date));
      }
    } catch {
      if (page === 'dashboard') show('story');
    }
  }, [owner, page, safe]);
  useEffect(() => {
    if (replay) show('story');
  }, [replay]);
  useEffect(() => {
    if (!safe || !running || visit || !end || minutes < 20 || !document.hasFocus()) return;
    const round = Math.floor(minutes / 20);
    const key = 'aajera:care:' + owner;
    try {
      if (localStorage.getItem(key) === end + ':' + round) return;
      localStorage.setItem(key, end + ':' + round);
    } catch { return; }
    show(round % 2 ? 'water' : 'stretch');
  }, [owner, safe, running, minutes, visit, end]);
  if (!safe || !visit || !end) return null;
  const story = visit === 'story';
  const water = visit === 'water';
  const [title, text, lesson] = tales[Math.floor(end / 86400000) % tales.length];
  const Icon = story ? BookOpen : water ? GlassWater : StretchHorizontal;
  return createPortal(
    <aside className="story-visit" aria-label="Mochi’s corner" onKeyDown={e => {
      if (e.key === 'Escape') show(null);
    }}>
      <StudyCat />
      <div className="story-paper">
        <button type="button" aria-label="Dismiss Mochi" onClick={() => show(null)}><X size={18}/></button>
        <div role="status">
          <strong><Icon size={16}/> Mochi · {story ? 'Story of the day' : 'Study break'}</strong>
          <h2>{story ? title : water ? 'Time for a sip!' : 'Take a little break'}</h2>
          <p>{story ? text : water ? 'I’m heading to my water bowl. Grab your glass and have a sip with me!' : 'Paws off the keys! Let your shoulders relax and look at something far away for a moment.'}</p>
          {story && <p className="story-lesson"><b>Today’s takeaway</b>{lesson}</p>}
        </div>
        <button type="button" onClick={() => show(null)}>{story ? 'Thanks, Mochi!' : 'Got it, Mochi!'}</button>
      </div>
    </aside>, document.body,
  );
}
