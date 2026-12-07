// Conditional damage is distinct from exposure and event probability.
import {label,number} from './csv.mjs';
export function evaluate(input){
 const seen=new Set();
 return input.map((r,i)=>{
  const territory=label(r,'territorio',i),hazard=label(r,'amenaza',i),period=label(r,'periodo',i),source=label(r,'fuente',i),currency=label(r,'moneda',i);
  if(!['USD','DOP','PEN'].includes(currency))throw Error('Moneda inválida');
  const key=JSON.stringify([territory,hazard,period,currency]);if(seen.has(key))throw Error('Escenario duplicado');seen.add(key);
  const exposure=number(r,'valor_expuesto',i),probability=number(r,'probabilidad_pct',i,{max:100}),low=number(r,'dano_min_pct',i,{max:100}),mid=number(r,'dano_medio_pct',i,{max:100}),high=number(r,'dano_max_pct',i,{max:100});
  if(low>mid||mid>high)throw Error('Orden de daños inválido');
  const conditional=[low,mid,high].map(x=>exposure*x/100),weighted=conditional.map(x=>x*probability/100);
  return {territory,hazard,period,currency,source,exposure,probability,conditionalLow:conditional[0],conditionalMid:conditional[1],conditionalHigh:conditional[2],weightedLow:weighted[0],weightedMid:weighted[1],weightedHigh:weighted[2]};
 });
}
