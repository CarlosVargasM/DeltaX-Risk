import {evaluate} from './advanced-analysis.mjs';
import {parseCsv,encodeCsv} from './csv.mjs';
const config={"title":"Escenarios de pérdidas por amenaza","note":"Diferencia valor expuesto, probabilidad de ocurrencia y daño condicionado al evento. No constituye una probabilidad calibrada ni suma amenazas que podrían superponerse.","fields":[["territorio","Territorio"],["amenaza","Amenaza"],["periodo","Período"],["moneda","Moneda","currency"],["fuente","Fuente de probabilidad y daño"],["valor_expuesto","Valor expuesto","number"],["probabilidad_pct","Probabilidad (%)","pct"],["dano_min_pct","Daño mínimo (%)","pct"],["dano_medio_pct","Daño medio (%)","pct"],["dano_max_pct","Daño máximo (%)","pct"]],"labels":{"territory":"Territorio","hazard":"Amenaza","period":"Período","currency":"Moneda","source":"Fuente","exposure":"Valor expuesto","probability":"Probabilidad (%)","conditionalLow":"Daño mínimo","conditionalMid":"Daño medio","conditionalHigh":"Daño máximo","weightedLow":"Pérdida ponderada mínima","weightedMid":"Pérdida ponderada media","weightedHigh":"Pérdida ponderada máxima"}};
const $=id=>document.getElementById(id),country=$('country'),status=$('advanced-status'),tbody=$('advanced-rows'),headers=$('advanced-head'),download=$('advanced-export');
let inputs=[],results=[],revision=0;
const keys=Object.keys(config.labels);
const columns=['País',...Object.values(config.labels)];
for(const label of columns){const th=document.createElement('th');th.textContent=label;headers.append(th);}
function render(){
 tbody.replaceChildren();
 for(const r of results.slice(0,500)){const tr=document.createElement('tr');for(const v of [country.value,...keys.map(k=>r[k])]){const td=document.createElement('td');td.textContent=v==null?'Sin dato':typeof v==='number'?v.toLocaleString('es',{maximumFractionDigits:4}):v;tr.append(td);}tbody.append(tr);}
 download.disabled=!results.length;
}
function clear(){revision++;inputs=[];results=[];status.textContent='';render();}
country.addEventListener('change',clear);$('advanced-clear').addEventListener('click',clear);
const form=$('advanced-form');
form.addEventListener('submit',event=>{
 event.preventDefault();
 try{const row=Object.fromEntries(new FormData(form));const next=[...inputs,row];const evaluated=evaluate(next);inputs=next;results=evaluated;render();status.textContent=results.length+' análisis independientes · país: '+country.value+'.';}
 catch(e){status.textContent=e.message;}
});
download.addEventListener('click',()=>{if(!results.length)return;const csv=encodeCsv([columns,...results.map(r=>[country.value,...keys.map(k=>r[k]??'')])]);const u=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=u;a.download='DeltaX-Risk-analisis-avanzado.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);});
