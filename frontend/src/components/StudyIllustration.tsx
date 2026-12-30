import React from 'react';

// A landscape unfolding from the pages of a book.
export function StudyIllustration() {
  return (
    <svg viewBox="0 0 280 200" width="252" height="180" aria-hidden="true"
      style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
      <circle cx="166" cy="76" r="53" fill="#f09a69"/>
      <g fill="none" stroke="#573e34" strokeWidth="1.6" strokeLinecap="round">
        <path d="M48 65h62m-36-7h54m55 14h69m-45 7h32M77 38q8-3 13 5 2-9 11-10m9-13q5-2 9 3 2-6 7-7"/>
      </g>
      <path fill="#53796e" d="M28 116 82 76l26 15 35-29 42 41 26-20 40 33-111 32z"/>
      <path fill="#f9e8c7" d="m111 89 32-27 23 23-21-12 4 9-11-7z"/>
      <path fill="#203e39" d="M25 113q53-38 118 11 46-40 114-19v37H25z"/>
      <g fill="#203e39">
        {[48,59,73,191,210,219,235].map((x,i) => (
          <path key={x} transform={`translate(${x} ${i%2 ? 79 : 90})`} d="M0 0l-5 14h3l-6 12h5l-7 13h20L3 26h5L2 14h3z"/>
        ))}
      </g>
      <g stroke="#263932" strokeWidth="2" strokeLinejoin="round">
        <path fill="#bc562e" d="M17 117q57-8 123 22 67-30 123-22v45q-70-5-123 26-54-31-123-26z"/>
        <path fill="#fff3d9" d="M24 104q60-5 116 30 54-35 116-30v51q-61-5-116 27-55-32-116-27z"/>
        {[0,6,12,18,24,30].map(y => <path key={y} transform={`translate(0 ${y})`} fill="none" strokeWidth="1" d="M25 119q63-3 115 29 51-32 115-29"/>)}
        <path fill="#fff3d9" d="M33 94q61 1 107 40 43-39 107-40v19q-59 0-107 30-48-30-107-30z"/>
        <path d="M140 134v48"/>
      </g>
      <path fill="#c44d27" d="m190 123 16-5v52l-8-4-8 10z"/>
    </svg>
  );
}
