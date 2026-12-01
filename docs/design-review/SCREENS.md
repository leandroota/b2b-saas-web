# Telas e status

Status: **Pendente** · **Em revisão** · **Feita**. Prioridade: P0 (uso diário), P1 (fluxos frequentes), P2 (secundárias).

## P0: principais
| # | Tela | Rota | Status | Notas |
| --- | --- | --- | --- | --- |
| 1 | Home (perfil, foco imediato, publicador, atividade) | `/` | Feita | Nome do perfil 12 → 17 px; títulos de seção unificados em 17 px; cartões com 20 px de padding e 24 px de espaço; prioridades em português; publicador sem corte no celular |
| 2 | Dashboard executivo (Admin) | `/dashboard` | Feita | Três seções com título (Desempenho, Projetos e prioridades, Time); tabela com 6 projetos + "Ver todos"; tarefas críticas em lista enxuta; sem eyebrows em caixa alta; tabela responsiva no celular; altura da página 5500 → 5050 px |
| 3 | Projetos: lista | `/projects` | Feita | Cabeçalho com subtítulo e um só botão primário; busca + 3 filtros segmentados em vez de 4 grupos soltos; cartão com nome 17 px, saúde e método em uma linha, progresso em destaque; sem ícone-marca d'água, selo "Ativo" redundante, badge "Admin" e botão de menu sem função; lista com colunas responsivas |
| 4 | Projeto: Kanban | `/projects/[id]` aba Kanban | Feita | Quadro em largura total (cockpit lateral oculto só nesta aba e só aparece a partir de xl nas demais); cabeçalho do projeto em uma linha (título 28 px, status e método em frase); filtros com rótulos normais e botões em cápsula; selos de prioridade com contraste AA no claro; cabeçalho enxuto no celular. Arrastar cards segue funcionando |
| 5 | Projeto: Atividades | `/projects/[id]` aba Atividades | Feita | Barra de abas com tamanho e posição fixos em todas as abas (832 px, alinhada à esquerda com o cabeçalho); publicador e timeline em cartões na mesma largura; título duplicado removido; feed filtrado pelo projeto ("Atividade do projeto"); estado vazio com orientação. Pendente de produto: o publicador ainda posta em "Workspace Geral" dentro de um projeto |
| 6 | Tarefas: minhas tarefas | `/tasks?tab=tasks` | Feita | Capa de 380 para ~240 px (a lista sobe de y=500 para y=350 e passam de 1 para 4 linhas visíveis); abas em cápsula (mesmo padrão do projeto); lista em um cartão com linhas divisórias, sem "Sem data" e "2 comentários" repetidos; prioridade e status em português; filtros em cápsula; nome 28 px. Pendente de produto: estas 8 tarefas vêm do array antigo `tasks` e não do quadro (`boardTasks`), então "Concluídas 1" não bate com o Kanban |

## P1: fluxos frequentes
| # | Tela | Rota | Status |
| --- | --- | --- | --- |
| 7 | Projeto: cabeçalho e barra lateral (metas, status, entregas) | `/projects/[id]` | Em revisão |
| 8 | Projeto: Visão geral / Backlog / Lista | `/projects/[id]` | Feita |
| 9 | Detalhe da tarefa (painel lateral) | sheet | Feita |
| 10 | Criar tarefa (painel lateral) | sheet | Feita |
| 11 | Tarefas: Meu feed (perfil e capa) | `/tasks?tab=feed` | Pendente |
| 12 | Grupos: lista | `/communities` | Feita |
| 13 | Grupo: detalhe | `/communities/[id]` | Feita |
| 14 | Mensagens (gaveta de chat) | drawer | Feita |
| 15 | Notificações (painel do sino) | dropdown | Feita |

## P2: secundárias
| # | Tela | Rota | Status |
| --- | --- | --- | --- |
| 16 | Configurações: Perfil e Workspace | `/settings` | Feita |
| 17 | Configurações: Equipe e convite | `/settings` | Feita |
| 18 | Configurações: Integrações, Automação, Branding | `/settings` | Feita |
| 19 | Wiki | `/wiki` e aba do projeto | Feita |
| 20 | Projeto: Arquivos e Agentes IA | `/projects/[id]` | Pendente |
| 21 | Tarefas: Agenda, Equipe e Integrações | `/tasks` | Pendente |
| 22 | Modo foco | overlay | Pendente |
| 23 | Criar projeto, criar grupo (modais) | modal | Pendente |
| 24 | Acesso restrito (Member em /dashboard) | `/dashboard` | Pendente |

