"use client";

import { useState, useEffect, useRef, useCallback } from "react";

import GamificationBar from "./GamificationBar";
import GamificationDrawer from "./GamificationDrawer";
import GamificationPanel from "./GamificationPanel";
// (pode remover o GamificationPanel daqui se você for usar o Drawer + Bar)
// ============================================================
// SANITIZAÇÃO
// ============================================================
const KEY_MAP = {
  titulo:"title",head:"title",Title:"title",headline:"title",
  score:"viralScore",viral_score:"viralScore",ViralScore:"viralScore",
  resumo:"summary",description:"summary",Summary:"summary",
  categoria:"category",tipo:"category",Category:"category",
  ganchos:"hooks",Hooks:"hooks",
  roteiro:"script",Script:"script",texto:"script",
  cues:"editCues",edit_cues:"editCues",marcadores:"editCues",
};
const FALLBACK = {
  id:"fb",title:"Ideia em processamento...",viralScore:0,
  summary:"Aguardando dados.",category:"Processando",
  hooks:{curiosity:"Carregando...",authority:"Carregando...",alert:"Carregando..."},
  script:"Roteiro em processamento.",editCues:[],
};
function sanitize(raw={}) {
  const n={};
  Object.entries(raw).forEach(([k,v])=>{n[KEY_MAP[k]||k]=v;});
  const s={};
  s.id=String(n.id||Math.random().toString(36).slice(2));
  s.title=typeof n.title==="string"&&n.title.trim()?n.title.trim():FALLBACK.title;
  const sc=parseFloat(n.viralScore);
  s.viralScore=isNaN(sc)?0:Math.min(100,Math.max(0,sc));
  s.summary=typeof n.summary==="string"&&n.summary.trim()?n.summary.trim():FALLBACK.summary;
  s.category=typeof n.category==="string"&&n.category?n.category:"Curiosidade";
  if(n.hooks&&typeof n.hooks==="object"&&!Array.isArray(n.hooks)){
    s.hooks={
      curiosity:n.hooks.curiosity||n.hooks.curiosidade||FALLBACK.hooks.curiosity,
      authority:n.hooks.authority||n.hooks.autoridade||FALLBACK.hooks.authority,
      alert:n.hooks.alert||n.hooks.alerta||FALLBACK.hooks.alert,
    };
  } else if(Array.isArray(n.hooks)&&n.hooks.length>=3){
    s.hooks={curiosity:n.hooks[0],authority:n.hooks[1],alert:n.hooks[2]};
  } else { s.hooks=FALLBACK.hooks; }
  s.script=typeof n.script==="string"&&n.script.trim()?n.script.trim():FALLBACK.script;
  s.editCues=Array.isArray(n.editCues)?n.editCues:[];
  return s;
}

// ============================================================
// NICHOS
// ============================================================
const NICHES = [
  {id:"fitness",   label:"Fitness & Saúde",       icon:"💪",color:"emerald",desc:"Treinos, nutrição e bem-estar"},
  {id:"finance",   label:"Finanças & Renda",       icon:"💰",color:"amber",  desc:"Investimentos, renda extra e economia"},
  {id:"business",  label:"Empreendedorismo",       icon:"🚀",color:"blue",   desc:"Negócios, startups e liderança"},
  {id:"tech",      label:"Tecnologia & IA",        icon:"🤖",color:"cyan",   desc:"Tendências tech e IA"},
  {id:"relations", label:"Relacionamentos",        icon:"❤️",color:"red",    desc:"Amor, família e conexões"},
  {id:"mindset",   label:"Mentalidade",            icon:"🧠",color:"violet", desc:"Produtividade e desenvolvimento pessoal"},
  {id:"cooking",   label:"Culinária",              icon:"🍳",color:"orange", desc:"Receitas, dicas e gastronomia"},
  {id:"education", label:"Educação & Carreira",    icon:"🎓",color:"indigo", desc:"Estudos e mercado de trabalho"},
  {id:"beauty",    label:"Beleza & Moda",          icon:"✨",color:"pink",   desc:"Estética, tendências e autocuidado"},
  {id:"travel",    label:"Viagens",                icon:"✈️",color:"teal",   desc:"Destinos, roteiros e dicas"},
  {id:"pets",      label:"Pets & Animais",         icon:"🐾",color:"lime",   desc:"Cuidados e veterinária"},
  {id:"games",     label:"Games & Entretenimento", icon:"🎮",color:"purple", desc:"Jogos, reviews e cultura gamer"},
];
const NICHE_COLORS = {
  emerald:{card:"border-emerald-500/25 hover:border-emerald-400/50 bg-emerald-500/5",active:"border-emerald-400 bg-emerald-500/15 ring-2 ring-emerald-500/30"},
  amber:  {card:"border-amber-500/25 hover:border-amber-400/50 bg-amber-500/5",      active:"border-amber-400 bg-amber-500/15 ring-2 ring-amber-500/30"},
  blue:   {card:"border-blue-500/25 hover:border-blue-400/50 bg-blue-500/5",         active:"border-blue-400 bg-blue-500/15 ring-2 ring-blue-500/30"},
  cyan:   {card:"border-cyan-500/25 hover:border-cyan-400/50 bg-cyan-500/5",         active:"border-cyan-400 bg-cyan-500/15 ring-2 ring-cyan-500/30"},
  red:    {card:"border-red-500/25 hover:border-red-400/50 bg-red-500/5",            active:"border-red-400 bg-red-500/15 ring-2 ring-red-500/30"},
  violet: {card:"border-violet-500/25 hover:border-violet-400/50 bg-violet-500/5",   active:"border-violet-400 bg-violet-500/15 ring-2 ring-violet-500/30"},
  orange: {card:"border-orange-500/25 hover:border-orange-400/50 bg-orange-500/5",   active:"border-orange-400 bg-orange-500/15 ring-2 ring-orange-500/30"},
  indigo: {card:"border-indigo-500/25 hover:border-indigo-400/50 bg-indigo-500/5",   active:"border-indigo-400 bg-indigo-500/15 ring-2 ring-indigo-500/30"},
  pink:   {card:"border-pink-500/25 hover:border-pink-400/50 bg-pink-500/5",         active:"border-pink-400 bg-pink-500/15 ring-2 ring-pink-500/30"},
  teal:   {card:"border-teal-500/25 hover:border-teal-400/50 bg-teal-500/5",         active:"border-teal-400 bg-teal-500/15 ring-2 ring-teal-500/30"},
  lime:   {card:"border-lime-500/25 hover:border-lime-400/50 bg-lime-500/5",         active:"border-lime-400 bg-lime-500/15 ring-2 ring-lime-500/30"},
  purple: {card:"border-purple-500/25 hover:border-purple-400/50 bg-purple-500/5",   active:"border-purple-400 bg-purple-500/15 ring-2 ring-purple-500/30"},
};

