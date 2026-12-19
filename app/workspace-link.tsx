'use client';

import Link from 'next/link';
import type { ComponentProps } from 'react';
import { navigation } from './model';

// Only switch views that share the signed-in learner's data and permissions.
const views = new Set(navigation.map(({ id }) => id));
function learnerView(pathname: string) {
  const page = pathname.slice(1) || 'dashboard';
  return (
    (views.has(page) && page !== 'admin') ||
    page === 'certifications/clf-c02/plan' ||
    /^learning\/clf-c02\/day\/([1-9]|[1-5]\d|60)$/.test(page)
  );
}

export function navigateView(href: string) {
  const url = new URL(href, location.href);
  if (
    url.origin !== location.origin ||
    url.hash ||
    !learnerView(location.pathname) ||
    !learnerView(url.pathname)
  )
    return false;
  if (url.href !== location.href) window.history.pushState(null, '', url.href);
  window.scrollTo({ top: 0, behavior: 'instant' });
  return true;
}

export default function WorkspaceLink(props: ComponentProps<typeof Link>) {
  return (
    <Link
      prefetch={false}
      {...props}
      onNavigate={
        props.onNavigate ??
        ((event) => {
          if (
            !props.replace &&
            typeof props.href === 'string' &&
            navigateView(props.href)
          )
            event.preventDefault();
        })
      }
    />
  );
}
