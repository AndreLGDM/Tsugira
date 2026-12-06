import { useState } from 'react';
import { useNavigate } from 'react-router';
import Button from '../../components/Button/Button';
import { useSessao } from '../../SessaoProvider';
import usuarioService from '../../services/usuarioService';
import JanelaDeExclusao from './JanelaDeExclusao';
import styles from './MeusDadosPage.module.css';

// RF-05 / CA-11, RF-27: a exclusão fica separada, no fim da página. O ADMIN não a vê (a API também o barra, RS-10).
export default function SecaoDeExclusao({ usuario }) {
  const [aberta, setAberta] = useState(false);
  const navigate = useNavigate();
  const { esquecer } = useSessao();

  // RF-27 / CA-1, RNF-10 / CA-15: com o 204 vai à página inicial, onde o Toast diz que a conta foi excluída; `saiu` passa pelo aviso de saída.
  // Primeiro a navegação, depois a tela esquece a pessoa: a rota protegida não chega a mandá-la ao login (como no sair()).
  async function excluir(senhaAtual) {
    await usuarioService.excluirConta({ senhaAtual });
    await navigate('/', { flushSync: true, state: { mensagem: 'Sua conta foi excluída.', focarTitulo: true, saiu: true } });
    esquecer();
  }

  return (
    <section aria-labelledby="excluir-conta" className={styles.exclusao}>
      <h2 id="excluir-conta" tabIndex="-1">Excluir conta</h2>
      <p>Excluir a conta apaga os seus dados do Tsugira. Esta ação não pode ser desfeita.</p>
      <Button variant="danger" onClick={() => setAberta(true)}>
        Excluir minha conta
      </Button>
      {aberta && <JanelaDeExclusao usuario={usuario} aoExcluir={excluir} aoFechar={() => setAberta(false)} />}
    </section>
  );
}
