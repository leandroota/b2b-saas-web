# Telas e status

Status: **Pendente** · **Em revisão** · **Feita**. Prioridade: P0 (uso diário), P1 (fluxos frequentes), P2 (secundárias).

## P0: principais
| # | Tela | Rota | Status | Notas |
| --- | --- | --- | --- | --- |
| 1 | Home (perfil, foco imediato, publicador, atividade) | `/` | Feita | Nome do perfil 12 → 17 px; títulos de seção unificados em 17 px; cartões com 20 px de padding e 24 px de espaço; prioridades em português; publicador sem corte no celular |
| 2 | Dashboard executivo (Admin) | `/dashboard` | Feita | Três seções com título (Desempenho, Projetos e prioridades, Time); tabela com 6 projetos + "Ver todos"; tarefas críticas em lista enxuta; sem eyebrows em caixa alta; tabela responsiva no celular; altura da página 5500 → 5050 px |
| 3 | Projetos: lista | `/projects` | Pendente | |
| 4 | Projeto: Kanban | `/projects/[id]` aba Kanban | Pendente | |
| 5 | Projeto: Atividades | `/projects/[id]` aba Atividades | Pendente | Largura já alinhada |
| 6 | Tarefas: minhas tarefas | `/tasks?tab=tasks` | Pendente | |

## P1: fluxos frequentes
| # | Tela | Rota | Status |
| --- | --- | --- | --- |
| 7 | Projeto: cabeçalho e barra lateral (metas, status, entregas) | `/projects/[id]` | Pendente |
| 8 | Projeto: Visão geral / Backlog / Lista | `/projects/[id]` | Pendente |
| 9 | Detalhe da tarefa (painel lateral) | sheet | Pendente |
| 10 | Criar tarefa (painel lateral) | sheet | Pendente |
| 11 | Tarefas: Meu feed (perfil e capa) | `/tasks?tab=feed` | Pendente |
| 12 | Grupos: lista | `/communities` | Pendente |
| 13 | Grupo: detalhe | `/communities/[id]` | Pendente |
| 14 | Mensagens (gaveta de chat) | drawer | Pendente |
| 15 | Notificações (painel do sino) | dropdown | Pendente |

## P2: secundárias
| # | Tela | Rota | Status |
| --- | --- | --- | --- |
| 16 | Configurações: Perfil e Workspace | `/settings` | Pendente |
| 17 | Configurações: Equipe e convite | `/settings` | Pendente |
| 18 | Configurações: Integrações, Automação, Branding | `/settings` | Pendente |
| 19 | Wiki | `/wiki` e aba do projeto | Pendente |
| 20 | Projeto: Arquivos e Agentes IA | `/projects/[id]` | Pendente |
| 21 | Tarefas: Agenda, Equipe e Integrações | `/tasks` | Pendente |
| 22 | Modo foco | overlay | Pendente |
| 23 | Criar projeto, criar grupo (modais) | modal | Pendente |
| 24 | Acesso restrito (Member em /dashboard) | `/dashboard` | Pendente |
