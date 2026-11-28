import sys; sys.path.insert(0,'/workspace/levelup/tools')
from patch import patch
P='/workspace/levelup/street3d.html'
pairs=[]
pairs.append(('if(AREA!=="street"){const R0=ROOMS[AREA];bx0=R0.cx-RW/2+.45;bx1=R0.cx+RW/2-.45;bz0=R0.cz-RD/2+.45;bz1=R0.cz+RD/2-.45;by1=RH-.35}',
 'if(AREA!=="street"){const R0=ROOMS[AREA],rw=R0.w||RW,rd=R0.d||RD;bx0=R0.cx-rw/2+.45;bx1=R0.cx+rw/2-.45;bz0=R0.cz-rd/2+.45;bz1=R0.cz+rd/2-.45;by1=(R0.h||RH)-.35}'))
pairs.append(('  let ix=(K.d?1:0)-(K.a?1:0),iz=(K.s||K.arrowdown?1:0)-(K.w||K.arrowup?1:0);',
 '  let ix=(K.d?1:0)-(K.a?1:0)+JOY.x,iz=(K.s||K.arrowdown?1:0)-(K.w||K.arrowup?1:0)+JOY.z;if(BLOCKIN()){ix=0;iz=0}'))
pairs.append(('const P={x:-52,z:-6.5,y:0,fy:.12,vy:0,yaw:Math.PI};','const P={x:-52,z:-6.5,y:0,fy:.12,vy:0,yaw:Math.PI};const JOY={x:0,z:0};let BLOCKIN=()=>false;'))
pairs.append(('  ROOMS[kind]={cx,cz,ST,exit:{x:cx,z:cz+RD/2-.9}}}','  ROOMS[kind]={cx,cz,ST,g,light:L,exit:{x:cx,z:cz+RD/2-.9}}}'))
# keys are ignored while an overlay mini-game owns the keyboard
pairs.append(('addEventListener("keydown",e=>{K[e.key.toLowerCase()]=true;','addEventListener("keydown",e=>{if(window.OVERLAY_KEYS&&OVERLAY_KEYS(e))return;K[e.key.toLowerCase()]=true;'))
pairs.append(('<script src="hero00_data.js"></script><script src="theo_data.js"></script><script src="marcia_data.js"></script>',
 '<script src="hero00_data.js"></script><script src="theo_data.js"></script><script src="marcia_data.js"></script>\n<!-- world2.js (school lobby/hallway/rooftop, arcade worker + prize counter, street talk, Ticket Blaster, touch controls) is loaded after the main script -->'))
pairs.append(('</script></body></html>','</script>\n<script src="world2.js"></script>\n</body></html>'))
patch(P,pairs)
