import type { Entry } from '../app/catalog';
export function seed(owner: string): Pick<Entry, 'id' | 'kind' | 'data'>[];
