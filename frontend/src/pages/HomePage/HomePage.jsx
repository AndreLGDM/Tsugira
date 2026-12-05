import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import FraseDestaque from '../../components/FraseDestaque/FraseDestaque';
import LinkComoBotao from '../../components/LinkComoBotao/LinkComoBotao';
import Marca from '../../components/Marca/Marca';
import Toast from '../../components/Toast/Toast';
import { useSessao } from '../../SessaoProvider';
import styles from './HomePage.module.css';

// Cacos de uma peça quebrada e os fios de ouro que os unem (Kintsugi). Decoração: o SVG some do leitor de tela.
const CACOS = [
  { pontos: '95,70 190,25 300,45 250,115 205,175 150,125', cor: 'var(--caco-1)', dx: '-40px', dy: '-30px', rot: '-8deg' },
  { pontos: '300,45 345,120 350,215 278,190 205,175 250,115', cor: 'var(--caco-2)', dx: '45px', dy: '-25px', rot: '7deg' },
  { pontos: '350,215 300,300 225,335 215,255 205,175 278,190', cor: 'var(--caco-3)', dx: '50px', dy: '40px', rot: '9deg' },
  { pontos: '225,335 120,320 55,250 135,215 205,175 215,255', cor: 'var(--caco-4)', dx: '-20px', dy: '50px', rot: '-7deg' },
  { pontos: '55,250 45,150 95,70 150,125 205,175 135,215', cor: 'var(--caco-5)', dx: '-50px', dy: '15px', rot: '8deg' },
];

export default function HomePage() {
  // RF-04 / CA-5, RNF-10 / CA-15: depois de "Sair", a mensagem chega pelo estado da navegação e vai num Toast, que não leva o foco.
  // Fechado o aviso, guardo o `key` desta localização: uma nova chegada (sair de novo) o mostra outra vez.
  const { key, state } = useLocation();
  const [fechada, setFechada] = useState(null);
  // RNF-10 / CA-15: logada, a mensagem de uma saída antiga (entrada do histórico) não vale; só aparece quando a sessão já terminou
  const sessao = useSessao(); // null fora do SessaoProvider (testes da página)
  const mensagem = fechada === key || sessao?.carregando || sessao?.usuario ? undefined : state?.mensagem;
  const fechar = () => {
    setFechada(key);
  };

  return (
    <div>
      <title>Tsugira — A reconstrução de uma sociedade mais justa.</title>
      <section className={styles.hero}>
        <div className={styles.texto}>
          <div className={styles.marca}>
            <Marca />
          </div>
          <h1 tabIndex="-1">
            Oportunidades gratuitas para recomeçar
          </h1>
          <p className={styles.apoio}>
            Documentação, orientação jurídica, cursos, inclusão digital e renda em um só lugar, publicados por organizações verificadas.
          </p>
          <div className={styles.acoes}>
            {/* RF-17 / CA-4: a ação principal da página, antes do atalho */}
            <LinkComoBotao to="/oportunidades">Buscar oportunidades</LinkComoBotao>
            {/* RF-17 / CA-2: a busca com o público MULHERES já aplicado */}
            <Link to="/oportunidades?publicoPrioritario=MULHERES" className={styles.atalho}>
              Oportunidades para mulheres
            </Link>
            {/* RF-30 / CA-4 */}
            <Link to="/como-funciona" className={styles.atalho}>
              Como funciona
            </Link>
          </div>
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
      <Toast aoFechar={fechar}>{mensagem}</Toast>
    </div>
  );
}
