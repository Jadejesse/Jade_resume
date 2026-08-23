import { useEffect } from 'react';

// Loads the Resume's consolidated global stylesheet only while that route is
// mounted. Removing it on unmount prevents legacy body/section rules leaking.
export function usePageStyle(href) {
  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = `${import.meta.env.BASE_URL}${href}`;
    link.dataset.pageStyle = href;
    document.head.appendChild(link);
    return () => link.remove();
  }, [href]);
}
