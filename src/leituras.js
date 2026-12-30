/* Reserva editorial sem rede. Só lê as falas deste visitante, nunca as perguntas. */
function roteiroLocal(turnos, area, encerrar=false) {
  const limpar = x => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim()
  const falas = turnos.map(t => limpar(t.texto))
  const primeira = falas[0] || ''
  const texto = falas.join(' ')
  const ultima = falas.at(-1) || ''
  const feitas = turnos.map(t => limpar(t.pergunta)).filter(Boolean)
  const tem = re => re.test(texto)
  const ferramenta = /\b(ia|inteligencia artificial|chat ?gpt|gpt|claude|copilot|gemini|llm)\b/
  const contou = ferramenta.test(primeira) && /\b(tentei|tentamos|tentou|experimentei|experimentamos|testamos|testei|testou|usamos|usou|uso|usando|usava|usei|utiliz\w+|implantamos|implementamos|treinamos|criamos|fizemos|montei|rodamos|sem ia|nunca|ainda nao|ja temos|deu errado|errou|inventou|alucinou|funcionou|fazemos com|pelo chatgpt|piloto de ia)\b/.test(primeira)
  const tentou = contou || falas.length>=2
  const impacto = tem(/\b(perdemos|perdi|perdendo|prejuizo|multas?|cancel\w+|desist\w+|custa|retrabalho|reclam\w+|reducao de|aumentou|atrasou|hora[s]? extra[s]?|perda de|fecharam com outr\w+|limite do banco|refazendo|preciso decidir|expansao.{0,30}suspensa|reservamos|priorizar o estoque|sem conseguir)\b/)
  const propostas = tem(/\b(orcament\w*|cotac\w*|propostas?|precific\w*)\b/)
  const precos = tem(/\b(precos?|tabela de valores|descontos?)\b/)
  const medidas = tem(/\b(medidas?|dimensoes|metragem|largura|altura|comprimento|acabamento\w*|especificac\w*)\b/)
  const fornecedor = tem(/\b(fornecedor\w*|fornecimento|suprimentos|compras)\b/)
  const caixa = tem(/\b(fluxo de caixa|aperto no caixa|falta (dinheiro|caixa)|capital de giro|recebiveis|liquidez|desembolso|fluxo financeiro|contas a (receber|pagar))\b/) || (fornecedor && tem(/\b(recebo|recebemos|receber|pagar|pago|pagamos|pagamento)\b/))
  const erroPreco = precos && tem(/\b(err\w*|incorret\w*|invent\w*|alucin\w*|desatualiz\w*|troc\w*|diverg\w*)\b/)
  const prazo = primeira.match(/\b(\d+|um|uma|dois|duas|tres|quatro|cinco) (dias?|horas?|semanas?)\b/)?.[0]?.replace('tres','três')
  const folha = tem(/\b(holerites?|contracheques?|folhas? (de )?(pagamentos?|ponto)|(?:fech\w*|confer\w*|revis\w*|rodar|automatizar) (?:a |da |de )?folha)\b/) ||
    (tem(/\bfolha\b(?! de (papel|calculo))/) && (area==='rh' || tem(/\b(rh|pessoal|salarios?|funcionarios?|horas extras?|pagamentos?|fechamento|descontos?|ponto|na folha)\b/)))
  const abriu = 'Vocês já testaram IA nessa etapa?'
  let leitura, tentativa, obstaculo, consequencia, ideias, teste, pauta, causaConhecida=false
  function linha(a,b,c,d,e,f,g,h) {
    leitura=a; tentativa=b; obstaculo=c; ideias=[d,e]; teste=f; pauta=g; consequencia=h
  }
  if (tem(/\b(acesso\w*|permissoes|permissao|restrit\w*|sigilo)\b/) && tem(/\b(documento\w*|indice|normas?|consulta\w*|base de conhecimento|arquivo\w*|pesquisa\w*|busca\w*)\b/)) {
    causaConhecida=tem(/\b(conta de servico|perfil de acesso|anexos? restritos?)\b/)
    linha(
      causaConhecida ? 'Se a conta de serviço lê mais do que o usuário, filtrar só a resposta deixa o conteúdo restrito ao alcance da IA.' : 'Uma resposta correta também pode revelar um documento que aquela pessoa não deveria conhecer.',
      'Vocês já testaram uma busca com IA?',
      'Como vocês definem quem pode ver cada documento?',
      'Limitar a busca às permissões do usuário antes de entregar qualquer trecho à IA.',
      'Se o acesso não puder ser confirmado, bloquear a consulta e encaminhar a dúvida ao responsável.',
      'Faríamos a mesma pergunta com dois perfis e documentos fictícios. O perfil restrito não pode recuperar nem o título do arquivo protegido.',
      'Qual teste de acesso deve ser obrigatório antes da liberação?',
      'O que a equipe mais precisa encontrar nessa busca?')
  } else if (folha) {
    const horas=tem(/\b(ponto|horas extras?|banco de horas|jornada)\b/)
    const prevencao=tem(/\b(nunca|sem (?:erros?|problemas?|falhas?)|nao (?:ha|houve|tivemos|temos|tem|ocorreu)|evitar|prevenir|antes que)\b/)
    const erro=tem(/\b(?:tivemos|houve|deu|deram|teve|encontramos|ocorreu|apareceu|aconteceu|saiu|veio)\b.{0,40}\b(?:erros?|errad\w*|problemas?|falhas?|divergenc\w*)\b/)
    const perguntaFolha=prevencao ? 'O que vocês mais querem conferir na folha?' :
      erro ? 'Da última vez que deu problema na folha, o que aconteceu?' : 'Da última vez que vocês fecharam a folha, o que deu mais trabalho?'
    causaConhecida=horas || tem(/\b(duplic\w*|faltas?|comissoes|adicionais|descontos?|lancamentos?|beneficios?|planilhas?)\b/)
    linha(
      horas ? 'Uma diferença nas horas pode surgir se o ponto e a folha cobrirem períodos diferentes.' : 'O RH pode conferir primeiro os lançamentos que mudaram desde a última revisão da folha.',
      abriu,
      perguntaFolha,
      horas ? 'Comparar as horas aprovadas no ponto com as lançadas na folha do mesmo período e destacar as diferenças para o RH.' : 'Comparar os lançamentos da folha com os registros aprovados e mostrar ao RH quais valores precisam de revisão.',
      'O RH confere cada diferença antes de qualquer alteração na folha.',
      'Usaríamos um mês já fechado, com dados anônimos, para ver quais correções o teste encontraria e quantos avisos desnecessários geraria.',
      horas ? 'Como conferir as horas antes de fechar a folha?' : 'Que lançamentos o RH precisa revisar antes de fechar a folha?',
      'O que você gostaria de mudar nessa conferência?')
  } else if (tem(/\b(devol\w*|retorno|vencimento)\b/) && tem(/\b(equipamentos?|locacao|aluguel|alugad\w*|emprestad\w*|frota|ferramentas?)\b/)) {
    const registro=tem(/\b(registro|campos?|sistema|baixa)\b/) && tem(/\b(datas?|prazos?|vencimento)\b/)
    causaConhecida=registro
    linha(
      registro ? 'Com prazo e devolução registrados, uma regra simples já identifica as pendências. O risco é emitir um alerta depois de uma prorrogação.' : tentou ? 'O alerta depende de como a equipe registra a data combinada e a devolução efetiva.' : 'Se a devolução tem prazo e registro de entrega, vale testar uma regra simples antes de contratar IA.',
      'Vocês já testaram IA para acompanhar as devoluções?',
      'Como vocês acompanham as devoluções hoje?',
      'Assim que o prazo vigente passar sem registro de devolução, avisar o responsável e sinalizar o item na próxima reserva.',
      'Cancelar o aviso na baixa ou na prorrogação confirmada. Reservar a IA para identificar pedidos de extensão em mensagens, se necessário.',
      'Reproduziríamos as reservas de uma semana passada para contar atrasos detectados antes da próxima retirada e alertas indevidos sobre itens já devolvidos.',
      'Em que momento um atraso deve impedir uma nova reserva?',
      'O que acontece com a próxima reserva quando a devolução atrasa?')
  } else if (tem(/\b(relatorios?|filiais|indicadores?|unidades?)\b/) && tem(/\b(defin\w*|conceito\w*|chama\w*|criterios?|contabiliza\w*|considera\w*)\b/) && tem(/\b(venda\w*|faturamento|receita)\b/)) {
    causaConhecida=tem(/\b(diferent\w*|diverg\w*|distint\w*)\b/)
    linha(
      'Somar pedidos, notas emitidas e entregas como se fossem a mesma venda pode inverter a prioridade entre filiais.',
      abriu,
      'Como cada filial conta uma venda hoje?',
      'Escolher o evento que conta como venda para essa decisão e mostrar cada filial sob o mesmo critério.',
      'A IA pode destacar diferenças nos nomes das colunas e sugerir equivalências. Cada responsável confirma o significado antes da soma.',
      'Refaríamos um relatório antigo com o critério comum e compararíamos a ordem das filiais, conferindo se algum pedido foi contado duas vezes.',
      tem(/\bestoque\b/) ? 'Qual evento justifica reservar estoque para uma filial?' : 'Qual critério de venda torna as filiais comparáveis?',
      'Para que vocês usam esse relatório?')
  } else if (tem(/\b(lotes?|ferramental|setup|troca de formato|parada de maquina|linha de producao)\b/) && tem(/\b(produ\w*|turnos?|maquinas?|fabric\w*|inspec\w*|inspetor\w*|ferramental)\b/)) {
    const inspecao=tem(/\b(inspetor\w*|inspec\w*|liberacao|qualidade)\b/)
    causaConhecida=inspecao
    linha(
      inspecao ? 'Com a máquina pronta e a liberação pendente, acelerar a montagem pode só aumentar o tempo de espera.' : tentou ? 'Separar o fim da montagem do reinício da produção mostra quanto da parada vem da espera por outra etapa.' : 'A troca de lote pode incluir tanto trabalho na máquina quanto espera pela primeira peça aprovada.',
      'Vocês já testaram IA para entender as paradas?',
      'O que levou mais tempo na última troca de lote?',
      'Comparar o horário de montagem concluída com o de liberação da primeira peça. A IA pode organizar relatos de parada por motivo.',
      'Se a inspeção concentrar a espera, avisar o inspetor antes do fim da montagem. Só ele libera o lote.',
      'Reveríamos as últimas trocas para estimar quanto tempo um aviso antecipado pouparia sem pular a inspeção nem deslocar a fila para outra linha.',
      inspecao?'Qual sinal da troca permite chamar o inspetor com antecedência?':'Em que etapa da troca vale testar um aviso antecipado?',
      'Como foi o restante daquele turno?')
  } else if (tem(/\b(leads?|campanhas?|anuncios?|midia paga)\b/) && tem(/\b(vendas?|comercial|comprar|conver\w*|negocios?|oportunidade\w*|leads?)\b/)) {
    const demora=tem(/\b(fila|mesmo dia|demor\w*|tempo de resposta|atras\w*|primeir\w* (contato|resposta))\b/)
    causaConhecida=demora
    linha(
      demora ? 'Se os contatos de uma campanha esperam mais do que os de outra, comparar só as vendas pode penalizar a campanha errada.' : tentou ? 'Entre o clique e a venda, uma conversa atrasada pode parecer falta de interesse.' : 'Um contato que nunca recebeu resposta e um que recusou a oferta costumam acabar no mesmo grupo de vendas perdidas.',
      'Vocês já usaram IA para analisar uma campanha?',
      'Como a equipe atende quem chega pelo anúncio?',
      'Comparar, dentro de cada origem e faixa de horário, quantos contatos avançaram para uma proposta conforme o tempo até a primeira resposta.',
      'Usar IA para separar recusas explícitas de conversas sem retorno. Validar exemplos com a equipe antes de ajustar a verba.',
      'Reveríamos a última campanha para comparar avanço e espera entre grupos semelhantes. Se o padrão persistir, testaríamos um plantão antes de cortar anúncios.',
      'Vale testar outra escala de atendimento antes de rever a verba da campanha?',
      'O que você gostaria de mudar na próxima campanha?')
  } else if (tem(/\b(rh|recursos humanos|departamento pessoal|colaborador\w*|funcionari\w*)\b/) && tem(/\b(folgas?|beneficio\w*|ferias|manual|normas?|acordo\w*|politica\w*|regras?)\b/)) {
    const versao=tem(/\b(antig\w*|vers\w*|vigent\w*|desatualiz\w*|pdfs?|acordo\w*)\b/)
    causaConhecida=versao && tem(/\b(unidades?|vigencia|desatualiz\w*|pdfs?)\b/)
    linha(
      versao ? (falas.length>=3 ? 'Quando os acordos variam por unidade, até um documento atual pode ser a fonte errada.' : 'Um assistente que encontra a resposta em um manual vencido pode repetir o mesmo erro para toda a equipe.') : 'Duas pessoas podem fazer a mesma pergunta e precisar de respostas diferentes se seguirem acordos distintos.',
      'Vocês já testaram IA para responder a essas dúvidas?',
      'Como vocês escolhem a regra que vale para cada pessoa?',
      'O RH confirma o acordo por unidade e sua vigência. A IA localiza a passagem correspondente e mostra a fonte e a data.',
      'Se houver conflito, falta de fonte ou exceção individual, interromper a resposta e pedir revisão ao RH.',
      'Compararíamos respostas à mesma pergunta para unidades e datas diferentes, com exemplos fictícios. Uma única citação de regra vencida impede a liberação.',
      'Em quais casos a resposta deve ficar com o RH?',
      'Como o RH confere se a orientação está atualizada?')
  } else if (tem(/\b(garantia|reabert\w*|assistencia tecnica|pos[- ]venda)\b/) && tem(/\b(volta\w*|repet\w*|novo|vezes|reabert\w*|transfer\w*|passa\w*)\b/)) {
    const nota=tem(/\b(nota|numero de serie|comprovante|anexo\w*)\b/)
    causaConhecida=nota
    linha(
      nota ? 'Se a assistência pede de novo um comprovante que a loja já recebeu, vale corrigir a transferência do chamado.' : tentou ? 'Uma primeira resposta mais rápida pode esconder uma fila de garantias ainda abertas.' : 'Medir a garantia até a resolução, incluindo os retornos, muda o retrato do atendimento.',
      'Vocês já usaram IA no atendimento?',
      'Da última vez, o que fez o cliente voltar a falar com vocês?',
      'A IA pode resumir o histórico do chamado e destacar o que falta, com links para os documentos já recebidos.',
      'Manter o mesmo protocolo entre equipes. Quem recebe confere os anexos permitidos antes de pedir algo ao cliente.',
      'Reveríamos garantias encerradas e compararíamos pedidos repetidos e reaberturas. O resumo precisa preservar o vínculo com o produto certo.',
      'O que deve acompanhar a garantia na passagem de uma equipe para outra?',
      'O que o cliente ainda precisava resolver?')
  } else if (erroPreco || (propostas && precos && !fornecedor)) {
    const codigo = tem(/\b(codigos?|sku|acabamento\w*|modelos?|variantes?)\b/)
    causaConhecida=erroPreco && codigo
    linha(
      codigo ? 'Uma tabela correta também devolve o preço errado quando o código aponta para outra variante do produto.' : 'O erro pode estar na identificação do item ou na escolha do preço. Cada etapa pede uma conferência diferente.',
      'Vocês já testaram IA para conferir os preços?',
      'Como vocês conferem o preço antes de enviar a proposta?',
      'A IA pode destacar '+(tem(/\bacabamento\b/)?'o acabamento':'a descrição')+' no pedido e sugerir o código do catálogo. Uma divergência exige confirmação da equipe.',
      'Só depois da confirmação, consultar o preço do código na tabela vigente. Bloquear o envio se faltar uma correspondência.',
      'Refaríamos a cotação com duas variantes parecidas. O teste precisa impedir a troca de códigos mesmo quando os dois preços estão certos na tabela.',
      'Qual divergência entre o pedido e o código deve impedir o envio da proposta?',
      'Como vocês perceberam o erro?')
  } else if (caixa) {
    // Só calcular em dias relativos ao mesmo evento, nunca subtrair dias do calendário.
    const dias = tem(/\b(contando|a partir|desde)\s+(?:da|o|a|do)\s+(venda|pedido|emissao)\b/) && texto.match(/\b(?:paguei|pagamos)\b[^.!?]{0,60}\bdia (\d{1,3})\b[^.!?]{0,60}\b(?:pagou|recebemos|recebi)\b[^.!?]{0,25}\bdia (\d{1,3})\b/)
    const intervalo = dias && Number(dias[2])-Number(dias[1])
    causaConhecida=Boolean(dias)
    linha(
      intervalo>0 ? 'Nesse pedido, a empresa cobriu '+intervalo+(intervalo===1?' dia':' dias')+' entre pagar e receber. Essa necessidade de caixa pode existir mesmo com o cliente em dia.' : tentou ? 'Um resumo do que entra deixa de fora os pagamentos que vencem antes de o cliente pagar.' : 'Vender mais pode apertar o caixa se a empresa precisar pagar os fornecedores antes de receber dos clientes.',
      'Vocês já usaram IA para fazer uma previsão de caixa?',
      'Como funcionam os prazos para pagar fornecedores e receber dos clientes?',
      'Antes de aceitar o pedido, projetar as saídas e entradas por data e mostrar o menor saldo previsto com e sem a venda.',
      'Se os prazos vierem em contratos, a IA pode localizar as cláusulas e mostrar a fonte. A equipe confirma as datas antes da projeção.',
      'Recriaríamos o pedido com o que se sabia na data da venda. Compararíamos o alerta com o saldo real sem confundir valores a vencer com atraso.',
      'Que condição de pagamento vale simular antes de aceitar o próximo pedido?',
      'O que vocês gostariam de saber antes de aceitar o próximo pedido?')
  } else if (medidas && propostas) {
    const foto=tem(/\b(fotos?|imagens?|fotografias?)\b/)
    causaConhecida=tem(/\b(falta\w*|pedir|pede|confirmar|esper\w*|sem|depois)\b/)
    linha(
      (prazo?'Parte do prazo de '+prazo:'Parte do tempo para orçar')+' pode ser gasta esperando a confirmação das medidas.',
      'Vocês já testaram IA para conferir os pedidos?',
      'O que vocês conferem assim que o pedido chega?',
      'A IA pode conferir o pedido com a lista de dados por produto e preparar uma só pergunta sobre o que falta no mesmo canal.',
      foto ? 'Usar a foto como referência visual. Só preencher as dimensões confirmadas pelo cliente ou pela equipe de medição.' : 'Separar as especificações confirmadas das que ainda dependem do cliente antes de montar a proposta.',
      'Refaríamos um orçamento com as mensagens iniciais. A conferência deve reduzir as idas e vindas sem inventar nenhuma medida.',
      'Que informação vale conferir assim que o pedido chega?',
      'Como vocês pedem ao cliente o que está faltando?')
  } else if (fornecedor) {
    linha(
      'Separar o tempo de espera pelo fornecedor do tempo de análise ajuda a escolher onde intervir.',
      'Vocês já usaram IA para comparar cotações?',
      'O que dá mais trabalho na hora de comparar as cotações?',
      'Ler as respostas dos fornecedores e organizar preço, unidade, frete e prazo com as fontes.',
      'Preparar pedidos de esclarecimento apenas para as condições ausentes ou incompatíveis.',
      'A Kinexia pode reconstruir uma rodada de compras já encerrada e verificar quais pendências poderiam ter sido identificadas no primeiro contato.',
      'O que dá para antecipar antes de receber a última cotação?',
      'O que vocês precisam saber para escolher o fornecedor?')
  } else if (propostas) {
    causaConhecida=tem(/\b(aguarda\w*|aprovacao|espera\w*|depende\w*|trava\w*)\b/)
    linha(
      tentou ? 'Se o pedido chega incompleto, um rascunho mais rápido ainda deixa a equipe esperando o cliente.' : prazo ? 'Nesse prazo de '+prazo+', vale separar o tempo de preparo do tempo de espera por confirmações.' : 'A IA pode ajudar tanto na conferência do pedido quanto no primeiro rascunho da proposta.',
      'Vocês já testaram IA para preparar um orçamento?',
      'No último orçamento, o que tomou mais tempo?',
      'Ler o pedido e apontar as informações que faltam para calcular o preço.',
      'Montar um rascunho a partir do catálogo aprovado, com itens e condições para a equipe revisar.',
      'A Kinexia pode refazer uma proposta já aprovada e comparar o tempo até a primeira versão correta e os ajustes necessários.',
      'Onde intervir primeiro para encurtar o prazo sem aumentar as correções?',
      'O que vocês gostariam de agilizar nessa etapa?')
  } else if (tem(/\b(atendimento|sac|suporte|chamados?|tickets?|reabert\w*|pos[- ]venda|reclam\w*|churn)\b/) || area==='clientes') {
    linha(
      'O histórico de um pedido pode ajudar a equipe a retomar a conversa do ponto em que o cliente parou.',
      'Vocês já testaram IA no atendimento?',
      'Que tipo de pedido dá mais trabalho para a equipe?',
      'Resumir os contatos anteriores, separando promessas feitas de ações concluídas.',
      'Sugerir uma resposta com base na política vigente e indicar quando uma pessoa precisa decidir.',
      'A Kinexia pode comparar a sugestão com a solução de chamados já encerrados e verificar se faltou alguma informação decisiva.',
      'Qual etapa vale mudar primeiro para resolver o pedido no primeiro contato?',
      'O que ajudaria a resolver o pedido no primeiro contato?')
  } else if (tem(/\b(rh|recursos humanos|recrut\w*|contratac\w*|ferias|onboarding|beneficios|turnover|colaboradores|treinamento)\b/) || area==='rh') {
    linha(
      'Localizar uma política interna e decidir como aplicá-la a uma pessoa são tarefas que pedem cuidados diferentes.',
      'O RH já testou IA nessa tarefa?',
      'Que tarefa toma mais tempo do RH hoje?',
      'Buscar a orientação interna em vigor e mostrar a fonte de cada resposta.',
      'Agrupar dúvidas recorrentes sem identificar pessoas para mostrar onde falta orientação.',
      'A Kinexia pode testar exemplos anônimos e conferir com o RH quais respostas têm fonte suficiente e quais casos exigem análise humana.',
      'Que tarefa o RH pode simplificar mantendo as decisões com a equipe?',
      'O que a equipe faria com esse tempo?')
  } else if (tem(/\b(vendas?|vender|marketing|leads?|campanh\w*|crm|negociac\w*|comercial|conversao|faturamento)\b/) || area==='comercial' && !tem(/\b(financeir\w*|faturas?|pagamentos?|lucro|margem)\b/)) {
    linha(
      'O que o cliente pediu na primeira conversa pode orientar a próxima abordagem comercial.',
      'O time de vendas já testou IA?',
      'O que deu mais trabalho na última negociação?',
      'Resumir a necessidade que o cliente expressou na campanha e registrar a origem no CRM.',
      'Destacar compromissos em aberto e sugerir uma retomada que respeite o que foi combinado.',
      'A Kinexia pode rever oportunidades encerradas com a equipe e avaliar se as sugestões teriam ajudado a escolher o próximo contato.',
      'Que informação ajudaria a decidir o próximo contato com o cliente?',
      'O que ajudaria o vendedor na próxima conversa?')
  } else if (tem(/\b(concili\w*|financeir\w*|contabil\w*|diverg\w*|fechamento|fatura\w*|pagamentos?|margem|lucro\w*)\b/) || area==='financeiro') {
    linha(
      'Vincular cada valor ao documento de origem pode reduzir o tempo gasto procurando a causa de uma diferença.',
      'Vocês já testaram IA nessa análise?',
      'O que dá mais trabalho na hora de conferir os valores?',
      'Localizar valores e condições nos documentos, mostrando os trechos usados na conferência.',
      'Agrupar diferenças encontradas pela conciliação e sugerir o que a equipe deve revisar primeiro.',
      'A Kinexia pode testar um período fechado e comparar os alertas com as correções efetivamente necessárias.',
      'Que diferença vale sinalizar antes do fechamento?',
      'O que ajudaria a equipe no próximo fechamento?')
  } else if (tem(/\b(integrac\w*|sistemas?|dados|erp|api|seguranca|tecnologia|homolog\w*|piloto)\b/) || area==='tecnologia') {
    linha(
      'Um teste com exceções já conhecidas pode mostrar quando a solução precisa devolver o controle à equipe.',
      abriu,
      'O que a equipe gostaria de simplificar nesse processo?',
      'Comparar registros entre sistemas e destacar inconsistências para revisão.',
      'Resumir ocorrências parecidas e recuperar os procedimentos que resolveram cada uma.',
      'A Kinexia pode simular exceções em ambiente isolado e conferir se o responsável recebe o contexto necessário para agir.',
      'Que falha precisa impedir a entrada em operação?',
      'O que muda para quem usa o sistema?')
  } else if (tem(/\b(operac\w*|logistica|entrega\w*|fila\w*|estoque|processo\w*|produca\w*|retrabalho|pedidos?|atras\w*)\b/) || area==='operacoes') {
    linha(
      'A passagem de uma etapa para outra é um bom lugar para investigar o que interrompe o trabalho.',
      abriu,
      'Da última vez, qual parte do trabalho levou mais tempo?',
      'Conferir os dados de entrada e identificar pendências antes da próxima etapa.',
      'Resumir os motivos de interrupção nos registros e destacar padrões recorrentes.',
      'A Kinexia pode reconstruir casos concluídos e avaliar quais interrupções seriam previsíveis antes da passagem de etapa.',
      'Qual intervenção pode reduzir a espera sem criar outra conferência manual?',
      'Como foi o restante do trabalho naquele dia?')
  } else {
    linha(
      tentou ? 'Um bom começo é uma decisão recorrente que fica para depois porque as informações chegam tarde ou não batem.' : 'Vale começar por uma decisão frequente da sua equipe que você consiga rever depois.',
      'Vocês já tentaram usar IA para isso?',
      'Que tarefa você gostaria de simplificar primeiro?',
      'Reunir informações dispersas em um resumo com as fontes para apoiar uma decisão.',
      'Conferir um rascunho com os critérios da equipe e destacar o que merece atenção.',
      'A Kinexia pode comparar uma sugestão da IA com uma decisão já tomada pela equipe e identificar o que teria sido útil.',
      'Qual decisão vale testar primeiro com a IA?',
      'O que ficaria mais fácil para você?')
  }
  // O relato já situa o negócio. Só investigar a lacuna que ainda mudaria o teste.
  const semDetalhes=/^(?:eu )?(?:nao (?:sei(?: dizer| te dizer)?|lembro|tenho certeza|faco ideia)|sei la)[.!,…\s]*$/.test(ultima)
  const recusa=/\b(prefiro nao|nao (quero|vou|posso|consigo) (responder|continuar|detalhar|contar|mais perguntas)|pular?|pule|chega de perguntas|direto (ao ponto|as ideias)|ir direto|sem (mais )?(tempo|perguntas)|so quero (ver |as )?(ideias|uma sugestao)|quero falar com (o )?(igor|consultor|especialista))\b/.test(ultima) || /^(pare|parar|pode parar|quero parar|chega|passo)\b/.test(ultima)
  const objetivo=tem(/\b(quero|queremos|preciso|precisamos|gostaria|reduzir|evitar|diminuir|agilizar|melhorar|automatizar)\b/)
  const investigarIA=!folha && !tentou && !impacto && ferramenta.test(primeira) && !/por onde comecar/.test(primeira)
  const perguntouTentativa=feitas.some(q=>ferramenta.test(q))
  const respostaCurta=/^(ainda |ja )?(sim|nao|nunca|testamos|tentamos|usei|usamos|testei|tentei|nao tentamos usar ia para isso)[.!, ]*$/.test(ultima)
  const suficiente=causaConhecida && (impacto || objetivo) || impacto && objetivo
  let pergunta=''
  if (!encerrar && !recusa && !semDetalhes && !suficiente && turnos.length<3) {
    if (turnos.length===1) pergunta=causaConhecida ? consequencia : investigarIA ? tentativa : obstaculo
    else if (perguntouTentativa && respostaCurta && !causaConhecida) pergunta=obstaculo
    if (feitas.includes(limpar(pergunta))) pergunta=''
  }
  return {leitura, pergunta, ideias, teste, pauta}
}