## Notas por tela (P1)
- **8. Visão geral / Backlog / Lista:** a aba Visão geral era um "Em construção" com botão sem ação e texto técnico. Virou uma visão real (progresso, em aberto, atenção, tarefas por status, carga por pessoa, o que pede atenção), com os mesmos gráficos do Dashboard. O Backlog, que também caía no "Em construção", agora lista as tarefas em Backlog e A fazer. A lista de tarefas (Backlog e Lista) saiu da tabela cinza com data "12 Out" e contador "2 comentários" inventados, caixas de seleção sem função e rótulos em caixa alta; virou cartão com status, prioridade e responsável. Objetivos continua indisponível, agora com texto honesto e saída para a Visão geral.
- **7. Cabeçalho e coluna lateral do projeto:** o cabeçalho foi refeito na revisão do Kanban; falta revisar a coluna lateral de insights (Metas da semana, Status do projeto, Próximas entregas), que usa dados fixos no código.
- **12. Grupos: lista:** o quadro de estatísticas (6 / 2 / 209 em caixa alta) virou uma linha de apoio no título; seções "Seus grupos" e "Descobrir" com título de 22 px (eram 12 px); categorias em cápsula segmentada em vez de nove botões com borda; cartão com nome 17 px, categoria e membros em uma linha e ação única (Participar ou Sair), sem as hashtags e a pílula de categoria; estado de participação com ícone e texto, não só cor.
- **9. Detalhe da tarefa:** título virou campo grande e discreto (20 px, quebra em linhas, sem moldura); as quatro propriedades (status, prioridade, responsável, tag) ficaram juntas numa lista agrupada com rótulo à esquerda e valor à direita, antes da descrição; rótulos em caixa alta viraram texto normal; checklist com caixas de 20 px e contagem "1 de 2"; a sheet ocupava 75% da largura no celular (o `w-3/4` do componente vencia o `w-full`) e agora usa a largura toda, também na sheet de criar tarefa. A exclusão já pedia confirmação e foi mantida.
- **10. Criar tarefa:** a sheet repete o desenho do detalhe da tarefa (mesma lista agrupada de propriedades, mesmos rótulos, "Status" em vez de "Coluna"); título do formulário em 22 px sem fonte monoespaçada; rótulos em texto normal; campo de título maior (48 px) por ser o único obrigatório; erro com mensagem e borda em vermelho com contraste AA; cabeçalho e corpo alinhados (px-5, também na sheet de detalhe). Validação, criação e fechamento verificados.
- **13. Grupo: detalhe:** título do grupo de 24 para 34 px (era menor que o emoji ao lado); abas em cápsula segmentada (eram sublinhado), igual aos outros módulos; compositor em cartão com campo preenchido; todo o texto em caixa alta restante da página (cargos, "online", datas, contadores) virou texto normal; links "Ver todos", "Acessar link" e "Grupos" com alvo mínimo de 32 px; hero reorganizado para o celular (antes cortava "24 membros" e espremia o título). O texto branco do hero sobre o degradê roxo não é medido pelo verificador de contraste (fundo em imagem), então foi conferido só visualmente.
- **14. Mensagens:** o painel flutuante tinha 400 px fixos e ficava cortado no celular (390 px); agora ocupa a largura da tela menos a margem e respeita a altura. Cabeçalho "Inbox Unificado" em caixa alta virou "Pessoas, projetos e grupos"; abas em cápsula; linhas com nome 15 px, mensagem 13 px sem transparência extra, cargo como texto (era selo com borda) e hora em fonte normal; selos "TEAM" e "GROUP" em inglês removidos do cabeçalho da conversa; compositor em cápsula com campo e botões de anexar, emoji e vídeo com nome acessível; fechar, voltar e ligar com `aria-label` e 36 px. Envio de mensagem verificado.
- **15. Notificações:** o painel usava 9 e 10 px em caixa alta ("TAREFA ATRIBUÍDA A VOCÊ", "MARCAR TODAS") com contraste baixo. Agora o título da notificação é 14 px (semibold quando não lida), o texto 13 px, a hora 12 px e a ação "Ver detalhes" tem alvo de 32 px; filtros em cápsula; o estado (não lida) usa ponto com texto acessível e fundo suave, não só cor; cabeçalho diz "7 não lidas" ou "Você está em dia"; ícones tintados só com azul do sistema ou cores semânticas com contraste AA. Marcar todas como lidas verificado. O arquivo tinha alterações não commitadas do dono do projeto (largura do painel e ponto de não lida), que entraram neste commit a pedido dele.
- **16 a 18. Configurações:** cabeçalho com título de 34 px e subtítulo, sem o rótulo "Control Center" nem o selo "ACESSO: MEMBER"; abas em cápsula alinhadas à esquerda numa coluna de 896 px (eram centralizadas, com estilo próprio); a aba Workspace some para quem não é administrador (antes aparecia e abria um cartão vermelho de "Acesso restrito"). Perfil: o botão Salvar agora funciona de verdade (atualiza o nome no store e mostra "Alterações salvas"; antes só simulava), fica desativado sem mudança, o avatar usa a foto do usuário (era a imagem fixa do shadcn) e o papel aparece em português. Equipe: tabela cinza virou lista no padrão do app, com botões "mais ações" nomeados. Integrações e automação: selos com contraste AA (verde e âmbar sólidos com texto branco falhavam), "If/Then" virou "Quando/Então", switches e botão de excluir com nome acessível. Personalização: rótulos ligados aos campos, opções em português. Salvar workspace e personalização continuam simulados (decisão de produto pendente).
- **19. Wiki:** o conteúdo aparecia como texto bruto, com "# ", "**" e crases visíveis, dentro de uma citação; agora é renderizado (títulos, listas, tarefas com caixa marcada ou vazia, negrito e código) por um renderizador pequeno e seguro, sem HTML bruto. Os blocos "Tópicos relacionados" e "Documentos finais" listavam arquivos inventados (SPEC_V1_FINAL.pdf, BRAND_GUIDE.ase) e foram trocados por "Mais em <categoria>", com as páginas reais. Título de 40 para 34 px; data em português ("29 de nov. de 2026", era 11/29/2026); "Knowledge Nexus" virou "Wiki do projeto"; botão "mais" sem função removido; botões de ícone com nome acessível; no celular a wiki alterna entre a lista de páginas e a página (antes a coluna de 288 px espremia o texto em uma linha por palavra). Editar e salvar verificados. O histórico de versões continua com dados de exemplo fixos.
