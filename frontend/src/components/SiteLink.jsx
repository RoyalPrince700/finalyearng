import { Link, useLocation } from 'react-router-dom';

/**
 * Link that understands home-page section anchors ("/#faq").
 * When already on the home page it scrolls the section into view inside the
 * page's own scroll container; otherwise it routes to "/" with the hash so the
 * Home page can scroll on mount.
 */
export const scrollToHash = (hash) => {
  if (!hash) return false;
  const target = document.getElementById(hash.replace(/^#/, ''));
  if (!target) return false;
  target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return true;
};

const SiteLink = ({ to, onClick, children, rel = 'follow', ...rest }) => {
  const location = useLocation();
  const isHashLink = typeof to === 'string' && to.startsWith('/#');

  if (!isHashLink) {
    return (
      <Link to={to} onClick={onClick} {...rest} rel={rel}>
        {children}
      </Link>
    );
  }

  const hash = to.slice(1);

  const handleClick = (event) => {
    onClick?.(event);
    if (location.pathname === '/') {
      event.preventDefault();
      scrollToHash(hash);
      window.history.replaceState(null, '', hash);
    }
  };

  return (
    <Link to={{ pathname: '/', hash }} onClick={handleClick} {...rest} rel={rel}>
      {children}
    </Link>
  );
};

export default SiteLink;
