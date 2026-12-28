// The plant list and schedule, used by the page and by api/voice.js. Edit plants here.
// Colors: G weekly, Y every 2 weeks, R every 4 (winter).
// Listed in walking order. cup = amount for pots with no drainage hole.
export const PLANTS=[
{n:1,room:'Office',name:'Shelf philodendron',c:'Y',how:'Pour slowly and watch the base, then tip it out'},
{n:2,room:'Office',name:'Desk pothos',c:'G',cup:'¼ cup',tip:'Keep off the heater'},
{n:3,room:'Living room',name:'Pink dracaena',c:'Y'},
{n:4,room:'Living room',name:'Calathea',c:'G',tip:'Trim dead leaves'},
{n:5,room:'Living room',name:'Tall dracaena',c:'Y',cup:'2 cups',tip:'Squeeze the stem bases for soft spots'},
{n:6,room:'Living room',name:'Tree philodendron',c:'Y'},
{n:7,room:'Main room and kitchen',name:'Pothos, tan pot',c:'Y',cup:'1 cup'},
{n:8,room:'Main room and kitchen',name:'Prayer plant',c:'G'},
{n:9,room:'Main room and kitchen',name:'Swiss cheese monstera',c:'Y'},
{n:10,room:'Main room and kitchen',name:'Snake plant on the floor',c:'R'},
{n:11,room:'Main room and kitchen',name:'Rubber plant',c:'Y'},
{n:12,room:'Main room and kitchen',name:'Tall ZZ, black pot',c:'R',cup:'2 cups'},
{n:13,room:'Main room and kitchen',name:'Aloe',c:'R',tip:'Move to the brightest south spot'},
{n:14,room:'Main room and kitchen',name:'Tradescantia',c:'Y',tip:'Only if bone dry. Mushy stems: take cuttings, don’t water'},
{n:15,room:'Main room and kitchen',name:'Pothos by the heater',c:'Y',tip:'Keep vines off the radiator'},
{n:16,room:'Main room and kitchen',name:'Striped dracaena',c:'Y',cup:'2 cups'},
{n:17,room:'Main room and kitchen',name:'ZZ plant, corner',c:'R'},
{n:18,room:'Main room and kitchen',name:'Snake plant, surf photo',c:'R'},
{n:19,room:'Main room and kitchen',name:'Snake plant on the stool',c:'R',cup:'1 cup'},
{n:20,room:'Bathroom',name:'Money plant',c:'Y'}];

export const NAMES={G:'green',Y:'yellow',R:'red'};
// Sticker colors due on a Sunday (YYYY-MM-DD)
export function due(k){
  const [y,m,d]=k.split('-').map(Number);
  const w=Math.round((Date.UTC(y,m-1,d)-Date.UTC(2027,0,3))/6048e5), mod=n=>((w%n)+n)%n;
  if(m>=4&&m<=9) return mod(2)?'GY':'GYR';
  return mod(2)?'G':mod(4)===2?'GYR':'GY';
}
