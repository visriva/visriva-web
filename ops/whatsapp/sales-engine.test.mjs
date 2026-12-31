import test from 'node:test';
import assert from 'node:assert/strict';
import {answerMessage,DEFAULT_CONFIG,validateConfig,reviewText} from '../../src/lib/sales-assistant/engine.mjs';
const catalog=[
  {id:'starter-ipad',name:'Starter Instant iPad',from_price:15000,price_label:'Starting ₹15,000'},
  {id:'unlimited-ipad',name:'Unlimited Instant iPad',from_price:25000,price_label:'₹25,000'},
  {id:'unlimited-dslr',name:'Unlimited Instant DSLR',from_price:30000,price_label:'₹30,000'},
  {id:'ai-photo-booth',name:'AI Photo Booth',from_price:null,price_label:'Price on request'},
  {id:'ai-station',name:'AI Experience Station',from_price:25000,price_label:'₹25,000'}
];
const cfg=structuredClone(DEFAULT_CONFIG);
const ask=(text,context=null,c=cfg)=>answerMessage(text,context,c,catalog);
test('natural greeting does not ask for consent or send a reserve link',()=>{assert.equal(ask('Hii').kind,'greeting');assert.doesNotMatch(ask('Hi').text,/reserve|reply yes/i)});
test('typo and transliterated Kannada pricing',()=>{assert.match(ask('dslr photoboth eshtu?').text,/30,000/);assert.match(ask('ipad prcing').text,/15,000/)});
test('AI booth is custom; distinct AI station is reference only',()=>{const a=ask('ai photoboth cost for 200 guests');assert.equal(a.review,true);assert.match(a.text,/AI Photo Booth: custom estimate required/);assert.match(a.text,/separate AI Experience Station/);assert.equal(a.context.guests,200)});
test('context handles guest/hour follow-up',()=>{let a=ask('dslr cost');a=ask('5 hours and 250 guests',a.context);assert.match(a.text,/30,000/);assert.equal(a.context.hours,5);assert.equal(a.context.guests,250)});
test('manual override calculates approved extras only',()=>{const c=structuredClone(cfg);c.overrides['unlimited-dslr']={base:28000,includedHours:4,includedGuests:200,extraHour:3000,extraGuest:50,inclusions:'Prints included'};assert.match(ask('dslr cost 5 hours 250 guests',null,c).text,/33,500/);c.overrides['unlimited-dslr'].extraHour=null;assert.match(ask('dslr cost 5 hours 250 guests',null,c).text,/coverage needs confirmation/)});
test('payments and availability do not hallucinate',()=>{assert.equal(ask('Can I pay advance by UPI?').review,true);assert.equal(ask('Is DSLR available tomorrow?').review,true)});
test('approved aliases support Hindi and Kannada',()=>{const c=structuredClone(cfg);c.knowledge=[{category:'Payments',question:'Advance payment',aliases:'advance kitna,ಮುಂಗಡ ಎಷ್ಟು',answer:'Approved payment answer.'}];assert.equal(ask('advance kitna?',null,c).text,'Approved payment answer.');assert.equal(ask('ಮುಂಗಡ ಎಷ್ಟು',null,c).text,'Approved payment answer.')});
test('unknown question goes to review, never a fake answer',()=>{assert.equal(ask('Do you have a robot serving coffee?').review,true)});
test('invalid rate and incomplete rule rejected',()=>{const c=structuredClone(cfg);c.overrides['unlimited-dslr']={base:0,includedHours:null,includedGuests:null,extraHour:3000,extraGuest:null,inclusions:''};assert.throws(()=>validateConfig(c))});
test('review redacts phone, email, link',()=>{assert.equal(reviewText('email x@y.com call +91 99999 99999 https://example.com'),'email [email] call [number] [link]')});

