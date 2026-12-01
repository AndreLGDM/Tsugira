# ADR-004 — "Mapa" é um catálogo pesquisável, sem mapa geográfico

**Situação:** proposta na Fase 1 (2026-12-01); aguarda a aprovação do usuário no portão da fase.

**Contexto.** A proposta descreve o Ponte como "um mapa único de oportunidades gratuitas" em que a
pessoa "busca por cidade, categoria e público prioritário". O edital não pede cartografia.

**Decisão.** "Mapa" tem sentido figurado. O sistema é uma lista pesquisável com filtros de cidade,
categoria e público prioritário (RF-15). Não há mapa desenhado, geolocalização nem busca por
distância; a oportunidade guarda apenas `cidade` e `uf`.

**Alternativas.** Mapa interativo com marcadores: exigiria endereço ou coordenadas de cada
oportunidade, uma biblioteca de mapas e um serviço externo, sem atender a nenhum item do edital.

**Consequência.** Nenhuma dependência de mapas e nenhum dado de localização além de cidade e UF. A
visão do produto usa a palavra "catálogo" e explica o sentido de "mapa" para o avaliador.
