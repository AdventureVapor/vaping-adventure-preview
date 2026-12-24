const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
function setup(){
 const window={location:{origin:'https://adventurevapor.github.io',pathname:'/vaping-adventure-preview/'},MVA_CLOUD:{url:'https://ujdygsdljidczyfkudox.supabase.co'}};
 const choice={value:'false'};
 const element=tag=>({tag,children:[],append(el){this.children.push(el)},replaceChildren(el){this.children=[el]},setAttribute(){},querySelector(){return choice}});
 const ctx={window,document:{createElement:element},FormData:class{get(){return 'true'}has(){return false}}};
 for(const file of ['community.js','community-account.js'])vm.runInNewContext(fs.readFileSync(require.resolve('../'+file),'utf8'),ctx);
 return {...window,choice,root:element('div')};
}
for(const lang of ['de','en','fr'])for(const accept of [false,true])test(lang+' opt-in '+accept,async()=>{
 const {MVACommunityAccount:account,choice,root}=setup();
 assert.equal(account.allowed({communityPreview:false}),false);
 let opened=0;
 const calls=[];
 account.activation(root,lang,{nickname:'Tester'},async(action,p)=>{
  calls.push(action);
  if(action==='activate')return {active:p.confirm,nickname:p.nickname};
  if(action==='profile')return {accept_requests:false,read_receipts:true};
  assert.equal(p.read_receipts,true);assert.equal(p.accept_requests,true);
  return p;
 },()=>true,()=>opened++);
 const children=root.children[0].children;
 assert.match(children.find(x=>x.tag==='div').innerHTML,/value="false" selected/);
 choice.value=String(accept);
 const button=children.find(x=>x.tag==='button');
 await Promise.all([button.onclick(),button.onclick()]);
 assert.deepEqual(calls,accept?['activate','profile','profile_set']:['activate','profile']);
 assert.equal(opened,1);
});
for(const stale of [false,true])test('activation: '+(stale?'session changed':'unconfirmed preference'),async()=>{
 const {MVACommunityAccount:account,choice,root}=setup();
 let current=true,opened=0,updates=0;
 account.activation(root,'de',{nickname:'Tester'},async action=>{
  if(action==='activate')return {active:true,nickname:'Tester'};
  if(action==='profile'){current=!stale;return {accept_requests:false,read_receipts:false}}
  updates++;throw Error('offline');
 },()=>current,()=>opened++);
 choice.value='true';
 const children=root.children[0].children,button=children.find(x=>x.tag==='button');
 await button.onclick();
 assert.equal(opened,0);assert.equal(updates,stale?0:1);
 if(!stale){
  assert.match(children.at(-1).textContent,/nicht bestätigt/);
  await button.onclick();assert.equal(opened,1);
 }
});
for(const result of ['offline','mismatch','ok'])test('existing profile: '+result,async()=>{
 const {MVACommunity:community,root}=setup();
 const events={};
 Object.assign(root,{isConnected:true,addEventListener:(k,v)=>events[k]=v,querySelectorAll:()=>[]});
 const profile={nickname:'Tester',read_receipts:false,accept_requests:false};
 const controller=community.mount(root,{userId:'demo',accountBound:true,initialTab:'privacy',rpc:async action=>{
  if(action==='profile_set'){
   if(result==='offline')throw Error('offline');
   return {...profile,accept_requests:result==='ok'};
  }
  return action==='profile'?profile:{};
 }});
 await controller.ready;
 events.submit({target:{id:'mva-community-privacy',reportValidity:()=>true},preventDefault(){}});
 await new Promise(resolve=>setImmediate(resolve));
 assert.ok(root.innerHTML.includes('value="'+String(result==='ok')+'" selected'));
 assert.equal(root.innerHTML.includes(community.labels('de').saved),result==='ok');
});
