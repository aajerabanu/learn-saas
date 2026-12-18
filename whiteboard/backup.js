import { newBoard } from './storage.js';

export const backupLimit = 32 * 1024 * 1024;
const kinds = new Set(['rectangle', 'diamond', 'ellipse', 'arrow', 'line', 'freedraw',
  'text', 'image', 'frame', 'group', 'selection']);

export function cleanScene(elements, appState, files) {
  return { elements, files, appState: { viewBackgroundColor: appState.viewBackgroundColor } };
}

export function parseBackup(text, courseId = 'cloudpath') {
  if (new Blob([text]).size > backupLimit) throw new Error('Backup exceeds 32 MB.');
  const data = JSON.parse(text);
  if (data?.type !== courseId + '-classroom' || data.version !== 1 ||
      !Array.isArray(data.boards) || data.boards.length > 500) throw new Error('Unrecognized Classroom backup.');
  return data.boards.map(board => {
    const { elements, files, appState } = board?.scene ?? {};
    if (typeof board?.title !== 'string' || !board.title.trim() || board.title.length > 120 ||
        !Array.isArray(elements) || elements.length > 4000 || !files || typeof files !== 'object' || Array.isArray(files) ||
        elements.some(element => !element || !kinds.has(element.type) || typeof element.id !== 'string' ||
          element.link || !['x', 'y', 'width', 'height'].every(key => Number.isFinite(element[key])))) {
      throw new Error('A board contains unsupported drawing data.');
    }
    for (const [id, file] of Object.entries(files)) {
      if (file?.id !== id || typeof file.dataURL !== 'string' ||
          !/^data:image\/(png|jpeg|webp|gif);base64,[a-z0-9+/=]+$/i.test(file.dataURL)) {
        throw new Error('Only embedded PNG, JPEG, WebP and GIF images are supported.');
      }
    }
    const color = appState?.viewBackgroundColor;
    return newBoard(board.title, cleanScene(elements, {
      viewBackgroundColor: /^#[\da-f]{3,8}$/i.test(color ?? '') ? color : undefined,
    }, files), board.favorite === true);
  });
}

export function downloadBackup(boards, courseId = 'cloudpath') {
  const blob = new Blob([JSON.stringify({ type: courseId + '-classroom', version: 1, boards })],
    { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = courseId + '-classroom-backup.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
