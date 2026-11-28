#!/bin/bash
# syntax-check every inline <script> in the html files and every non-data js file
cd "$(dirname "$0")/.."
node -e '
const fs=require("fs");let bad=0;
for(const f of ["index.html","street3d.html"]){const s=fs.readFileSync(f,"utf8");const re=/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g;let m,i=0;while((m=re.exec(s))){i++;try{new Function(m[1])}catch(e){bad++;console.log("SYNTAX",f,"script#"+i,e.message)}}}
for(const f of fs.readdirSync(".").filter(f=>/\.js$/.test(f)&&!/_data\.js$|three-lib|three3d/.test(f))){try{new Function(fs.readFileSync(f,"utf8"))}catch(e){bad++;console.log("SYNTAX",f,e.message)}}
console.log(bad?"SYNTAX ERRORS: "+bad:"syntax OK");process.exit(bad?1:0)'