// ============================================================
// GERADOR DE IDEIAS
// Regra de ouro: notícia = contexto invisível. Roteiro = voz autoral.
// PROIBIDO: citar datas, estudos, pesquisas, "notícias recentes", linguagem jornalística.
// OBRIGATÓRIO: insights pessoais, quebra de crenças, opiniões, provocações, aprendizado.
// ============================================================
function generateIdeas(nicheLabel, customSubject) {
  const s = customSubject || nicheLabel;
  return [
    {
      id: `${Date.now()}-1`,
      title: `A crença sobre ${s} que está te travando sem você perceber`,
      viralScore: Math.floor(Math.random() * 12) + 87,
      summary: `Quebra de crença central do nicho. Provoca identificação imediata e gera comentários de quem se reconhece no padrão descrito.`,
      category: "Polêmica",
      hooks: {
        curiosity: `Tem uma crença sobre ${s} que quase todo mundo carrega — e ela é exatamente o que está impedindo o resultado.`,
        authority: `Depois de tudo que vivi em ${s}, percebi que o maior obstáculo nunca foi falta de informação. Foi uma crença errada que ninguém questiona.`,
        alert: `Você pode estar trabalhando duro em ${s} na direção completamente errada — e achando que o problema é esforço.`,
      },
      script: `Eu preciso te contar uma coisa que demorei muito para enxergar sobre ${s}.

A maioria das pessoas que não consegue resultado nessa área não tem problema de conhecimento. Não tem problema de disciplina. Tem um problema de crença.

[TROCA DE ÂNGULO] Existe uma narrativa que o mercado repete tanto que virou verdade absoluta. E essa narrativa é conveniente para quem vende solução, mas péssima para quem precisa de resultado real.

A narrativa é essa: se você não está evoluindo em ${s}, é porque não está se dedicando o suficiente.

Errado. Completamente errado.

[TROCA DE ÂNGULO] Eu já fui essa pessoa. Dedicação máxima, resultado mínimo. Sabe o que faltava? Não era mais esforço. Era clareza sobre o que realmente move o ponteiro em ${s}.

Quando eu parei de otimizar o que parecia importante e comecei a focar no que era essencial, tudo mudou. Não porque trabalhei mais. Porque trabalhei no lugar certo.

[CALL TO ACTION] Me fala nos comentários: qual é a crença sobre ${s} que você carrega e nunca questionou? Quero ler.`,
    },
    {
      id: `${Date.now()}-2`,
      title: `O que eu faria diferente se começasse em ${s} do zero hoje`,
      viralScore: Math.floor(Math.random() * 12) + 78,
      summary: `Formato de aprendizado reverso com alta taxa de salvamento. Voz experiente compartilhando atalhos — não conselhos genéricos.`,
      category: "Dica",
      hooks: {
        curiosity: `Se eu fosse começar em ${s} do zero hoje, eu não repetiria nenhum dos erros que cometi. Vou te contar o caminho curto.`,
        authority: `Tudo que aprendi sobre ${s} me custou tempo, dinheiro e energia. Você não precisa pagar o mesmo preço.`,
        alert: `Tem um caminho longo e um caminho inteligente em ${s}. A maioria das pessoas toma o longo sem perceber.`,
      },
      script: `Se eu pudesse voltar no tempo e começar em ${s} do zero, eu faria três coisas completamente diferentes.

Não porque o caminho que percorri foi errado. Mas porque aprendi, na prática, o que realmente importa — e o que é só ruído disfarçado de essencial.

[TROCA DE ÂNGULO] Primeira coisa: eu pararia de consumir antes de produzir. Em ${s}, a armadilha mais comum é se preparar para sempre e nunca executar. Informação sem aplicação é só acúmulo de ansiedade.

Segunda coisa: eu escolheria um problema específico para resolver, não um assunto amplo para dominar. ${s} é um oceano. Você não precisa nadar tudo — precisa chegar em algum lugar.

[TROCA DE ÂNGULO] Terceira coisa, e essa é a mais importante: eu teria pedido feedback antes de achar que estava pronto. A maior perda de tempo em ${s} é trabalhar no escuro achando que está no caminho certo.

O feedback antecipa o que a experiência levaria anos para ensinar.

[CALL TO ACTION] Qual dessas três você mais precisava ouvir hoje? Comenta aqui — quero saber onde você está nessa jornada.`,
    },
    {
      id: `${Date.now()}-3`,
      title: `Ninguém fala sobre esse lado de ${s} — e deveria`,
      viralScore: Math.floor(Math.random() * 10) + 72,
      summary: `Ângulo ignorado pelo mercado. Gera curiosidade genuína e posiciona o criador como alguém que pensa diferente — não apenas repete o óbvio.`,
      category: "Curiosidade",
      hooks: {
        curiosity: `Existe um lado de ${s} que o mercado ignora completamente — e é exatamente onde mora a maior oportunidade.`,
        authority: `Depois de mergulhar fundo em ${s}, cheguei a uma conclusão que vai na contramão do que a maioria ensina.`,
        alert: `Todo mundo fala sobre o que fazer em ${s}. Ninguém fala sobre o que para de funcionar quando você muda de nível.`,
      },
      script: `Tem uma conversa que eu raramente vejo acontecer sobre ${s}.

Todo mundo fala sobre como entrar, como crescer, como ter resultado. Mas ninguém fala sobre o que muda quando você passa de um nível para o outro nessa área.

[TROCA DE ÂNGULO] E isso importa muito. Porque a estratégia que te leva do zero ao primeiro resultado em ${s} não é a mesma que te leva do primeiro resultado para a consistência real.

Eu aprendi isso da forma mais difícil: continuei usando o que funcionou antes, esperando os mesmos resultados, e estranhando quando o retorno foi diminuindo.

Não era falta de esforço. Era falta de atualização de estratégia.

[TROCA DE ÂNGULO] Em ${s}, o jogo muda conforme você avança. O que é inteligente no começo vira limitante no meio. O que é essencial no meio vira irrelevante lá na frente.

Entender isso — e ajustar antes que os resultados caiam — é o que separa quem cresce de quem estagna.

[CALL TO ACTION] Em qual fase você está em ${s} agora? Me conta nos comentários — quero entender onde você está preso.`,
    },
    {
      id: `${Date.now()}-4`,
      title: `A virada que ninguém vê em ${s} — acontece antes do resultado`,
      viralScore: Math.floor(Math.random() * 10) + 80,
      summary: `Storytelling de processo interno, não de conquista. Conecta com quem está no meio do caminho — o público mais valioso e mais ignorado.`,
      category: "Autoridade",
      hooks: {
        curiosity: `A virada mais importante que tive em ${s} não apareceu em nenhum número. Aconteceu antes disso — e quase não percebi.`,
        authority: `Posso te dizer exatamente quando minha relação com ${s} mudou. Não foi quando o resultado apareceu. Foi antes.`,
        alert: `Se você está esperando o resultado aparecer para acreditar que está no caminho certo em ${s}, você está olhando para o sinal errado.`,
      },
      script: `Tem um momento que ninguém fala sobre em ${s}. O momento que antecede o resultado.

Todo mundo mostra o antes e o depois. Ninguém mostra o durante — que é justamente onde a virada acontece.

[TROCA DE ÂNGULO] No meu caso, a mudança real em ${s} não foi visível no começo. Não teve número, não teve marco, não teve celebração. Teve uma percepção silenciosa de que eu estava operando de um lugar diferente.

Parei de agir por ansiedade e comecei a agir por clareza. Parei de fazer para provar e comecei a fazer para construir.

Essa virada interna aconteceu semanas antes de qualquer resultado externo aparecer.

[TROCA DE ÂNGULO] E é por isso que tanta gente desiste em ${s} antes da hora. Elas abandonam o processo exatamente quando a virada já começou — só não deu para ver ainda.

O resultado é sempre atrasado em relação à decisão. Sempre.

[CALL TO ACTION] Me conta: você já viveu esse momento em ${s}? Aquele em que você sabia, lá dentro, que algo tinha mudado — mesmo sem resultado ainda? Quero ler sua história.`,
    },
  ];
}

