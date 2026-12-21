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
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL &&
    (!publicPages.includes(page) || page === 'onboarding')
  ) {
    const jar = await cookies();
    accountId = jar.get('cp_demo')?.value || '';
    startStory = page === 'dashboard' && jar.get('english_' + accountId)?.value !== String(dayEnd);
    if (!signedIn(jar.get('cp_demo')?.value, jar.get('cp_login')?.value))
      redirect('/login');
  }
  return (
    <Workspace
      dayEnd={dayEnd} startStory={startStory}
      initialDay={Math.floor(Date.now() / 86400000)}
      accountId={accountId}
      mongo={!!process.env.MONGODB_URI}
      key={accountId + page}
      page={page}
    />
  );
}
