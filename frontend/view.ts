import type {SiteData} from './data.ts'

export const esc=(value:string)=>String(value||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
const lines=(value='')=>value.split('\n').map(line=>line.trim()).filter(Boolean)
const DAYS:Record<string,string>={월:'Monday',화:'Tuesday',수:'Wednesday',목:'Thursday',금:'Friday',토:'Saturday',일:'Sunday'}

export function view({boards,form}:SiteData){
 const info=boards.info?.[0],f=info?.fields??{},name=info?.title||'치과',phone=f.phone||''
 const stages=(boards.stages??[]).slice(0,4),steps=boards.steps??[],hours=boards.hours??[]
 const row=(label:string,value?:string)=>value?`<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`:''
 const slots:Record<string,string>={
  name:esc(name),phone:esc(phone),tel:esc(phone.replace(/[^\d+]/g,'')),address:esc(f.address),business:esc(f.business),hoursNote:esc(f.hours),
  notice:esc(form?.description||''),
  tips:lines(f.notice).map(line=>`<li>${esc(line)}</li>`).join(''),
  panels:stages.map((s,i)=>`<article class="panel" data-panel="${i+1}" hidden><p class="step">${i+1}단계</p><h2>${esc(s.title)}</h2><p>${esc(s.excerpt)}</p><dl>${row('느낌',s.fields.feel)}${row('치료',s.fields.treat)}${row('방문',s.fields.visits)}${row('비용',s.fields.price)}</dl><button type="button" class="solid" data-fix aria-pressed="false">치료한 모습 보기</button></article>`).join(''),
  picks:`<button type="button" aria-pressed="true"><i></i>건강한 이</button>`+stages.map((s,i)=>`<button type="button" aria-pressed="false"><i></i><b>${i+1}</b>${esc(s.title)}</button>`).join(''),
  total:String(steps.reduce((sum,s)=>sum+(Number(s.fields.minutes)||0),0)),
  steps:steps.map(s=>`<li style="--m:${Number(s.fields.minutes)||1}"><b>${esc(s.fields.minutes)}분</b><h3>${esc(s.title)}</h3><p>${esc(s.excerpt)}</p></li>`).join(''),
  promises:(boards.promises??[]).map(p=>`<li><h3>${esc(p.title)}</h3><p>${esc(p.excerpt)}</p></li>`).join(''),
  costs:(boards.costs??[]).map(c=>`<tr><th scope="row">${esc(c.title)}<small>${esc(c.excerpt)}</small></th><td>${esc(c.fields.visits)}</td><td>${esc(c.fields.price)}</td></tr>`).join(''),
  hours:hours.map(h=>`<li data-day="${esc(h.title.slice(0,1))}"><b>${esc(h.title)}</b><span>${h.fields.open&&h.fields.close?`${esc(h.fields.open)}~${esc(h.fields.close)}`:'쉽니다'}</span></li>`).join(''),
 }
 const open=hours.filter(h=>h.fields.open&&h.fields.close).map(h=>({'@type':'OpeningHoursSpecification',dayOfWeek:DAYS[h.title.trim().slice(0,1)]||h.title,opens:h.fields.open.padStart(5,'0'),closes:h.fields.close.padStart(5,'0')}))
 const schema={'@type':'Dentist',name,telephone:phone,description:'충치 단계마다 치료 방법과 방문 횟수, 비용을 미리 알려 드리는 치과입니다.',address:{'@type':'PostalAddress',streetAddress:f.address||'',addressCountry:'KR'},...(open.length?{openingHoursSpecification:open}:{})}
 return {slots,schema}
}
