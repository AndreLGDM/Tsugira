import { useState } from 'react';
import { completarLink, validarLink } from './link';

// RS-21, ADR-034, RNF-10 / CA-13: o comportamento do campo do link nas telas que o têm (cadastro e perfil da organização).
// `link` e `setLink` são o valor e o gravador do campo; `setErros` grava a mensagem em erros.link.
// Depois de o campo ser conferido (ao sair com texto, ou no envio), a mensagem acompanha cada mudança, sem mexer no texto digitado.
export default function useCampoDeLink(link, setLink, setErros) {
  const [conferido, setConferido] = useState(false);
  // `manter`: ao sair do campo, a mensagem que já está lá (a do servidor, RS-17) não se apaga; só se acrescenta erro
  const gravar = (valor, manter) =>
    setErros((atuais) => ({ ...atuais, link: validarLink(completarLink(valor)) ?? (manter ? atuais.link : undefined) }));

  return {
    // chamado a cada mudança do campo, com o texto novo
    aoAlterar: (valor) => conferido && gravar(valor),
    // ao sair do campo: o endereço sem protocolo ganha https://; o recusado fica como foi digitado, com a mensagem
    aoSair: () => {
      if (!link) return;
      setConferido(true);
      setLink(completarLink(link));
      gravar(link, true);
    },
    // no envio, a pessoa pode não ter saído do campo: confere de novo (a mensagem e o foco são da página)
    aoEnviar: () => setConferido(true),
  };
}
