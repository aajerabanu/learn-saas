import { midnight } from '../festival';
import { cookies } from 'next/headers';
import { signedIn } from '../session';
import { notFound, redirect } from 'next/navigation';
import Workspace from '../workspace';
import { navigation, publicPages, adminPages } from '../model';

export default async function Page({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  let accountId = '';
  const dayEnd = midnight();
  let startStory = false;
  const { slug = [] } = await params;
  const page = slug.join('/') || 'dashboard';
  if (slug.length === 1 && page === 'dashboard') redirect('/');
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL &&
    ['register', 'forgot-password', 'reset-password'].includes(page)
  )
    redirect('/login');
  if (page === 'assistant') redirect('/ai-assistant');
  if (
    !/^learning\/clf-c02\/day\/([1-9]|[1-5]\d|60)$/.test(page) &&
    ![
      'certifications/clf-c02',
      'certifications/clf-c02/plan',
      ...navigation.map((item) => item.id),
      ...publicPages,
      ...adminPages,
    ].includes(page)
  )
    notFound();
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    const jar = await cookies();
    const id = jar.get('cp_demo')?.value || '';
    const authenticated = signedIn(id, jar.get('cp_login')?.value);
    if (page === 'welcome') redirect(authenticated ? '/' : '/login');
    if (page === 'login' && authenticated) redirect('/');
    if (page !== 'login') {
      if (!authenticated) redirect('/login');
      accountId = id;
      startStory = jar.get('english_' + accountId)?.value !== String(dayEnd);
      // Bookmarked lessons must follow the same first-visit flow as the dashboard.
      if (startStory && page !== 'dashboard') redirect('/');
    }
  }
  return (
    <Workspace
      dayEnd={dayEnd} startStory={startStory}
      initialDay={Math.floor(Date.now() / 86400000)}
      accountId={accountId}
      mongo={!!process.env.MONGODB_URI}
      key={accountId + page + dayEnd}
      page={page}
    />
  );
}