const extended=[...catalog,
 {id:'fridge-magnets',name:'Fridge Magnets & Keychains',summary:'300 pieces.',from_price:25000,price_label:'₹25,000'},
 {id:'tote-200',name:'Canvas Tote Stamp · 200 bags',summary:'200 canvas bags.',from_price:40000,price_label:'₹40,000'},
 {id:'dtf-tees',name:'Live T-shirt Printing (DTF)',from_price:null,price_label:'Custom quote'},
 {id:'wood-token',name:'Wooden Token Engraving',summary:'Live engraved tokens.',from_price:18000,price_label:'₹18,000'}
];
test('a greeting followed by just a service name receives relevant current catalogue pricing',()=>{
 const hi=answerMessage('hey',null,cfg,extended);
 assert.equal(hi.kind,'greeting');assert.match(answerMessage('DSLR',hi.context,cfg,extended).text,/30,000/);
 assert.match(answerMessage('keychain station',hi.context,cfg,extended).text,/25,000/);
});
test('transcription variations such as D shirt and dotback resolve the correct catalogue service',()=>{
 assert.deepEqual(answerMessage('D shirt printing',null,cfg,extended).context.ids,['dtf-tees']);
 assert.deepEqual(answerMessage('dotback printing',null,cfg,extended).context.ids,['tote-200']);
 assert.match(answerMessage('dotback printing',null,cfg,extended).text,/40,000/);
 assert.match(answerMessage('200 ppl for dlsr',null,cfg,extended).text,/30,000/);
});
test('mug enquiries get a useful custom quote path without borrowing a different service rate',()=>{
 let a=answerMessage('mug printing',null,cfg,extended);
 assert.equal(a.kind,'quote');assert.equal(a.review,true);assert.match(a.text,/mug printing/i);assert.doesNotMatch(a.text,/₹/);
 a=answerMessage('200 mugs',a.context,cfg,extended);assert.match(a.text,/200 mugs/);
});
test('block printing asks what item then keeps the context, without asserting DTF is hand block printing',()=>{
 let a=answerMessage('block printing',null,cfg,extended);assert.equal(a.kind,'clarify');assert.match(a.text,/tote bags, T-shirts/);
 a=answerMessage('tote bags',a.context,cfg,extended);assert.match(a.text,/40,000/);assert.match(a.text,/confirm whether/);
 assert.equal(answerMessage('block printing on tshirt',null,cfg,extended).kind,'clarify');
});
test('new published catalogue item discovered by name without a hardcoded service ID',()=>{
 const a=answerMessage('wooden token engraving',null,cfg,extended);
 assert.equal(a.kind,'quote');assert.match(a.text,/18,000/);
});

test('old saved settings gain empty editable catalogue fields without losing knowledge',()=>{
 const c=structuredClone(cfg);delete c.services;delete c.serviceAliases;c.knowledge=[{category:'Payments',question:'Advance payment',aliases:'advance amount',answer:'Ask our team.'}];
 const v=validateConfig(c);assert.deepEqual(v.services,[]);assert.deepEqual(v.serviceAliases,{});assert.equal(v.knowledge.length,1);
});
test('admin adds and edits website aliases; same engine starts matching them immediately',()=>{
 const c=structuredClone(cfg);c.serviceAliases['unlimited-dslr']='studio camera, pro snap, ಪ್ರೊ ಕ್ಯಾಮೆರಾ';
 assert.match(ask('pro snap cost',null,c).text,/30,000/);
 assert.match(ask('ಪ್ರೊ ಕ್ಯಾಮೆರಾ',null,c).text,/30,000/);
 c.serviceAliases['unlimited-dslr']='party portrait';
 assert.equal(ask('pro snap cost',null,c).kind,'clarify');assert.match(ask('party portrait',null,c).text,/30,000/);
});
test('new standalone service carries price, approved details, aliases and follows context',()=>{
 const c=structuredClone(cfg);
 c.services=[{id:'bot-floral',name:'Floral Resin Station',aliases:'resin craft, flower casting',summary:'Hosted resin activity with flowers.',rate:22000}];
 const a=ask('flower casting',null,c);
 assert.deepEqual(a.context.ids,['bot-floral']);assert.match(a.text,/22,000/);assert.match(a.text,/Hosted resin activity/);
 assert.match(ask('200 guests 5 hours',a.context,c).text,/22,000/);
 c.services[0].rate=26000;assert.match(ask('what is the price?',a.context,c).text,/26,000/);
 c.overrides['bot-floral']={base:26000,includedHours:4,extraHour:2000,includedGuests:200,extraGuest:100,inclusions:'Flower selection included'};
 assert.match(ask('flower casting 5 hours 250 guests',null,c).text,/33,000/);
 c.services=[];assert.doesNotMatch(ask('flower casting',null,c).text,/26,000|33,000/);
});
test('custom quote without rate never invents one, including special service follow-up',()=>{
 const c=structuredClone(cfg);c.services=[{id:'bot-mug',name:'Mug Printing',aliases:'coffee cups',summary:'Personalised mugs.',rate:null}];
 let a=ask('mug printing',null,c);assert.equal(a.review,true);assert.match(a.text,/custom estimate required/);assert.doesNotMatch(a.text,/₹/);
 a=ask('price for 200 mugs',a.context,c);assert.deepEqual(a.context.ids,['bot-mug']);assert.equal(a.review,true);
});
test('new service alias has priority over old broad catalogue group',()=>{
 const c=structuredClone(cfg);c.services=[{id:'bot-keyring',name:'Premium Acrylic Keyring',aliases:'keychain station',summary:'Custom acrylic keyrings.',rate:17000}];
 const a=answerMessage('keychain station',null,c,extended);assert.deepEqual(a.context.ids,['bot-keyring']);assert.match(a.text,/17,000/);assert.doesNotMatch(a.text,/25,000/);
});
test('invalid services and aliases rejected without losing saved configuration',()=>{
 const c=structuredClone(cfg);c.services=[{id:'bot-invalid',name:'Live Art',aliases:'painting',summary:'',rate:0}];assert.throws(()=>validateConfig(c));
 c.services[0].rate=null;c.services[0].aliases='x';assert.throws(()=>validateConfig(c));c.services[0].aliases='painting';c.services.push({...c.services[0]});assert.throws(()=>validateConfig(c));
});
test('owner keywords and new names exported to both live channels, removal takes effect',async()=>{
 const {recognitionTerms}=await import('../../src/lib/sales-assistant/engine.mjs');
 const c=structuredClone(cfg);
 c.serviceAliases['unlimited-dslr']='party portraits';
 c.services=[{id:'bot-silk',name:'Silk Screen Station',aliases:'silkscreen, screen art',summary:'',rate:null}];
 const terms=recognitionTerms(c,catalog);for(const t of ['party portraits','silk screen station','silkscreen','screen art'])assert.ok(terms.includes(t),t);
 c.services=[];assert.ok(!recognitionTerms(c,catalog).includes('screen art'));
});

