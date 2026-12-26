const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
test('Visibility indicators are localized, scalable, self-contained, and scope-specific',()=>{
 const context={window:{}};vm.runInNewContext(read('mva-visibility.js'),context);const v=context.window.MVAVisibility;
 for(const lang of ['de','en','fr'])for(const scope of ['nickname','public','publicPending','members','membersPending','contacts','avatarMembers']){
  const html=v.html(scope,lang);assert.match(html,/<svg .*viewBox="0 0 24 24"/);assert.match(html,/role="img" aria-label="[^"]+" title="/);assert.ok(html.includes('data-visibility="'+scope+'"'));assert.ok(!html.includes('<img'));
 }
 for(const scope of ['private','hidden','draft','rejected','toString','__proto__'])assert.equal(v.html(scope,'de'),'');
 assert.notEqual(v.text('public','de'),v.text('members','de'));assert.notEqual(v.text('members','de'),v.text('membersPending','de'));
 assert.match(read('index.html'),/mva-visibility\.js\?v=/);
 assert.match(read('published-reports.js'),/item\.status==='published'\|\|item\.status==='pending'/);
 assert.match(read('account-avatar.js'),/select\.value==='community'\?'avatarMembers':select\.value==='contacts'\?'contacts':null/);
});
test('Forum display name never falls back to email or username',async()=>{
 const source=read('app.js').match(/async function forumAuthor\(\)\{[^\n]+\}/)[0];
 const context={cloudSession:{email:'do-not-publish@example.invalid',username:'do-not-publish'},fetchAccountRegistrationData:async()=>({registration:{nickname:'Fiktiver Nick'}})};
 vm.runInNewContext(source,context);assert.equal(await context.forumAuthor(),'Fiktiver Nick');
 context.fetchAccountRegistrationData=async()=>({registration:{}});await assert.rejects(context.forumAuthor(),/MVA_PROFILE_REQUIRED/);
 context.fetchAccountRegistrationData=async()=>({registration:{nickname:'test@example.invalid'}});await assert.rejects(context.forumAuthor(),/MVA_PROFILE_REQUIRED/);
});
