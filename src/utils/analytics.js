export const GA_MEASUREMENT_ID = 'G-M00B2FRGGG';

function isLocalhost() {
  if (typeof window === 'undefined') return false;
  const { hostname } = window.location;
  return hostname === 'localhost' || hostname === '127.0.0.1';
}

function sendGtagEvent(eventName, params = {}) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') {
    return;
  }
  const payload = isLocalhost() ? { ...params, debug_mode: true } : params;
  window.gtag('event', eventName, payload);
}

export function trackPageView(pathname, search = '') {
  if (typeof window === 'undefined') return;
  const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
  const fullPath = `${base}${pathname}${search}` || '/';
  sendGtagEvent('page_view', {
    page_path: fullPath,
    page_location: window.location.href,
    page_title: document.title,
  });
}

export function trackCaseStudyRating({ slug, title, stars, previousRating = 0 }) {
  sendGtagEvent('case_study_rated', {
    case_study_slug: slug,
    case_study_title: title,
    star_rating: stars,
    value: stars,
    is_update: previousRating > 0,
    previous_rating: previousRating,
  });
}
