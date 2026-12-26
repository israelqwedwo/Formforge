import { useMemo, useState } from 'react';
import { Activity, ArrowRight, Check, Dumbbell, Flame, Home, Timer, TrendingUp } from 'lucide-react';

const days = [
  {name:'Upper body strength',focus:'Chest · Triceps',minutes:30,items:['Push-ups','Pike push-ups','Close-grip push-ups','Forearm plank']},
  {name:'Back & biceps',focus:'Upper back · Arms',minutes:25,items:['Prone swimmers','Superman hold','Reverse snow angels','Bird dog']},
  {name:'Legs & core',focus:'Quads · Glutes · Abs',minutes:30,items:['Bodyweight squats','Reverse lunges','Glute bridges','Dead bug']},
  {name:'Shoulders & arms',focus:'Delts · Triceps · Core',minutes:25,items:['Pike push-ups','Diamond push-ups','Plank shoulder taps','Arm circles']},
  {name:'Full body conditioning',focus:'Total body',minutes:30,items:['Tempo squats','Push-ups','Mountain climbers','Glute bridges']}
];
const key='formforge-completed-v1';
export default function App(){
 const [tab,setTab]=useState<'home'|'plan'|'progress'>('home');
 const [day,setDay]=useState(0);
 const [done,setDone]=useState<string[]>(()=>{try{return JSON.parse(localStorage.getItem(key)||'[]')}catch{return[]}});
 const [session,setSession]=useState(false);
 const current=days[day];
 const completed=useMemo(()=>done.length,[done]);
 function toggle(item:string){setDone(old=>{const next=old.includes(item)?old.filter(x=>x!==item):[...old,item];localStorage.setItem(key,JSON.stringify(next));return next})}
 return <div className="shell">
  <header><div className="brand"><span className="brand-mark"><Activity size={19}/></span><span>FORMFORGE</span></div><button className="avatar" onClick={()=>setTab('progress')}>A</button></header>
  <main>
   {tab==='home'&&<><p className="eyebrow">YOUR TRAINING, BUILT WITH INTENT</p><h1>Small steps.<br/><em>Stronger you.</em></h1><p className="intro">A practical four-week bodyweight programme. Build consistency, move with control, and track every session.</p><section className="hero"><div className="hero-top"><span>YOUR NEXT SESSION</span><span className="tag">WEEK 01</span></div><h2>{days[0].name}</h2><p>{days[0].focus} · 30 minutes</p><button className="primary" onClick={()=>{setDay(0);setSession(true);setTab('plan')}}>Start workout <ArrowRight size={17}/></button></section><div className="stats"><div><strong>{completed}</strong><span>Exercises checked</span></div><div><strong>05</strong><span>Training days / week</span></div><div><strong>04</strong><span>Weeks in programme</span></div></div><section className="section"><div className="section-head"><div><p className="eyebrow">THE ROUTINE</p><h2>Your week at a glance</h2></div><button className="text-btn" onClick={()=>setTab('plan')}>View plan <ArrowRight size={15}/></button></div>{days.map((d,i)=><button className="day-row" key={d.name} onClick={()=>{setDay(i);setTab('plan')}}><span className="day-no">0{i+1}</span><span className="day-copy"><b>{d.name}</b><small>{d.focus}</small></span><span className="duration">{d.minutes} min</span></button>)}</section></>}
   {tab==='plan'&&<><p className="eyebrow">FOUR-WEEK PROGRAMME</p><h1>Train with<br/><em>purpose.</em></h1><div className="day-tabs">{days.map((d,i)=><button className={day===i?'selected':''} onClick={()=>setDay(i)} key={d.name}>0{i+1}</button>)}</div><section className="workout-card"><div className="hero-top"><span>DAY 0{day+1} · 30 MIN APPROX.</span><span className="tag">FOUNDATION</span></div><h2>{current.name}</h2><p>{current.focus}</p>{current.items.map((item,i)=><button className="exercise" key={item} onClick={()=>toggle(item)}><span className={'check '+(done.includes(item)?'checked':'')}>{done.includes(item)?<Check size={15}/>:i+1}</span><span>{item}<small>{i===3?'Controlled hold':'3 sets · quality reps'}</small></span></button>)}<p className="hint">Choose a variation that lets you maintain good form. Rest as needed and stop if you feel pain, dizziness, or unusual discomfort.</p></section><button className="primary wide" onClick={()=>setTab('progress')}>Review progress <ArrowRight size={17}/></button></>}
   {tab==='progress'&&<><p className="eyebrow">CONSISTENCY BUILDS STRENGTH</p><h1>Your work,<br/><em>measured.</em></h1><section className="hero"><span className="eyebrow">EXERCISES CHECKED</span><div className="big-number">{completed}</div><p>Exercise checkmarks saved on this device.</p></section><section className="section"><h2>Training principles</h2><div className="principle"><Flame/><span><b>Start manageable</b><small>Build a repeatable habit before adding volume.</small></span></div><div className="principle"><Dumbbell/><span><b>Prioritise form</b><small>Use easier variations whenever technique slips.</small></span></div><div className="principle"><TrendingUp/><span><b>Progress gradually</b><small>Add reps or difficulty only when ready.</small></span></div></section></>}
  </main>
  <nav><button className={tab==='home'?'active':''} onClick={()=>setTab('home')}><Home/><span>Home</span></button><button className={tab==='plan'?'active':''} onClick={()=>setTab('plan')}><Dumbbell/><span>Programme</span></button><button className={tab==='progress'?'active':''} onClick={()=>setTab('progress')}><TrendingUp/><span>Progress</span></button></nav>
 </div>
}
