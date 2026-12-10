## Modernização profissional das lojas
- [x] Refinar topo, banners, categorias e cartões para celular, preservando cores e configurações de cada lojista.
- [x] Compartilhar recomendações automáticas entre detalhes, carrinho e prévias, sem adicionar itens sem consentimento.
- [x] Incluir redes sociais, bandeiras de pagamento e cadastro de novidades com autorização.
- [x] Oferecer destaques e ofertas reais configuráveis, sem inventar avaliações, visitantes ou parcelamentos.
- [x] Validar configurações persistidas, prévia isolada e compra complementar de R$ 15,00 lida pelo lojista e acompanhamento; cadastro autorizado verificado; 52 testes aprovados; 375/390/954/1920 px sem transbordamento. Dados temporários removidos.

## Cores dos botões e entrega
- [x] Separar cores de compra e WhatsApp e isolar efeitos da loja do roxo do CRM.
- [x] Oferecer entrega/retirada e registrar data e horário preferidos nos pedidos, habilitando retirada na Clarita.
- [x] Personalização salva sem mudar cor principal; pedido completo com horário lido pelo lojista, celular sem transbordamento, 26 testes aprovados e nenhum WhatsApp enviado.

## Escolha de compra e estoque de teste
- [x] Exibir compra na loja e WhatsApp no catálogo, seções e detalhes de todas as lojas, com prévias equivalentes.
- [x] Seis produtos da Clarita com 10 a 50 unidades disponíveis; pedido real de teste criado e lido pelo acompanhamento, cancelado depois, com estoque de 50 → 49 → 50 confirmado. Nenhuma mensagem enviada.

## Loja Clarita Limpeza
- [x] Montar a identidade vermelho/azul/branco e composições com fotos enviadas, sem geração paga.
- [x] Cadastrar seis produtos com nomes e medidas dos rótulos, preços provisórios e estoque não inventado na conta indicada.
- [x] Verificar a prévia autenticada e leitura dos dados da Clarita, sem alterar outras lojas; 12 imagens carregadas, busca e prévia móvel sem transbordamento, 16 testes aprovados.
- [x] Configurar o WhatsApp provisório (69) 99297-4762 na Clarita.
- [x] Clarita publicada para testes por autorização do lojista; preços provisórios e estoque de teste precisam ser revisados antes de vendas reais.

## Atendimento e produtos opcionais
- [x] Reunir conexões, triagem e integrações no Atendimento, sem duplicar configurações.
- [x] Mensagens prontas editáveis sem IA e variações opcionais com SKUs preservados.
- [x] Atualizar descrições e remover compartilhamento antigo.
- [x] Logo OB azul-marinho/violeta aplicada ao site, login e sidebar; favicon e imagem social 1200×630 com endereço público verificado.
- [x] Navegação autenticada verificada em 390/954/1920px sem salvar dados; 28 testes aprovados.

# Evolução da loja e blueprint operacional
## Ajustes visuais e navegação solicitados
- [x] Recolher e reabrir submenus ao clicar no mesmo pilar, preservando a página atual.
- [x] Aplicar o violeta escolhido ao sistema, mantendo contraste e personalização das lojas.
- [x] Redistribuir Minha conta/Equipe, filtros do CRM e barras do Atendimento em telas grandes e pequenas.
- [x] Navegação autenticada e telas verificadas de 390 a 2560 px; modos claro/escuro e 11 testes existentes aprovados.

## Reorganização dos documentos de engenharia
- [x] Manter cinco pilares e separar operação, aparência e configurações sem duplicar telas.
- [x] Campos fiscais de produtos/pedidos e layouts 58/80 mm, romaneio e autoimpressão opcional com painel aberto.
- [x] Alertas sintéticos com quatro sons e infraestrutura Web Push por eventos, sem checagens permanentes de pedidos.
- [x] Catálogo universal, auditoria cega, fornecedores/compras com custo médio, pedidos/expedição e relatórios por canal, pagamento e curva ABC.
- [x] 113 testes aprovados; compra, auditoria, pedido, campos fiscais, despacho, entrega e relatório verificados com conta de teste; navegação móvel sem transbordamento.
- [ ] Validar impressão física e silenciosa: depende de impressora e computador configurado pelo lojista.
- [ ] Emissão fiscal autorizada: depende de fornecedor fiscal, credenciais e certificado; os campos atuais não emitem NFC-e.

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
- [x] Automações comerciais organizadas em Omni Vendas → Recuperação e clientes; agentes e campanhas separados em Atendimento.
- [x] Recuperação autorizada de carrinho, aniversário e inatividade com cancelamento por PARAR, deduplicação e proteção contra execuções concorrentes; envios permanecem desativados até configuração do lojista.
- [x] Agente recebe histórico de compras e coleta endereço/entrega, aplicando regras de preço e frete compartilhadas.
- [x] Agendamento protegido a cada 10 minutos (144 checagens/dia) substitui o agendamento antigo sem autenticação; execução HTTP 200 verificada.
- [x] 78 testes aprovados; venda, estoque, caixa, etapas, identificação por telefone, configurações, recuperação e acompanhamento verificados na conta conectada; dados de teste removidos e aparência original preservada.
- [ ] Validar entrega Web Push com navegador fechado: infraestrutura implementada, depende de assinatura e permissão de um dispositivo real.
- [ ] Validar envio comercial e resposta do agente no WhatsApp: aguarda número próprio autorizado para teste; não disparar mensagens a clientes existentes.
- [ ] Validar confirmação de uma transação InfinitePay nova: aguarda pagamento real autorizado; nenhum valor cobrado nesta etapa.

# Pendências externas anteriores, fora desta etapa
- [ ] Pareamento/exclusão OmniConect de teste: aguarda credencial administrativa substituída e instância própria de teste.
- [ ] Integração Ellite Flats: aguarda endereço/documentação da API e substituição da chave exposta.

## Assinatura empresarial A1
- [x] Cadastro protegido de certificado .pfx e senha, mantendo assinatura normal.
- [x] Autorização por contrato e PDF final certificado compartilhado com cliente e Super Admin; finalização por evento sem checagens permanentes.
- [x] Seis testes de assinatura/segurança e dez de documentos aprovados; A1 artificial e assinatura normal verificados pela empresa e cliente, com PDFs idênticos e assinatura criptográfica validada.
- [ ] Validar o certificado A1 real da empresa: depende do cadastro protegido pelo titular; sem verificação automática de cadeia/revogação ICP-Brasil ou carimbo do tempo.
