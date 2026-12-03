# Evolução da loja e do blueprint operacional

## O que está disponível

### Loja
- Aba **Página inicial** para criar, ordenar e ocultar vitrines de produtos, coleções/categorias, marcas e mini banners.
- Grade, fileira horizontal e composição editorial com produto principal maior.
- Prévia por dispositivo usando o mesmo conteúdo da loja pública.
- Mini banners por upload, com destino e início/fim de campanha; banners principais com destino.
- Fotos adicionais em galeria, ficha técnica e filtros por atributos.
- Categorias hierárquicas usando nomes como `Limpeza / Detergentes`.
- Variações são produtos separados: mesmo grupo de variações, atributos próprios, SKU, preço e estoque independentes.
- **Kit pronto** tem SKU, preço e estoque próprios; não é montagem automática com baixa dos componentes.
- **Compre junto** oferece produtos relacionados, mantendo cada preço e reserva de estoque do catálogo.
- Temas continuam receitas próprias compartilhadas, agora com composições iniciais diferentes; não foram importados os temas comerciais da Tray. As fotos continuam sendo as enviadas pelo lojista.

### Pedidos
- Alternância quadro/lista, pesquisa, canal e período.
- Pendentes, separação, prontos/em rota e entregues.
- Tempo verde abaixo de 10 minutos, amarelo de 10 a 25 e urgente acima de 25.
- Aceitar, concluir, despachar/entregar; retirada não passa pela etapa de transporte.
- Financeiro continua separado da entrega: avançar etapas não marca o pedido como pago.
- Histórico, endereço, observações, WhatsApp e recibo disponíveis nos detalhes.
- Alertas por dispositivo: ligar/desligar som, campainha/registradora, volume, teste e repetição até aceitar.
- Notificações atuais são avisos do navegador **com o painel aberto**; não são push com navegador encerrado.

### PDV, clientes e caixa
- F2 para busca, F4 para finalizar e Esc para confirmar limpeza da cesta.
- Busca de cliente pelo telefone e informação de compras/pontos existentes.
- Recibos em 58/80 mm e impressão/PDF pelo navegador; nenhuma impressora foi exigida.
- RFM: campeões, fiéis, novos, em risco, inativos e em desenvolvimento; CSV por segmento.
- Abertura de caixa, suprimento, sangria, saldo esperado, conferência e diferença no fechamento.
- DRE com receita recebida de pedidos não cancelados, custo histórico dos produtos vendidos e despesas operacionais/fixas registradas.
- Itens antigos sem custo tornam o resultado explicitamente parcial; não foi inventado custo para esses pedidos.
- Não há conciliação bancária ou módulo de reembolso automático novo nesta entrega.

### Automações e IA
Em **Atendimento → Robôs IA & Campanhas → Automações da loja**, ou **Ajustes da Loja → Recuperação e clientes**:
- Controles separados de ativação para carrinho, inatividade e aniversário.
- Conexão OmniConect, dias da semana, janela em horário de Brasília, limite diário e textos por regra.
- Recuperação após mais de 15 minutos de inatividade, sem reservar estoque antes do pedido.
- Aniversário usa data cadastrada; inatividade usa última compra paga, não última conversa.
- Só contatos com autorização registrada e não revogada são elegíveis; PARAR cancela o recebimento.
- Regras nascem desligadas. Nenhum envio comercial foi ativado durante os testes.
- Repetições concorrentes são evitadas com reservas e registros únicos. Falhas ou entregas incertas ficam para revisão, sem reenvio cego.
- Checagem protegida a cada 10 minutos: 144 execuções por dia, em lugar da antiga checagem a cada minuto sem autenticação.
- Agente continua escolhido pelo responsável, sem agente padrão automático; permissões de catálogo, pedidos e pagamento continuam independentes.
- Histórico de compras do próprio contato está disponível para o agente autorizado, inclusive em mensagens agrupadas.
- Pedido pela IA exige modalidade de entrega e endereço quando necessário, calculando frete/promoção no servidor.
- InfinitePay fornece link para Pix/cartão; não foi prometido Pix copia-e-cola que o retorno atual do serviço não fornece.

## Validação realizada
- 78 testes automatizados aprovados.
- Conta conectada: venda R$ 40, custo histórico R$ 14 e estoque decrementado de 20 para 18.
- Caixa: R$ 150 + R$ 20 - R$ 10 + R$ 40 = R$ 200, fechado sem diferença.
- Avanço de etapas preservando pagamento pendente.
- Identificação por telefone, galeria/filtro/variação e salvamento/reabertura das configurações.
- Cesta autorizada salva e restaurada com item; pedido calculado com preço do catálogo, carrinho convertido e acompanhamento aberto.
- Computador e celular com dados carregados, sem transbordamento; nenhuma exceção de tela nos fluxos finais.
- Chamada sem credencial ao worker bloqueada com 401; nova chamada agendada registrada com 200.
- Configuração original da loja restaurada e produtos, vendas, carrinho, contato e caixa de teste removidos.

## O que ainda não está concluído
- Push com navegador encerrado. O aviso atual depende do painel aberto; assinatura/dispositivo e entrega real ainda precisam ser implementados e validados.
- Envio comercial e resposta da IA em um número próprio de teste: nenhum cliente existente recebeu mensagem para validar esta entrega.
- Nova confirmação InfinitePay após pagamento real autorizado: nenhuma cobrança foi realizada.
- Impressão direta ESC/POS não foi implementada porque o usuário informou não ter impressora; recibos/PDF pelo navegador estão disponíveis.
