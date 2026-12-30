import React from 'react';

// Decorative artwork for the next lesson. All text and controls live outside the SVG.
export function StudyIllustration({ accent }: { accent: string }) {
  return (
    <svg viewBox="0 0 252 180" width="225" height="162" aria-hidden="true"
      style={{ position: 'absolute', right: 0, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
      <defs>
        <pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="0.9" fill={accent} opacity=".28" />
        </pattern>
      </defs>
      <rect width="252" height="180" fill="url(#dots)" />
      <g strokeLinejoin="round" strokeLinecap="round" strokeWidth="1.6" stroke="#efaa7e">
        {[42, 21, 0].map(offset => (
          <g key={offset} transform={`translate(0 ${offset})`}>
            <path d="M48 69 129 31 204 68 204 79 123 118 48 81Z" fill="#4e2d24"/>
            <path d="M48 69 123 106 204 68 129 31Z" fill={offset ? '#783c29' : '#b85a32'}/>
            <path d="M123 106V118L204 79V68Z" fill="#ffe4bf"/>
            <path d="M126 111 201 76" stroke="#b77f56" strokeWidth="1"/>
            <path d="m58 80 12 6" />
          </g>
        ))}
        <path d="M146 97v21l7-8 7 1V90Z" fill="#f8ba55" stroke="#f8ba55" />
        <path d="M65 61 140 98" fill="none" stroke="#ffe4bf" />
        <path d="m119 55-22 4 7 11m44-3 7 11-22 4m-2-25-11 24" stroke="#fff8ea" strokeWidth="3.5" fill="none"/>
        <path stroke={accent} d="M48 39v10m-5-5h10m150 64v16m-8-8h16m-38-88v10m-5-5h10"/>
      </g>
    </svg>
  );
}
