# Festeja Kids - Landing Page + CRM

## Backend - Banco de Dados
- [x] Schema de leads (nome, telefone, email, data_evento, data_visita_preferencia, quer_agendar_visita)
- [x] Schema de status do lead (novo, contatado, visitou, fechou_contrato, perdido)
- [x] Schema de histórico de interações
- [x] Schema de configurações de tracking

## Backend - API CRM
- [x] CRUD de leads
- [x] Atualização de status do lead (funil)
- [x] Registro de interações/notas
- [x] Listagem com filtros (status, data, origem)
- [x] Dashboard de métricas (leads por status, conversão)

## Frontend - Landing Page
- [x] Hero section com CTA principal
- [x] Seção de serviços/pacotes
- [x] Galeria de fotos
- [x] Depoimentos de clientes
- [x] Formulário de captura de lead
- [x] Seção de contato/localização
- [x] Design mobile-first responsivo
- [x] Animações e micro-interações

## Frontend - CRM Dashboard
- [x] Tela de login (admin)
- [x] Dashboard com métricas visuais
- [x] Lista de leads com filtros
- [x] Detalhes do lead com histórico
- [ ] Kanban de funil de vendas
- [ ] Formulário de adicionar/editar lead

## Páginas de Conversão (Tracking)
- [x] Página de confirmação de visita agendada
- [x] Página de contrato fechado
- [ ] Página de agradecimento

## Integrações de Tracking
- [x] Facebook Pixel
- [x] Google Tag Manager (GTM-5DXWTF4K)
- [x] Google Analytics
- [x] Eventos de conversão personalizados

## Extras
- [ ] Notificação de novo lead (email/whatsapp)
- [ ] Importação de leads antigos da base

- [x] Google Analytics (G-CRM196CS2N)
- [x] Facebook Pixel (código direto, sem API)

## Reorganização do Funil (v2)
- [x] Atualizar logomarca para a nova (Logomarca-Festejakids2.png)
- [x] Atualizar preços conforme orçamento 2026
- [x] Seção 1: Formulário simples (nome, email, data evento) - captura passiva
- [x] Seção 2: Agendar Visita - página de agenda para marcar visita
- [ ] Seção 3: Contrato Fechado - confirmação de pagamento (sinal R$500)
- [x] Tracking avançado: tempo no site
- [x] Tracking avançado: cliques em botões
- [x] Tracking avançado: scroll depth
- [x] Configurar eventos no dataLayer para integração com CRM
- [x] Garantir todos eventos trackeados para GTM

## Simplificação do Funil v3
- [x] Etapa 1: Receba nosso orçamento - enviar PDF por email ao preencher
- [x] Etapa 2: Agende sua visita - confirmação por email
- [x] Remover tabela de preços do site
- [x] Configurar envio de email com PDF do orçamento (endpoint pronto, integração email pendente)
- [x] Configurar envio de email de confirmação de visita (endpoint pronto, integração email pendente)

## Reorganização de Páginas v4
- [x] Página 1 (Home): Somente formulário "Receba nosso orçamento"
- [x] Página 2 (/agendar): Página separada "Agende sua visita"
- [x] Página 3 (/obrigado): Página de obrigado para quem fechou contrato
- [x] Remover seção de agendar visita da Home

## Simplificação Final v5
- [x] Home: Apenas 1 seção (formulário + 3 botões: Orçamento, Agendar, WhatsApp)
- [x] Remover seções secundárias da Home (serviços, galeria, depoimentos, contato)
- [x] Agendar: Apenas 1 seção (calendário)

## Documentação e Campanha Meta Ads
- [x] Atualizar documentação completa do projeto
- [x] Criar timeline do desenvolvimento
- [x] Análise da comunicação e estrutura
- [x] Estruturar campanha Meta Ads
- [x] Grupo 1: Receba nosso orçamento (3 imagens + descrições)
- [x] Grupo 2: Agende sua visita (3 imagens + descrições)
- [x] Gerar imagens com Nano Banana
  - [x] Grupo 1.1: Festa Completa a partir de R$ 3.990
  - [x] Grupo 1.2: Maior Salão da Zona Norte
  - [x] Grupo 1.3: Datas 2025 Acabando
  - [x] Grupo 2.1: Conheça Nosso Salão
  - [x] Grupo 2.2: Visite Antes de Decidir
  - [x] Grupo 2.3: Visita + Condição Especial

## Correções de Anúncios v2
- [x] Corrigir valor mínimo para R$ 4.390
- [x] Usar decoração genérica (sem personagens)
- [x] CTA: "Agende sua visita pelo Site/WhatsApp"
- [x] CTA: "Receba nosso orçamento específico para sua festa"
- [x] Gerar 6 novas imagens corrigidas

## Variações de Texto Meta Ads
- [x] Grupo 1 (Orçamento): 3 variações de texto
- [x] Grupo 2 (Visita): 3 variações de texto

## Ajustes Landing Page v6
- [x] Formulário como foco principal (remover informações extras)
- [x] Título "Receba Nosso Orçamento" mais enfeitado
- [x] Adicionar campo: Data do evento
- [x] Adicionar campo: Número de convidados
- [x] Botão "Agendar Visita" com cor preta
- [x] Design mais colorido (trocar fundo)

## Backend v1 - Pré-Campanha
- [x] Envio de email automático para admins (gabrielol2035@gmail.com, recantodoacaienventosrj@gmail.com)
- [x] Salvar leads no banco de dados
- [x] Login com Google no painel admin (já configurado via OAuth)
- [x] Testar fluxo completo de captura de lead (9 testes passando)

## Correções e Testes v1
- [x] Corrigir redirecionamento do /admin (não cai no backend)
- [x] Criar 5 cadastros de teste para integração

## Tracking Google Ads
- [x] Adicionar tag Google Ads (AW-17062193192)
- [x] Adicionar evento de conversão Google Ads no carregamento
- [x] Adicionar evento de conversão Google Ads no clique
