export function newBoard(
  title = 'Untitled board',
  scene = { elements: [], files: {}, appState: {} },
  favorite = false,
) {
  return {
    id: crypto.randomUUID(),
    title,
    scene,
    favorite,
    revision: 0,
    updated: Date.now(),
  };
}
export function createBoardStorage(courseId = 'cloudpath') {
  let database;
  function open() {
    database ??= new Promise((resolve, reject) => {
      const request = indexedDB.open(courseId + '-classroom', 1);
      request.onupgradeneeded = () =>
        request.result.createObjectStore('boards', { keyPath: 'id' });
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    }).catch((error) => {
      database = undefined;
      throw error;
    });
    return database;
  }
  async function transact(mode, run) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('boards', mode);
      let value;
      let failure;
      tx.oncomplete = () => resolve(value);
      tx.onabort = () =>
        reject(failure ?? tx.error ?? new Error('Storage transaction failed.'));
      run(
        tx.objectStore('boards'),
        (result) => {
          value = result;
        },
        (error) => {
          failure = error;
          tx.abort();
        },
      );
    });
  }
  function listBoards() {
    return transact('readonly', (store, done) => {
      const request = store.getAll();
      request.onsuccess = () => done(request.result);
    });
  }
  function getBoard(id) {
    return transact('readonly', (store, done) => {
      const request = store.get(id);
      request.onsuccess = () => done(request.result);
    });
  }
  function addBoards(boards) {
    return transact('readwrite', (store) =>
      boards.forEach((board) => store.add(board)),
    );
  }
  function changeBoard(id, revision, patch) {
    return transact('readwrite', (store, done, fail) => {
      const request = store.get(id);
      request.onsuccess = () => {
        const current = request.result;
        if (!current || current.revision !== revision) {
          const error = new Error(
            'This board changed or was removed in another tab.',
          );
          error.name = 'BoardConflict';
          fail(error);
          return;
        }
        if (patch === null) store.delete(id);
        else {
          const next = {
            ...current,
            ...patch,
            revision: revision + 1,
            updated: Date.now(),
          };
          store.put(next);
          done(next);
        }
      };
    });
  }
  const call = (payload) => window.frameElement.cloudRequest(payload);
  // Never replace a newer local edit while waiting for the network.
  function replace(old, next) {
    return transact('readwrite', (store, done) => {
      const req = store.get((old || next).id);
      req.onsuccess = () => {
        const row = req.result;
        if (
          row?.revision !== old?.revision ||
          row?.cloud !== old?.cloud ||
          row?.pending !== old?.pending
        )
          return;
        if (next) store.put(next);
        else store.delete(old.id);
        done(next);
      };
    });
  }
  async function push(board) {
    if (!board.pending) {
      board = await replace(board, { ...board, pending: crypto.randomUUID() });
      if (!board) return;
    }
    const result = await call({
      action: 'put',
      id: board.id,
      base: board.cloud ?? null,
      version: board.pending,
      board,
    });
    if (result.conflict)
      throw new Error(
        'Another device edited this board. Reopen Boards to recover both copies.',
      );
    if (result.tooLarge)
      throw new Error('Board exceeds 15 MB. Remove large images to sync.');
    if (!result.ok) throw new Error('Cloud storage unavailable.');
    return replace(board, { ...board, cloud: board.pending, pending: null });
  }
  async function sync() {
    const snapshot = await listBoards();
    const { items } = await call({ action: 'list' });
    if (!items) throw Error('Cloud storage unavailable.');
    const remote = new Map(items.map((row) => [row.id, row.version]));
    for (const board of snapshot) {
      const version = remote.get(board.id);
      if (version && version === board.pending) {
        await replace(board, { ...board, cloud: version, pending: null });
      } else if (!board.cloud || board.pending) {
        if (version !== board.cloud) {
          const copy = newBoard(
            board.title.slice(0, 480) + ' (recovered)',
            board.scene,
            board.favorite,
          );
          await addBoards([copy]);
          await push(copy);
          if (!version) await replace(board, null);
          else
            await replace(
              board,
              (await call({ action: 'get', id: board.id })).board,
            );
        } else await push(board);
      } else if (!version) await replace(board, null);
      else if (version !== board.cloud)
        await replace(
          board,
          (await call({ action: 'get', id: board.id })).board,
        );
      remote.delete(board.id);
    }
    for (const id of remote.keys()) {
      const { board } = await call({ action: 'get', id });
      if (board) await replace(null, board);
    }
  }
  return {
    sync,
    listBoards,
    getBoard,
    async addBoards(rows) {
      await addBoards(rows);
      for (const row of rows) await push(row).catch(() => null);
    },
    async changeBoard(id, revision, patch) {
      if (patch === null) {
        const row = await getBoard(id);
        if (row?.revision !== revision)
          throw Error('Reload the board before deleting.');
        const result = await call({
          action: 'delete',
          id,
          base: row.cloud || row.pending,
        });
        if (!result.ok)
          throw Error('Could not delete. Refresh boards and try again.');
        return changeBoard(id, revision, null);
      }
      const local = await changeBoard(id, revision, {
        ...patch,
        pending: crypto.randomUUID(),
      });
      try {
        return (await push(local)) || local;
      } catch (error) {
        return { ...local, warning: error.message };
      }
    },
  };
}

export const { listBoards, getBoard, addBoards, changeBoard } =
  createBoardStorage();