// ============================================================
// HOOK ENGINE
// ============================================================
function useViralEngine() {
  const [ideas,setIdeas]=useState([]);
  const [loading,setLoading]=useState(false);
  const [currentSearch,setCurrentSearch]=useState(null);
  const [loadingStep,setLoadingStep]=useState(0);

  const searchIdeas=useCallback(async(nicheLabel,customSubject)=>{
    setLoading(true);setIdeas([]);setLoadingStep(0);
    setCurrentSearch({niche:nicheLabel,subject:customSubject||nicheLabel});
    for(let i=0;i<6;i++){await new Promise(r=>setTimeout(r,360));setLoadingStep(i);}
    setIdeas(generateIdeas(nicheLabel,customSubject).map(item=>{try{return sanitize(item);}catch{return{...FALLBACK,id:Math.random().toString(36).slice(2)};}}));
    setLoading(false);
  },[]);

  const ingestRawData=useCallback((raw)=>{
    const arr=Array.isArray(raw)?raw:[raw];
    setIdeas(prev=>[...arr.map(item=>{try{return sanitize(item);}catch{return{...FALLBACK,id:Math.random().toString(36).slice(2)};}}), ...prev]);
  },[]);

  const reset=useCallback(()=>{setIdeas([]);setCurrentSearch(null);setLoading(false);setLoadingStep(0);},[]);
  return{ideas,loading,currentSearch,loadingStep,searchIdeas,ingestRawData,reset};
}

// ============================================================
// UTILITÁRIOS VISUAIS
// ============================================================
const CAT={
  Polêmica:   {bg:"bg-red-500/15",   border:"border-red-500/40",   text:"text-red-400",   dot:"bg-red-400",   bar:"from-red-500"},
  Dica:       {bg:"bg-emerald-500/15",border:"border-emerald-500/40",text:"text-emerald-400",dot:"bg-emerald-400",bar:"from-emerald-500"},
  Curiosidade:{bg:"bg-violet-500/15",border:"border-violet-500/40",text:"text-violet-400",dot:"bg-violet-400",bar:"from-violet-500"},
  Autoridade: {bg:"bg-blue-500/15",  border:"border-blue-500/40",  text:"text-blue-400",  dot:"bg-blue-400",  bar:"from-blue-500"},
  Processando:{bg:"bg-slate-500/15", border:"border-slate-500/40", text:"text-slate-400", dot:"bg-slate-400", bar:"from-slate-500"},
};
const getCat=(c)=>CAT[c]||CAT.Curiosidade;

const SCORE_COLOR=(s)=>{
  if(s>=90)return{ring:"#22c55e",glow:"0 0 18px #22c55e55",text:"text-green-400",label:"Explosivo"};
  if(s>=75)return{ring:"#f59e0b",glow:"0 0 18px #f59e0b55",text:"text-amber-400",label:"Alto"};
  if(s>=60)return{ring:"#3b82f6",glow:"0 0 18px #3b82f655",text:"text-blue-400",label:"Médio"};
  return{ring:"#64748b",glow:"none",text:"text-slate-400",label:"Baixo"};
};

const IMPACT=["NUNCA","SEMPRE","SEGREDO","REVELADO","VIRAL","URGENTE","EXCLUSIVO","ERRO","PARE","AGORA","INCRÍVEL","COMPROVADO","MÉTODO","RESULTADO","MITO","ABSURDA"];
function hiWords(text){
  const re=new RegExp(`\\b(${IMPACT.join("|")})\\b`,"gi");
  return text.split(re).map((p,i)=>IMPACT.map(w=>w.toUpperCase()).includes(p.toUpperCase())?<strong key={i} className="text-amber-300 font-black">{p}</strong>:p);
}
function hiScript(text){
  const ms=[];const re=/\[([^\]]+)\]/g;let m;
  while((m=re.exec(text))!==null)ms.push({start:m.index,end:m.index+m[0].length,label:m[1]});
  const parts=[];let last=0;
  ms.forEach((match,i)=>{
    if(match.start>last)parts.push(<span key={`t${i}`}>{hiWords(text.slice(last,match.start))}</span>);
    parts.push(<span key={`c${i}`} className="inline-flex items-center gap-1 mx-1 px-2 py-0.5 rounded text-xs font-bold bg-cyan-400/20 text-cyan-300 border border-cyan-400/30">✦ {match.label}</span>);
    last=match.end;
  });
  if(last<text.length)parts.push(<span key="tail">{hiWords(text.slice(last))}</span>);
  return parts;
}

// ============================================================
// SCORE RING
// ============================================================
function ScoreRing({score}){
  const{ring,glow,text,label}=SCORE_COLOR(score);
  const r=26,circ=2*Math.PI*r,dash=(score/100)*circ;
  return(
    <div className="flex flex-col items-center gap-1">
      <div className="relative flex items-center justify-center w-16 h-16">
        <svg className="absolute inset-0 -rotate-90" width="64" height="64" viewBox="0 0 64 64">
          <circle cx="32" cy="32" r={r} fill="none" stroke="#1e293b" strokeWidth="5"/>
          <circle cx="32" cy="32" r={r} fill="none" stroke={ring} strokeWidth="5"
            strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
            style={{filter:score>0?`drop-shadow(${glow})`:"none",transition:"stroke-dasharray 1s ease"}}/>
        </svg>
        <span className={`text-sm font-black z-10 ${text}`}>{score}%</span>
      </div>
      <span className={`text-[10px] font-bold uppercase tracking-wider ${text}`}>{label}</span>
    </div>
  );
}

