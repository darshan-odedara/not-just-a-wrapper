import { useEffect, useState } from 'react';
import { InferenceLab } from './InferenceLab';
import ContextLab from './ContextLab';
import RetrievalLab from './RetrievalLab';
import ProtocolLab from './ProtocolLab';
import RuntimeLab from './RuntimeLab';
import ProductionLab from './ProductionLab';

function softmax(scores: number[]) {
  const peak=Math.max(...scores), values=scores.map(x=>Math.exp(x-peak)), total=values.reduce((a,b)=>a+b,0);
  return values.map(x=>x/total);
}
function tokens(text:string, steps:number) {
  const rules=['a b','ab a','t h','th e','i n','e r'];
  let parts=Array.from(text);
  rules.slice(0,steps).forEach(rule=>{const [a,b]=rule.split(' ');const out:string[]=[];for(let i=0;i<parts.length;i++){if(parts[i]===a&&parts[i+1]===b){out.push(a+b);i++;}else out.push(parts[i]);}parts=out;});
  return parts;
}
function Range({label,value,min,max,step=1,onChange}:{label:string;value:number;min:number;max:number;step?:number;onChange:(n:number)=>void}) {return <label className="block my-3">{label} <span className="mono">{value}</span><input aria-label={label} type="range" min={min} max={max} step={step} value={value} onChange={e=>onChange(Number(e.target.value))}/></label>}
function Bars({values,labels}:{values:number[];labels:string[]}){return <div className="space-y-3 mt-4">{values.map((v,i)=><div key={i} className="grid grid-cols-[80px_1fr_58px] items-center gap-2 text-sm"><span className="mono">{labels[i]}</span><div className="progress-track !h-5"><span style={{width:Math.max(0,Math.min(100,v*100))+'%'}}/></div><span className="mono">{v.toFixed(3)}</span></div>)}</div>}
const stages:Record<string,string[]>={lifecycle:['Training corpus','Tokenization','Pretraining','Post-training','Evaluation','Inference'],reasoning:['Task input','Budget set','Model call','Observable output','Validation'],selection:['Define tasks','Choose candidates','Measure quality','Measure latency','Compare cost','Select model'],pipeline:['Request','Validate','Execute','Persist','Respond']};
export default function VisualLab({kind}:{kind:string}) { const [ready,setReady]=useState(false); useEffect(()=>setReady(true),[]); return <fieldset disabled={!ready} className='min-w-0'>{['kv','stream','schema','batch'].includes(kind) ? <InferenceLab kind={kind}/> : ['context','compact','skills','isolation','cache','eval'].includes(kind) ? <ContextLab kind={kind}/> : ['vector','ingest','chunk','rank','ann','fusion','rag','query','ground','graph','metrics'].includes(kind) ? <RetrievalLab kind={kind}/> : ['protocol','auth','webhook'].includes(kind) ? <ProtocolLab kind={kind}/> : ['workflow','durable','approval','policy','lease','replay'].includes(kind) ? <RuntimeLab kind={kind}/> : ['infra','stats','judge','trace','cost','release'].includes(kind) ? <ProductionLab kind={kind}/> : <FoundationLab kind={kind}/>}</fieldset>; }
function FoundationLab({kind}:{kind:string}) {
  const [text,setText]=useState('the theater ababa');const [step,setStep]=useState(0);const [play,setPlay]=useState(false);const [speed,setSpeed]=useState(1);const [temp,setTemp]=useState(1);const [p,setP]=useState(1);const [seed,setSeed]=useState(17);const [sample,setSample]=useState('');const [mask,setMask]=useState(true);const [q,setQ]=useState(2);const [angle,setAngle]=useState(45);const [budget,setBudget]=useState(6);const [fail,setFail]=useState(false);
  const pipeline=stages[kind]??stages.pipeline;
  const max=kind==='tokenizer'?6:pipeline.length-1;
  useEffect(()=>{if(!play)return;const timer=setInterval(()=>setStep(s=>{if(s>=max){setPlay(false);return s;}return s+1;}),1000/speed);return()=>clearInterval(timer);},[play,max,speed]);
  const probabilities=softmax([3,2,1,0].map(x=>x/temp));
  let cumulative=0;const kept=probabilities.map(x=>{if(cumulative>=p)return 0;cumulative+=x;return x;});const mass=kept.reduce((a,b)=>a+b,0);const normalized=kept.map(x=>x/mass);
  const matrix=[[1,0],[0,1],[1,1]].map((x,i)=>softmax([[1,0],[0,1],[1,1]].map((k,j)=>mask&&j>i?-Infinity:(x[0]*k[0]+x[1]*k[1])*q/Math.sqrt(2))));
  const rad=angle*Math.PI/180;
  function draw(){const next=(Math.imul(seed,1664525)+1013904223)>>>0;setSeed(next);let r=next/2**32;const index=normalized.findIndex(n=>{r-=n;return r<0;});setSample(['A','B','C','D'][Math.max(0,index)]);}
  return <section className="figure" aria-label="Interactive visualization"><div className="eyebrow">Interactive lab · deterministic toy model</div>
    {kind==='tokenizer'?<><h2 className="section-title my-2">BPE merge explorer</h2><p className="muted text-sm">Character-based fixture with a fixed merge order. Real byte-pair tokenizers learn merges from a corpus.</p><label className="block mt-4">Input text<input className="field mt-1" value={text} onChange={e=>setText(e.target.value)}/></label><div className="flex flex-wrap gap-2 my-5">{tokens(text,step).map((token,i)=><span key={i} className="mono rounded border border-[var(--line)] bg-[var(--tint)] px-2 py-1">{token===' '?'␣':token}</span>)}</div><p className="mono">{tokens(text,step).length} tokens · {step} / 6 merges</p></>:
    kind==='attention'?<><h2 className="section-title my-2">Scaled dot-product attention</h2><p className="muted">Each row is a query. Columns are keys. The row sums to one.</p><Range label="Query/key scale" value={q} min={1} max={8} onChange={setQ}/><label className="flex gap-2"><input type="checkbox" checked={mask} onChange={e=>setMask(e.target.checked)}/>Causal mask</label><table className="w-full text-center mono mt-4"><thead><tr><th>Q / K</th>{[0,1,2].map(i=><th key={i}>K{i+1}</th>)}</tr></thead><tbody>{matrix.map((row,i)=><tr key={i}><th>Q{i+1}</th>{row.map((n,j)=><td key={j} className="p-4 border border-[var(--line)]" style={{background:'color-mix(in srgb, var(--accent) '+Math.round(n*75)+'%, var(--surface))',color:n>.55?'var(--bg)':'var(--ink)'}}>{n.toFixed(3)}</td>)}</tr>)}</tbody></table></>:
    kind==='sampling'?<><h2 className="section-title my-2">Next-token sampling</h2><Range label="Temperature" value={temp} min={.2} max={3} step={.1} onChange={setTemp}/><Range label="Top-p" value={p} min={.1} max={1} step={.05} onChange={setP}/><Bars values={normalized} labels={['A','B','C','D']}/><div className="flex items-center gap-2 mt-4"><button className="button primary" onClick={draw}>Draw token</button><button className="button" onClick={()=>{setSeed(17);setSample('');}}>Reset seed</button><span role="status" className="mono">{sample?'Sample: '+sample:'Seed 17'}</span></div></>:
    kind==='vector'?<><h2 className="section-title my-2">Two unit vectors</h2><Range label="Angle (degrees)" value={angle} min={0} max={180} onChange={setAngle}/><svg viewBox="0 0 300 220" className="w-full max-h-64" role="img" aria-label={'Two vectors separated by '+angle+' degrees'}><path d="M25 110H275M150 20V200" stroke="var(--line)"/><circle cx="150" cy="110" r="80" fill="none" stroke="var(--line)"/><path d="M150 110 L230 110" stroke="var(--accent)" strokeWidth="4"/><path d={'M150 110 L'+(150+80*Math.cos(rad))+' '+(110-80*Math.sin(rad))} stroke="#c47c45" strokeWidth="4"/><text x="235" y="105" fill="var(--ink)">a</text><text x={150+90*Math.cos(rad)} y={110-90*Math.sin(rad)} fill="var(--ink)">b</text></svg><p className="mono">cosine = {Math.cos(rad).toFixed(3)} · distance = {Math.sqrt(2-2*Math.cos(rad)).toFixed(3)}</p></>:
    <><h2 className="section-title my-2">{kind==='lifecycle'?'Model lifecycle':kind==='reasoning'?'Observable inference budget':kind==='selection'?'Model selection pipeline':'State transition explorer'}</h2><Range label="Step budget" value={budget} min={1} max={10} onChange={setBudget}/><label className="flex gap-2 mb-3"><input type="checkbox" checked={fail} onChange={e=>setFail(e.target.checked)}/>Inject validation failure</label><ol className="grid gap-2">{pipeline.map((stage,i)=><li key={stage} className={'rounded border p-3 flex justify-between '+(i===step?'bg-[var(--tint)] border-[var(--accent)]':'border-[var(--line)]')}><span>{i+1}. {stage}</span><span className="mono text-sm">{i>step?'pending':i>=budget?'budget exhausted':fail&&i===2?'failed':fail&&i>2?'blocked':i===step?'active':'done'}</span></li>)}</ol><p role="status" className="muted mt-3">State: {step>=budget?'budget exhausted':fail&&step>=2?'validation failed':pipeline[step]}</p></>}
    {(!['attention','sampling','vector'].includes(kind))&&<div className="flex items-center flex-wrap gap-2 mt-4"><button className="button" onClick={()=>setPlay(!play)} disabled={step===max}>{play?'Pause':'Play'}</button><button className="button" disabled={step===max} onClick={()=>setStep(s=>Math.min(max,s+1))}>Step</button><button className="button" onClick={()=>{setPlay(false);setStep(0);}}>Reset</button><label>Speed <select className="border rounded p-1 ml-1" value={speed} onChange={e=>setSpeed(Number(e.target.value))}><option value={.5}>0.5×</option><option value={1}>1×</option><option value={2}>2×</option></select></label></div>}
  </section>;
}