test('casual location enquiries are answered with verified city and keep the active service',()=>{
 const first=ask('DSLR photo booth price');
 for(const phrase of ['where you based from ?', 'where are u located?', 'where you guys based', 'your location', 'which city are you based in?', 'office address']){
  const a=ask(phrase,first.context);
  assert.equal(a.kind,'knowledge',phrase);assert.equal(a.review,false);assert.match(a.text,/Bengaluru/);assert.deepEqual(a.context.ids,['unlimited-dslr']);
  assert.equal(a.context.city,null);
 }
 const city=ask('where are you based in Bangalore?',first.context);
 assert.equal(city.context.city,null,'business location must not become the event location');
});
test('an explicit follow-up price is concise even after a location question, uses live rates, and contains no link',()=>{
 const first=ask('DSLR photo booth price');
 const location=ask('where you based from ?',first.context);
 const follow=ask('can you tell me ho wmuch it will cost ?',location.context);
 assert.equal(follow.kind,'quote');assert.equal(follow.review,false);assert.match(follow.text,/30,000/);
 assert.notEqual(follow.text,first.text);assert.ok(follow.text.length<first.text.length);assert.doesNotMatch(follow.text,/https?:|Published package details|Could you share/);
 const further=ask('how much?',follow.context,{...cfg,overrides:{'unlimited-dslr':{base:32000,includedHours:4,includedGuests:null,extraHour:null,extraGuest:null,inclusions:''}}});
 assert.match(further.text,/32,000/);
});
test('location phrases available to the server recognizer without reinstall',async()=>{
 const {recognitionTerms}=await import('../../src/lib/sales-assistant/engine.mjs');
 const terms=recognitionTerms(cfg,catalog);
 assert.ok(terms.includes('where you based from'));assert.ok(terms.includes('where you guys based'));
});
test('owner-approved location answer takes priority over default city response',()=>{
 const c={...cfg,knowledge:[{category:'FAQ',question:'Where are you based',aliases:'where you based from',answer:'Our team is based in Bangalore. Travel charges vary by location.'}]};
 assert.equal(ask('where you based from?',null,c).text,c.knowledge[0].answer);
});
