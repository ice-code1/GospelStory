// src/lib/NavigationTracker.jsx
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { supabase } from '@/api/base44Client'; // your supabase client
import { pagesConfig } from '@/pages.config';

export default function NavigationTracker() {
  const location = useLocation();
  const { user } = useAuth(); // get the current user
  const { Pages, mainPage } = pagesConfig;
  const mainPageKey = mainPage ?? Object.keys(Pages)[0];

  useEffect(() => {
    if (!user) return; // only log if user is signed in

    // Determine the page name from pathname
    const pathname = location.pathname;
    let pageName;

    if (pathname === '/' || pathname === '') {
      pageName = mainPageKey;
    } else {
      const pathSegment = pathname.replace(/^\//, '').split('/')[0];
      const matchedKey = Object.keys(Pages).find(
        key => key.toLowerCase() === pathSegment.toLowerCase()
      );
      pageName = matchedKey || null;
    }

    if (!pageName) return;

    // Log page view to Supabase
    const logPageView = async () => {
      const { error } = await supabase.from('page_views').insert({
        user_id: user.id,
        page_name: pageName,
        path: pathname,
      });

      if (error) {
        console.error('Failed to log page view:', error.message);
      }
    };

    logPageView();
  }, [location, user, Pages, mainPageKey]);

  return null;
}
