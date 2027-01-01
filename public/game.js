const $=s=>document.querySelector(s),rnd=n=>Math.floor(Math.random()*n),esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),btn=(t,f,c='')=>`<button class="${c}" onclick="${f}">${t}</button>`,go=(t,f)=>btn(t,f,'primary'),show=(s,c='panel')=>{clearInterval(timer);$('main').innerHTML='<div class="'+c+'">'+s+'</div>';scrollTo(0,0)}
let timer,ac,quiet=false,teams=[],round,turn,used,id,who,price,eventId,shield,steal,seconds,topics,bets,idx,bonus,phase,custom={},files={},choices,penalty,points,awards
const draftKey='new-year-quiz.questions.v1'
const familyIds=[10,11,12,13,14]
let savedOK=true
try {
 const previous=localStorage.getItem(draftKey)
 const draft=JSON.parse(previous||'null')
 if(draft && !draft.winterTopics && draft.base===JSON.stringify(publishedQuestions)){
  localStorage.setItem(draftKey+'.beforeWinterTopics',previous)
  for(const key of Object.keys(draft.edits))if([6,11].includes(Math.floor(key/5)))delete draft.edits[key]
 }
 if(draft && draft.base===JSON.stringify(publishedQuestions)) custom=draft.edits
} catch { savedOK=false }
function persist(){
 try {
  localStorage.setItem(draftKey,JSON.stringify({winterTopics:true,base:JSON.stringify(publishedQuestions),edits:custom}))
  savedOK=true
 } catch { savedOK=false }
 const el=$('#saveState')
 if(el)el.textContent=saveText()
}
function saveText(){
 const n=familyIds.filter(i=>q(i)[0]?.trim()&&q(i)[1]?.trim()).length
 return (savedOK?'Черновик сохраняется в этом браузере':'Не удалось сохранить в браузере. Скачайте файл до закрытия страницы')+' · Заполнено '+n+' из '+familyIds.length
}
function changeText(i,k,value){
 if(!custom[i])custom[i]=[...q(i)]
 custom[i][k]=value
 persist()
}
function exportQuestions(){
 const result={...publishedQuestions,...custom}
 for(const [key,row] of Object.entries(result)){
  if(!row[0]?.trim() || (familyIds.includes(+key)&&!row[1]?.trim())){
   alert('Заполните вопрос и ответ в категории «'+cat(+key)+'» за '+val(+key)+' или сбросьте изменения этой карточки.')
   return
  }
 }
 const file=new Blob(['const publishedQuestions = '+JSON.stringify(result,null,2)+';'+String.fromCharCode(10)],{type:'text/javascript;charset=utf-8'})
 const link=document.createElement('a')
 link.href=URL.createObjectURL(file)
 link.download='family.js'
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
function archiveTools(){
 return '<small id="saveState" role="status">'+saveText()+'</small>'+btn('Скачать family.js','exportQuestions()')+'<p><small>Для всех устройств замените public/family.js в GitHub и дождитесь публикации Vercel. Файл содержит все изменённые тексты, включая ответы. Их сможет прочитать любой посетитель. Фото, аудио и видео доступны только до перезагрузки.</small></p>'
}
function familyForm(){
 show('<h2>Семейный архив</h2><p>Заполните любые карточки. Остальные можно оставить как есть.</p>'+btn('Все категории и медиа','edit(10)')+go('Готово','setup()')+archiveTools()+familyIds.map(i=>
  (i%5===0?'<h3>'+cat(i)+'</h3>':'')+
  `<div class="family-row"><b>${val(i)} очков</b>${['Вопрос','Ответ'].map((l,k)=>`<label>${l}<textarea rows="${k?1:2}" oninput="changeText(${i},${k},this.value)">${esc(q(i)[k])}</textarea></label>`).join('')}${btn('Сбросить текст','delete custom['+i+'];persist();familyForm()','link')}</div>`
 ).join('')+btn('Скачать family.js','exportQuestions()')+go('Готово','setup()'))
}
function play(notes=[660,880],step=.14){if(quiet)return;ac??=new AudioContext();ac.resume();notes.forEach((f,i)=>{if(!f)return;let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*step;o.frequency.value=f;g.gain.setValueAtTime(.085,t);g.gain.exponentialRampToValueAtTime(.0001,t+.55);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.6)})}
function mute(){quiet=!quiet;if(quiet)stopSong();$('#sound').style.opacity=quiet?.52:1;$('#sound').title=quiet?'Включить звук':'Выключить звук';if(quiet)ac?.suspend();else play()}
function snow(win=false){$('#flakes').innerHTML=Array.from({length:win?120:58},()=>`<i style="left:${rnd(100)}%;font-size:${win?18:4+rnd(10)}px;opacity:${win?1:.55};animation-duration:${win?3+rnd(5):10+rnd(17)}s;animation-delay:-${rnd(24)}s;color:${win?['gold','tomato','cyan'][rnd(3)]:'white'}">${win?'▪':'•'}</i>`).join('')}
function home(){snow();show(`<div class="eyebrow">Семейная викторина</div><h1>Своя игра</h1><div class="sub">Новогодний выпуск</div>${go('Начать игру','play([523,659,784,1047]);setup()')}<br>${btn('ⓘ　Правила игры',"$('dialog').showModal()",'link')}`,'home')}
const icons=['⛄','🎄','🎅','🦌','🐻','🐧','🎁','❄️'],names=['Снеговики','Ёлочки','Морозы','Олени','Медведи'],colors=['#86dcff','#88e2b2','#ff9795','#ffda7c','#dbadff']
function add(){let i=teams.length;teams.push({name:names[i],icon:icons[i],color:colors[i]})}
add();add();home()
function setup(){show('<h2>Ваши команды</h2><p>От 2 до 5 команд · По 2–6 игроков</p>'+teams.map((t,i)=>`<section class="row"><select aria-label="Аватар" onchange="teams[${i}].icon=this.value">${icons.map(x=>'<option '+(x===t.icon?'selected':'')+'>'+x+'</option>').join('')}</select><input aria-label="Команда ${i+1}" type=text maxlength=22 value="${esc(t.name)}" oninput="teams[${i}].name=this.value.trim()||names[${i}]"><input type=color aria-label="Цвет" value="${t.color}" oninput="teams[${i}].color=this.value">${teams.length>2?btn('×','teams.splice('+i+',1);setup()'):''}</section>`).join('')+(teams.length<5?btn('＋ Добавить команду','add();setup()'):'')+btn('Семейный архив','familyForm()')+'<p>'+go('Провести жеребьёвку','start()')+'</p>'+btn('На главную','home()','link'))}
const val=i=>(1+i%5)*(i<30?100:200),cat=i=>cats[Math.floor(i/5)],q=i=>custom[i]||publishedQuestions[i]||data[i],name=i=>teams[i].icon+' '+esc(teams[i].name)
function edit(i){show(`<h2>Семейный архив</h2><p>${btn('Семейные вопросы','familyForm()')}</p>${archiveTools()}<p>Выберите вопрос и замените его своим.</p><select class="question-list" aria-label="Выберите вопрос" onchange="edit(+this.value)">${data.map((_,j)=>`<option value="${j}" ${j===i?'selected':''}>${cat(j)} · ${j<60?val(j):'Финал'} ${custom[j]||files[j]?'✓':''}</option>`).join('')}</select>${['Вопрос','Ответ','Второй вариант для 50/50','Интересный факт'].map((l,k)=>`<br><label>${l}<br><textarea rows="${k?1:2}" oninput="changeText(${i},${k},this.value)">${esc(q(i)[k])}</textarea></label>`).join('')}<br>Фото, аудио или видео<br><input type=file accept="image/*,audio/*,video/*" onchange="attach(${i},this.files[0])"><br>${media(i)}<p>${btn('Сбросить вопрос','delete custom['+i+'];delete files['+i+'];persist();edit('+i+')')+go('Готово','setup()')}</p>`)}
function attach(i,f){if(f){files[i]=[f.type.split('/')[0],URL.createObjectURL(f)];edit(i)}}
function smileCard(i){return i===12&&!files[i]&&q(i)[0]===data[i][0]}
function media(i){if(smileCard(i))return '<img src="smile.png" alt="Фрагмент фотографии с улыбкой" style="width:min(310px,80%);border-radius:16px;object-fit:contain">';if(!files[i])return '';let [t,u]=files[i];return t==='image'?'<img src="'+u+'">':`<${t} controls src="${u}"></${t}>`}
function start(){teams.forEach(t=>Object.assign(t,{score:0,h:[],stats:Array(12).fill(0),risk:0}));turn=rnd(teams.length);round=0;used=[];play([392,523,659,784]);show('<h2>Первый ход</h2><h3>'+name(turn)+'</h3>'+go('Открыть поле','board()'))}
function scores(){return '<section>'+teams.map((t,i)=>`<div class="team ${i===turn?'active':''}" style="--c:${t.color}">${name(i)}　<b>${t.score}</b></div>`).join('')+'</section>'}
function board(){let s='';for(let i=round*30;i<round*30+30;i++){if(i%5===0)s+='<div>'+cat(i)+'</div>';s+=used.includes(i)?'<span></span>':btn(val(i),'openQ('+i+')')}show('<strong>Раунд '+(round+1)+' · '+(round?'А вот это уже интересно':'Праздничная классика')+'</strong>'+scores()+'Ход команды «'+name(turn)+'»<div class="grid">'+s+'</div>'+btn('Завершить раунд','early()','link')+btn('Правила',"$('dialog').showModal()",'link'),'panel wide')}
function early(){show('<h2>Завершить раунд?</h2><p>Оставшиеся вопросы будут пропущены.</p>'+btn('Продолжить игру','board()')+go('Завершить','results()'))}
const events={3:1,8:2,17:8,19:3,22:5,28:4,36:2,39:7,43:6,47:4,54:1,58:3}
function pick(fn,filter=()=>true){return teams.map((_,i)=>filter(i)?btn(name(i),fn+'('+i+')'):'').join('')}
function openQ(i){id=i;who=turn;points=price=val(i);penalty=price/2;eventId=custom[i]||publishedQuestions[i]||files[i]?0:events[i];steal=shield=bonus=false;choices=[...q(id)];play();if(!eventId)return ask();let s=['','Передайте вопрос другой команде','Ваша команда получает 300 очков. Вопрос остаётся в игре.','Все делают ставки от 1 до суммы своих очков или цены вопроса, если она выше. При равенстве приоритет у первой команды по порядку хода.','Рискнёте удвоить выигрыш и штраф до полной двойной цены?','Все, кроме одного игрока, отвернитесь. Он увидит слово и покажет его жестами.','Исполните задание всей командой.','За 30 секунд дайте три верных ответа.','Придумайте тост с тремя словами.'][eventId]
let controls=go('Продолжить','special()')
if(eventId===1)controls=pick('transfer',i=>i!==turn)
if(eventId===3)controls=teams.map((t,j)=>`<label>${name(j)} <input type=number min=1 max=${Math.max(price,t.score)} value=1></label><br>`).join('')+go('Открыть вопрос','auction()')
if(eventId===4)controls=btn('Обычная цена','ask()')+go('Удвоить','points=penalty=2*price;ask()')
show('<h2>'+['','🐈 Кот в мешке','🎅 Подарок от Деда Мороза','🔥 Вопрос-аукцион','🎲 Всё или ничего','🎭 Покажи без слов','🎤 Новогоднее караоке','⚡ Блиц','🥂 Семейный тост'][eventId]+'</h2><p>'+name(turn)+' · '+price+'</p><p>'+s+'</p>'+controls)}
function transfer(i){who=i;ask()}
function auction(){let a=[...document.querySelectorAll('main input')];if(a.some(e=>!e.value||!e.reportValidity()))return;let bids=a.map(e=>+e.value);points=penalty=Math.max(...bids);while(bids[who]!==points)who=(who+1)%teams.length;teams[who].risk=Math.max(teams[who].risk,points);ask()}
function special(){if(eventId===2)teams[turn].score+=300
if(eventId===5){show('<h2>'+esc(choices[1]||choices[0])+'</h2>'+go('Скрыть и начать','mime()'));return}
if(eventId===7)choices=[choices[0]+' • Сколько месяцев в году? • Какой месяц идёт после декабря?',(choices[1]||'Проверяет ведущий')+' • 12 • Январь']
if(eventId===8){let a=['ипотека','пингвин','мандарин','лыжи','сугроб','будильник','самовар','тапочек'];choices=['Произнесите тост со словами «'+Array.from({length:3},()=>a.splice(rnd(a.length),1)).join('», «')+'».','В тосте прозвучали все три слова']}
ask()}
function mime(){choices=['Угадайте, что показывает ваш товарищ.',choices[1]||choices[0]];ask()}
function clock(n){seconds=n;clearInterval(timer);$('#time').textContent=n+' с';timer=setInterval(()=>{if(--seconds<=0){clearInterval(timer);play([880,660,440])}$('#time').textContent=seconds?seconds+' с':'Время вышло'},1000)}
const melody=()=>play([659,659,659,0,659,659,659,0,659,784,523,587,659],.31)
function ask(){let creative=[5,6,8].includes(eventId)||Math.floor(id/5)===8
show(`<strong>${cat(id)} · ${points} очков</strong><p>${steal?'Перехват · ':''}${name(who)}　<b id=time></b></p><h3>${esc(choices[0])}</h3>${eventId===5?'':media(id)}${[5,40].includes(id)&&!files[id]&&!custom[id]&&!publishedQuestions[id]?btn('♫ Слушать','melody()'):''}<div id=hints>${['50/50','+20 секунд','Страховка'].map((x,k)=>teams[who].h.includes(k)?'':btn(x,'hint('+k+',this)')).join('')}</div><p id=info></p>${Math.floor(id/5)===8?'<label><input type=checkbox onchange="bonus=this.checked"> Спели хором (+100)</label><br>':''}<p>${go('Верно +'+points,'judge(1)')+btn('Ошибка −'+penalty,'judge(-1)','wrong')+btn('Пас','judge(0)')}</p>${btn('Показать ответ без перехвата','reveal()','link')}`)
clock(eventId===7?30:creative?45:id%5<2?20:30)}
function hint(k,b){teams[who].h.push(k);b.remove();if(k===1)return clock(seconds+20);if(k===2){shield=true;$('.wrong').textContent='Ошибка · 0'}$('#info').textContent+=k===2?' 🛡️ Страховка ':choices[2]&&choices[1]?' '+[choices[1],choices[2]].sort(()=>Math.random()-.5).join(' или '):' Ведущий предлагает два варианта. '}
let lastDecision=null
function rememberQuestion(){
 const team=teams[who]
 lastDecision={html:$('main').firstElementChild.innerHTML,seconds,score:team.score,stats:[...team.stats]}
}
function undoDecision(){
 if(!lastDecision)return
 const prev=lastDecision
 lastDecision=null
 teams[who].score=prev.score
 teams[who].stats=prev.stats
 show(prev.html)
 const choir=$('main input[type=checkbox]')
 if(choir)choir.checked=bonus
 if(prev.seconds>0)clock(prev.seconds)
 else $('#time').textContent='Время вышло'
}
function undoButton(label='Отменить выбор'){return btn(label,'undoDecision()')}
function judge(r,exposed=false){
 if(!exposed)rememberQuestion()
 let t=teams[who];if(r===1){t.score+=points+(bonus?100:0);t.stats[Math.floor(id/5)]++;play([523,659,784])}else if(r<0&&!shield){t.score-=penalty;play([392,294])}
if(r===1||steal||exposed||[3,5,6,7,8].includes(eventId))return reveal(false)
show('<h2>Кто перехватит?</h2><p>За верный ответ +'+price/2+'</p>'+pick('take',i=>i!==who)+'<p>'+btn('Показать ответ','reveal(false)')+undoButton()+'</p>')}
function take(i){steal=true;shield=bonus=false;points=price/2;penalty=0;transfer(i)}
function answer(){return '<h2>'+esc(choices[1]||'Ответ подтверждает семья')+'</h2>'+(smileCard(id)?'<img src="group.png" alt="Семейная фотография" style="border-radius:16px;max-height:42vh">':'')+'<p>'+esc(choices[3]||'')+'</p>'}
function reveal(pending=!!$('#time')){
 if(pending)rememberQuestion()
 const controls=pending
  ? name(who)+'<p>'+go('Верно','judge(1,true)')+btn('Ошибка','judge(-1,true)')+btn('Пас','judge(0,true)')+'</p>'+undoButton('Вернуться к вопросу')
  : scores()+undoButton()+go('Дальше','next()')
 show('<strong>Правильный ответ</strong>'+answer()+controls)
}
function next(){lastDecision=null;used.push(id);turn=(turn+1)%teams.length;used.filter(i=>Math.floor(i/30)===round).length===30?results():board()}
const rank=()=>teams.map((_,i)=>i).sort((a,b)=>teams[b].score-teams[a].score)
function results(){show('<h2>Итоги раунда</h2>'+rank().map((i,j)=>'<p>'+(j+1)+'. '+name(i)+' · '+teams[i].score+'</p>').join('')+(round?go('Под бой курантов','topics=[60,61,62,63,64];exclude()'):go('Второй раунд','round=1;board()')))}
function exclude(){if(topics.length===1){id=topics[0];choices=q(id);idx=0;bets=[];return wager()}show('<h2>Под бой курантов</h2><p>'+name(turn)+', исключите одну тему</p>'+topics.map((i,j)=>btn(cat(i),'topics.splice('+j+',1);turn=(turn+1)%teams.length;exclude()')).join(''))}
function chorus(){
 const box=$('#chorus')
 box.innerHTML='<iframe title="Дискотека Авария — Новогодняя" width="420" height="236" style="max-width:100%;border:0;border-radius:14px" allow="autoplay; encrypted-media" src="https://www.youtube-nocookie.com/embed/xviBEvbxgZ0?autoplay=1&start=0&end=45&playsinline=1"></iframe><br>'+btn('Остановить','stopSong()')+'<a style="color:#ffdc91" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=xviBEvbxgZ0">Открыть на YouTube</a>'
}
function stopSong(){if($('#chorus'))$('#chorus').innerHTML=btn('♫ Дискотека Авария · Новогодняя','chorus()')}
function wager(){if(idx===teams.length){$('#chorus')?.remove();idx=0;show('<strong>Финал · '+cat(id)+' · <b id=time></b></strong><h3>'+esc(choices[0])+'</h3>'+media(id)+'<p>Запишите ответы на бумаге.</p>'+go('Раскрыть ответ','settle()'));return clock(60)}
if(!$('#chorus')){
 show('<div id="betForm"></div><div style="margin-top:18px" id="chorus"></div>')
 stopSong()
}
let max=Math.max(0,teams[idx].score)
let form=$('#betForm')
form.innerHTML='<h2>'+cat(id)+'</h2><p>'+name(idx)+' · Тайная ставка от 0 до '+max+'</p><input type=password inputmode=numeric autocomplete=off placeholder="Ставка"><p id=error></p>'+go('Принять ставку','bet('+max+')')

}
function bet(max){let v=$('main input').value;if(!/^\d+$/.test(v)||+v>max)return $('#error').textContent='Введите целое число от 0 до '+max;teams[idx].risk=Math.max(+v,teams[idx].risk);bets.push(+v);idx++;wager()}
function settle(){if(idx===teams.length)return finish();show(answer()+'<p>'+name(idx)+' · Прочитайте ответ с листка</p>'+btn('Открыть ставку','uncover()'))}
function uncover(){show(answer()+'<p>'+name(idx)+' · Ставка '+bets[idx]+'</p>'+go('Верно','adjust(1)')+btn('Ошибка','adjust(-1)'))}
function adjust(r){teams[idx].score+=r*bets[idx];idx++;settle()}
function finish(){let a=rank(),tied=a.filter(i=>teams[i].score===teams[a[0]].score);if(tied.length===1)return win(a[0]);show('<h2>Ничья! На скорость</h2><h3>Сколько секунд в последнем часу года?</h3>'+btn('Показать ответ','this.textContent="3600 секунд"')+'<p>Кто первым ответил верно?</p>'+pick('win',i=>tied.includes(i)))}
function win(w){snow(true);let a=[w,...rank().filter(i=>i!==w)];let prizes=['Ходячий Кинопоиск','Семейный Shazam','Магистры оливье','Семейная Википедия','Главные авантюристы'].map((x,j)=>{let v=teams.map(t=>j===4?t.risk:[[0],[1,8],[3],[2]][j].reduce((s,k)=>s+t.stats[k],0)),m=Math.max(...v);return m?'<p>'+x+' · '+v.map((n,i)=>n===m?name(i):'').filter(Boolean).join(', ')+'</p>':''}).join('');show('<h2>🏆 '+name(w)+'</h2><strong>Главные знатоки семьи</strong><section style="align-items:end">'+[1,0,2].filter(j=>j<a.length).map(j=>`<div class=team style="--c:gold;padding-bottom:${70-j*26}px">${['🥇','🥈','🥉'][j]} ${name(a[j])}<br>${teams[a[j]].score}</div>`).join('')+'</section><div id="chorus"></div>'+a.slice(3).map(i=>name(i)+' · '+teams[i].score).join(' / ')+prizes+'<p id=fun>Ответ года<br>'+pick('funny')+'</p>'+go('Новая игра','home()'));if(quiet)stopSong();else chorus()}
function funny(i){$('#fun').textContent='Ответ года · '+teams[i].icon+' '+teams[i].name}

if(location.hash==='#family')familyForm()
