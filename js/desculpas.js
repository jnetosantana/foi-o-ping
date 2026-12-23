// Todo o texto do Foi o Ping mora aqui.
//
// Cada desculpa tem três partes:
//   c = código do erro
//   t = a desculpa
//   r = o que responder se alguém duvidar
//
// Trechos entre colchetes mudam a cada sorteio:
//   [a|b|c]      escolhe uma das opções
//   [#3-9]       escolhe um número de 3 a 9
//   [x=#3-9]     escolhe e guarda com o nome x
//   [$x]         repete o que foi guardado em x
//
// IMPORTANTE: para adicionar uma desculpa, coloque no FIM da lista. Os links que as pessoas
// já compartilharam apontam para a posição da desculpa, e mudar a ordem troca o texto deles.
(function (raiz) {
  'use strict';

  const NIVEIS = [
    { nome: 'Quase verdade', chance: [82, 97] },
    { nome: 'Meio torta', chance: [48, 71] },
    { nome: 'Sem vergonha', chance: [14, 33] },
    { nome: 'Madeira maciça', chance: [0, 6] },
  ];

  const SITUACOES = [
    {
      id: 'crash',
      nome: 'O jogo fechou',
      niveis: [
        [
          { c: 'ERR_GFX_STATE', t: 'O jogo fechou sozinho com erro de vídeo. Já estou abrindo de novo, me dá [2|3|5] minutos.', r: 'Atualizei o driver ontem, deve ser isso.' },
          { c: '0x887A0006', t: 'A placa de vídeo parou de responder e o Windows derrubou o jogo.', r: 'É o DXGI_ERROR_DEVICE_HUNG, pode pesquisar.' },
          { c: '0xC0000005', t: 'Deu violação de acesso à memória e voltei direto para a área de trabalho.', r: 'Acontece quando o jogo fica [3|4|6] horas aberto.' },
          { c: 'ERR_SHADER_CACHE', t: 'Travou compilando shader. Se eu entrar agora, vou jogar em slides.', r: 'Não, não dá para pular essa parte. Eu tentei.' },
        ],
        [
          { c: 'ERR_DRIVER_ANSIOSO', t: 'O driver de vídeo se atualizou no meio da partida porque achou que era uma boa hora.', r: 'Eu cliquei em "lembrar mais tarde". Ele lembrou.' },
          { c: 'TEMP_[x=#91-104]C', t: 'O PC bateu [$x] graus e desligou para se preservar. Respeitei a decisão dele.', r: 'Vou limpar a poeira no fim de semana. Falei isso em março também.' },
          { c: 'ERR_OVERLAY_CONFLICT', t: 'Tinha [4|5|7] overlays abertos brigando por espaço, e quem caiu foi o jogo.', r: 'Preciso de todos. Cada um mostra um FPS diferente.' },
          { c: 'ERR_RAM_OCUPADA', t: 'O navegador pediu mais memória e o jogo cedeu o lugar, como manda a educação.', r: 'São só [#40-180] abas. Estou usando todas.' },
        ],
        [
          { c: 'ERR_ALT_F4', t: 'Meu dedo escorregou no Alt. O outro, por coincidência, no F4.', r: 'No meu teclado eles ficam mais perto.' },
          { c: 'ERR_GATO_NO_TECLADO', t: 'O gato passou pelo teclado e confirmou três janelas seguidas. Uma delas era "Sair sem salvar".', r: 'Não tenho gato. É do vizinho, o que piora tudo.' },
          { c: 'ERR_FIM_DE_PARTIDA', t: 'O jogo percebeu que a gente ia perder e se recusou a participar.', r: 'Estava [11|12|13] a 1. Ele tem sentimentos.' },
          { c: 'ERR_LUZ_PISCOU', t: 'A luz piscou só na tomada do PC. O resto da casa ficou normal, eu também achei estranho.', r: 'Já abriram uma investigação. Sou a única testemunha.' },
        ],
        [
          { c: 'ERR_MERCURIO_RETROGRADO', t: 'Mercúrio entrou retrógrado bem na hora em que o jogo carregava as texturas.', r: 'Meu ascendente é placa integrada.' },
          { c: 'ERR_NASA_PEDIU', t: 'Precisei emprestar minha placa de vídeo para a NASA por [#8-20] minutos. Não posso dar detalhes.', r: 'Eles pediram especificamente uma [GTX 1050|GT 730|RX 550].' },
          { c: '0xCAFEBABE', t: 'O jogo foi passar um café. Volta quando ficar pronto.', r: 'É coado. Demora mais.' },
          { c: 'ERR_AVISO_PREVIO', t: 'O executável pediu demissão. Estou conduzindo a entrevista de desligamento.', r: 'Ele citou você como motivo.' },
        ],
      ],
    },
    {
      id: 'lag',
      nome: 'Deu lag',
      niveis: [
        [
          { c: 'PING_[x=#280-640]MS', t: 'Meu ping foi para [$x]. Para mim, vocês estavam todos parados.', r: 'Já reiniciei o roteador. Está subindo agora.' },
          { c: 'PACKET_LOSS_[x=#12-38]', t: 'Estou com [$x]% de perda de pacote. Parte do que eu aperto nem chega no servidor.', r: 'Fiz o teste e a velocidade está ótima. O problema é a rota.' },
          { c: 'ERR_ROTA_LONGA', t: 'A rota da minha operadora está dando a volta [por Miami|pelo Chile|por Frankfurt] antes de chegar em São Paulo.', r: 'Liguei lá. Pediram para eu tirar da tomada e esperar 10 segundos.' },
          { c: 'ERR_UPLOAD_CHEIO', t: 'Tem alguém aqui em casa subindo vídeo e comendo todo o upload.', r: 'Já pedi para parar. Faltam [#3-12]%.' },
        ],
        [
          { c: 'ERR_WIFI_MICROONDAS', t: 'Alguém ligou o micro-ondas e o Wi-Fi foi junto.', r: 'Os dois usam 2,4 GHz. Dessa vez é ciência mesmo.' },
          { c: 'ERR_[x=4|5|6]_PAREDES', t: 'Tem [$x] paredes, uma geladeira e um aquário entre mim e o roteador.', r: 'O cabo chega até a metade do corredor. Estou negociando.' },
          { c: 'ERR_TV_EM_4K', t: 'Começou [a novela|o futebol|a série] em 4K na sala. Perdi a prioridade na rede e na família.', r: 'Sugeri ver em 720p. Não fui bem recebido.' },
          { c: 'ERR_WINDOWS_UPDATE', t: 'O Windows resolveu baixar [#4-19] GB de atualização agora. Eu nem sabia que tinha tudo isso para corrigir.', r: 'Pausei por 7 dias. Ele entendeu 7 segundos.' },
        ],
        [
          { c: 'ERR_LAG_SELETIVO', t: 'Meu lag só aparece quando alguém mira em mim. Já abri chamado.', r: 'Quando eu acerto o tiro, a conexão está ótima. É um caso raro.' },
          { c: 'ERR_CHUVA_NO_SERVIDOR', t: 'Está chovendo na cidade do servidor e minha bala molhou no caminho.', r: 'Bala molhada perde dano. Está nas notas da atualização, procura.' },
          { c: 'ERR_POMBO_NA_FIBRA', t: 'Um pombo pousou na fibra. Estou esperando ele terminar.', r: 'Terminar o quê, eu não perguntei.' },
          { c: 'ERR_PING_EMPRESTADO', t: 'Emprestei meu ping bom para um amigo e ele ainda não devolveu.', r: 'Não vou falar quem foi. Ele está nesta call.' },
        ],
        [
          { c: 'ERR_CABO_SUBMARINO', t: 'Um tubarão mordeu o cabo submarino. Exatamente o meu fio.', r: 'Ele está arrependido. Já conversamos.' },
          { c: 'ERR_CHEGUEI_NO_FUTURO', t: 'Não é lag. Eu jogo [2|3|4] segundos no futuro e vocês é que ainda não chegaram.', r: 'Já vi como esta partida termina. Melhor não contar.' },
          { c: 'ERR_DIAL_UP', t: 'A operadora me promoveu para internet discada, em homenagem aos clientes antigos.', r: 'Se alguém tirar o telefone do gancho, eu caio.' },
          { c: 'ERR_ELETRON_EM_GREVE', t: 'Meus elétrons fizeram hora extra ontem e hoje entraram em greve.', r: 'A pauta é justa. Eu apoio.' },
        ],
      ],
    },
    {
      id: 'atraso',
      nome: 'Atrasei na call',
      niveis: [
        [
          { c: 'ERR_DISCORD_UPDATE', t: 'O Discord resolveu se atualizar bem na hora em que eu fui entrar.', r: 'Atualização 1 de [#6-14].' },
          { c: 'ERR_FONE_SEM_BATERIA', t: 'Meu fone estava sem bateria e só percebi quando fui entrar.', r: 'Carregou [#8-20]%. Dá para uma partida.' },
          { c: 'ERR_JANTA_ATRASADA', t: 'A janta saiu mais tarde aqui. Já lavei a louça e estou entrando.', r: 'Lavei a minha parte da louça.' },
          { c: 'ERR_REUNIAO_ESTICOU', t: 'Minha reunião passou do horário. Estou desligando agora.', r: 'Era uma daquelas que podiam ser um e-mail.' },
        ],
        [
          { c: 'ERR_FUSO_HORARIO', t: 'Eu tinha anotado no horário de [Manaus|Fernando de Noronha|Lisboa].', r: 'Nunca fui lá, mas acompanho.' },
          { c: 'ERR_MODO_SUSPENSO', t: 'Deitei para descansar 5 minutos e o sistema entrou em suspensão.', r: 'Ninguém mexeu no mouse, aí já viu.' },
          { c: 'ERR_BANHO_EM_LOOP', t: 'Entrei no banho, tocou uma música boa e o processo parou de responder.', r: 'Era a versão ao vivo, de [#9-17] minutos.' },
          { c: 'ERR_JA_ESTOU_INDO', t: 'Quando eu disse "já estou indo", eu falava do processo, não da chegada.', r: 'Juridicamente, eu estava indo.' },
        ],
        [
          { c: 'ERR_CALL_ERRADA', t: 'Passei [#20-45] minutos na call errada e ninguém lá teve coragem de me avisar.', r: 'Fiz amigos. Vou no aniversário de um deles no sábado.' },
          { c: 'ERR_CHEGUEI_ANTES', t: 'Eu cheguei antes de todo mundo, não vi ninguém e saí. Vocês é que atrasaram.', r: 'Não tem print porque eu estava sozinho.' },
          { c: 'ERR_CADEIRA_RECLINADA', t: 'Minha cadeira gamer reclinou demais e levei [#15-40] minutos para conseguir levantar.', r: 'A alavanca fica do lado errado.' },
          { c: 'ERR_ELEVADOR', t: 'Fiquei preso no elevador.', r: 'Moro em casa. Por isso demoraram para acreditar.' },
        ],
        [
          { c: 'ERR_LINHA_DO_TEMPO', t: 'Cheguei na hora, mas na linha do tempo ao lado. Lá a gente já está ganhando.', r: 'Lá você joga melhor.' },
          { c: 'ERR_SEM_ADVOGADO', t: 'Não posso explicar o atraso sem a presença do meu advogado. Ele também está atrasado.', r: 'Ele joga de suporte.' },
          { c: 'ERR_COCHILO_CORPORATIVO', t: 'Eu estava dormindo, mas a trabalho.', r: 'É home office. A cama faz parte do escritório.' },
          { c: 'ERR_CAPIVARA', t: 'Uma capivara atravessou na minha frente e eu tive que esperar. Ela tem a preferência.', r: 'Dentro do quarto, sim.' },
        ],
      ],
    },
    {
      id: 'mal',
      nome: 'Joguei mal',
      niveis: [
        [
          { c: 'ERR_SENSIBILIDADE', t: 'Mexi na sensibilidade do mouse ontem e ainda não me acostumei.', r: 'Voltei para a antiga. Agora estranhei a antiga.' },
          { c: 'FPS_[x=#18-34]', t: 'Meu FPS caiu para [$x] bem na hora da troca de tiro.', r: 'Fora da luta fica em 144. É sempre na luta.' },
          { c: 'ERR_TECLA_TROCADA', t: 'A atualização resetou minhas teclas. Fui atirar e abri o mapa.', r: 'Pelo menos agora eu conheço o mapa.' },
          { c: 'ERR_SEM_AQUECIMENTO', t: 'Foi a primeira do dia. Eu nem tinha aquecido.', r: 'A [4|5|6|7]ª também conta como primeira, se eu levantei no meio.' },
        ],
        [
          { c: 'ERR_CADEIRA_BAIXOU', t: 'Minha cadeira desceu sozinha no meio da partida e eu perdi o ângulo.', r: 'Da altura do chão, a mira é outra.' },
          { c: 'ERR_SOL_NA_TELA', t: 'Bateu sol no monitor e eu passei a partida lutando contra o meu reflexo.', r: 'Sei que são [22|23] horas. Era um sol forte.' },
          { c: 'ERR_MAO_FRIA', t: 'Minha mão estava fria. O tempo de reação aumenta, é fisiologia.', r: 'Comprei uma luva. Piorou.' },
          { c: 'ERR_SKIN_NOVA', t: 'Estou me adaptando à skin nova. Ela tem outro peso na mão.', r: 'É só visual, mas eu sou uma pessoa visual.' },
        ],
        [
          { c: 'ERR_HUMILDADE_ALTA', t: 'Eu estava deixando vocês brilharem. Alguém precisa pensar no grupo.', r: 'De nada.' },
          { c: 'ERR_ERA_ISCA', t: 'Morrer [#9-17] vezes fazia parte do plano. Eu era a isca.', r: 'Não avisei do plano para não estragar a atuação.' },
          { c: 'ERR_HITBOX_404', t: 'Eu acertei todos. A hitbox é que não estava lá.', r: 'Na minha tela, eu fui o melhor da partida.' },
          { c: 'ERR_PESQUISA_DE_CAMPO', t: 'Estou testando como é jogar mal, para entender melhor os outros.', r: 'A pesquisa já dura [3|4|6] anos. A amostra precisa ser grande.' },
        ],
        [
          { c: 'ERR_PRIMO_JOGANDO', t: 'Quem jogou foi meu primo de [7|8|9] anos. Ele também está com a minha voz.', r: 'Ele pediu desculpas. Com a minha voz.' },
          { c: 'ERR_MONITOR_INVERTIDO', t: 'O monitor estava de cabeça para baixo e eu não quis incomodar a call com isso.', r: 'Eu também estava. Por isso demorei para notar.' },
          { c: 'ERR_CLAUSULA_7', t: 'Assinei um contrato que me impede de jogar bem até [março|sexta-feira|o fim da temporada].', r: 'Tem multa. Não posso dizer o valor.' },
          { c: 'ERR_SORTE_ESGOTADA', t: 'Gastei toda a minha sorte achando vaga [no shopping|no centro|na praia] hoje.', r: 'Na sombra. Valeu a pena.' },
        ],
      ],
    },
    {
      id: 'mudo',
      nome: 'Não respondi',
      niveis: [
        [
          { c: 'ERR_MIC_MUTADO', t: 'Falei por [2|3|5] minutos com o microfone mutado.', r: 'Foi a melhor explicação que eu já dei. Não vou repetir.' },
          { c: 'ERR_MIC_PADRAO', t: 'O Windows trocou meu microfone padrão pelo da webcam.', r: 'Troquei de volta. Agora ele escolheu o do controle.' },
          { c: 'RTC_CONECTANDO', t: 'O Discord ficou preso conectando na voz e eu não ouvia ninguém.', r: 'Saí, entrei e voltou. O clássico.' },
          { c: 'ERR_USB_SOLTO', t: 'O cabo do headset soltou do USB e eu não percebi.', r: 'Achei que vocês estavam concentrados.' },
        ],
        [
          { c: 'ERR_SUPRESSAO_DE_RUIDO', t: 'A supressão de ruído me classificou como ruído.', r: 'Tentei falar mais bonito. Continuou.' },
          { c: 'ERR_OBRA_DO_VIZINHO', t: 'O vizinho começou uma obra e eu me mutei por respeito a vocês.', r: 'Às [22|23] horas, sim. Ele é dedicado.' },
          { c: 'ERR_BOCA_CHEIA', t: 'Eu estava mastigando. Era isso ou vocês ouvirem tudo em alta definição.', r: 'Era [um pastel|um misto-quente|um pacote inteiro de salgadinho]. Vocês iam reclamar.' },
          { c: 'ERR_BLUETOOTH_NA_SALA', t: 'O fone conectou na TV da sala. Minha mãe ouviu a call inteira.', r: 'Ela mandou um abraço e discordou do seu plano.' },
        ],
        [
          { c: 'ERR_ESCUTA_ATIVA', t: 'Eu estava praticando escuta ativa. Vocês deveriam tentar.', r: 'Ouvi tudo. Só não sei repetir.' },
          { c: 'ERR_COTA_DE_PALAVRAS', t: 'Tenho um limite de palavras por dia e gastei tudo no trabalho.', r: 'Renova à meia-noite.' },
          { c: 'ERR_ACENEI', t: 'Eu respondi. Balancei a cabeça.', r: 'Duas vezes.' },
          { c: 'ERR_PAUSA_DRAMATICA', t: 'Não era silêncio, era uma pausa dramática de [#6-14] minutos.', r: 'O final ia ser incrível.' },
        ],
        [
          { c: 'ERR_PROVA_DE_MIMICA', t: 'Comecei um curso de mímica e a prova prática era hoje.', r: 'Passei.' },
          { c: 'ERR_VOZ_EM_MANUTENCAO', t: 'Minha voz está em manutenção programada. O técnico vem [terça|quinta], das 8h às 18h.', r: 'Precisa ter alguém em casa para receber.' },
          { c: 'ERR_FREQUENCIA_CANINA', t: 'Falei tudo numa frequência que só cachorro ouve. O da vizinha concordou comigo.', r: 'Ele late quando concorda.' },
          { c: 'ERR_VOTO_DE_SILENCIO', t: 'Fiz um voto de silêncio que durou exatamente a parte em que falaram do dinheiro.', r: 'Que dinheiro?' },
        ],
      ],
    },
    {
      id: 'sair',
      nome: 'Preciso sair',
      niveis: [
        [
          { c: 'BATERIA_[x=#3-9]', t: 'Minha bateria está em [$x]% e o carregador ficou em outro lugar.', r: 'É o notebook. O celular já foi.' },
          { c: 'ERR_ACORDAR_CEDO', t: 'Preciso acordar às [x=5|6] amanhã, vou nessa.', r: 'Às [$x] da manhã, sim. Alguém precisa.' },
          { c: 'ERR_ENTREGADOR', t: 'O entregador chegou, preciso descer.', r: 'Pedi faz [#50-90] minutos. Se eu não descer agora, ele vai embora.' },
          { c: 'ERR_VISITA', t: 'Chegou visita aqui em casa, vou ter que fazer sala.', r: 'Não avisaram. Nunca avisam.' },
        ],
        [
          { c: 'ERR_SO_MAIS_UMA', t: 'Falei "só mais uma" há [3|4|5] horas. Preciso honrar pelo menos uma delas.', r: 'Esta é a última mesmo. Por hoje.' },
          { c: 'ERR_COLUNA_URGENTE', t: 'Minha coluna abriu um chamado e marcou como urgente.', r: 'Eu tenho [#19-34] anos. Ela tem [#61-78].' },
          { c: 'ERR_PANELA_NO_FOGO', t: 'Deixei uma panela no fogo.', r: 'É água. Estou fazendo água.' },
          { c: 'ERR_COLEIRA', t: 'O cachorro está me olhando com a coleira na boca. Não tenho como discutir.', r: 'Ele ouviu a palavra "passeio". Agora é contrato.' },
        ],
        [
          { c: 'ERR_SAIDA_ESTRATEGICA', t: 'Vou sair enquanto estamos ganhando, para preservar a lembrança.', r: 'Está 0 a 0. Por isso mesmo.' },
          { c: 'ERR_COMPROMISSO_COM_O_TETO', t: 'Tenho um compromisso inadiável com o teto do meu quarto.', r: 'A gente se encara toda noite.' },
          { c: 'ERR_OUTRO_GRUPO', t: 'Meu outro grupo de amigos já está me esperando.', r: 'Falei a mesma coisa para eles.' },
          { c: 'ERR_REGAR_PLANTA', t: 'Preciso regar a planta. Ela só aceita água [à noite|neste horário].', r: 'É de plástico. Mesmo assim, acalma nós dois.' },
        ],
        [
          { c: 'ERR_HELICOPTERO', t: 'O helicóptero chegou. Depois eu explico.', r: 'Não vou explicar.' },
          { c: 'ERR_IDENTIDADE_SECRETA', t: 'A cidade precisa de mim.', r: 'É uma cidade pequena. Coisa rápida.' },
          { c: 'ERR_REINICIO_PENDENTE', t: 'Vou reiniciar para aplicar atualizações. Não me desliguem.', r: 'Volto na versão [2.0|3.1|1.0.1], com correções de humor.' },
          { c: 'ERR_LUA_NO_PRIVADO', t: 'A Lua me chamou no privado.', r: 'Visualizei e não respondi. Agora ela veio.' },
        ],
      ],
    },
  ];

  // O Discord aceita até 128 caracteres no status personalizado. Os testes conferem todos.
  const LIMITE_STATUS = 128;

  const STATUS = [
    {
      id: 'online',
      nome: 'Online',
      frases: [
        'Online, mas não para tarefas',
        'Respondo em até 3 dias úteis',
        'Só mais uma (esta é a [#4-11]ª)',
        'Procurando grupo, emprego e o controle da TV',
        'Carregando personalidade: [#12-88]%',
        'Em dia com os jogos, atrasado no resto',
        'Esperando vocês desde as [#19-21]h. Não é indireta',
        'Rodando no mínimo, igual ao meu PC',
        'Aberto a convites e a comida',
        'Aqui de corpo. O resto está atualizando',
      ],
    },
    {
      id: 'ausente',
      nome: 'Ausente',
      frases: [
        'Volto em 5 minutos (medida emocional)',
        'Fui buscar água. Moro longe da cozinha',
        'Em suspensão. Mexa o mouse para me acordar',
        'Meu corpo saiu, minha conta ficou',
        'Já volto. "Já" em sentido amplo',
        'Levantei para pegar uma coisa e esqueci qual',
        'O cachorro me levou para passear',
        'Procurando sinal no [2º|3º|4º] cômodo',
        'Tela apagada, alma também',
        'Descansando os olhos desde as [#14-18]h',
      ],
    },
    {
      id: 'ocupado',
      nome: 'Não perturbe',
      frases: [
        'Em ranqueada. Fale com meu advogado',
        'Perdendo em silêncio, por favor',
        'Em reunião comigo mesmo. Está tensa',
        'Ocupado fingindo que estou ocupado',
        'Meu ping está sensível hoje',
        'Compilando shaders: [#3-41] de 9.482',
        'O gato dormiu no meu colo. Não posso mais nada',
        'Foco total há [#3-9] segundos',
        'Só atendo se for pizza',
        'Concentrado em não dar Alt+Tab',
      ],
    },
    {
      id: 'invisivel',
      nome: 'Invisível',
      frases: [
        'Se você leu isto, esqueci de ficar invisível',
        'Não estou aqui. Isto é uma gravação',
        'Offline para quem me deve uma partida',
        'Sumi. Foi o ping',
        'Visto pela última vez perdendo',
        'ERR_PESSOA_NOT_FOUND',
        'Fantasma com conta para pagar',
        'Invisível, mas com opinião',
        'Modo furtivo: [#8-60] FPS e nenhum barulho',
        'Fui comprar pão em [2019|2021|2023]',
      ],
    },
  ];

  const dados = { NIVEIS, SITUACOES, STATUS, LIMITE_STATUS };
  if (typeof module !== 'undefined' && module.exports) module.exports = dados;
  else raiz.DESCULPAS = dados;
})(typeof self !== 'undefined' ? self : this);
