import { useEffect, useState } from 'react';

export function SkipLinks() {
  const [isVisible, setIsVisible] = useState(false);

  const links = [
    { href: '#main-content', label: 'Skip to main content' },
    { href: '#tests', label: 'Skip to tests' },
    { href: '#leaderboard', label: 'Skip to leaderboard' }
  ];

  useEffect(() => {
    const handleFocus = (e: FocusEvent) => {
      if ((e.target as HTMLElement).classList.contains('skip-link')) {
        setIsVisible(true);
      }
    };

    const handleBlur = (e: FocusEvent) => {
      if ((e.target as HTMLElement).classList.contains('skip-link')) {
        setIsVisible(false);
      }
    };

    document.addEventListener('focusin', handleFocus);
    document.addEventListener('focusout', handleBlur);

    return () => {
      document.removeEventListener('focusin', handleFocus);
      document.removeEventListener('focusout', handleBlur);
    };
  }, []);

  return (
    <div
      className="skip-links-container"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        zIndex: 9999,
        pointerEvents: 'none'
      }}
    >
      {links.map(({ href, label }) => (
        <a
          key={href}
          href={href}
          className="skip-link"
          style={{
            position: 'absolute',
            top: isVisible ? '8px' : '-100px',
            left: '8px',
            padding: '12px 24px',
            backgroundColor: '#0a171a',
            color: '#efffa5',
            textDecoration: 'none',
            fontWeight: 600,
            fontSize: '16px',
            border: '2px solid #00a8c2',
            borderRadius: '4px',
            transition: 'top 0.2s ease',
            pointerEvents: 'auto',
            outline: 'none',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.3)'
          }}
          onFocus={(e) => {
            e.currentTarget.style.outline = '3px solid #efffa5';
            e.currentTarget.style.outlineOffset = '2px';
          }}
          onBlur={(e) => {
            e.currentTarget.style.outline = 'none';
          }}
        >
          {label}
        </a>
      ))}
    </div>
  );
}
