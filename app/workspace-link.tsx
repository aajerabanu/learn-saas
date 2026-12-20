'use client';

import Link from 'next/link';
import type { ComponentProps } from 'react';
import { navigation, adminPages } from './model';

// Keep the signed-in shell mounted. The server still authorizes every data request.
const views = new Set([...navigation.map(({ id }) => id), ...adminPages]);
function workspaceView(pathname: string) {
  const page = pathname.slice(1) || 'dashboard';
  return (
    views.has(page) ||
    page === 'certifications/clf-c02/plan' ||
    /^learning\/clf-c02\/day\/([1-9]|[1-5]\d|60)$/.test(page)
  );
}

export function navigateView(href: string) {
  const url = new URL(href, location.href);
  if (
    url.origin !== location.origin ||
    url.hash ||
    !workspaceView(location.pathname) ||
    !workspaceView(url.pathname)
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
