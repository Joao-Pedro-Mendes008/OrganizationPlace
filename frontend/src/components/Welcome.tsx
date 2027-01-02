import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Braces,
  ChartNoAxesCombined,
  ChevronDown,
  Columns3,
  MessagesSquare,
  Palette,
  Search,
  Settings2,
} from 'lucide-react';

export function Brand() {
  return (
    <a className="op-brand" href="/">
      <img src="/mark.svg" width="32" height="32" alt="" />
      OrganizationPlace
    </a>
  );
}
export function Loading({ message }: { message: string }) {
  return (
    <main className="op-load" role="status">
      <div aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <strong>{message}…</strong>
    </main>
  );
}

export function Books() {
  return (
    <svg className="op-books" aria-hidden viewBox="0 0 520 430" fill="none">
      <defs>
        <pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1" fill="var(--op-muted)" opacity=".45" />
        </pattern>
        <linearGradient id="paper">
          <stop stopColor="#a6997c" />
          <stop offset=".4" stopColor="#ffefd3" />
          <stop offset="1" stopColor="#d7c8ad" />
        </linearGradient>
      </defs>
      <rect x="12" y="12" width="496" height="406" fill="url(#dots)" />
      <ellipse cx="262" cy="348" rx="198" ry="44" fill="#000" opacity=".16" />
      {[
        [80, 208, '#639d91', 'Git & GitHub', '01'],
        [57, 151, '#d0ab66', 'Bancos de dados', '02'],
        [88, 95, '#829cca', 'JavaScript / TS', '03'],
        [64, 40, '#94bda0', 'Python', '04'],
        [77, -16, '#f6a477', 'Java', '05'],
      ].map(([x, y, color, name, no], index) => (
        <g
          key={name}
          className="op-volume"
          style={{ animationDelay: 80 + index * 95 + 'ms' }}
          transform={'translate(' + x + ' ' + y + ')'}
          stroke="#22271f"
          strokeWidth="2"
          strokeLinejoin="round"
        >
          <path d="M12 115L166 50 375 97 375 144 216 212 10 164Q-6 150 12 115" fill={String(color)} />
          <path d="M217 163L372 99V139L217 206Q206 187 217 163" fill="url(#paper)" />
          <path
            d="M230 167L368 108M215 180L334 130M244 187L368 135M274 167L364 129"
            stroke="#7b704d"
            opacity=".45"
            strokeWidth="1"
          />
          <path
            d="M11 115L166 48 375 94V101L218 169Q201 187 218 212L11 164Q-5 147 11 115"
            fill={String(color)}
          />
          <path d="M11 115L218 162L375 94M218 162V169" />
          <path
            d="M9 120L210 166Q198 187 212 207L9 160Q0 146 9 120"
            fill="#000"
            opacity=".11"
            stroke="none"
          />
          <g transform="matrix(1 .228 0 1 0 115)" fill="#181d19" stroke="none">
            <path d="M22 1V47M26 1V47M168 1V47" stroke="#242821" strokeWidth="1.2" />
            <text x="38" y="29" fontSize="13" fontWeight="700">
              {name}
            </text>
            <text x="177" y="29" fontFamily="monospace" fontSize="13">
              {no}
            </text>
          </g>
          {name === 'Java' && (
            <>
              <path d="M38 112L168 57 346 97 216 152Z" strokeWidth="1.2" />
              <g transform="matrix(1 .225 -1 .43 190 102)" strokeWidth="6" strokeLinecap="round">
                <path d="M-23 -22L-50 0 -23 22M23 -22L50 0 23 22M6 -30L-6 30" />
              </g>
              <path d="M274 152l27 -12 34 18v40l-14 -7 -13 18v-39z" fill="#307969" />
            </>
          )}
        </g>
      ))}
    </svg>
  );
}
const features = [
  [
    BookOpen,
    'Aulas guiadas',
    'Siga os módulos no seu ritmo. Abra a explicação de cada exemplo para entender a sintaxe e a saída do código.',
  ],
  [
    Braces,
    'Prática e desafios',
    'Resolva exercícios, consulte dicas e compare a resposta com a solução comentada. Em Java, construa uma API e conecte uma interface em React Native.',
  ],
  [
    Search,
    'Busca nas aulas',
    'Encontre uma função pelo nome ou procure um trecho de código e vá direto à aula correspondente.',
  ],
  [
    ChartNoAxesCombined,
    'Progresso',
    'Acompanhe a atividade da semana, as aulas concluídas e os pontos de experiência que faltam para subir de nível.',
  ],
  [
    MessagesSquare,
    'Conversas',
    'Convide colegas pelo código de perfil e troque mensagens com criptografia de ponta a ponta e tradução.',
  ],
  [
    Columns3,
    'Projetos em equipe',
    'Monte quadros de tarefas, defina prazos e convide colegas para acompanhar o andamento do projeto.',
  ],
  [
    Palette,
    'Seu perfil',
    'Escolha uma foto e uma nametag. Use seus EXP para resgatar molduras, capas, títulos e insígnias.',
  ],
  [
    Settings2,
    'Leitura e segurança',
    'Ajuste o tema, o contraste e o tamanho do texto. Proteja sua conta com a verificação em duas etapas.',
  ],
] as const;
export function Landing() {
  const wrapper = React.useRef<HTMLDivElement>(null);
  React.useLayoutEffect(() => {
    const page = wrapper.current;
    const scroller = page?.closest('.welcome');
    if (!page || !scroller) return;

    const elements = Array.from(page.querySelectorAll<HTMLElement>('.op-section-title, .op-features article'));
    let frame = 0;
    let ranges: { element: HTMLElement; start: number; distance: number }[] = [];
    const update = () => {
      frame = 0;
      const top = scroller.scrollTop;
      page.classList.toggle('op-scrolled', top > 24);
      page.classList.toggle('op-at-end', scroller.scrollHeight - scroller.clientHeight - top <= 2);
      for (const { element, start, distance } of ranges) {
        const t = Math.max(0, Math.min(1, (top - start) / distance));
        const progress = t * t * (3 - 2 * t);
        element.style.setProperty('--op-progress', String(progress));
      }
    };
    const measure = () => {
      const height = scroller.clientHeight;
      const end = scroller.scrollHeight - height;
      // On short screens the top edge can cut through a paragraph. Align the
      // return cue with the next row of icons, leaving the copy unobstructed.
      const nextRow = elements.slice(1).find(el => el.offsetTop >= end + 12);
      const cueTop = elements[0].offsetTop - end < 60 && nextRow ? nextRow.offsetTop - end - 12 : 12;
      page.style.setProperty('--op-return-top', cueTop + 'px');
      // Layout offsets ignore the animated translation. Stagger columns by scroll distance.
      ranges = elements.map(element => {
        const stagger = Math.min(128, height * .16) * element.offsetLeft / page.clientWidth;
        const start = element.offsetTop - height + stagger;
        const distance = Math.max(1, Math.min(height * .42, 320, end - start));
        return { element, start, distance };
      });
      cancelAnimationFrame(frame);
      update();
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    if (location.hash === '#recursos') page.querySelector('#recursos')?.scrollIntoView({ behavior: 'instant' });
    measure();
    const resize = new ResizeObserver(measure);
    [page, scroller, ...elements].forEach(el => resize.observe(el));
    scroller.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      scroller.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <div className="op-wrap" ref={wrapper}>
      <header id="inicio" tabIndex={-1}>
        <Brand />
        <nav aria-label="Navegação principal">
          <a href="#recursos">Recursos</a>
          <a href="/login">Entrar</a>
          <a className="op-action" href="/cadastro">
            Criar conta
          </a>
        </nav>
      </header>
      <main id="main-study-content" tabIndex={-1}>
        <div className="op-opening">
          <section className="op-hero">
            <div>
              <small>5 trilhas &nbsp; / &nbsp; 86 aulas</small>
              <h1>
                Aprenda a programar. <em>Crie em equipe.</em>
              </h1>
              <p>
                Do primeiro programa ao projeto em grupo, estude com exemplos explicados, pratique com desafios
                e organize as entregas com seus colegas.
              </p>
              <nav aria-label="Acesso à plataforma">
                <a className="op-action" href="/cadastro">
                  Criar minha conta <ArrowRight size={18} />
                </a>
                <a href="/login">Já tenho conta</a>
              </nav>
            </div>
            <Books />
          </section>
          <a className="op-scroll-cue" href="#recursos" aria-label="Ver como você vai estudar">
            <ChevronDown size={30} strokeWidth={1.8} aria-hidden />
          </a>
        </div>
        <section id="recursos" tabIndex={-1} aria-labelledby="op-study-title">
          <div className="op-section-title">
            <small>Dentro do OrganizationPlace</small>
            <h2 id="op-study-title">Como você vai estudar</h2>
          </div>
          <div className="op-features">
            {features.map(([Icon, title, description]) => (
              <article key={title}>
                <Icon size={24} />
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
      <footer>
        <Brand />
        <a href="/login">Entrar na plataforma →</a>
      </footer>
      <a className="op-scroll-cue op-scroll-up" href="#inicio" aria-label="Voltar ao início">
        <ChevronDown size={30} strokeWidth={1.8} aria-hidden />
      </a>
    </div>
  );
}
