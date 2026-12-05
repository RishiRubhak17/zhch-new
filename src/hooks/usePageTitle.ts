import { useEffect } from 'react';
import { EVENT_NAME } from '@/src/config';

export function usePageTitle(pageTitle?: string) {
  useEffect(() => {
    document.title = pageTitle
      ? `${pageTitle} — ${EVENT_NAME}`
      : `${EVENT_NAME} — Official Website`;
  }, [pageTitle]);
}
