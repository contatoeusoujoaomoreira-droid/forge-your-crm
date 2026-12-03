# Evolução da loja e blueprint operacional
## Migração econômica das automações
- [x] Conectar Inngest para esperar fora do Cloud.
- [ ] Substituir a recuperação fixa por evento de carrinho com prazo configurável (padrão de 5 minutos), cancelamento e envio isolado.
- [ ] Acionar as outras rotinas por acontecimentos e horários específicos, sem o verificador global permanente.
- [ ] Sincronizar, verificar eventos reais sem mensagens comerciais e remover o agendamento antigo somente após validar a substituição.

- [x] Página inicial com seções ordenáveis/ocultáveis, seleções de produtos, categorias, marcas, fileiras e composição editorial compartilhada com as prévias.
- [x] Mini banners por upload com destino e datas de campanha; destino nos banners principais.
- [x] Galeria e ficha técnica, filtros por atributos, categorias hierárquicas, variações como SKUs independentes, kits prontos com estoque próprio e compre junto.
- [x] Pedidos em quadro/lista, filtros por canal/período, indicadores, tempo colorido, avanço rápido, detalhes e histórico.
- [x] Som configurável, volume, teste e repetição até aceitar; avisos do navegador enquanto o painel permanece aberto.
- [x] PDV com F2/F4/Esc, identificação por telefone, recibos 58/80 mm e PDF pelo navegador; usuário informou não ter impressora, sem integração ESC/POS nesta etapa.
- [x] Segmentação RFM, indicadores de recompra/LTV e exportação CSV segura.
- [x] Caixa com abertura, suprimento, sangria, conferência e fechamento serializado; DRE com despesas reais e custo histórico, sem truncar o histórico carregado.
- [x] Automações da loja em Atendimento → Robôs IA & Campanhas e Ajustes da Loja: habilitar/desabilitar, conexão, dias/horários, limite diário e textos por regra.
- [x] Recuperação autorizada de carrinho, aniversário e inatividade com cancelamento por PARAR, deduplicação e proteção contra execuções concorrentes; envios permanecem desativados até configuração do lojista.
- [x] Agente recebe histórico de compras e coleta endereço/entrega, aplicando regras de preço e frete compartilhadas.
- [x] Agendamento protegido a cada 10 minutos (144 checagens/dia) substitui o agendamento antigo sem autenticação; execução HTTP 200 verificada.
- [x] 78 testes aprovados; venda, estoque, caixa, etapas, identificação por telefone, configurações, recuperação e acompanhamento verificados na conta conectada; dados de teste removidos e aparência original preservada.
- [ ] Notificações push com navegador fechado: ainda não implementadas; precisam de assinatura de um dispositivo real para validar entrega, diferente do aviso atual com painel aberto.
- [ ] Validar envio comercial e resposta do agente no WhatsApp: aguarda número próprio autorizado para teste; não disparar mensagens a clientes existentes.
- [ ] Validar confirmação de uma transação InfinitePay nova: aguarda pagamento real autorizado; nenhum valor cobrado nesta etapa.

# Pendências externas anteriores, fora desta etapa
- [ ] Pareamento/exclusão OmniConect de teste: aguarda credencial administrativa substituída e instância própria de teste.
- [ ] Integração Ellite Flats: aguarda endereço/documentação da API e substituição da chave exposta.
