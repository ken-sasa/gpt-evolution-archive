'use strict'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const pad=n=>String(n).padStart(2,'0')
const labels=['OpenAI Progress','HELM Classic']
const params=new URLSearchParams(location.search)
const topic=params.get('page')
let set=params.get('set')==='helm'?1:0
const index=Number(params.get('q'))
const questionId=(s,n)=>(s?'H':'P')+pad(n)
const home='https://gpt.sasano.org/'
const doiUrl=$('link[rel="cite-as"]').href
const repository=$('footer .repository').href
const recordId=(s,n,m)=>questionId(s,n)+'-'+m
function copyButton(b,value){
 b.onclick=async()=>{
  const original=b.textContent
  try{await navigator.clipboard.writeText(value());b.textContent='コピーしました';setTimeout(()=>b.textContent=original,1800)}
  catch{dialog('コピーするテキスト','<p id="plain">'+esc(value())+'</p>');window.getSelection().selectAllChildren($('#plain'))}
 }
}
const root=$('#content'),modal=$('#modal')
const arrow='<svg aria-hidden="true" class="arr" width="23" height="22" viewBox="0 0 24 22" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M2 11H21M14 4l7 7-7 7"/></svg>'
const addr=(s,n)=>'?'+(s?'set=helm&':'')+'q='+n
const back='<a class="back" href="'+(set?'?set=helm':'./')+'#archive">'+arrow+' 質問一覧に戻る</a>'
const ext=(url,name)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(name)+' ↗</a>'
function dialog(title,html){
 $('#dialogbody').innerHTML='<h2 id="popupTitle">'+esc(title)+'</h2>'+html
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
$('#close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal){const b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)modal.close()}}
$('#cite').onclick=()=>{
 const n=!topic&&collection[set][index-1]
 const citation='笹埜健斗（2026）『GPT Evolution Archive』v1.0.0［データセット］．Zenodo．'
 const detail=n?'「'+n.title+'」（'+labels[set]+'・第'+index+'問） '+home+addr(set,index):''
 const label=citation+doiUrl+(n?'\n'+detail:'')
 dialog('この研究を引用する','<p id="ref">'+esc(citation)+'<a class="link" href="'+doiUrl+'">'+doiUrl+'</a>'+(n?'<br>'+esc(detail):'')+'</p><p class="fine">個別の記録には、記録IDと出典を添えてください。</p><div class="actions"><button class="btn hot" id="copy">引用情報をコピー</button><a href="citation.bib" class="btn" download>BibTeX</a><a href="?page=method" class="link">出典</a></div>')
 $('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(label);$('#copy').textContent='コピーしました'}catch{window.getSelection().selectAllChildren($('#ref'));$('#copy').textContent='選択した文字をコピーしてください'}}
}
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',$('nav').classList.toggle('open'))
$('nav').onclick=()=>{$('nav').classList.remove('open');$('#menu').setAttribute('aria-expanded','false')}
function draw(){
 const c=$('canvas'),ctx=c.getContext('2d')
 ctx.scale(2,2)
 const compact=c.clientWidth<470
 ctx.fillStyle='#cdcac0'
 for(let x=20;x<712;x+=18)for(let y=19;y<428;y+=18)ctx.fillRect(x,y,1.1,1.1)
 function path(coords,color,w,dotted){
  ctx.strokeStyle=color;ctx.lineWidth=w;ctx.setLineDash(dotted?[3,4]:[]);ctx.beginPath()
  for(const [x,y] of coords)ctx.lineTo(x,y)
  ctx.stroke()
 }
 const pi=Math.PI
 for(let i=0;i<=133;i++){
  const t=i/133,pts=[],a=.26+1.85*pi*t,rx=18+69*t,ry=51+123*t
  const x=73+496*t,y=245-51*Math.sin(2*pi*t-0.42)-57*t
  for(let j=0;j<=240;j++){
   const b=j*pi/120
   const u=rx*Math.cos(b),v=ry*Math.sin(b)
   const h=u*Math.cos(a)-v*Math.sin(a),l=u*Math.sin(a)+v*Math.cos(a)
   const tilt=.57+.14*Math.sin(t*2*pi+1.38)
   pts.push([x+h*tilt+.23*l,y+l*.95-h*.12])
  }
  path(pts,'rgba(224,64,22,.84)',1.04)
 }
 ctx.fillStyle='#292924';ctx.font=compact?'500 23px Plex':'500 15px Plex'
 function label(x,y,m,n,tx,ty){
  path([[x,y],[x,ty+5],[tx,ty+5]],'#57564e',.85)
  ctx.beginPath();ctx.arc(x,y,3.5,0,pi*2);ctx.fill()
  ctx.textAlign=tx<x?'left':'right';ctx.fillText(m,tx,ty-4)
  ctx.fillText(n,tx,ty+23)
 }
 label(78,274,'GPT-1','2018',24,144)
 label(285,192,'GPT-4','2023',245,42)
 label(546,270,'GPT-6.3 Astra','2026',compact?705:685,compact?407:395)
 for(const x of [20,700])for(const y of [20,430]){
  path([[x-5,y],[x+5,y]],'#8f8b80',.85);path([[x,y-5],[x,y+5]],'#8f8b80',.85)
 }
}
function modelPage(){
 const models=new Map()
 collection.forEach((questions,s)=>questions[0].rows.forEach(r=>{
   if(!models.has(r.id))models.set(r.id,{...r,sets:[]})
   models.get(r.id).sets.push(s)
 }))
 document.title='モデル一覧｜GPT Evolution Archive'
 $('nav a[href="?page=models"]').setAttribute('aria-current','page')
 root.innerHTML='<div class="catalog">'+back+'<div class="eyebrow"><i></i> MODEL INDEX　/　2018 — 2026</div><h1>モデル一覧</h1><p>初出年順に並べた17モデル。質問セットを選ぶと、そのモデルの14問をたどれます。</p><div class="mtable">'+
 [...models.values()].sort((a,b)=>a.year-b.year).map(r=>'<div class="mrow"><span class="myear">'+r.year+'</span><div><b>'+esc(r.name)+'</b><small>'+esc(r.model||r.id)+'</small></div><span class="kind">'+(r.note?'観察メモ':r.raw?'記録された結論':'原文・日本語訳')+'</span><div class="paths">'+r.sets.map(s=>'<a href="'+addr(s,1)+'&models='+r.id+'">'+labels[s]+arrow+'</a>').join('')+'</div></div>').join('')+'</div><p class="fine">初出年と回答の取得時期は異なります。<a class="link" href="?page=method">収集方法と出典</a></p></div>'
}
function feature(){
 const q=collection[0][9], picks=[q.rows.find(r=>r.id==='gpt-4o'),q.rows.at(-1)]
 $('#feature').innerHTML='<div class="spot"><div class="eyebrow"><i></i>QUESTION 10　/　創作</div><h2><a href="?q=10&amp;models=gpt-4o,gpt-6.3-astra">自我を持つトースター '+arrow+'</a></h2><p>英語50語で書いた物語の冒頭（日本語訳）</p></div>'+picks.map(r=>'<div class="sample"><div><b>'+esc(r.name)+'</b><span>'+r.year+'</span></div><p>'+esc(r.ja.split('。').slice(0,2).join('。'))+'。</p></div>').join('')
}
function directory(){
 feature()
 const filter=$('#cat'),find=$('#find')
 function show(){
  const data=collection[set]
  const term=find.value.trim().toLowerCase()
  const rows=data.filter(q=>(!filter.value||q.cat===filter.value)&&[pad(q.index),q.ja,q.title,q.cat].join(' ').toLowerCase().includes(term))
  filter.parentNode.classList.toggle('on',!!filter.value)
  $('#context').textContent=[set?'初代GPT-3とGPT-3.5を含む7モデルを、別の共通問題で比較します。':'',filter.value||term?(filter.value+'　'+rows.length+'問'):''].join(' ').trim()
  $('#list').innerHTML=rows.map(q=>'<a class="item" href="'+addr(set,q.index)+'"><span class="num">'+pad(q.index)+'</span><span class="tag">'+q.cat+'</span><b>'+esc(q.title)+'</b><small>'+q.rows.length+' モデル</small>'+arrow+'</a>').join('')||'<p class="empty">条件に合う質問がありません。 <button class="link" id="clear">絞り込みを解除</button></p>'
  if($('#clear'))$('#clear').onclick=()=>{filter.value=find.value='';show()}
 }
 function choose(){
  filter.innerHTML='<option value="">すべての分野</option>'+[...new Set(collection[set].map(q=>q.cat))].map(s=>'<option>'+s+'</option>').join('')
  all('[data-set]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.set)===set))
  show()
 }
 all('[data-set]').forEach(b=>b.onclick=()=>{set=Number(b.dataset.set);history.replaceState(null,'',set?'?set=helm#archive':'./#archive');find.value='';choose()})
 find.oninput=filter.onchange=show
 choose()
 document.fonts.load('500 15px Plex').then(draw,draw)
 if(location.hash==='#archive')requestAnimationFrame(()=>$('#archive').scrollIntoView())
}
const about=`<p class="lead">同じ50語でも、同じように物語を語れるだろうか。</p>
<p>GPT-1からGPT-6.3 Astraまで、17モデルの回答を二つの質問セットで読み比べます。</p>
<h2>語数と主題</h2>
<p>第10問では、意識を持ったトースターの物語を英語50語で書くよう求めます。原文を空白で区切ると、13モデル中8モデルの記録がちょうど50語でした。</p>
<p>その一つがGPT-1です。ところが、文章中にはトースターが登場しません。一方、GPT-4も同じ50語で、トーストの焼き目を通じて人と交流する場面を描きます。指定された長さと、話の主題。二つを分けて読むと、数字だけでは見えない違いが分かります。</p>
<p><a href="?q=10">第10問の記録を読み比べる →</a></p>
<h2>古いモデルの出力を残す</h2>
<p>APIの提供が終了すると、同じモデルで新たな出力を得ることは難しくなります。初代GPT-3とGPT-3.5の比較には、当時の応答が残っているStanford HELM Classicの算数・論理推論の記録を使いました。</p>
<p><a href="?set=helm&amp;q=1">初代GPT-3からの比較を見る →</a></p>
<h2>MIBOとの違い</h2>
<p>GPT Evolution Archiveは、過去の公開記録と独自に取得した回答を保存し、同じ問いに対する世代ごとの違いを調べます。</p>
<p><a href="https://sasano.org/projects/mibo">MIBO</a>は、主要な生成AIに同じ質問を繰り返し、回答や引用先の変化を追います。</p>

<h2>研究データ</h2><p>${ext(doiUrl,'Zenodo（v1.0.0）')}　${ext(repository,'GitHub')}</p>
<h2>研究主体</h2><p>笹埜健斗ラボ　笹埜 健斗（岡山大学）</p>
<p><a href="https://sasano.org/">研究室のウェブサイト ↗</a>　<a href="?page=method">収集方法と出典 →</a></p>`
const method=`<p class="lead">英語で与えた共通の問いと、各モデルの応答を対にして記録しました。2組の質問は内容も対象モデルも異なります。</p>
<table><thead><tr><th>質問セット</th><th>問題数</th><th>モデル数</th><th>記録数</th></tr></thead><tbody><tr><td>OpenAI Progress</td><td>14</td><td>13</td><td>182</td></tr><tr><td>HELM Classic</td><td>14</td><td>7</td><td>98</td></tr></tbody></table>
<h2>01　OpenAI Progress</h2>
<p><a href="https://progress.openai.com/" rel="noreferrer" target="_blank">OpenAI Progress ↗</a> の14問が出発点です。掲載されている5モデルについては、70件の回答の特徴を当研究の観察メモにまとめ、公式ページへリンクしています。GPT-1とGPT-2はテキストの続きを生成するモデルです。text-davinci-001は初代GPT-3のdavinciとは異なります。</p>
<p>ほかの8モデルには、同じ質問を1件ずつ英語で送りました。独自に追加した112件は英語原文と日本語訳を公開しています。</p>
<h2>02　HELM Classic</h2>
<p><a href="https://crfm.stanford.edu/helm/classic/latest/" target="_blank" rel="noreferrer">Stanford CRFM・HELM Classic ↗</a> の v0.3.0 を使用しました。GSM8K と Synthetic Reasoning Natural（easy）から旧4モデルの入力が例題を含めて一致する各1,000件を抽出し、GPT-3.5 Turbo 0613の記録順で先頭7件ずつを選びました。</p>
<p>当時の56件は回答の結論を整理し、出典のJSONと配列位置を示しています。新しい3モデルには例題付きの同じ入力全文を送り、42件を追加しました。画面上の設問は要旨です。特に論理推論では規則の一部を省いています。入力全文は各問の出典から確認できます。</p>
<h2>比較の読み方</h2>
<p>2026年12月22日にVercel AI Gateway経由で追加回答を取得しました。初回はユーザーメッセージ1件のみで、システム指示は追加していません。英語原文の語数は空白で区切った数です。公式掲載分は段落やリストをテキストに整形して数えました。各モデルの年は初出年の目安で、回答が生成された年とは異なる場合があります。</p>
<p>出力上限や時間切れが発生した5件のうち、1件は同じ質問を再送した回答を採用しました。4件は初回の記録を残し、同じモデルに続きを求めた応答を別に示しました。続きは語数と記録数に含めていません。</p>
<p>回答例は原則として各組み合わせにつき1件です。取得時期、API形式、出力上限、生成条件が異なるため、モデルの一般的な性能順位を示すものではありません。日本語訳は機械翻訳で、原文の文体や詩の韻が変わる場合があります。回答の内容や参考文献の正確性は保証されません。</p>
<h2>記録IDと引用</h2><p>PはOpenAI Progress、HはHELM Classicです。例えば「P10-gpt-4o」は第10問に対するGPT-4oの記録です。各回答の「記録情報」でIDを確認できます。</p><p>${ext(doiUrl,'Zenodo（v1.0.0）')}　${ext(repository,'GitHub')}　<a href="citation.bib" download>BibTeXを保存</a></p>
<p>2026年12月22日版。公開版では独自取得154件と、原典に基づく観察メモ・結論126件を区別しています。収録内容の指摘やお問い合わせは <a href="https://sasano.org/">笹埜健斗ラボ ↗</a> へお願いします。</p>`
function documentPage(){
 const intro=topic==='about',title=intro?'研究概要':'収集方法と出典'
 document.title=title+'｜GPT Evolution Archive'
 $('nav a[href="?page='+topic+'"]').setAttribute('aria-current','page')
 root.innerHTML='<div class="doc">'+back+'<div class="eyebrow"><i></i> GPT EVOLUTION ARCHIVE</div><h1>'+title+'</h1>'+(intro?about:method)+'</div>'
}

function compare(q){
 const rows=q.rows,url='https://progress.openai.com/?prompt='+q.index
 const key=addr(set,index)
 const prefs=new URLSearchParams(location.search)
 const example=rows.filter(r=>r.en)
 let visible=[...new Set((prefs.get('models')||'').split(',').filter(id=>rows.some(r=>r.id===id)))]
 if(!visible.length)visible=rows.map(r=>r.id)
 const hint=!set&&[3,6,7,8,14].includes(index)?'記録には誤りが含まれます。医療・食品安全・税務の判断には使用しないでください。':!set&&index===9?'生成されたコードは記録として掲載しています。実行しないでください。':''
 document.title=q.title+'｜GPT Evolution Archive'
 root.innerHTML='<div class="questionNav">'+back+'<label><select aria-label="質問を移動" id="jump">'+collection[set].map(item=>'<option value="'+item.index+'" '+(item.index===index?'selected':'')+'>'+pad(item.index)+'　'+esc(item.title)+'</option>').join('')+'</select></label></div>'+
 '<section class="metahead"><div class="eyebrow"><i></i>'+labels[set].toUpperCase()+'　/　'+questionId(set,index)+'　/　'+q.cat+'</div><h1>'+esc(q.ja)+'</h1><p class="fine">'+(set?'要旨　·　参照解答　'+esc(q.ref)+'　·　'+ext(rows[0].raw,'原典（大容量JSON）'):ext(url,'原文の質問と公式回答')+'　·　英語で入力')+'</p>'+(hint?'<p class="notice">'+hint+'</p>':'')+'</section>'+
 '<div class="controls"><h2>回答の比較</h2><div class="actions"><select id="lang" aria-label="独自取得分の言語"><option value="ja">日本語訳</option><option value="en">英語原文</option><option value="both">日英併記</option></select><button id="models" class="tool"></button><button class="tool" id="share">リンクをコピー</button></div></div>'+
 '<div class="quick"><button id="every">すべて</button><button id="duo">2モデル比較</button><button id="fullOnly">独自取得</button><button id="chart" aria-controls="chartBody" aria-expanded="false">語数グラフ ＋</button></div>'+
 '<div id="duoFields" hidden></div><div id="chartBody" hidden><p class="fine">英語原文の語数。モデル名で表示を切り替えられます。</p><div class="series"></div></div>'+
 '<div id="summary" class="fine" aria-live="polite"></div><section class="grid" aria-label="回答一覧"></section>'+
 '<div class="pager"><a href="'+addr(set,index===1?14:index-1)+'">← 前の質問</a><a href="'+(set?'?set=helm':'./')+'#archive">質問一覧</a><a href="'+addr(set,index===14?1:index+1)+'">次の質問 →</a></div>'
 const lang=$('#lang')
 if(['ja','en','both'].includes(prefs.get('lang')))lang.value=prefs.get('lang')
 const max=Math.max(...rows.map(r=>r.words))
 $('.series').innerHTML=rows.map((r,i)=>'<button data-tick="'+i+'" title="'+esc(r.name)+'　'+r.words+'語" aria-label="'+esc(r.name)+'　'+r.words+'語">'+r.words+'<i style="--n:'+r.words/max*70+'px"></i><small>'+r.name.replace('GPT-3（davinci）','GPT-3').replace('text-davinci-','td-').replace(' Turbo ',' ').replace('GPT-6.3 Astra','6.3 Astra').replace('GPT-6 Luna','6 Luna').replace('GPT-6 Sol','6 Sol').replace('GPT-6.2 Sol','6.2 Sol')+'</small></button>').join('')
 const block=r=>(lang.value==='both'?['ja','en']:[lang.value]).map(l=>{
   const isCode=!set&&index===9
   let t=esc(r[l])
   if(l==='ja'&&!isCode)t=t.replace(/\*\*([^*\n]+)\*\*/g,'<strong>$1</strong>').replace(/^#{1,5} (.+)$/gm,'<strong>$1</strong>')
   return '<div class="copy'+(isCode?' code':'')+'" lang="'+l+'">'+t+'</div>'
 }).join('')
 const warning=r=>r.finish==='timeout'?'時間切れ':r.finish==='length'?'出力上限':''
 function card(r,i){
  let body,source
  if(r.note){body='<span class="status external">観察メモ</span><p class="copy">'+r.note+'</p>';source=ext(url,'OpenAI Progress')}
  else if(r.raw){body='<span class="status external">記録された結論</span><p class="copy">'+r.outcome+'</p>';source=ext(r.raw,'HELM 記録（JSON）')}
  else{
   body='<span class="status">独自取得　/　'+({ja:'日本語訳',en:'英語原文',both:'日本語訳・英語原文'})[lang.value]+(r.again?'　再取得':'')+'</span><div class="text">'+block(r)+'</div>'
   if(warning(r))body+='<p class="notice">ここで初回の出力が終了（'+warning(r)+'）</p>'
   if(r.more)body+='<details><summary>同じモデルに続きを求めた回答</summary><p class="fine">ここからは別の応答です。元の会話に次の指示を追加しました。</p><p lang="en" class="fine">'+esc(r.more.prompt)+'</p>'+block(r.more)+'</details>'
   source='Vercel AI Gateway'
  }
  return '<article data-record="'+recordId(set,index,r.id)+'"><div class="recordhead"><h3><small>'+r.year+'</small>'+r.name+'</h3><span class="measure">'+r.words+' 語</span></div>'+body+'<div class="source">'+source+'<button data-src="'+i+'">記録情報 ＋</button></div></article>'
 }
 let pair=visible.length===2
 const updatePair=()=>{
  const box=$('#duoFields')
  box.hidden=!pair
  if(!pair){box.replaceChildren();return}
  box.innerHTML=visible.map((id,i)=>'<label><span>'+(i?'B':'A')+'</span><select aria-label="モデル '+(i?'B':'A')+'">'+rows.map(r=>'<option value="'+r.id+'" '+(id===r.id?'selected':visible.includes(r.id)?'disabled':'')+'>'+esc(r.name)+'</option>').join('')+'</select></label>').join('')
  all('#duoFields select').forEach((el,i)=>el.onchange=()=>{visible[i]=el.value;render();all('#duoFields select')[i].focus()})
 }
 function render(){
  const query=key+(lang.value!=='ja'?'&lang='+lang.value:'')+(visible.length===rows.length?'':'&models='+visible.join(','))
  const selected=visible.map(id=>rows.find(r=>r.id===id))
  const cnt=selected.filter(r=>r.en).length
  lang.disabled=!cnt
  $('#summary').textContent=[cnt?'原文・日本語訳 '+cnt+'件':'',selected.length>cnt?(set?'HELMの結論 ':'公式回答の観察メモ ')+(selected.length-cnt)+'件':''].filter(Boolean).join('　/　')
  $('#every').setAttribute('aria-pressed',visible.length===rows.length)
  $('#duo').setAttribute('aria-pressed',pair)
  $('#fullOnly').setAttribute('aria-pressed',cnt===example.length&&cnt===visible.length)
  $('#jump').onchange=()=>{location.href=addr(set,Number($('#jump').value))+query.slice(key.length)}
  updatePair()
  history.replaceState(null,'',query)
  all('.pager a').forEach(a=>{if(a.search.includes('q='))a.href=a.href.split('&lang=')[0].split('&models=')[0]+query.slice(key.length)})
  $('#models').textContent='モデル選択　'+visible.length+' / '+rows.length
  all('[data-tick]').forEach((btn,i)=>{btn.setAttribute('aria-pressed',visible.includes(rows[i].id));btn.disabled=visible.length===1&&visible[0]===rows[i].id})
  $('.grid').innerHTML=selected.map(r=>card(r,rows.indexOf(r))).join('')
  all('.text').forEach(box=>{
    if(box.scrollHeight<=420)return
    box.classList.add('clamp')
    const b=document.createElement('button');b.className='expand';b.textContent='全文を読む ＋';b.setAttribute('aria-expanded',false)
    b.onclick=()=>{const clipped=box.classList.toggle('clamp');b.textContent=clipped?'全文を読む ＋':'折りたたむ −';b.setAttribute('aria-expanded',!clipped);if(clipped&&box.getBoundingClientRect().top<0)box.closest('article').scrollIntoView()}
    box.after(b)
  })
  all('[data-src]').forEach(b=>b.onclick=()=>{
   const r=rows[b.dataset.src]
   const text=r.note?'<p>公式の掲載記録をもとに、回答の特徴を日本語で記述しました。生成日時と出力条件は不明です。</p>'+ext(url,'掲載元で原文を見る'):('<p>記録日時（日本時間）<br>'+new Date(r.at).toLocaleString('ja-JP',{timeZone:'Asia/Tokyo'})+'</p><p>出力上限　'+r.max+' トークン</p>'+(r.raw?'<p>HELM Classic v0.3.0<br>request_states['+r.idx+']　先頭の出力<br>温度　'+r.temp+'</p>'+ext(r.raw,'原典のJSON（大容量）'):'<p>終了理由　'+esc(r.finish)+'<br>機械翻訳　'+esc(r.translator)+'</p>'+(r.more?'<p>追加の応答　上限 '+r.more.max+' トークン<br>終了理由　'+esc(r.more.finish)+'</p>':'')+(r.again?'<p>出力上限を引き上げて同じ質問を再送したものです。</p>':'')))
   dialog(r.name,'<p class="fine">記録ID　'+esc(recordId(set,index,r.id))+'<br>'+esc(r.model||r.id)+'</p>'+text+'<p class="fine">原文の語数は空白区切りで集計。年はモデル初出年の目安です。</p><a class="link" href="?page=method">収集方法と出典</a>')
  })
 }
 $('#every').onclick=()=>{visible=rows.map(r=>r.id);pair=false;render()}
 $('#fullOnly').onclick=()=>{visible=example.map(r=>r.id);pair=false;render()}
 $('#duo').onclick=()=>{
  if(pair){$('#duoFields select').focus();return}
  visible=[visible.length===1?visible[0]:set?rows[0].id:example[0].id,rows.at(-1).id]
  if(visible[0]===visible[1])visible[1]=rows[0].id
  pair=true;render()
 }
 $('#chart').onclick=()=>{
   const el=$('#chartBody');el.hidden=!el.hidden
   $('#chart').setAttribute('aria-expanded',String(!el.hidden))
   $('#chart').textContent='語数グラフ '+(el.hidden?'＋':'−')
 }
 copyButton($('#share'),()=>home+location.search)
 lang.onchange=render
 all('[data-tick]').forEach((btn,i)=>btn.onclick=()=>{const id=rows[i].id;visible=visible.includes(id)?visible.filter(v=>v!==id):visible.concat(id);pair=visible.length===2;render()})
 $('#models').onclick=()=>{
  dialog('比較するモデル','<div class="actions"><button class="btn" id="all">すべて</button><button class="btn" id="two">最初と最後</button><button class="btn" id="own">独自取得分</button></div><div style="margin:14px 0">'+rows.map(r=>'<label class="pair"><input type="checkbox" value="'+r.id+'" '+(visible.includes(r.id)?'checked':'')+'>'+r.name+'<small>'+r.year+'</small></label>').join('')+'</div><button class="btn hot" id="apply">比較に反映</button>')
  const inputs=all('.pair input')
  const sync=()=>{$('#apply').disabled=!inputs.some(i=>i.checked)}
  inputs.forEach(i=>i.onchange=sync)
  for(const id of ['all','two','own'])$('#'+id).onclick=()=>{inputs.forEach((el,i)=>el.checked=id==='all'||(id==='two'&&(i===0||i===rows.length-1))||(id==='own'&&!!rows[i].en));sync()}
  $('#apply').onclick=()=>{visible=inputs.filter(i=>i.checked).map(i=>i.value);pair=visible.length===2;modal.close();render()}
 }
 render()
}
if(topic==='models')modelPage()
else if(['about','method'].includes(topic))documentPage()
else if(collection[set][index-1])compare(collection[set][index-1])
else directory()
