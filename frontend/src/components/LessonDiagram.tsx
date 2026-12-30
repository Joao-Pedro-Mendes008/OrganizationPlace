import React, { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useThemeAndA11y } from '../context/ThemeAndA11yContext';
import type { Lesson } from '../types/domain';
import './lessonDiagram.css';

type Diagram = NonNullable<Lesson['diagram']>;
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
      <div className="diagram-stage">
        <svg viewBox="0 0 360 160" role="img" aria-label={title}>
          <desc>{steps.map(([, name, detail]) => name + '. ' + detail).join(' ')}</desc>
          {steps.map(([marks], i) => (
            <g key={i} className={index === i ? 'current' : undefined}>
              {marks.map((mark, k) =>
                'd' in mark ? (
                  <path
                    key={k}
                    d={mark.d}
                    stroke="currentColor"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ) : (
                  <text
                    key={k}
                    x={mark.x}
                    y={mark.y}
                    dominantBaseline="central"
                    textAnchor="middle"
                    fill="currentColor"
                  >
                    {mark.label}
                  </text>
                ),
              )}
            </g>
          ))}
        </svg>
        <ol>
          {steps.map(([, name], i) => (
            <li key={i}>
              <button aria-pressed={i === index} onClick={() => set(i)}>
                <span>{i + 1}</span>
                {name}
              </button>
            </li>
          ))}
        </ol>
      </div>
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
