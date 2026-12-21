import './classroom.css';
import { createBoardStorage, newBoard } from './storage.js';
import { backupLimit, cleanScene, downloadBackup, parseBackup } from './backup.js';

const root = '#/boards';
function node(tag, text, parent) {
  const el = document.createElement(tag);
  el.textContent = text;
  parent.append(el);
  return el;
}
function button(parent, title, action) {
  const el = node('button', title, parent);
  el.type = 'button';
  el.className = 'btn btn--sm';
  el.onclick = action;
  return el;
}
function link(parent, title, href) {
  const el = node('a', title, parent);
  el.href = href;
  return el;
}
export function mountClassroom(box, { id, loadEditor, courseId = 'cloudpath' }) {
  const { addBoards, changeBoard, getBoard, listBoards, sync } = createBoardStorage(courseId);
  const panel = document.createElement('section');
  panel.className = 'classroom';
  box.replaceChildren(panel);
  const header = node('header', '', panel);
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  status.className = 'classroom-status';
  const body = node('div', '', panel);
  const report = error => { status.textContent = error.message; };
  const safely = action => async () => { try { await action(); } catch (error) { report(error); } };
  let detach;
  let flush;
  let syncFullscreen = null;
  if (!id) {
    panel.classList.add('classroom--library');
    const intro = node('div', '', header);
    const heading = node('h1', 'My boards', intro);
    const hint = node('p', 'Syncing boards…', intro);
    const createBoard = safely(async () => {
      const board = newBoard();
      await addBoards([board]);
      location.hash = root + '/' + board.id;
    });
    const create = button(header, '+ New board', createBoard);
    create.classList.add('btn--primary');
    body.append(status);
    const toolbar = node('div', '', body);
    toolbar.className = 'classroom-toolbar';
    toolbar.hidden = true;
    const search = node('input', '', toolbar);
    search.type = 'search';
    search.placeholder = 'Search boards';
    search.setAttribute('aria-label', 'Search boards');
    const filter = node('select', '', toolbar);
    filter.setAttribute('aria-label', 'Filter boards');
    for (const label of ['All boards', 'Favorites']) node('option', label, filter);
    const sort = node('select', '', toolbar);
    sort.setAttribute('aria-label', 'Sort boards');
    for (const label of ['Last edited', 'Name A–Z']) node('option', label, sort);
    const storage = node('details', '', header);
    storage.className = 'classroom-menu';
    const toggle = node('summary', 'Backup & restore', storage);
    storage.onkeydown = event => {
      if (event.key === 'Escape') {
        storage.open = false;
        toggle.focus();
      }
    };
    storage.onfocusout = event => {
      if (!storage.contains(event.relatedTarget)) storage.open = false;
    };
    const storageActions = node('div', '', storage);
    button(storageActions, 'Back up all boards', safely(async () => downloadBackup(await listBoards())));
    const file = node('input', '', toolbar);
    file.type = 'file';
    file.accept = '.json,application/json';
    file.hidden = true;
    button(storageActions, 'Restore backup', () => file.click());
    const count = node('h2', 'Your boards', body);
    count.className = 'classroom-board-count';
    count.hidden = true;
    count.setAttribute('aria-live', 'polite');
    const list = node('ul', '', body);
    list.className = 'classroom-board-list';
    const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });
    const navigator = node('nav', '', body);
    navigator.className = 'classroom-pagination';
    navigator.setAttribute('aria-label', 'Board pages');
    const previous = button(navigator, 'Previous', () => turn(-1));
    const range = node('span', '', navigator);
    range.setAttribute('role', 'status');
    const next = button(navigator, 'Next', () => turn(1));
    const pageSize = 15;
    const names = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
    let page = 0;
    let boards = [];
    function turn(direction) {
      page += direction;
      display();
      const target = direction > 0 ? next : previous;
      if (target.disabled) (direction > 0 ? previous : next).focus();
    }
    function display() {
      list.replaceChildren();
      const shown = boards.filter(board => board.title.toLowerCase().includes(search.value.trim().toLowerCase()) &&
        (filter.selectedIndex === 0 || board.favorite));
      shown.sort(sort.selectedIndex === 1
        ? (a, b) => names.compare(a.title, b.title)
        : (a, b) => b.updated - a.updated);
      const lastPage = Math.max(0, Math.ceil(shown.length / pageSize) - 1);
      page = Math.min(page, lastPage);
      const start = page * pageSize;
      const end = Math.min(start + pageSize, shown.length);
      heading.textContent = boards.length ? 'My boards (' + boards.length + ')' : 'My boards';
      toolbar.hidden = !boards.length;
      storage.hidden = !boards.length;
      count.hidden = shown.length === boards.length;
      count.textContent = shown.length + ' of ' + boards.length + ' boards';
      if (boards.length) header.append(create);
      navigator.hidden = shown.length <= pageSize;
      range.textContent = shown.length ? `${start + 1}–${end} of ${shown.length}` : '0 boards';
      previous.disabled = page === 0;
      next.disabled = page === lastPage;
      if (!shown.length) {
        const empty = node('li', '', list);
        empty.className = 'classroom-empty';
        if (boards.length) {
          node('strong', 'No matching boards', empty);
          button(empty, 'Clear filters', () => {
            search.value = '';
            filter.selectedIndex = 0;
            resetPage();
            search.focus();
          });
        } else {
          const art = node('img', '', empty);
          art.alt = '';
          art.src = new URL('./sketch.svg', import.meta.url).href;
          node('strong', 'Start your first whiteboard', empty);
          node('p', 'Map an AWS architecture, sketch a network or plan your next lab.', empty);
          empty.append(create);
          button(empty, 'Restore from backup', () => file.click()).classList.add('restore-link');
        }
      }
      for (const board of shown.slice(start, end)) {
        const row = node('li', '', list);
        const detail = node('div', '', row);
        detail.className = 'classroom-board-detail';
        link(detail, board.title, root + '/' + board.id);
        const metadata = node('small', 'Edited ' + dateFormat.format(board.updated), detail);
        if (board.favorite) metadata.append(' · Favorite');
        const menu = node('details', '', row);
        menu.className = 'classroom-menu';
        const summary = node('summary', '⋯', menu);
        summary.setAttribute('aria-label', 'Actions for ' + board.title);
        const actions = node('div', '', menu);
        menu.addEventListener('keydown', event => {
          if (event.key === 'Escape' && menu.open) {
            menu.open = false;
            summary.focus();
          }
        });
        button(actions, board.favorite ? 'Unfavorite' : 'Favorite', safely(async () => {
          await changeBoard(board.id, board.revision, { favorite: !board.favorite });
          await refresh();
        }));
        button(actions, 'Duplicate', safely(async () => {
          await addBoards([newBoard((board.title + ' copy').slice(0, 120), board.scene)]);
          await refresh();
        }));
        button(actions, 'Delete', safely(async () => {
          if (!confirm('Delete “' + board.title + '” on all devices?')) return;
          await changeBoard(board.id, board.revision, null);
          await refresh();
        }));
      }
    }
    async function refresh() {
      try {
        await sync();
        hint.textContent = 'Synced to your account';
      } catch (error) {
        hint.textContent = 'Local copy only · ' + error.message;
      }
      boards = await listBoards();
      display();
    }
    function resetPage() {
      page = 0;
      display();
    }
    search.oninput = resetPage;
    filter.onchange = resetPage;
    sort.onchange = resetPage;
    file.onchange = safely(async () => {
      const selected = file.files[0];
      file.value = '';
      if (!selected) return;
      if (selected.size > backupLimit) throw new Error('Backup exceeds 32 MB.');
      const imported = parseBackup(await selected.text());
      await addBoards(imported);
      status.textContent = 'Restored ' + imported.length + ' boards as copies.';
      await refresh();
    });
    safely(refresh)();
  } else {
    panel.classList.add('classroom--editor');

    const back = link(header, '← Boards', root);
    back.setAttribute('aria-label', 'Back to boards');
    back.onclick = async event => {
      event.preventDefault();
      if (!flush || await flush()) location.hash = root;
    };
    const title = node('input', '', header);
    title.maxLength = 120;
    title.disabled = true;
    title.setAttribute('aria-label', 'Board title');
    header.append(status);
    const fullscreen = button(header, 'Full screen', safely(async () => {
      if (document.fullscreenElement === panel) await document.exitFullscreen();
      else await panel.requestFullscreen();
    }));
    syncFullscreen = () => {
      fullscreen.textContent = document.fullscreenElement === panel ? 'Exit full screen' : 'Full screen';
    };
    document.addEventListener('fullscreenchange', syncFullscreen);
    body.className = 'classroom-canvas';
    status.textContent = 'Opening board…';
    safely(async () => {
      let board = await getBoard(id);
      if (!board) throw new Error('Board unavailable. Open Whiteboard to choose a board.');
      const mountEditor = await loadEditor();
      if (!panel.isConnected) return;
      title.value = board.title;
      title.disabled = false;
      let draft = board.scene;
      let previous = JSON.stringify(draft);
      let dirty = false;
      let timer;
      let pending;
      let stopped = false;
      const recovery = button(header, 'Download unsaved board', () => downloadBackup([
        { ...board, title: title.value.trim() || board.title, scene: draft },
      ]));
      recovery.hidden = true;
      function save() {
        clearTimeout(timer);
        if (pending || !dirty || stopped) return pending;
        dirty = false;
        pending = changeBoard(id, board.revision, {
          title: title.value.trim() || board.title, scene: draft,
        }).then(next => {
          board = next;
          if (!dirty) status.textContent = board.pending || !board.cloud ? 'Local only · ' + (board.warning || 'Reopen Boards to sync') : 'Saved to cloud';
        }).catch(error => {
          dirty = true;
          stopped = true;
          report(error);
          recovery.hidden = false;
          retry.hidden = error.name === 'BoardConflict';
        }).finally(() => {
          pending = null;
          if (dirty && !stopped) save();
        });
        return pending;
      }
      const retry = button(header, 'Retry save', () => {
        stopped = false;
        retry.hidden = true;
        save();
      });
      retry.hidden = true;
      function queue() {
        dirty = true;
        if (stopped) return;
        status.textContent = 'Saving…';
        clearTimeout(timer);
        timer = setTimeout(save, 250);
      }
      function warnOnExit(event) {
        if (dirty || pending) event.preventDefault();
      }
      window.addEventListener('beforeunload', warnOnExit);
      flush = async () => {
        do { await save(); } while (pending && !stopped);
        if (stopped) return false;
        window.removeEventListener('beforeunload', warnOnExit);
        return true;
      };
      window.frameElement.flushBoard = flush;
      title.oninput = queue;
      status.textContent = board.pending || !board.cloud ? 'Local only · ' + (board.warning || 'Reopen Boards to sync') : 'Saved to cloud';
      detach = mountEditor(body, board.scene, (elements, state, files) => {
        const scene = cleanScene(elements, state, files);
        const serialized = JSON.stringify(scene);
        if (serialized === previous) return;
        previous = serialized;
        draft = scene;
        queue();
      });
    })();
  }
  return () => {
    delete window.frameElement.flushBoard;
    flush?.();
    if (syncFullscreen) document.removeEventListener('fullscreenchange', syncFullscreen);
    detach?.();
    panel.remove();
  };
}
