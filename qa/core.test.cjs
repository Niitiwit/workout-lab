const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(__dirname+'/../index.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
let storage=new Map(),savedCount=0;const context={console,Date,Math,JSON,Map,Set,Number,String,Array,Object,RegExp,structuredClone,crypto:require('node:crypto').webcrypto,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},document:{getElementById:()=>({textContent:'',innerHTML:'',hidden:false}),querySelector:()=>({innerHTML:''}),querySelectorAll:()=>[]},setTimeout,clearTimeout};
vm.createContext(context);vm.runInContext(source.split('// BOOT')[0],context);
const run=code=>vm.runInContext(code,context);
run('render=()=>{};renderKeep=()=>{};toast=()=>{};selectedDate=monday(localDate());selectedDay=0;startSession()')
assert.equal(run('total(1)'),75)
assert.equal(run('total(6)'),42)
assert.equal(run('validDB(db)'),true)
assert.ok(run('trainHTML().includes("Cable outlet")'))
for(const f of ['progressHTML','planHTML','historyHTML','settingsHTML'])assert.ok(run(f+'()').length)
run("const old=active();const x=old.exercises[0];x.port='Low';Object.assign(x.rows[0],{load:'5',reps:'9',rir:'2',done:true});old.status='finished';selectedDate=plusDate(selectedDate,7);startSession();const y=active().exercises[0];y.port='High'")
assert.equal(run('previous(y,active())'),undefined)
run("y.port='Low';onAction({target:{closest:()=>({dataset:{action:'copy-last',ex:y.id}})}})")
assert.equal(run('y.rows[0].load'),'5')
assert.equal(run('y.rows[0].reps'),'')
run('for(let d=1;d<5;d++){selectedDay=d;startSession();trainHTML()}')
assert.ok(run('validDB(db)'))
run("db.settings.v6History={5:OPTIONS}")
assert.equal(run('total(4)'),75)
assert.equal(run('total(5)'),84)
assert.equal(run('total(7)'),84)
assert.ok(run('validDB(db)'))
run("let tones=0;playTimerSound=()=>{tones++;return true};timerEnd=Date.now()-10;tick();tick()")
assert.equal(run('tones'),1)
console.log('Adaptive cycle, workout screens, port matching, blank reps, timer and storage passed.')

run("activeId=null;db.settings.hybrid=true;db.settings.hybridStart=monday(selectedDate)")
for(const d of [0,2,4]){
 run('activeId=null;selectedDay='+d+';selectedDate=plusDate(db.settings.hybridStart,selectedDay);startSession(true)')
 assert.equal(run('active().program'),7)
 assert.ok(run('trainHTML().includes("Cable outlet")'))
 assert.ok(run('validDB(db)'))
}
run('activeId=null;db.cardio.push({id:uid(),date:selectedDate,activity:"Boxing",minutes:"20"})')
for(let d=0;d<84;d++){
 run('selectedDate=plusDate(db.settings.hybridStart,'+d+')')
 assert.ok(run('trainHTML().includes("Hybrid · V7") && planHTML().includes("Boxing")'))
}
run('db.settings.hybrid=false;selectedDay=0;selectedDate=db.settings.hybridStart;startSession()')
assert.equal(run('active().program'),6)
assert.ok(run('validDB(mergeBackup(JSON.parse(JSON.stringify(db))))'))
assert.equal(run('db.sessions.length'),9)
console.log('Hybrid dates, sessions, switching and backup passed.')
