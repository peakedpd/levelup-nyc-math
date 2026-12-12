"use strict";
/* =====================================================================
   LevelUp lesson catalog (lesson_list.js). Loaded by index.html AND street3d.html, before videos.js / lesson_player.js.
   One list of Ms. Okafor's video lessons, plus the map from every kind of math problem in the game to its lesson:
     - My Path skills and Practice Lab item types (learn_core SKILLS ids)    -> BY_SKILL
     - story missions 1-5                                                     -> BY_MISSION
     - arcade cabinet kinds (learn_cabinets KINDS)                            -> BY_KIND (fractions split: adding vs comparing)
     - math moments on props and the street (UQ.G / ENV3D.qgen ids)           -> BY_Q
     - anything else: by Common Core standard                                 -> BY_STD
   LULESSON.find({sk,kind,id,mid,std,text}) returns a lesson number or 0. tools/verify_lessons.js checks that every
   generator in the game maps to a lesson whose .mp4 exists.
   ===================================================================== */
(function(){
const DIR="Level Up Videos/";
const V=[null,
 {f:"01_times_as_many",t:"Times As Many",std:"4.OA.A.1–2"},
 {f:"02_equal_groups_and_arrays",t:"Equal Groups and Arrays",std:"4.OA.A.1"},
 {f:"03_place_value",t:"Place Value to One Million",std:"4.NBT.A.1–2"},
 {f:"04_rounding",t:"Rounding",std:"4.NBT.A.3"},
 {f:"05_add_and_subtract",t:"Adding and Subtracting Big Numbers",std:"4.NBT.B.4"},
 {f:"06_multi_digit_multiplication",t:"Multi-Digit Multiplication",std:"4.NBT.B.5"},
 {f:"07_division_and_remainders",t:"Division and Remainders",std:"4.NBT.B.6"},
 {f:"08_factors_and_multiples",t:"Factors and Multiples",std:"4.OA.B.4"},
 {f:"09_fractions_equivalent_and_comparing",t:"Fractions: Equivalent and Comparing",std:"4.NF.A.1–2"},
 {f:"10_multi_step_word_problems",t:"Multi-Step Word Problems",std:"4.OA.A.3"},
 {f:"11_measurement_conversions",t:"Measurement Conversions",std:"4.MD.A.1"},
 {f:"12_money",t:"Money Word Problems",std:"4.MD.A.2"},
 {f:"13_elapsed_time",t:"Telling Time and Elapsed Time",std:"4.MD.A.2"},
 {f:"14_adding_fractions",t:"Adding and Subtracting Fractions",std:"4.NF.B.3"},
 {f:"15_number_patterns",t:"Number Patterns",std:"4.OA.C.5"}];
/* My Path skills (first = the main lesson) + Practice Lab item types */
const BY_SKILL={groups:[2,1],placevalue:[3],rounding:[4],addsub:[5],mult:[6],divide:[7],factors:[8],fractions:[9],multistep:[10],
  rem:[7],div:[7],area:[6],tickets:[6],money:[12],compare:[1],transfer:[10],measure:[11],time:[13],patterns:[15]};
const BY_MISSION={1:2,2:2,3:1,4:7,5:10};
const BY_KIND={mult:6,div:7,place:3,meas:11,money:12,frac:9,addsub:5,cmp:1,factor:8};
const BY_Q={mult:6,hydrant:2,fruit:12,round:4,train:7,shop:12,pizza:9,clock:13,meters:11,lamps:2,shirts:6,books:6,share:7,
  hotdog:12,icecream:6,meter:13,phone:12,gumball:14,popcorn:6,skee:5,jukebox:13,lockers:15,globe:7,change:12,claw:7,hoop:10,trophy:6,shoes:10,tv:6};
const BY_STD=[["4.MD.A.1",11],["4.NF.B",14],["4.OA.C",15],["4.NF.A",9],["4.OA.B",8],["4.OA.A.3",10],["4.OA.A.2",1],["4.OA.A.1",2],["3.OA",2],
  ["4.NBT.B.6",7],["4.NBT.B.5",6],["4.NBT.B.4",5],["4.NBT.A.3",4],["4.NBT.A",3]];
const ok=n=>n&&V[n]?n:0;
/* text tells money and time apart inside 4.MD.A.2, and adding vs comparing fractions */
function byText(t){t=String(t||"");if(/\d+\s*\/\s*\d+\s*[+−-]\s*\d+\s*\/\s*\d+/.test(t))return 14;if(/\b\d{1,2}:\d{2}\b|minutes?|hours?|o'clock/i.test(t))return 13;if(/\$|¢|cents?|dollars?|change\b|quarters?/i.test(t))return 12;return 0}
function find(o){o=o||{};let n=0;
  if(o.kind&&BY_KIND[o.kind]){n=BY_KIND[o.kind];if(o.kind==="frac"&&byText(o.text)===14)n=14}
  if(!n&&o.id&&BY_Q[o.id])n=BY_Q[o.id];
  if(!n&&o.sk&&BY_SKILL[o.sk]){n=BY_SKILL[o.sk][0];if(o.sk==="fractions"&&byText(o.text)===14)n=14}
  if(!n&&o.mid&&BY_MISSION[o.mid])n=BY_MISSION[o.mid];
  if(!n&&o.std){const s=String(o.std);if(/^4\.MD\.A\.2/.test(s))n=byText(o.text)||12;else{const hit=BY_STD.find(([p])=>s.indexOf(p)===0);if(hit)n=hit[1]}}
  if(!n&&o.text)n=byText(o.text);
  return ok(n)}
const url=n=>encodeURI(DIR+V[n].f+".mp4");
const poster=n=>encodeURI(DIR+"posters/"+V[n].f+".webp");
window.LULESSON={DIR,V,BY_SKILL,BY_MISSION,BY_KIND,BY_Q,BY_STD,find,url,poster,count:V.length-1};
if(typeof module!=="undefined")module.exports=window.LULESSON;
})();
