import type { Entry } from '../app/catalog';
export function enrich<T extends Pick<Entry, 'id' | 'data' | 'kind'>>(
  rows: T[],
  owner: string,
  examId?: string,
): T[];
