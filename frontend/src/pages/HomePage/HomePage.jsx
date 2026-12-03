import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import Alert from '../../components/Alert/Alert';
import FraseDestaque from '../../components/FraseDestaque/FraseDestaque';
import Marca from '../../components/Marca/Marca';
import styles from './HomePage.module.css';

// Cacos de uma peça quebrada e os fios de ouro que os unem (Kintsugi). Decoração: o SVG some do leitor de tela.
const CACOS = [
  { pontos: '95,70 190,25 300,45 250,115 205,175 150,125', cor: 'var(--caco-1)', dx: '-40px', dy: '-30px', rot: '-8deg' },
  { pontos: '300,45 345,120 350,215 278,190 205,175 250,115', cor: 'var(--caco-2)', dx: '45px', dy: '-25px', rot: '7deg' },
  { pontos: '350,215 300,300 225,335 215,255 205,175 278,190', cor: 'var(--caco-3)', dx: '50px', dy: '40px', rot: '9deg' },
  { pontos: '225,335 120,320 55,250 135,215 205,175 215,255', cor: 'var(--caco-4)', dx: '-20px', dy: '50px', rot: '-7deg' },
  { pontos: '55,250 45,150 95,70 150,125 205,175 135,215', cor: 'var(--caco-5)', dx: '-50px', dy: '15px', rot: '8deg' },
];

// Só a casca da fatia 1: a busca de oportunidades entra nas fatias seguintes.
export default function HomePage() {
  // RF-04 / CA-5: depois de "Sair", a Navbar traz a mensagem pelo estado da navegação; ela é anunciada e recebe o foco.
  const mensagem = useLocation().state?.mensagem;
  const aviso = useRef(null);
  useEffect(() => {
    aviso.current?.focus();
  }, [mensagem]);

  return (
    <div>
      <title>Tsugira — A reconstrução de uma sociedade mais justa.</title>
      {mensagem && (
        <div className={styles.aviso}>
          <Alert tipo="sucesso" ref={aviso}>
            {mensagem}
          </Alert>
        </div>
      )}
      <section className={styles.hero}>
        <div className={styles.texto}>
          <div className={styles.marca}>
            <Marca />
          </div>
          <h1>Oportunidades gratuitas para recomeçar</h1>
          <p className={styles.apoio}>
            Documentação, orientação jurídica, cursos, inclusão digital e renda em um só lugar, publicados por organizações verificadas.
          </p>
        </div>
        <svg className={styles.cacos} viewBox="0 0 400 360" aria-hidden="true" focusable="false">
          <g className={styles.respira}>
            {CACOS.map((caco, i) => (
              <polygon
                key={caco.pontos}
                points={caco.pontos}
                pathLength="1"
                className={styles.caco}
                style={{ fill: caco.cor, '--dx': caco.dx, '--dy': caco.dy, '--rot': caco.rot, '--atraso': `${i * 0.12}s` }}
              />
            ))}
          </g>
        </svg>
      </section>
      <section className={styles.destaque}>
        <FraseDestaque />
      </section>
    </div>
  );
}
