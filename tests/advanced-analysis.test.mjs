import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluate} from '../advanced-analysis.mjs';
const r={territorio:'A',amenaza:'sequía',periodo:'2026',fuente:'fixture',moneda:'USD',valor_expuesto:'1000',probabilidad_pct:'20',dano_min_pct:'10',dano_medio_pct:'30',dano_max_pct:'50'};
test('exposure, conditional damage and weighting remain distinct',()=>{const x=evaluate([r])[0];assert.equal(x.conditionalMid,300);assert.equal(x.weightedMid,60);assert.equal(x.weightedHigh,100);assert.throws(()=>evaluate([r,r]),/duplicado/);assert.throws(()=>evaluate([{...r,dano_min_pct:'90'}]),/Orden/);});
