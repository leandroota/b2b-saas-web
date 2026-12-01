# Revisão de design tela a tela

Processo para revisar e corrigir uma tela por vez. Base: Apple Human Interface Guidelines (skill `apple-design`) e as 10 heurísticas de Nielsen. Cada tela só vai para "Feita" quando passa por todas as etapas abaixo.

## Etapas por tela
1. **Capturar**: screenshots em desktop (1440) e celular (390), temas claro e escuro. Medir espaçamentos e tamanhos reais, sem estimar.
2. **Revisar** com as três lentes abaixo e anotar cada achado com severidade (Crítico, Alto, Médio, Baixo) e a medida.
3. **Corrigir** por ordem: hierarquia, espaçamento, heurísticas, acabamento.
4. **Verificar**: repetir as capturas, rodar o build e a checagem de contraste/alvos, mover o status em `SCREENS.md`.
5. **Commit** pequeno por tela.

## Lente 1: hierarquia da informação
- Cada tela tem **um** título (H1, 34 px, bold) e **uma** ação primária (botão preenchido). O resto é secundário (contorno ou texto).
- Escala de texto: título de seção 17 px semibold; corpo 14–15 px; apoio 12–13 px; legenda 11–12 px. Nada abaixo de 11 px.
- O dado mais importante da tela é o maior e vem primeiro (esquerda e topo). Números de destaque usam o estilo de número grande do dashboard.
- Cor só para significado: azul = ação e seleção; verde, âmbar, vermelho = status. Nada decorativo colorido.
- Caixa alta só em rótulos curtos (até 3 palavras). Nunca em títulos, nomes, botões ou frases.
- Agrupar por proximidade: itens relacionados juntos, grupos separados por espaço, não por linhas e caixas aninhadas.

## Lente 2: espaçamento (grade de 4 px)
| Uso | Valor |
| --- | --- |
| Entre ícone e texto | 8 px |
| Entre itens de uma lista | 8 a 12 px |
| Padding interno de cartão | 20 a 24 px |
| Entre cartões | 24 px |
| Entre seções | 32 a 40 px |
| Margem lateral da página | 24 px (celular 16 px) |
| Largura máxima de leitura/timeline | 896 px (`max-w-4xl`) |
- Raio de canto: cartões 28 px, controles e campos 12 px, botões e abas em cápsula, selos em cápsula.
- Alinhamento: bordas esquerdas de título, cartões e listas na mesma linha; sem recuo duplo.
- Alvos de toque/clique: no mínimo 28 px no desktop e 44 px no celular.

## Lente 3: heurísticas
1. Visibilidade do estado: carregando, vazio, erro, sucesso e seleção sempre visíveis.
2. Linguagem do usuário: rótulos que dizem o que acontece ("Salvar", não "Enviar"); um nome por conceito em todas as telas.
3. Controle e saída: desfazer, cancelar, fechar; nada destrutivo sem confirmação.
4. Consistência: o mesmo componente para o mesmo papel (botão, selo, aba, cartão, lista).
5. Prevenção de erro: validação em tempo real, padrões úteis, confirmações só quando custa caro errar.
6. Reconhecer em vez de lembrar: filtros e ações visíveis, sem depender de hover.
7. Eficiência: atalhos e ações em massa onde a tarefa se repete.
8. Estética minimalista: remover um elemento por tela; se nada puder sair, a tela está enxuta.
9. Ajuda a recuperar de erros: mensagem diz o que houve e como corrigir.
10. Acessibilidade (Crítico): contraste 4,5:1, foco visível, nomes acessíveis, nada só por cor, movimento opcional.

## Definição de pronto
- Sem achados Crítico ou Alto abertos.
- Medidas conferidas nos dois temas e nas duas larguras.
- `npm run build` passa; contraste e alvos conferidos.
