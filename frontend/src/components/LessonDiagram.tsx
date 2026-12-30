import React, { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useThemeAndA11y } from '../context/ThemeAndA11yContext';
import type { Lesson } from '../types/domain';
import './lessonDiagram.css';

type Diagram = NonNullable<Lesson['diagram']>;
const drawings: Record<Diagram['steps'][number][0], string> = {
  file: 'M18 7h22l10 11v38H18z M39 7v13h11M24 29h19M24 36h12M24 43h16',
  phone:
    'M23 5h18q6 0 6 6v42q0 6-6 6H23q-6 0-6-6V11q0-6 6-6zM27 10h10M29 54h6M22 19h20M22 26h13M22 33h18M22 40h9',
  screen: 'M8 11h48v33H8zM26 44l-3 10h18l-3-10M8 38h48M17 20l6 5-6 5M29 30h10',
  box: 'M6 18l26-12 26 12v28L32 58 6 46zM6 18l26 12 26-12M32 30v28M18 12l27 12v11l5-3V22L24 10M12 41l13 6',
  gear: 'M27 6h10l2 7 6 3 7-2 5 9-5 5v8l5 5-5 9-7-2-6 3-2 7H27l-2-7-6-3-7 2-5-9 5-5v-8l-5-5 5-9 7 2 6-3z M43 32a11 11 0 1 0-22 0 11 11 0 1 0 22 0',
  db: 'M10 16c0-13 44-13 44 0s-44 13-44 0v32c0 13 44 13 44 0V16M10 32c0 13 44 13 44 0M17 29l3 1M17 45l3 1',
  route: 'M8 26h14v12H8zM42 7h14v14H42zM42 43h14v14H42zM22 32h10V14h10M32 32v18h10',
  check: 'M9 12h46v40H9zM9 20h46M21 35l8 8 14-16',
  book: 'M32 17Q21 7 6 12v38q14-5 26 5 12-10 26-5V12Q43 7 32 17v38M13 21l12 3M13 29l12 3M13 37l12 3M39 24l12-3M39 32l12-3',
  lock: 'M13 26h38v30H13zM20 26v-8a12 12 0 0 1 24 0v8M36 38a4 4 0 1 0-8 0 4 4 0 1 0 8 0M32 42v6',
  stop: 'M21 6h22l15 15v22L43 58H21L6 43V21zM22 22l20 20M42 22L22 42',
};
export function LessonDiagram({ diagram }: { diagram: Diagram }) {
  const { palette } = useThemeAndA11y();
  const [index, set] = useState(0);
  const { steps, title } = diagram;
  const style = Object.fromEntries(
    Object.entries(palette).map(([k, v]) => ['--diagram-' + k, v]),
  ) as React.CSSProperties;
  return (
    <figure className="lesson-map" style={style}>
      <figcaption>{title}</figcaption>
      <ol>
        {steps.map(([icon, name], i) => (
          <li key={i}>
            <button aria-pressed={i === index} onClick={() => set(i)}>
              <svg aria-hidden viewBox="0 0 64 64">
                <path
                  d={drawings[icon]}
                  fill="currentColor"
                  fillOpacity=".08"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fillRule="evenodd"
                />
              </svg>
              {i + 1}. {name}
            </button>
            {i + 1 < steps.length && <ArrowRight size={16} aria-hidden />}
          </li>
        ))}
      </ol>
      <div className="diagram-detail" aria-live="polite">
        <strong>
          {index + 1} de {steps.length} · {steps[index][1]}
        </strong>
        <p>{steps[index][2]}</p>
      </div>
      <div className="diagram-controls">
        <button disabled={!index} onClick={() => set(index - 1)}>
          <ArrowLeft size={15} />
          Voltar
        </button>
        <button onClick={() => set((index + 1) % steps.length)}>
          {index === steps.length - 1 ? 'Recomeçar' : 'Próxima etapa'}
          <ArrowRight size={15} />
        </button>
      </div>
    </figure>
  );
}
