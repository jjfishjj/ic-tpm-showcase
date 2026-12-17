const stages = [
  {name:'RTL / Design', owner:'Jason Wu', pct:88, status:'按計畫', state:'done', icon:'R', target:'2027/01/16', next:'RTL Freeze · 確認記憶體 IP'},
  {name:'Design Verification', owner:'Priya Chen', pct:72, status:'按計畫', state:'done', icon:'V', target:'2027/02/05', next:'Coverage closure · 目標 95%'},
  {name:'Physical Design', owner:'Mike Sato', pct:61, status:'需關注', state:'watch', icon:'P', target:'2027/03/12', next:'Floorplan review · 客戶待決策'},
  {name:'DFT / ATPG', owner:'Arun Kumar', pct:38, status:'按計畫', state:'done', icon:'D', target:'2027/03/28', next:'ATPG strategy · 規格凍結'},
  {name:'Post-silicon Validation', owner:'Evan Lee', pct:0, status:'尚未開始', state:'pending', icon:'S', target:'2027/07/06', next:'依賴晶圓到貨與 bring-up'},
];
const initialRisks = [
  {id:1,title:'記憶體 IP 交付時間待客戶確認',type:'相依性',priority:'高',owner:'Alex Lin',due:'2026-12-19',mitigation:'客戶 PM 確認最終交付日期；準備替代整合排程',status:'開啟'},
  {id:2,title:'DFT 規格變更可能影響 ATPG coverage',type:'風險',priority:'高',owner:'Arun Kumar',due:'2026-12-22',mitigation:'本週提交 coverage gap 分析與變更影響評估',status:'開啟'},
  {id:3,title:'PD floorplan 選項需客戶架構決策',type:'決策',priority:'中',owner:'Mike Sato',due:'2026-12-23',mitigation:'準備兩個 floorplan 方案，於治理會議取得決策',status:'開啟'},
  {id:4,title:'DV regression farm 容量即將到達上限',type:'風險',priority:'中',owner:'Priya Chen',due:'2026-12-29',mitigation:'預估下月 regression 用量並提出擴容需求',status:'開啟'},
];
const initialComms = [
  {date:'12月15日',icon:'◎',kind:'meeting',title:'月度交付與客戶滿意度檢視',summary:'客戶肯定本月狀態透明度；同意在 RTL freeze 前完成記憶體 IP 決策。Alex 整理決策記錄並於週度會議追蹤。',tag:'治理會議'},
  {date:'12月11日',icon:'△',kind:'issue',title:'DFT coverage gap 風險升級說明',summary:'已向客戶說明可能影響與兩種緩解方案，客戶要求於 12/18 提供量化差距分析。',tag:'技術升級'},
  {date:'12月08日',icon:'↗',kind:'biz',title:'FY27 capability roadmap 討論',summary:'初步探索 post-silicon 團隊擴編與下一代 SoC 設計需求，安排 1/12 季度業務檢視深入討論。',tag:'商務對話'},
];
const initialMilestones = [
  {name:'架構規格凍結',date:'2026/11/20',state:'done'},
  {name:'RTL Freeze',date:'2027/01/16',state:'active'},
  {name:'DV Sign-off',date:'2027/02/28',state:'pending'},
  {name:'Tape-out',date:'2027/04/30',state:'pending'},
  {name:'Silicon Bring-up',date:'2027/07/06',state:'pending'},
];
const titles = {overview:'專案總覽',delivery:'交付計畫',risks:'風險與議題',client:'客戶互動',growth:'帳戶拓展',team:'團隊與治理'};
const initials = (name='') => name.trim().split(/\s+/).map(x=>x[0]).slice(0,2).join('').toUpperCase() || 'NA';
const escapeHtml = (s='') => String(s).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const state = {
  risks: load('siliconops-risks', initialRisks),
  comms: load('siliconops-comms', initialComms),
  checked: load('siliconops-actions', []),
  sortRisks: false,
};
function load(key, fallback){try{const v=localStorage.getItem(key);return v?JSON.parse(v):structuredClone(fallback)}catch{return structuredClone(fallback)}}
function save(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch{}}
function showToast(message){const el=document.getElementById('toast');el.textContent=message;el.classList.add('show');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>el.classList.remove('show'),2600)}
function switchView(name){document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v.id===`view-${name}`));document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.view===name));document.getElementById('crumbTitle').textContent=titles[name]||'專案總覽';document.getElementById('globalSearch').value='';filterVisible('');window.scrollTo({top:0,behavior:'smooth'});history.replaceState(null,'',`#${name}`)}
document.querySelectorAll('[data-view]').forEach(el=>el.addEventListener('click',()=>switchView(el.dataset.view)));
document.querySelectorAll('.nav-item').forEach(el=>el.addEventListener('click',()=>switchView(el.dataset.view)));
function renderStages(){const host=document.getElementById('stageList');host.innerHTML=stages.map((s,i)=>`<div class="stage-item ${s.state} searchable"><div class="stage-node">${s.icon}</div><small>0${i+1} / ${s.pct}%</small><strong>${escapeHtml(s.name)}</strong><div class="stage-progress"><i style="width:${s.pct}%"></i></div><div class="stage-status">${s.status}</div></div>`).join('');}
function renderDelivery(){
  const rows=document.getElementById('deliveryRows');
  rows.innerHTML=stages.map(s=>`<tr class="searchable"><td><span class="workstream-icon ${s.icon==='R'?'rtl':s.icon==='V'?'dv':s.icon==='P'?'pd':s.icon==='D'?'dft':'post'}">${s.icon}</span><strong>${escapeHtml(s.name)}</strong></td><td>${escapeHtml(s.owner)}</td><td><span class="table-progress"><i class="${s.state==='watch'?'warn':''}" style="width:${s.pct}%"></i></span><span class="table-percent">${s.pct}%</span></td><td><span class="table-status ${s.state==='watch'?'watch':s.state==='pending'?'future':'ontrack'}">${s.status}</span></td><td class="date-cell">${s.target}</td><td class="dependency-cell" title="${escapeHtml(s.next)}">${escapeHtml(s.next)}</td></tr>`).join('');
  document.getElementById('milestoneTrack').innerHTML=initialMilestones.map((m,i)=>`<div class="milestone ${m.state}"><div class="milestone-dot">${m.state==='done'?'✓':String(i+1).padStart(2,'0')}</div><strong>${m.name}</strong><small>${m.date}</small></div>`).join('');
}
function renderRisks(){
  const tbody=document.getElementById('riskRows');
  const filter=document.getElementById('riskFilter').value;
  let items=state.risks.filter(r=>r.status!=='已關閉' && (filter==='all'||r.priority===filter));
  if(state.sortRisks)items.sort((a,b)=>a.due.localeCompare(b.due));
  tbody.innerHTML=items.map(r=>`<tr class="searchable"><td><div class="risk-title"><i class="${r.priority==='高'?'':r.priority==='中'?'medium':'low'}"></i><span title="${escapeHtml(r.title)}">${escapeHtml(r.title)}</span></div></td><td class="risk-type">${escapeHtml(r.type)}</td><td><span class="priority-badge ${r.priority==='高'?'high':r.priority==='中'?'medium':'low'}">${r.priority}優先</span></td><td><span class="owner-inline"><i>${initials(r.owner)}</i>${escapeHtml(r.owner)}</span></td><td><span class="due-date ${r.due<'2026-12-17'?'overdue':''}">${r.due.slice(5).replace('-','/')}</span></td><td><span class="mitigation-text" title="${escapeHtml(r.mitigation)}">${escapeHtml(r.mitigation)}</span></td><td><select class="status-select" data-risk-status="${r.id}" aria-label="更新項目狀態"><option ${r.status==='開啟'?'selected':''}>開啟</option><option ${r.status==='進行中'?'selected':''}>進行中</option><option ${r.status==='已關閉'?'selected':''}>已關閉</option></select></td></tr>`).join('');
  document.getElementById('riskEmpty').hidden=items.length>0;
  const open=state.risks.filter(r=>r.status!=='已關閉');
  document.getElementById('riskCountInline').textContent=open.length;
  document.getElementById('riskNavCount').textContent=open.length;
  document.getElementById('riskMetricValue').innerHTML=`${String(open.length).padStart(2,'0')}<span class="metric-unit">項</span><span class="metric-trend warning">${open.filter(r=>r.priority==='高').length} 項高優先</span>`;
  document.getElementById('highRiskCount').textContent=String(open.filter(r=>r.priority==='高').length).padStart(2,'0');
  document.getElementById('medRiskCount').textContent=String(open.filter(r=>r.priority==='中').length).padStart(2,'0');
  tbody.querySelectorAll('[data-risk-status]').forEach(sel=>sel.addEventListener('change',()=>{const r=state.risks.find(x=>x.id===Number(sel.dataset.riskStatus));if(r){r.status=sel.value;save('siliconops-risks',state.risks);renderRisks();showToast(`已更新「${r.title}」狀態`);}}));
}
function renderComms(){document.getElementById('communicationList').innerHTML=state.comms.map(c=>`<article class="communication-item searchable"><div class="comm-date">${escapeHtml(c.date)}<br/>2026</div><div class="comm-icon ${c.kind==='issue'?'issue':c.kind==='biz'?'biz':''}">${escapeHtml(c.icon)}</div><div class="comm-content"><strong>${escapeHtml(c.title)}</strong><p>${escapeHtml(c.summary)}</p></div><span class="comm-tag">${escapeHtml(c.tag)}</span></article>`).join('')}
function filterVisible(q){const view=document.querySelector('.view.active');if(!view)return;const needle=q.trim().toLocaleLowerCase();view.querySelectorAll('.searchable').forEach(el=>{el.style.display=(!needle||el.textContent.toLocaleLowerCase().includes(needle))?'':'none'});}
document.getElementById('globalSearch').addEventListener('input',e=>filterVisible(e.target.value));
document.getElementById('globalSearch').addEventListener('keydown',e=>{if(e.key==='Escape'){e.target.value='';filterVisible('')}});
document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();document.getElementById('globalSearch').focus()}});
document.getElementById('riskFilter').addEventListener('change',renderRisks);
document.getElementById('riskSortBtn').addEventListener('click',()=>{state.sortRisks=!state.sortRisks;document.getElementById('riskSortBtn').textContent=state.sortRisks?'取消到期日排序 ↕':'依到期日排序 ↕';renderRisks()});
const overlayEls=()=>[...document.querySelectorAll('.modal-backdrop')];
function openModal(id){const modal=document.getElementById(id);modal.classList.add('open');modal.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';const date=modal.querySelector('input[type=date]');if(date&&!date.value)date.value=new Date().toISOString().slice(0,10);setTimeout(()=>modal.querySelector('input,select,textarea')?.focus(),50)}
function closeModal(modal){modal.classList.remove('open');modal.setAttribute('aria-hidden','true');if(!document.querySelector('.modal-backdrop.open'))document.body.style.overflow=''}
document.querySelectorAll('[data-open-modal]').forEach(btn=>btn.addEventListener('click',()=>openModal(btn.dataset.openModal)));
document.querySelectorAll('[data-close-modal]').forEach(btn=>btn.addEventListener('click',()=>closeModal(btn.closest('.modal-backdrop'))));
overlayEls().forEach(el=>el.addEventListener('click',e=>{if(e.target===el)closeModal(el)}));
document.addEventListener('keydown',e=>{if(e.key==='Escape')overlayEls().forEach(el=>el.classList.contains('open')&&closeModal(el))});
document.getElementById('riskForm').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.currentTarget);state.risks.unshift({id:Date.now(),title:f.get('title'),type:f.get('type'),priority:f.get('priority'),owner:f.get('owner'),due:f.get('due'),mitigation:f.get('mitigation'),status:'開啟'});save('siliconops-risks',state.risks);renderRisks();e.currentTarget.reset();closeModal(document.getElementById('riskModal'));showToast('風險已新增至 RAID Log');});
document.getElementById('updateForm').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.currentTarget);const date=f.get('date');state.comms.unshift({date:`${Number(date.slice(5,7))}月${Number(date.slice(8,10))}日`,icon:f.get('type')==='商務更新'?'↗':f.get('type')==='升級處理'?'△':'◎',kind:f.get('type')==='商務更新'?'biz':f.get('type')==='升級處理'?'issue':'meeting',title:f.get('title'),summary:f.get('summary'),tag:f.get('type')});save('siliconops-comms',state.comms);renderComms();e.currentTarget.reset();closeModal(document.getElementById('updateModal'));showToast('客戶互動紀錄已儲存');});
document.querySelectorAll('.action-item input').forEach((el,i)=>{el.checked=state.checked.includes(i);el.addEventListener('change',()=>{state.checked=[...document.querySelectorAll('.action-item input')].map((x,n)=>x.checked?n:null).filter(x=>x!==null);save('siliconops-actions',state.checked);showToast(el.checked?'已標記完成':'已取消完成標記')})});
document.getElementById('exportBtn').addEventListener('click',()=>{const open=state.risks.filter(r=>r.status!=='已關閉');const high=open.filter(r=>r.priority==='高');const lines=['# Orion-X SoC 專案週報','',`更新日期：${new Date().toLocaleDateString('zh-TW')}`,'整體健康：穩定｜完成度：68%｜時程達成率：94.2%','', '## 工程工作流',...stages.map(s=>`- ${s.name}：${s.pct}%（${s.status}），負責人 ${s.owner}，目標 ${s.target}`),'','## 高優先風險',...(high.length?high.map(r=>`- ${r.title}（${r.owner}，到期 ${r.due}）：${r.mitigation}`):['- 無']),'',`## 待處理 RAID 項目（${open.length} 項）`,...open.map(r=>`- [${r.priority}] ${r.title}｜${r.owner}｜${r.due}｜${r.status}`),'','> 產品展示用情境資料，非實際客戶或專案資訊。'];const blob=new Blob([lines.join('\n')],{type:'text/markdown;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='Orion-X-weekly-status.md';a.click();URL.revokeObjectURL(url);showToast('週報已匯出為 Markdown 檔案')});
document.getElementById('growthAddBtn').addEventListener('click',()=>showToast('商機表單已列入下一版展示範圍'));
renderStages();renderDelivery();renderRisks();renderComms();
const startingView=location.hash.slice(1);if(titles[startingView])switchView(startingView);
