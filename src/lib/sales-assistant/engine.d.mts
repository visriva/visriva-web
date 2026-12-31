export type Category = 'Services'|'Payments'|'Extras'|'Policies'|'FAQ';
export type Knowledge = {category:Category; question:string; aliases:string; answer:string};
export type Override = {base:number; includedHours:number|null; extraHour:number|null; includedGuests:number|null; extraGuest:number|null; inclusions:string};
export type CustomService = {id:string;name:string;aliases:string;summary:string;rate:number|null};
export type Config = {whatsapp:boolean; instagram:'draft'|'auto'; instagramModeAt:string|null; quoteNote:string; knowledge:Knowledge[]; overrides:Record<string,Override>; services:CustomService[];serviceAliases:Record<string,string>};
export type Catalog = {id:string; name:string; category?:string|null; summary?:string|null; price_label:string|null; from_price:number|null; unit_price:number|null; unit_label:string|null; duration_minutes:number|null;source?:'website'|'bot'};
export type Context = {ids:string[]; quotedIds?:string[]; hours:number|null; guests:number|null; units?:number|null; event?:string|null; city?:string|null; special?:'mug'|'block'|null; engaged?:boolean};
export const DEFAULT_CONFIG: Config;
export const CATALOG_SELECT:string;
export function validateConfig(value:unknown):Config;
export function answerMessage(input:string,context:unknown,config:Config,rows:Catalog[]):{kind:string;text:string;review:boolean;context:Context};
export function reviewText(raw:unknown):string;

export function recognitionTerms(config:Config,rows:Catalog[]):string[];

export function effectiveCatalog(config:Config,rows:Catalog[]):Catalog[];
