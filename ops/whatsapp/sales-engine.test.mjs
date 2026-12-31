import test from 'node:test';
import assert from 'node:assert/strict';
import {answerMessage,DEFAULT_CONFIG,validateConfig,reviewText} from '../../supabase/functions/visriva-sales-assistant/engine.mjs';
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
