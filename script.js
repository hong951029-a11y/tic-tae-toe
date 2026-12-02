const HUMAN='X',AI='O',cells=[...document.querySelectorAll('.cell')];
const $=id=>document.getElementById(id),statusText=$('status'),message=$('message'),winLine=$('winLine');
const winningCombos=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const symbolSets={xo:{player:'X',ai:'O'},general:{player:'帥',ai:'將'},circles:{player:'🔴',ai:'🔵'}};
const lossQuotes=['失敗為成功之母。','我們最大的弱點，在於放棄。成功的必然之路就是不斷地重來一次。','不經一番寒徹骨，焉得梅花撲鼻香。','每一次挫折，都是讓自己變得更強的機會。'];
const drawMessages=['你成功守住平手！再接再厲，下一局一定更精彩。','勢均力敵！你已經看穿 AI 的策略了，繼續挑戰！','平手也是實力的證明，保持這份專注！'];
let board=Array(9).fill(''),gameOver=false,aiThinking=false,scores={player:0,computer:0,draw:0};
let audioContext=null,musicTimer=null,musicEnabled=false,musicStep=0,moveSoundEnabled=true;
const symbols=()=>symbolSets[$('symbolMode').value];
function winner(state){for(const combo of winningCombos){const[a,b,c]=combo;if(state[a]&&state[a]===state[b]&&state[a]===state[c])return{winner:state[a],combo};}return state.every(Boolean)?{winner:'draw',combo:null}:null;}
function minimax(state,maximizing,depth=0){const r=winner(state);if(r){if(r.winner===AI)return 10-depth;if(r.winner===HUMAN)return depth-10;return 0;}let best=maximizing?-Infinity:Infinity;for(let i=0;i<9;i++)if(!state[i]){state[i]=maximizing?AI:HUMAN;const score=minimax(state,!maximizing,depth+1);state[i]='';best=maximizing?Math.max(best,score):Math.min(best,score);}return best;}
function bestMove(){let score=-Infinity,move=-1;for(let i=0;i<9;i++)if(!board[i]){board[i]=AI;const s=minimax(board,false);board[i]='';if(s>score){score=s;move=i;}}return move;}
function audio(){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;if(!audioContext)audioContext=new C();if(audioContext.state==='suspended')audioContext.resume();return audioContext;}
function tone(freq,duration=.1,volume=.04,delay=0){const ctx=audio();if(!ctx)return;const start=ctx.currentTime+delay,osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='square';osc.frequency.setValueAtTime(freq,start);gain.gain.setValueAtTime(volume,start);gain.gain.exponentialRampToValueAtTime(.001,start+duration);osc.connect(gain);gain.connect(ctx.destination);osc.start(start);osc.stop(start+duration);}
function placeSound(computer=false){if(!moveSoundEnabled)return;tone(computer?520:760,.085,.05);tone(computer?390:570,.07,.03,.055);}
function endSound(kind){const notes=kind==='win'?[523,659,784,1047]:kind==='draw'?[440,554,440]:[392,330,262];notes.forEach((n,i)=>tone(n,.2,.035,i*.15));}
const melody=[392,494,587,494,440,523,659,523,349,440,523,440,392,494,587,494];
function startMusic(){if(!audio())return;musicEnabled=true;$('musicToggle').textContent='♫ 音樂：開';$('musicToggle').setAttribute('aria-pressed','true');if(musicTimer)clearInterval(musicTimer);const tick=()=>{if(musicEnabled)tone(melody[musicStep++%melody.length],.16,.012);};tick();musicTimer=setInterval(tick,210);}
function stopMusic(){musicEnabled=false;clearInterval(musicTimer);musicTimer=null;$('musicToggle').textContent='♫ 音樂：關';$('musicToggle').setAttribute('aria-pressed','false');}
function render(){const s=symbols();cells.forEach((cell,i)=>{cell.textContent=board[i]?(board[i]===HUMAN?s.player:s.ai):'';cell.classList.toggle('x',board[i]===HUMAN);cell.classList.toggle('o',board[i]===AI);cell.disabled=gameOver||aiThinking||!!board[i];cell.setAttribute('aria-label',`第${i+1}格 ${cell.textContent||'空格'}`);});$('playerScoreSymbol').textContent=s.player;$('aiScoreSymbol').textContent=s.ai;$('legend').innerHTML=`<b class="px">${s.player}</b> 玩家 <b class="po">${s.ai}</b> 電腦`;}
function line(combo){const rect=$('board').getBoundingClientRect(),a=cells[combo[0]].getBoundingClientRect(),b=cells[combo[2]].getBoundingClientRect(),x=a.left+a.width/2-rect.left,y=a.top+a.height/2-rect.top,xx=b.left+b.width/2-rect.left,yy=b.top+b.height/2-rect.top;winLine.style.display='block';winLine.style.width=Math.hypot(xx-x,yy-y)+'px';winLine.style.left=x+'px';winLine.style.top=y+'px';winLine.style.transform=`rotate(${Math.atan2(yy-y,xx-x)*180/Math.PI}deg)`;}
function quote(kind){$('quotePanel').hidden=false;$('quoteLabel').textContent=kind==='loss'?'PIXEL WISDOM · KEEP GOING':'PIXEL CHEER · WELL PLAYED';$('quoteText').textContent=(kind==='loss'?lossQuotes:drawMessages)[Math.floor(Math.random()*(kind==='loss'?lossQuotes:drawMessages).length)];}
function updateScores(){$('playerScore').textContent=scores.player;$('computerScore').textContent=scores.computer;$('drawScore').textContent=scores.draw;}
function finish(){const r=winner(board);if(!r)return false;gameOver=true;if(r.winner===HUMAN){scores.player++;statusText.textContent='遊戲結束 — 玩家獲勝';message.textContent='太厲害了！你擊敗了電腦！';endSound('win');}else if(r.winner===AI){scores.computer++;statusText.textContent='遊戲結束 — 電腦獲勝';message.textContent='這局惜敗了，別放棄！';quote('loss');endSound('loss');}else{scores.draw++;statusText.textContent='遊戲結束 — 平手';message.textContent='精彩！你成功逼出平手。';quote('draw');endSound('draw');}if(r.combo){r.combo.forEach(i=>cells[i].classList.add('winner'));line(r.combo);}updateScores();render();statusText.textContent=r.winner==='draw'?'遊戲結束 — 平手':r.winner===HUMAN?'遊戲結束 — 玩家獲勝':'遊戲結束 — 電腦獲勝';return true;}
function put(i,mark){board[i]=mark;cells[i].classList.add('pop');render();placeSound(mark===AI);}
function humanMove(e){const i=+e.currentTarget.dataset.index;if(gameOver||aiThinking||board[i])return;put(i,HUMAN);if(finish())return;aiThinking=true;statusText.textContent='電腦思考中…';message.textContent='AI 正在計算最佳位置';render();setTimeout(()=>{const move=bestMove();if(move!==-1)put(move,AI);aiThinking=false;if(!finish()){statusText.textContent=`你的回合 — 請下 ${symbols().player}`;message.textContent='輪到你了，試試看！';render();}},380);}
function newGame(){board=Array(9).fill('');gameOver=false;aiThinking=false;winLine.style.display='none';winLine.style.width='0';cells.forEach(c=>c.classList.remove('winner','pop'));$('quotePanel').hidden=true;statusText.textContent=`你的回合 — 請下 ${symbols().player}`;message.textContent='你先手，試著戰勝 AI！';render();}
$('themeToggle').addEventListener('click',()=>{const next=document.body.dataset.theme==='dark'?'light':'dark';document.body.dataset.theme=next;$('themeToggle').textContent=next==='dark'?'☀ 淺色模式':'☾ 深色模式';});
$('symbolMode').addEventListener('change',()=>{newGame();message.textContent='棋子樣式已切換，新的一局開始！';});
$('musicToggle').addEventListener('click',()=>musicEnabled?stopMusic():startMusic());
$('moveSoundToggle').addEventListener('click',()=>{
  moveSoundEnabled=!moveSoundEnabled;
  $('moveSoundToggle').textContent=moveSoundEnabled?'♪ 落子音效：開':'♪ 落子音效：關';
  $('moveSoundToggle').setAttribute('aria-pressed',String(moveSoundEnabled));
});
$('restart').addEventListener('click',newGame);cells.forEach(c=>c.addEventListener('click',humanMove));render();
