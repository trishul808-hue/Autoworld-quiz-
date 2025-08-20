const $ = (s)=>document.querySelector(s);
const state = {score:0,xp:0,streak:0,category:null,idx:0,order:[],answered:false,correctCount:0};

function save(){ localStorage.setItem('aqp', JSON.stringify({score:state.score,xp:state.xp,streak:state.streak})); }
function load(){ try{ const d=JSON.parse(localStorage.getItem('aqp')||'{}'); state.score=d.score||0; state.xp=d.xp||0; state.streak=d.streak||0;}catch(e){} }
function setStats(){ $('#totalScore').textContent=state.score; $('#xpPoints').textContent=state.xp+' 🚘'; $('#streak').textContent=state.streak; }

function showHome(){ $('#home').classList.remove('hidden'); $('#quiz').classList.add('hidden'); $('#results').classList.add('hidden'); setStats(); }
function startQuiz(cat){
  state.category=cat;
  const n = window.AQ_DATA[cat].length;
  state.order = [...Array(n).keys()].sort(()=>Math.random()-0.5);
  state.idx=0; state.answered=false; state.correctCount=0;
  $('#qCat').textContent = cat.charAt(0).toUpperCase()+cat.slice(1);
  $('#home').classList.add('hidden'); $('#results').classList.add('hidden'); $('#quiz').classList.remove('hidden');
  nextQuestion();
}
function nextQuestion(){
  const data = window.AQ_DATA[state.category];
  if(state.idx>=data.length) return showResults();
  const q = data[state.order[state.idx]];
  $('#qIndex').textContent = `Question ${state.idx+1}/${data.length}`;
  $('#qLevel').textContent = q.level; $('#questionText').textContent = q.q;
  const opts = q.options.slice();
  if(!opts.includes(q.a)) opts[Math.floor(Math.random()*opts.length)]=q.a;
  const shuffled = opts.sort(()=>Math.random()-0.5);
  const c = $('#options'); c.innerHTML='';
  shuffled.forEach(opt=>{
    const b=document.createElement('button'); b.className='option'; b.textContent=opt;
    b.addEventListener('click',()=>selectAnswer(b,opt===q.a)); c.appendChild(b);
  });
  $('#feedback').textContent=''; state.answered=false;
}
function selectAnswer(btn, correct){
  if(state.answered) return; state.answered=true;
  btn.classList.add(correct?'correct':'wrong');
  $('#feedback').textContent = (correct?'✅ Correct! +1 XP 🚘':'❌ Wrong!');
  if(correct){ state.score++; state.xp++; state.streak++; state.correctCount++; } else { state.streak=0; }
  setStats(); save();
  document.querySelectorAll('.option').forEach(o=>o.disabled=true);
}
function showResults(){
  $('#quiz').classList.add('hidden');
  const total = window.AQ_DATA[state.category].length;
  $('#resultSummary').textContent = `You answered ${state.correctCount} / ${total} correctly in ${state.category.toUpperCase()}. XP earned: ${state.correctCount} 🚘`;
  $('#results').classList.remove('hidden');
}

$('#nextBtn').addEventListener('click', ()=>{ state.idx++; nextQuestion(); });
$('#homeBtn').addEventListener('click', showHome);
$('#homeBtn2').addEventListener('click', showHome);
$('#retryBtn').addEventListener('click', ()=> startQuiz(state.category));
document.querySelectorAll('.cat').forEach(el=> el.addEventListener('click', ()=> startQuiz(el.dataset.cat)));

load(); setStats(); showHome();
if('serviceWorker' in navigator){ window.addEventListener('load', ()=> navigator.serviceWorker.register('./sw.js')); }
