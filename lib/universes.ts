import type { UniverseId } from "./types";

export interface Universe {
  id: UniverseId;
  name: string;
  subtitle: string;
  description: string;
  currency: string;
  energy: string;
  attributes: string[];
  origins: { name: string; description: string }[];
  occupations: { name: string; description: string }[];
  advantages: string[];
  disadvantages: string[];
  opening: string;
  accent: string;
}

export const UNIVERSES: Universe[] = [
  {
    id: "dark-fantasy",
    name: "Dark Fantasy",
    subtitle: "Reinos em ruína, juramentos e magia perigosa",
    description: "Um mundo de fortalezas decadentes, florestas antigas e escolhas cujo preço raramente é justo.",
    currency: "coroas",
    energy: "Vigor / Mana",
    attributes: ["Força", "Agilidade", "Intelecto", "Presença", "Vontade"],
    origins: [
      { name: "Errante", description: "Aprendeu a sobreviver longe de qualquer lar seguro." },
      { name: "Nobre decaído", description: "Carrega um nome antigo e dívidas que não aparecem nos livros." },
      { name: "Filho da fronteira", description: "Conhece trilhas, presságios e costumes de comunidades isoladas." },
      { name: "Marcado pelo oculto", description: "Sobreviveu a um encontro sobrenatural que deixou sinais." },
    ],
    occupations: [
      { name: "Guardião", description: "Protege aliados e aguenta o peso da linha de frente." },
      { name: "Ocultista", description: "Interpreta símbolos e manipula forças que exigem cautela." },
      { name: "Batedor", description: "Encontra passagens, rastros e perigos antes dos demais." },
      { name: "Curandeiro", description: "Conhece ervas, tratamento de feridas e antigos rituais." },
    ],
    advantages: ["Olho para detalhes", "Vontade inabalável", "Mãos habilidosas", "Conhecedor de ervas"],
    disadvantages: ["Dívida antiga", "Juramento difícil", "Marca suspeita", "Medo recorrente"],
    opening: "O sino da capela toca três vezes, embora a torre esteja vazia há vinte anos. Na estrada enlameada, uma carroça tombada bloqueia a passagem. Há uma luz acesa dentro da mata.",
    accent: "#b77455",
  },
  {
    id: "western",
    name: "Faroeste",
    subtitle: "Poeira, fronteiras e reputações em jogo",
    description: "Cidades de madeira crescem ao redor dos trilhos; justiça, água e terra são disputadas a céu aberto.",
    currency: "dólares",
    energy: "Fôlego",
    attributes: ["Vigor", "Reflexos", "Percepção", "Carisma", "Sangue-frio"],
    origins: [
      { name: "Fazendeiro", description: "Conhece a terra, o clima e o custo de perder uma colheita." },
      { name: "Recém-chegado", description: "Veio do leste com pouco dinheiro e um passado incompleto." },
      { name: "Povo da fronteira", description: "Aprendeu a ler trilhas e negociar entre comunidades." },
      { name: "Exilado", description: "Trocou a vida antiga por uma chance de começar de novo." },
    ],
    occupations: [
      { name: "Xerife", description: "Conhece a lei local e o peso de aplicá-la sozinho." },
      { name: "Pistoleiro", description: "Mantém a calma quando a conversa termina e as mãos se movem." },
      { name: "Rastreador", description: "Segue pegadas, cavalos e rumores por longas distâncias." },
      { name: "Médico itinerante", description: "Trata ferimentos com poucos instrumentos e muita improvisação." },
    ],
    advantages: ["Pontaria firme", "Conhece todo mundo", "Cavalgada experiente", "Sangue-frio"],
    disadvantages: ["Recompensa pela cabeça", "Passado mal resolvido", "Jogo compulsivo", "Inimigo influente"],
    opening: "A locomotiva chega atrasada a Red Creek. Um vagão está lacrado por fora, e o chefe da estação insiste que ninguém o abriu. Do outro lado da rua, alguém observa a plataforma sem disfarçar.",
    accent: "#c29052",
  },
  {
    id: "investigacao",
    name: "Investigação",
    subtitle: "Pistas, testemunhos e verdades contraditórias",
    description: "Um mistério de investigação em que cada evidência precisa ser confrontada com versões humanas e falhas de memória.",
    currency: "créditos",
    energy: "Foco",
    attributes: ["Observação", "Dedução", "Lábia", "Físico", "Sangue-frio"],
    origins: [
      { name: "Morador antigo", description: "Conhece as rotinas locais e percebe quando algo muda." },
      { name: "Forasteiro", description: "Não tem vínculos na cidade e faz perguntas que os outros evitam." },
      { name: "Jornalista", description: "Sabe procurar fontes, documentos e contradições." },
      { name: "Ex-funcionário", description: "Conhece procedimentos internos e seus pontos cegos." },
    ],
    occupations: [
      { name: "Detetive", description: "Organiza pistas e testa hipóteses antes de acusar." },
      { name: "Repórter", description: "Constrói confiança e sabe quando uma história foi editada." },
      { name: "Perito", description: "Examina vestígios com método e atenção ao contexto." },
      { name: "Advogado", description: "Encontra lacunas em depoimentos e documentos oficiais." },
    ],
    advantages: ["Memória fotográfica", "Rede de contatos", "Leitura corporal", "Acesso a arquivos"],
    disadvantages: ["Caso pessoal", "Fonte pouco confiável", "Acesso suspenso", "Insônia"],
    opening: "Às 06h12, o arquivo municipal registra uma entrada que não deveria existir. O funcionário que assinou o livro está desaparecido; a câmera do corredor ficou sem sinal por exatamente quatro minutos.",
    accent: "#79a89f",
  },
  {
    id: "terror",
    name: "Terror",
    subtitle: "O cotidiano se desfaz quando ninguém está olhando",
    description: "Um suspense psicológico de pessoas comuns diante de sinais que talvez tenham explicação — ou talvez não.",
    currency: "dinheiro",
    energy: "Estabilidade",
    attributes: ["Corpo", "Reflexos", "Intelecto", "Presença", "Sanidade"],
    origins: [
      { name: "Vizinho", description: "Sabe quais sons pertencem à casa e quais começaram agora." },
      { name: "Visitante", description: "Está de passagem e ainda não entende os silêncios do lugar." },
      { name: "Profissional de saúde", description: "Aprendeu a reconhecer crises, mas não toda causa." },
      { name: "Pessoa enlutada", description: "Voltou a um lugar ligado a uma perda que não elaborou." },
    ],
    occupations: [
      { name: "Investigador amador", description: "Não desiste de uma pergunta que parece simples." },
      { name: "Paramédico", description: "Mantém alguém vivo enquanto procura ajuda." },
      { name: "Segurança", description: "Conhece rotas, fechaduras e protocolos de emergência." },
      { name: "Técnico", description: "Conserta sistemas e nota falhas impossíveis de explicar." },
    ],
    advantages: ["Atenção aos sons", "Autocontrole", "Primeiros socorros", "Conhecimento do bairro"],
    disadvantages: ["Gatilho de medo", "Privação de sono", "Segredo familiar", "Pânico em espaços fechados"],
    opening: "Às 02h17, o telefone fixo toca uma vez. Na secretária eletrônica há uma mensagem com a sua voz, gravada antes de você chegar à casa.",
    accent: "#9c829e",
  },
  {
    id: "cthulhu",
    name: "Cthulhu / Horror Cósmico",
    subtitle: "Conhecimento proibido e uma escala indiferente",
    description: "Investigações em que documentos, sonhos e coincidências apontam para algo muito maior que qualquer indivíduo.",
    currency: "dólares",
    energy: "Sanidade",
    attributes: ["Corpo", "Reflexos", "Intelecto", "Ocultismo", "Sanidade"],
    origins: [
      { name: "Acadêmico", description: "Estuda uma área respeitada, mas encontrou uma referência impossível." },
      { name: "Marinheiro", description: "Conhece o mar e as histórias que tripulações contam em voz baixa." },
      { name: "Antiquário", description: "Reconhece proveniências e falsificações em objetos antigos." },
      { name: "Sobrevivente", description: "Passou por um episódio que os relatórios oficiais simplificaram." },
    ],
    occupations: [
      { name: "Pesquisador", description: "Cruza fontes, datas e traduções com paciência." },
      { name: "Médico", description: "Avalia sintomas e separa observação de interpretação." },
      { name: "Detetive", description: "Segue pessoas e evidências sem assumir que são a mesma coisa." },
      { name: "Ocultista", description: "Conhece tradições, símbolos e os perigos da certeza." },
    ],
    advantages: ["Línguas raras", "Acesso universitário", "Intuição forte", "Disciplina mental"],
    disadvantages: ["Obra comprometora", "Dívida de favor", "Sonhos recorrentes", "Conhecimento obsessivo"],
    opening: "Um envelope sem remetente chega com uma fotografia do céu noturno. No verso, uma coordenada e uma frase: “A estrela estava aqui antes de nós”. A data impressa é de amanhã.",
    accent: "#8793a8",
  },
  {
    id: "cyberpunk",
    name: "Cyberpunk",
    subtitle: "Megacorporações, dados roubados e corpos modificados",
    description: "Uma metrópole vertical onde identidade, memória e privacidade são ativos negociáveis.",
    currency: "créditos",
    energy: "Carga Neural",
    attributes: ["Corpo", "Reflexos", "Técnica", "Influência", "Foco"],
    origins: [
      { name: "Zona periférica", description: "Cresceu longe dos serviços que a cidade promete a todos." },
      { name: "Ex-corporativo", description: "Conhece a etiqueta interna e os riscos de sair da folha de pagamento." },
      { name: "Nômade urbano", description: "Consegue atravessar redes de favores sem depender de um endereço." },
      { name: "Identidade reconstruída", description: "Documentos e memórias não contam a mesma história." },
    ],
    occupations: [
      { name: "Netrunner", description: "Entra em sistemas, contorna rastros e conhece os limites da rede." },
      { name: "Mercenário", description: "Planeja extrações e protege o grupo em território hostil." },
      { name: "Mecânico", description: "Conserta implantes, drones e máquinas com peças improváveis." },
      { name: "Fixer", description: "Liga clientes, recursos e equipes sem revelar demais." },
    ],
    advantages: ["Implante discreto", "Contato no submundo", "Identidade alternativa", "Acesso a hardware"],
    disadvantages: ["Dívida corporativa", "Rastro digital", "Implante instável", "Pessoa procurada"],
    opening: "A chuva ácida risca os letreiros do Distrito Nove. Um pacote criptografado aparece no seu terminal sem origem registrada. A mensagem tem seis segundos de vídeo — e mostra você entrando num lugar onde nunca esteve.",
    accent: "#67d6c7",
  },
];

export const getUniverse = (id: UniverseId) => UNIVERSES.find((universe) => universe.id === id) ?? UNIVERSES[0];