// ============================================================
// TELEPROMPTER (Play button top-right)
// ============================================================
function Teleprompter({script,title,hookType,onClose}){
  const scrollRef=useRef(null);
  const animRef=useRef(null);
  const[speed,setSpeed]=useState(2);
  const[running,setRunning]=useState(false);
  const[progress,setProgress]=useState(0);

  useEffect(()=>{
    if(running){
      const scroll=()=>{
        if(!scrollRef.current)return;
        const el=scrollRef.current;
        el.scrollTop+=speed*0.5;
        const max=el.scrollHeight-el.clientHeight;
        setProgress(max>0?(el.scrollTop/max)*100:0);
        if(el.scrollTop<max)animRef.current=requestAnimationFrame(scroll);
        else setRunning(false);
      };
      animRef.current=requestAnimationFrame(scroll);
    } else {if(animRef.current)cancelAnimationFrame(animRef.current);}
    return()=>{if(animRef.current)cancelAnimationFrame(animRef.current);};
  },[running,speed]);

  const doReset=()=>{setRunning(false);setProgress(0);if(scrollRef.current)scrollRef.current.scrollTop=0;};

  return(
    <div className="fixed inset-0 z-50 flex flex-col bg-black">
      {/* Barra de progresso */}
      <div className="h-1 bg-slate-800 flex-shrink-0">
        <div className="h-full bg-gradient-to-r from-cyan-500 to-violet-500 transition-all duration-300" style={{width:`${progress}%`}}/>
      </div>

      {/* Header com PLAY no canto superior direito */}
      <div className="flex items-center justify-between px-5 py-3 bg-black border-b border-slate-800/80 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"/>
          <div>
            <p className="text-xs font-black text-slate-300 uppercase tracking-widest">Modo Gravação</p>
            <p className="text-xs text-slate-500 truncate max-w-[200px] sm:max-w-sm">{title}</p>
          </div>
        </div>

        {/* Controles lado direito */}
        <div className="flex items-center gap-3">
          {/* Speed */}
          <div className="hidden sm:flex items-center gap-2">
            <span className="text-slate-500 text-xs">Velocidade</span>
            <input type="range" min={0.5} max={6} step={0.5} value={speed}
              onChange={e=>setSpeed(Number(e.target.value))}
              className="w-20 accent-cyan-400"/>
            <span className="text-cyan-400 text-xs font-bold w-6">{speed}x</span>
          </div>

          {/* Reiniciar */}
          <button onClick={doReset}
            className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 text-xs font-semibold hover:bg-slate-700 transition-all hidden sm:block">
            ↺
          </button>

          {/* PLAY — botão principal, canto superior direito */}
          <button onClick={()=>setRunning(r=>!r)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-black transition-all ${
              running
                ?"bg-red-500/20 border border-red-500/50 text-red-300 hover:bg-red-500/30"
                :"bg-gradient-to-r from-cyan-500 to-violet-500 text-white hover:opacity-90 shadow-lg shadow-violet-500/30"
            }`}>
            {running ? <>⏸ Pausar</> : <>▶ Play</>}
          </button>

          <button onClick={onClose} className="text-slate-500 hover:text-white text-xl leading-none ml-1">✕</button>
        </div>
      </div>

      {/* Speed mobile */}
      <div className="sm:hidden flex items-center gap-3 px-5 py-2 bg-black border-b border-slate-800/50">
        <span className="text-slate-500 text-xs">Velocidade</span>
        <input type="range" min={0.5} max={6} step={0.5} value={speed}
          onChange={e=>setSpeed(Number(e.target.value))} className="flex-1 accent-cyan-400"/>
        <span className="text-cyan-400 text-xs font-bold w-6">{speed}x</span>
        <button onClick={doReset} className="text-slate-400 text-sm">↺</button>
      </div>

      {/* Roteiro scrollável */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 py-12 md:px-20 lg:px-40">
        <div className="max-w-2xl mx-auto space-y-8">
          {script.split("\n\n").map((para,i)=>(
            <p key={i} className={`leading-relaxed font-medium ${
              i===0
                ?"text-3xl md:text-4xl text-white font-black"
                :"text-2xl md:text-3xl text-slate-100"
            }`}>
              {i===0 ? para : hiScript(para)}
            </p>
          ))}
          <div className="h-48"/>
        </div>
      </div>

      {/* Legenda de marcadores */}
      <div className="flex-shrink-0 bg-black border-t border-slate-800/50 px-4 py-2 flex items-center gap-4 justify-center flex-wrap">
        <span className="text-slate-600 text-xs">Marcadores:</span>
        <span className="text-xs px-2 py-0.5 rounded bg-cyan-400/15 border border-cyan-400/30 text-cyan-300">✦ CUE</span>
        <strong className="text-amber-300 text-xs font-black">PALAVRA DE IMPACTO</strong>
      </div>
    </div>
  );
}

// ============================================================
// TELA DE ROTEIRO (nova "aba" que sobrepõe o dashboard)
// ============================================================
const HOOK_CONFIG={
  curiosity:{label:"Curiosidade",icon:"🔍",color:"violet",activeBg:"bg-violet-500/20 border-violet-400",activeText:"text-violet-200",previewBg:"bg-violet-500/10 border-violet-500/30",previewText:"text-violet-100"},
  authority:{label:"Autoridade", icon:"📊",color:"blue",  activeBg:"bg-blue-500/20 border-blue-400",   activeText:"text-blue-200",   previewBg:"bg-blue-500/10 border-blue-500/30",   previewText:"text-blue-100"},
  alert:    {label:"Alerta",     icon:"🚨",color:"red",   activeBg:"bg-red-500/20 border-red-400",     activeText:"text-red-200",    previewBg:"bg-red-500/10 border-red-500/30",     previewText:"text-red-100"},
};

function ScriptPage({idea,onBack}){
  const[selectedHook,setSelectedHook]=useState("curiosity");
  const[teleOpen,setTeleOpen]=useState(false);
  const[copied,setCopied]=useState(false);
  const hk=HOOK_CONFIG[selectedHook];
  const catStyle=getCat(idea.category);
  const fullScript=`${idea.hooks[selectedHook]}\n\n${idea.script}`;

  const copy=()=>{navigator.clipboard.writeText(fullScript).then(()=>{setCopied(true);setTimeout(()=>setCopied(false),2000);});};

  return(
    <>
    <div className="min-h-screen bg-slate-950 flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/95 backdrop-blur-xl flex-shrink-0">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={onBack}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 text-xs font-semibold hover:bg-slate-700 transition-all flex-shrink-0">
              ← Voltar
            </button>
            <div className="min-w-0">
              <p className="text-xs text-slate-500 hidden sm:block">Roteiro completo</p>
              <h1 className="text-sm font-bold text-white truncate">{idea.title}</h1>
            </div>
          </div>

          {/* PLAY — canto superior direito da página do roteiro */}
          <button onClick={()=>setTeleOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 text-white text-sm font-black hover:opacity-90 transition-all shadow-lg shadow-violet-500/25 flex-shrink-0">
            ▶ Play
          </button>
        </div>
      </header>

      {/* Conteúdo */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-4 py-8 space-y-8">

          {/* Info da ideia */}
          <div className="flex items-start gap-4">
            <div className="flex-1 space-y-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border ${catStyle.bg} ${catStyle.border} ${catStyle.text}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${catStyle.dot}`}/>
                  {idea.category}
                </span>
              </div>
              <h2 className="text-xl font-black text-white leading-snug">{idea.title}</h2>
              <p className="text-slate-400 text-sm leading-relaxed">{idea.summary}</p>
            </div>
            <ScoreRing score={idea.viralScore}/>
          </div>

          {/* Seletor de Hook */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="text-xs font-black text-white uppercase tracking-widest">⚡ Hook de 3 segundos</span>
              <div className="h-px flex-1 bg-slate-700/60"/>
            </div>
            <p className="text-xs text-slate-500">Escolha o tipo de abertura que será integrado no início do roteiro.</p>

            {/* 3 opções de hook */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {Object.entries(HOOK_CONFIG).map(([key,cfg])=>{
                const isActive=selectedHook===key;
                return(
                  <button key={key} onClick={()=>setSelectedHook(key)}
                    className={`flex flex-col gap-2 p-4 rounded-2xl border text-left transition-all duration-200 ${
                      isActive?`${cfg.activeBg} ${cfg.activeText}`:"bg-slate-800/60 border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-200"
                    }`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{cfg.icon}</span>
                        <span className="text-xs font-black uppercase tracking-wider">{cfg.label}</span>
                      </div>
                      {isActive&&<span className="text-xs font-bold bg-white/20 rounded-full px-2 py-0.5">✓ Ativo</span>}
                    </div>
                    <p className="text-xs leading-relaxed opacity-80 line-clamp-3">{idea.hooks[key]}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Roteiro completo */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="text-xs font-black text-white uppercase tracking-widest">📝 Roteiro Completo</span>
              <div className="h-px flex-1 bg-slate-700/60"/>
              <button onClick={copy}
                className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-400 text-xs font-semibold hover:bg-slate-700 hover:text-slate-200 transition-all">
                {copied?"✓ Copiado":"⎘ Copiar"}
              </button>
            </div>

            <div className="rounded-2xl overflow-hidden border border-slate-700/50 bg-slate-900/60">
              {/* Gancho destacado */}
              <div className={`px-6 py-5 border-b border-slate-700/40 ${hk.previewBg}`}>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">
                  {hk.icon} Hook de abertura — {hk.label}
                </p>
                <p className={`text-lg font-black leading-relaxed ${hk.previewText}`}>
                  {idea.hooks[selectedHook]}
                </p>
              </div>

              {/* Corpo */}
              <div className="px-6 py-6 space-y-5">
                {idea.script.split("\n\n").map((para,i)=>(
                  <p key={i} className="text-slate-200 text-sm leading-relaxed">{hiScript(para)}</p>
                ))}
              </div>
            </div>
          </div>

          {/* CTA de modo gravação */}
          <div className="rounded-2xl border border-cyan-500/20 bg-cyan-500/5 p-5 flex flex-col sm:flex-row items-center gap-4">
            <div className="flex-1 text-center sm:text-left">
              <p className="text-white font-bold text-sm">Pronto para gravar?</p>
              <p className="text-slate-400 text-xs mt-0.5">O teleprompter exibe o roteiro com rolagem automática enquanto você grava.</p>
            </div>
            <button onClick={()=>setTeleOpen(true)}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 text-white text-sm font-black hover:opacity-90 transition-all shadow-lg shadow-violet-500/20 flex-shrink-0">
              ▶ Play — Modo Gravação
            </button>
          </div>

        </div>
      </div>
    </div>

    {/* Teleprompter */}
    {teleOpen&&<Teleprompter script={fullScript} title={idea.title} hookType={selectedHook} onClose={()=>setTeleOpen(false)}/>}
    </>
  );
}

// ============================================================
// IDEA CARD — limpo, direto ao ponto
// ============================================================
const HOOK_LABELS={
  curiosity:{label:"Curiosidade",icon:"🔍",cls:"bg-violet-500/15 border-violet-500/40 text-violet-300"},
  authority:{label:"Autoridade", icon:"📊",cls:"bg-blue-500/15 border-blue-500/40 text-blue-300"},
  alert:    {label:"Alerta",     icon:"🚨",cls:"bg-red-500/15 border-red-500/40 text-red-300"},
};

function IdeaCard({idea,onViewScript,index}){
  const[hookOpen,setHookOpen]=useState(false);
  const[activeHook,setActiveHook]=useState("curiosity");
  const catStyle=getCat(idea.category);
  const{text:scoreText}=SCORE_COLOR(idea.viralScore);

  return(
    <div className="rounded-2xl border border-slate-700/50 bg-slate-900/70 flex flex-col overflow-hidden"
      style={{animation:"fadeUp 0.4s ease both",animationDelay:`${index*90}ms`}}>
      <style>{`@keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}`}</style>

      {/* Faixa de cor por categoria */}
      <div className={`h-1 w-full bg-gradient-to-r ${catStyle.bar}/60 to-transparent`}/>

      <div className="p-5 flex flex-col gap-4 flex-1">

        {/* Score + Categoria + Título */}
        <div className="flex gap-3 items-start">
          <ScoreRing score={idea.viralScore}/>
          <div className="flex-1 min-w-0 space-y-2">
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border ${catStyle.bg} ${catStyle.border} ${catStyle.text}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${catStyle.dot}`}/>
              {idea.category}
            </span>
            <h3 className="text-white font-bold text-sm leading-snug">{idea.title}</h3>
          </div>
        </div>

        <p className="text-slate-400 text-xs leading-relaxed">{idea.summary}</p>

        {/* Divider */}
        <div className="h-px bg-slate-800"/>

        {/* Botões */}
        <div className="flex flex-col gap-2">

          {/* Hook de 3s */}
          <button onClick={()=>setHookOpen(o=>!o)}
            className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl border text-xs font-bold transition-all duration-200 ${
              hookOpen
                ?"bg-amber-500/10 border-amber-400/40 text-amber-300"
                :"bg-slate-800/60 border-slate-700 text-slate-300 hover:border-slate-500 hover:text-white"
            }`}>
            <span className="flex items-center gap-2">⚡ Hook de 3 segundos</span>
            <span className="text-slate-500">{hookOpen?"▲":"▼"}</span>
          </button>

          {/* Hook expandível */}
          {hookOpen&&(
            <div className="rounded-xl overflow-hidden border border-slate-700/40 bg-slate-950/60">
              {/* Abas */}
              <div className="flex border-b border-slate-800">
                {Object.entries(HOOK_LABELS).map(([key,{label,icon,cls}])=>(
                  <button key={key} onClick={()=>setActiveHook(key)}
                    className={`flex-1 py-2 text-xs font-bold transition-all ${
                      activeHook===key?`border-b-2 ${
                        key==="curiosity"?"border-violet-400 text-violet-300 bg-violet-500/10":
                        key==="authority"?"border-blue-400 text-blue-300 bg-blue-500/10":
                                         "border-red-400 text-red-300 bg-red-500/10"
                      }`:"text-slate-500 hover:text-slate-300"
                    }`}>
                    {icon} {label}
                  </button>
                ))}
              </div>
              {/* Texto do hook ativo */}
              <div className="p-4">
                <p className="text-slate-200 text-xs leading-relaxed">
                  {idea.hooks[activeHook]}
                </p>
                <button onClick={()=>navigator.clipboard.writeText(idea.hooks[activeHook])}
                  className="mt-2 text-slate-500 hover:text-slate-300 text-xs transition-colors">
                  ⎘ Copiar gancho
                </button>
              </div>
            </div>
          )}

          {/* Ver Roteiro */}
          <button onClick={()=>onViewScript(idea)}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500/20 to-violet-500/20 border border-cyan-400/30 text-cyan-300 text-xs font-bold hover:from-cyan-500/30 hover:to-violet-500/30 hover:border-cyan-400/50 transition-all flex items-center justify-center gap-2">
            📝 Ver Roteiro Completo →
          </button>
        </div>
      </div>
    </div>
  );
}

function SkeletonCard(){
  return(
    <div className="rounded-2xl border border-slate-700/30 bg-slate-900/40 overflow-hidden animate-pulse">
      <div className="h-1 bg-slate-800"/>
      <div className="p-5 space-y-3">
        <div className="flex gap-3">
          <div className="w-16 h-16 rounded-full bg-slate-800 flex-shrink-0"/>
          <div className="flex-1 space-y-2 pt-1">
            <div className="h-3 w-20 rounded bg-slate-800"/>
            <div className="h-4 w-full rounded bg-slate-800"/>
            <div className="h-4 w-2/3 rounded bg-slate-800"/>
          </div>
        </div>
        <div className="h-3 w-full rounded bg-slate-800"/>
        <div className="h-3 w-4/5 rounded bg-slate-800"/>
        <div className="h-9 w-full rounded-xl bg-slate-800 mt-2"/>
        <div className="h-9 w-full rounded-xl bg-slate-800/60"/>
      </div>
    </div>
  );
}

// ============================================================
// TELA 1 — Seleção de Nicho
// ============================================================
const SUGGESTIONS=["como emagrecer rápido","renda extra em 2025","produtividade extrema","relacionamento saudável","investir sendo CLT","ChatGPT para iniciantes"];

function SearchScreen({onSearch}){
  const[selectedNiche,setSelectedNiche]=useState(null);
  const[customSubject,setCustomSubject]=useState("");
  const[mode,setMode]=useState("niche");
  const inputRef=useRef(null);
  const canSearch=mode==="niche"?!!selectedNiche:customSubject.trim().length>=3;

  const handleSearch=()=>{
    if(!canSearch)return;
    if(mode==="niche")onSearch(selectedNiche.label,null);
    else onSearch(customSubject.trim(),customSubject.trim());
  };

  useEffect(()=>{if(mode==="custom"&&inputRef.current)inputRef.current.focus();},[mode]);

  return(
    <div className="min-h-screen bg-slate-950 flex flex-col items-center px-4 py-12 relative overflow-hidden">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_45%_at_50%_-5%,rgba(99,102,241,0.2),transparent)]"/>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_40%_30%_at_85%_85%,rgba(6,182,212,0.07),transparent)]"/>
      </div>
      <div className="relative w-full max-w-5xl mx-auto flex flex-col gap-10">
        <div className="flex flex-col items-center gap-3 text-center pt-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-violet-600 shadow-lg shadow-violet-500/25 text-white font-black text-lg">V</div>
            <span className="text-lg font-black text-white">ViralScript <span className="text-cyan-400">IA</span></span>
          </div>
          <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight leading-tight">
            Sobre qual nicho você quer<br/>
            <span className="bg-gradient-to-r from-cyan-400 via-violet-400 to-pink-400 bg-clip-text text-transparent">roteiros virais?</span>
          </h1>
          <p className="text-slate-400 text-sm max-w-md leading-relaxed">
            Escolha o nicho → veja as ideias → selecione o hook de 3s → roteiro completo → grave com teleprompter.
          </p>
        </div>

        <div className="flex justify-center">
          <div className="flex bg-slate-900 border border-slate-700/60 rounded-2xl p-1 gap-1">
            {[{id:"niche",label:"🎯  Escolher nicho"},{id:"custom",label:"✏️  Digitar assunto"}].map(({id,label})=>(
              <button key={id} onClick={()=>setMode(id)}
                className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${mode===id?"bg-slate-700 text-white shadow":"text-slate-400 hover:text-slate-200"}`}>
                {label}
              </button>
            ))}
          </div>
        </div>

        {mode==="niche"&&(
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {NICHES.map(niche=>{
              const s=NICHE_COLORS[niche.color];
              const isActive=selectedNiche?.id===niche.id;
              return(
                <button key={niche.id} onClick={()=>setSelectedNiche(isActive?null:niche)}
                  className={`relative flex flex-col items-start gap-2 p-4 rounded-2xl border transition-all duration-200 text-left ${isActive?s.active:`${s.card} border`}`}>
                  {isActive&&<span className="absolute top-2.5 right-2.5 bg-white/20 text-white rounded-full w-4 h-4 flex items-center justify-center text-xs font-bold">✓</span>}
                  <span className="text-2xl">{niche.icon}</span>
                  <div>
                    <p className="text-xs font-bold text-slate-100 leading-tight">{niche.label}</p>
                    <p className="text-xs text-slate-500 mt-0.5 hidden sm:block leading-snug">{niche.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {mode==="custom"&&(
          <div className="flex flex-col gap-4 max-w-2xl mx-auto w-full">
            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-lg pointer-events-none">🔍</div>
              <input ref={inputRef} type="text" value={customSubject}
                onChange={e=>setCustomSubject(e.target.value)}
                onKeyDown={e=>e.key==="Enter"&&canSearch&&handleSearch()}
                placeholder="Ex: como investir sendo CLT, receita fit rápida..."
                className="w-full pl-12 pr-12 py-4 rounded-2xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-cyan-500/70 focus:ring-2 focus:ring-cyan-500/20 transition-all"/>
              {customSubject&&<button onClick={()=>setCustomSubject("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 text-lg leading-none">✕</button>}
            </div>
            {customSubject.length>0&&customSubject.length<3&&<p className="text-xs text-red-400 pl-1">Digite pelo menos 3 caracteres.</p>}
            <div className="space-y-2">
              <p className="text-xs text-slate-500 font-semibold">Sugestões:</p>
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map(s=>(
                  <button key={s} onClick={()=>setCustomSubject(s)}
                    className="px-3 py-1.5 rounded-full bg-slate-800 border border-slate-700 text-slate-400 text-xs hover:border-slate-500 hover:text-slate-200 transition-all">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-col items-center gap-3 pb-8">
          <button onClick={handleSearch} disabled={!canSearch}
            className={`w-full max-w-sm py-4 rounded-2xl text-sm font-black uppercase tracking-widest transition-all duration-300 ${
              canSearch
                ?"bg-gradient-to-r from-cyan-500 to-violet-500 text-white hover:opacity-90 shadow-lg shadow-violet-500/25 hover:-translate-y-0.5"
                :"bg-slate-800 text-slate-600 border border-slate-700 cursor-not-allowed"
            }`}>
            {canSearch?"🚀  Gerar roteiros virais":mode==="niche"?"Selecione um nicho acima":"Digite o assunto"}
          </button>
          {canSearch&&(
            <p className="text-xs text-slate-500">
              Gerando para: <span className="text-cyan-400 font-semibold">{mode==="niche"?selectedNiche?.label:`"${customSubject}"`}</span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// TELA 2 — Loading
// ============================================================
const LOADING_STEPS=[
  {label:"Analisando tendências do nicho...",    icon:"🔍"},
  {label:"Buscando dados de viralidade...",      icon:"📡"},
  {label:"Criando ângulos únicos...",            icon:"🧠"},
  {label:"Gerando hooks de 3 segundos...",       icon:"⚡"},
  {label:"Estruturando roteiros com cues...",    icon:"📝"},
  {label:"Calculando Viral Score...",            icon:"📊"},
];

function GeneratingLoader({subject,currentStep}){
  return(
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center px-4 relative overflow-hidden">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_50%_50%,rgba(99,102,241,0.12),transparent)]"/>
      </div>
      <div className="relative flex flex-col items-center gap-6 max-w-sm w-full text-center">
        <div className="relative w-20 h-20">
          <svg className="w-20 h-20 -rotate-90 animate-spin" style={{animationDuration:"1.6s"}} viewBox="0 0 80 80">
            <circle cx="40" cy="40" r="34" fill="none" stroke="#1e293b" strokeWidth="5"/>
            <circle cx="40" cy="40" r="34" fill="none" stroke="url(#gr)" strokeWidth="5" strokeDasharray="80 134" strokeLinecap="round"/>
            <defs><linearGradient id="gr" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stopColor="#06b6d4"/><stop offset="100%" stopColor="#8b5cf6"/></linearGradient></defs>
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-2xl">{LOADING_STEPS[currentStep]?.icon||"🤖"}</span>
        </div>
        <div>
          <h2 className="text-white font-black text-xl mb-1">Gerando suas ideias</h2>
          <p className="text-cyan-400 font-semibold text-sm">"{subject}"</p>
        </div>
        <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
          <div className="h-full bg-gradient-to-r from-cyan-500 to-violet-500 rounded-full transition-all duration-500"
            style={{width:`${((currentStep+1)/LOADING_STEPS.length)*100}%`}}/>
        </div>
        <div className="w-full space-y-2">
          {LOADING_STEPS.map((step,i)=>(
            <div key={i} className={`flex items-center gap-3 px-4 py-2 rounded-xl transition-all ${i<=currentStep?"opacity-100":"opacity-20"}`}>
              <span className={`w-5 h-5 rounded-full flex-shrink-0 flex items-center justify-center text-xs transition-all ${
                i<currentStep?"bg-green-500 text-white":
                i===currentStep?"bg-cyan-500/30 border border-cyan-400 text-cyan-400 animate-pulse":
                "bg-slate-800 border border-slate-700"
              }`}>{i<currentStep?"✓":""}</span>
              <span className={`text-xs font-medium ${i===currentStep?"text-slate-200":i<currentStep?"text-slate-400":"text-slate-600"}`}>{step.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// TELA 3 — Dashboard
// ============================================================
function Dashboard({ideas,loading,currentSearch,onNewSearch,ingestRawData,onViewScript}){
  const[filter,setFilter]=useState("Todos");
  const[webhookOpen,setWebhookOpen]=useState(false);
  const[rawJson,setRawJson]=useState('{\n  "titulo": "Ideia via webhook",\n  "viralScore": 91,\n  "resumo": "Ideia criada pelo n8n.",\n  "categoria": "Dica",\n  "hooks": {\n    "curiosity": "Gancho curioso",\n    "authority": "Gancho de autoridade",\n    "alert": "Gancho de alerta"\n  },\n  "roteiro": "Texto do roteiro. [TROCA DE ÂNGULO] Continuação."\n}');
  const[whStatus,setWhStatus]=useState(null);

  const categories=["Todos",...Array.from(new Set(ideas.map(i=>i.category)))];
  const filtered=filter==="Todos"?ideas:ideas.filter(i=>i.category===filter);
  const stats={
    total:ideas.length,
    avg:ideas.length?Math.round(ideas.reduce((a,b)=>a+b.viralScore,0)/ideas.length):0,
    top:ideas.length?Math.max(...ideas.map(i=>i.viralScore)):0,
  };

  const simulateWebhook=()=>{
    try{const p=JSON.parse(rawJson);ingestRawData(Array.isArray(p)?p:[p]);setWhStatus({ok:true,msg:"✓ Injetado!"});}
    catch{setWhStatus({ok:false,msg:"✕ JSON inválido."});}
    setTimeout(()=>setWhStatus(null),2500);
  };

  return(
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_35%_at_50%_-5%,rgba(99,102,241,0.08),transparent)]"/>
      </div>

      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-violet-600 flex items-center justify-center text-white text-xs font-black flex-shrink-0">V</div>
            <div className="min-w-0">
              <span className="text-sm font-black text-white">ViralScript <span className="text-cyan-400">IA</span></span>
              {currentSearch&&<p className="text-xs text-slate-500 truncate hidden sm:block">{currentSearch.subject!==currentSearch.niche?`"${currentSearch.subject}"`:currentSearch.niche}</p>}
            </div>
          </div>
          <button onClick={onNewSearch} className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 text-xs font-semibold hover:bg-slate-700 transition-all">
            ← Novo nicho
          </button>
        </div>
      </header>

      <main className="relative max-w-7xl mx-auto px-4 py-7 space-y-6">

        {currentSearch&&(
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-slate-800/80 border border-slate-700">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"/>
              <span className="text-sm font-semibold text-slate-200">
                {currentSearch.subject!==currentSearch.niche?`"${currentSearch.subject}"`:currentSearch.niche}
              </span>
            </div>
            <button onClick={onNewSearch} className="text-xs text-slate-500 hover:text-slate-300 transition-colors">Trocar nicho →</button>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          {[{label:"Ideias",value:stats.total,icon:"💡"},{label:"Score médio",value:`${stats.avg}%`,icon:"📈"},{label:"Pico viral",value:`${stats.top}%`,icon:"🔥"}].map(s=>(
            <div key={s.label} className="rounded-2xl border border-slate-700/50 bg-slate-900/60 p-4 flex items-center gap-3">
              <span className="text-xl hidden sm:block">{s.icon}</span>
              <div><p className="text-lg font-black text-white">{s.value}</p><p className="text-xs text-slate-500">{s.label}</p></div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {categories.map(cat=>(
            <button key={cat} onClick={()=>setFilter(cat)}
              className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-bold border transition-all ${
                filter===cat?"bg-slate-100 border-slate-100 text-slate-900":"bg-slate-800/60 border-slate-700 text-slate-400 hover:border-slate-500"
              }`}>
              {cat}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {loading?[1,2,3,4].map(n=><SkeletonCard key={n}/>):
            filtered.map((idea,i)=><IdeaCard key={idea.id} idea={idea} index={i} onViewScript={onViewScript}/>)}
        </div>

        {!loading&&filtered.length===0&&(
          <div className="text-center py-16 text-slate-500">
            <p className="text-4xl mb-3">🎯</p>
            <p className="font-semibold">Nenhuma ideia para este filtro.</p>
          </div>
        )}

        {/* Webhook */}
        <div className="rounded-2xl border border-slate-700/40 bg-slate-900/40 overflow-hidden">
          <button onClick={()=>setWebhookOpen(o=>!o)} className="w-full flex items-center justify-between px-5 py-3.5">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"/>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Webhook Injector — n8n</span>
            </div>
            <span className="text-slate-500 text-xs">{webhookOpen?"▲ fechar":"▼ abrir"}</span>
          </button>
          {webhookOpen&&(
            <div className="px-5 pb-5 space-y-3 border-t border-slate-800">
              <p className="text-xs text-slate-500 pt-3">Injete ideias via n8n. A sanitização normaliza qualquer variação de chave automaticamente.</p>
              <textarea value={rawJson} onChange={e=>setRawJson(e.target.value)} rows={9}
                className="w-full rounded-xl bg-slate-950 border border-slate-700 text-slate-300 text-xs font-mono p-3 resize-y focus:outline-none focus:border-cyan-500/50 transition-colors"/>
              {whStatus&&<p className={`text-xs font-semibold ${whStatus.ok?"text-green-400":"text-red-400"}`}>{whStatus.msg}</p>}
              <button onClick={simulateWebhook} className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 text-white text-sm font-bold hover:opacity-90 transition-all">
                ▶ Disparar Webhook
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function MissionsPanel() {
  const [game, setGame] = useState(null);

  useEffect(() => {
    // Carrega o estado e garante as missões do dia
    const st = ensureTodayMissions(loadState());
    setGame(st);
    saveState(st);
  }, []);

  if (!game) {
    return (
      <div className="text-slate-300 text-sm">
        Carregando progresso...
      </div>
    );
  }

  const total = game.missions?.length || 0;
  const done = game.missions?.filter((m) => m.done).length || 0;

  const toggleMission = (id) => {
    const next = {
      ...game,
      missions: (game.missions || []).map((m) => {
        if (m.id !== id) return m;
        const nowDone = !m.done;

        // XP simples (você pode ajustar depois)
        const xpDelta = nowDone ? (m.xp || 25) : -(m.xp || 25);

        return { ...m, done: nowDone };
      }),
    };

    // recalcula xp total (simples)
    const earned = (next.missions || []).reduce((acc, m) => acc + (m.done ? (m.xp || 25) : 0), 0);

    // mantém level/xp de um jeito simples
    const level = Math.max(1, Math.floor(earned / 100) + 1);
    const xp = earned % 100;

    next.level = level;
    next.xp = xp;

    setGame(next);
    saveState(next);
  };

  return (
    <div className="text-slate-200">
      <div className="mb-4">
        <div className="text-xs uppercase tracking-widest text-slate-500 font-black">
          Missões de hoje
        </div>
        <div className="mt-2 flex items-center gap-2 flex-wrap">
          <span className="px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-xs font-bold">
            ✅ {done}/{total}
          </span>
          <span className="px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-xs font-bold">
            Lvl {game.level || 1}
          </span>
          <span className="px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-xs font-bold">
            XP {game.xp || 0}/100
          </span>
          <span className="px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-xs font-bold">
            🔥 Streak {game.streak || 0}
          </span>
        </div>
      </div>

      <div className="space-y-2">
        {(game.missions || []).map((m) => (
          <button
            key={m.id}
            onClick={() => toggleMission(m.id)}
            className={`w-full text-left p-3 rounded-xl border transition-all ${
              m.done
                ? "bg-emerald-500/10 border-emerald-500/30"
                : "bg-slate-900/40 border-slate-700 hover:border-slate-500"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-sm font-bold text-white">
                  {m.title || m.name || "Missão"}
                </div>
                {m.desc && (
                  <div className="text-xs text-slate-400 mt-0.5">
                    {m.desc}
                  </div>
                )}
              </div>
              <div className="text-xs font-black text-slate-300">
                +{m.xp || 25}xp {m.done ? "✓" : ""}
              </div>
            </div>
          </button>
        ))}
      </div>

      <div className="mt-4 text-xs text-slate-500">
        Dica: isso fica salvo no navegador (localStorage).
      </div>
    </div>
  );
}

// ============================================================
// APP ROOT
// ============================================================
export default function ViralScriptIA() {
  const { ideas, loading, currentSearch, loadingStep, searchIdeas, ingestRawData, reset } = useViralEngine();

  const [screen, setScreen] = useState("search"); // search | generating | dashboard | script
  const [pendingSubject, setPendingSubject] = useState("");
  const [activeIdea, setActiveIdea] = useState(null);

  // ✅ controla abrir/fechar o drawer
  const [missionsOpen, setMissionsOpen] = useState(false);

  const handleSearch = useCallback(async (nicheLabel, customSubject) => {
    setPendingSubject(customSubject || nicheLabel);
    setScreen("generating");
    await searchIdeas(nicheLabel, customSubject);
    setScreen("dashboard");
  }, [searchIdeas]);

  const handleNewSearch = useCallback(() => {
    reset();
    setScreen("search");
    setPendingSubject("");
    setActiveIdea(null);
  }, [reset]);

  const handleViewScript = useCallback((idea) => {
    setActiveIdea(idea);
    setScreen("script");
  }, []);

  const handleBackFromScript = useCallback(() => {
    setActiveIdea(null);
    setScreen("dashboard");
  }, []);

  return (
    <>
      {/* ✅ Barra sempre no topo (visual premium) */}
      <GamificationBar onOpen={() => setMissionsOpen(true)} />

      {/* ✅ Drawer lateral que abre ao clicar na barra */}
      <GamificationDrawer open={missionsOpen} onClose={() => setMissionsOpen(false)}>
        <GamificationPanel />
      </GamificationDrawer>

      {/* ✅ Telas do app */}
      {screen === "search" && <SearchScreen onSearch={handleSearch} />}

      {screen === "generating" && (
        <GeneratingLoader subject={pendingSubject} currentStep={loadingStep} />
      )}

      {screen === "dashboard" && (
        <Dashboard
          ideas={ideas}
          loading={loading}
          currentSearch={currentSearch}
          onNewSearch={handleNewSearch}
          ingestRawData={ingestRawData}
          onViewScript={handleViewScript}
        />
      )}

      {screen === "script" && activeIdea && (
        <ScriptPage idea={activeIdea} onBack={handleBackFromScript} />
      )}
    </>
  );
}
