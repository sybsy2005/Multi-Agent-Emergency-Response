(()=>{var Sm=Object.defineProperty;var Mm=(n,e,t)=>e in n?Sm(n,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):n[e]=t;var We=(n,e,t)=>Mm(n,typeof e!="symbol"?e+"":e,t);function Gr(n,e,t={},i=!1){typeof t=="string"&&(t={cls:t});let s=i?document.createElementNS("http://www.w3.org/2000/svg",e):document.createElement(e);t.cls&&s.setAttribute("class",[].concat(t.cls).join(" ")),t.text!=null&&(s.textContent=t.text);for(let r of["type","value","title","placeholder"])t[r]!=null&&(s[r]=t[r]);for(let[r,o]of Object.entries(t.attr||{}))s.setAttribute(r,o);return n.append(s),s}Object.assign(Element.prototype,{createEl(n,e){return Gr(this,n,e)},createDiv(n){return Gr(this,"div",n)},createSpan(n){return Gr(this,"span",n)},createSvg(n,e){return Gr(this,n,e,!0)},empty(){this.replaceChildren()},setText(n){this.textContent=n},addClass(...n){this.classList.add(...n)},removeClass(...n){this.classList.remove(...n)},hasClass(n){return this.classList.contains(n)},toggleClass(n,e){this.classList.toggle(n,e)},setAttr(n,e){this.setAttribute(n,e)},setCssProps(n){for(let[e,t]of Object.entries(n))this.style.setProperty(e,t)},show(){this.hidden=!1},hide(){this.hidden=!0}});window.activeDocument=document;var ql=()=>"zh",nu={locale:ql},Wr=n=>n.tags,An=n=>n.replaceAll("\\","/"),Ds={get isMobile(){return matchMedia("(pointer:coarse) and (max-width:760px)").matches}},gi=class{constructor(e){Object.assign(this,e)}},Kn=class{},Vr=class{constructor(){We(this,"cleanups",[])}register(e){this.cleanups.push(e)}registerEvent(e){this.register(()=>e?.off?.())}unload(){this.cleanups.splice(0).forEach(e=>e())}};function Cn(n,e,t){let i,s;function r(...o){s=o,!(i&&!t)&&(clearTimeout(i),i=setTimeout(()=>{i=0,n(...s)},e))}return r.cancel=()=>{clearTimeout(i),i=0},r}var gt=class{constructor(e){let t=document.body.createDiv({cls:"host-toast",text:e});setTimeout(()=>t.remove(),3200)}},Is=class{constructor(){this.menu=document.createElement("div"),this.menu.className="host-menu"}addItem(e){let t=this.menu.createEl("button"),i={setTitle(r){return t.textContent=r,i},setIcon(r){return t.dataset.icon=r,i},setDisabled(r){return t.disabled=r,i},setChecked(r){return t.setAttribute("aria-pressed",r),i},onClick(r){return t.onclick=()=>{s.close(),r()},i}},s=this;return e(i),this}addSeparator(){return this.menu.createEl("hr"),this}close(){this.menu.remove(),document.removeEventListener("pointerdown",this.outside,!0)}showAtMouseEvent(e){document.body.append(this.menu),this.menu.style.left=Math.max(0,Math.min(innerWidth-this.menu.offsetWidth,e.clientX))+"px",this.menu.style.top=Math.max(0,Math.min(innerHeight-this.menu.offsetHeight,e.clientY))+"px",this.outside=t=>{this.menu.contains(t.target)||this.close()},document.addEventListener("pointerdown",this.outside,!0)}},su=n=>e=>{let t=n.toLocaleLowerCase(),i=e.toLocaleLowerCase(),s=i.indexOf(t);if(s>=0)return{score:1e3-s};let r=-1;for(let o of t)if(r=i.indexOf(o,r+1),r<0)return null;return{score:-r}},Hr=class{setPlaceholder(e){this.placeholder=e}open(){let e=document.body.createEl("dialog",{cls:"host-search"}),t=e.createEl("input",{type:"search",placeholder:this.placeholder}),i=e.createDiv({cls:"host-results"}),s=0,r=[],o=c=>{r[c]&&(e.close(),this.onChooseSuggestion(r[c]))},a=()=>{Array.from(i.children).forEach((c,u)=>c.classList.toggle("active",u===s)),i.children[s]?.scrollIntoView({block:"nearest"})},l=()=>{s=0,r=this.getSuggestions(t.value),i.empty(),r.forEach((c,u)=>{let d=i.createEl("button");this.renderSuggestion(c,d),d.onclick=()=>o(u)}),r.length||i.createDiv({text:"\u6CA1\u6709\u5339\u914D\u8282\u70B9"}),a()};t.oninput=l,t.onkeydown=c=>{c.key==="Enter"&&(c.preventDefault(),o(s)),(c.key==="ArrowDown"||c.key==="ArrowUp")&&(c.preventDefault(),s=Math.max(0,Math.min(r.length-1,s+(c.key==="ArrowDown"?1:-1))),a())},e.onclose=()=>e.remove(),e.showModal(),l(),t.focus()}};/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */var ea="184",Si={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},vn={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},Iu=0,Ac=1,Du=2;var ar=1,Nu=2,gs=3,Hi=0,Xt=1,Li=2,fi=0,Nn=1,xn=2,Cc=3,Rc=4,Fu=5;var cn=100,ku=101,Uu=102,Ou=103,Bu=104,zu=200,Gu=201,Vu=202,Hu=203,vo=204,xo=205,Wu=206,Xu=207,qu=208,Yu=209,Zu=210,Ku=211,$u=212,ju=213,Ju=214,_o=0,yo=1,bo=2,Fn=3,So=4,Mo=5,wo=6,To=7,Pc=0,Qu=1,ed=2,oi=0,lr=1,cr=2,hr=3,_n=4,ur=5,dr=6,fr=7;var Lc=300,yn=301,Bn=302,ta=303,ia=304,pr=306,Eo=1e3,Ri=1001,Ao=1002,Dt=1003,td=1004;var mr=1005;var kt=1006,na=1007;var bn=1008;var ai=1009,Ic=1010,Dc=1011,vs=1012,sa=1013,Mi=1014,wi=1015,Vt=1016,ra=1017,oa=1018,xs=1020,Nc=35902,Fc=35899,kc=1021,Uc=1022,pi=1023,Pi=1026,Sn=1027,Oc=1028,aa=1029,Mn=1030,la=1031;var ca=1033,gr=33776,vr=33777,xr=33778,_r=33779,ha=35840,ua=35841,da=35842,fa=35843,pa=36196,ma=37492,ga=37496,va=37488,xa=37489,yr=37490,_a=37491,ya=37808,ba=37809,Sa=37810,Ma=37811,wa=37812,Ta=37813,Ea=37814,Aa=37815,Ca=37816,Ra=37817,Pa=37818,La=37819,Ia=37820,Da=37821,Na=36492,Fa=36494,ka=36495,Ua=36283,Oa=36284,br=36285,Ba=36286;var Gs=2300,Co=2301,go=2302,xc=2303,_c=2400,yc=2401,bc=2402;var id=3200;var Bc=0,nd=1,Zi="",ii="srgb",Vs="srgb-linear",Hs="linear",$e="srgb";var Dn=7680;var Sc=519,sd=512,rd=513,od=514,za=515,ad=516,ld=517,Ga=518,cd=519,Mc=35044,zc=35048;var Gc="300 es",yi=2e3,Ws=2001;function wm(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function Tm(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}function Xs(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function hd(){let n=Xs("canvas");return n.style.display="block",n}var ru={},hs=null;function Vc(...n){let e="THREE."+n.shift();hs?hs("log",e,...n):console.log(e,...n)}function ud(n){let e=n[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=n[1];t&&t.isStackTrace?n[0]+=" "+t.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function Ae(...n){n=ud(n);let e="THREE."+n.shift();if(hs)hs("warn",e,...n);else{let t=n[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...n)}}function Re(...n){n=ud(n);let e="THREE."+n.shift();if(hs)hs("error",e,...n);else{let t=n[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...n)}}function Ro(...n){let e=n.join(" ");e in ru||(ru[e]=!0,Ae(...n))}function dd(n,e,t){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:i()}}setTimeout(r,t)})}var fd={[_o]:yo,[bo]:wo,[So]:To,[Fn]:Mo,[yo]:_o,[wo]:bo,[To]:So,[Mo]:Fn},bi=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){let i=this._listeners;if(i===void 0)return;let s=i[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let i=t[e.type];if(i!==void 0){e.target=this;let s=i.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}},Bt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],ou=1234567,Bs=Math.PI/180,us=180/Math.PI;function _s(){let n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Bt[n&255]+Bt[n>>8&255]+Bt[n>>16&255]+Bt[n>>24&255]+"-"+Bt[e&255]+Bt[e>>8&255]+"-"+Bt[e>>16&15|64]+Bt[e>>24&255]+"-"+Bt[t&63|128]+Bt[t>>8&255]+"-"+Bt[t>>16&255]+Bt[t>>24&255]+Bt[i&255]+Bt[i>>8&255]+Bt[i>>16&255]+Bt[i>>24&255]).toLowerCase()}function Be(n,e,t){return Math.max(e,Math.min(t,n))}function Hc(n,e){return(n%e+e)%e}function Em(n,e,t,i,s){return i+(n-e)*(s-i)/(t-e)}function Am(n,e,t){return n!==e?(t-n)/(e-n):0}function zs(n,e,t){return(1-t)*n+t*e}function Cm(n,e,t,i){return zs(n,e,1-Math.exp(-t*i))}function Rm(n,e=1){return e-Math.abs(Hc(n,e*2)-e)}function Pm(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*(3-2*n))}function Lm(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*n*(n*(n*6-15)+10))}function Im(n,e){return n+Math.floor(Math.random()*(e-n+1))}function Dm(n,e){return n+Math.random()*(e-n)}function Nm(n){return n*(.5-Math.random())}function Fm(n){n!==void 0&&(ou=n);let e=ou+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function km(n){return n*Bs}function Um(n){return n*us}function Om(n){return(n&n-1)===0&&n!==0}function Bm(n){return Math.pow(2,Math.ceil(Math.log(n)/Math.LN2))}function zm(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function Gm(n,e,t,i,s){let r=Math.cos,o=Math.sin,a=r(t/2),l=o(t/2),c=r((e+i)/2),u=o((e+i)/2),d=r((e-i)/2),h=o((e-i)/2),f=r((i-e)/2),m=o((i-e)/2);switch(s){case"XYX":n.set(a*u,l*d,l*h,a*c);break;case"YZY":n.set(l*h,a*u,l*d,a*c);break;case"ZXZ":n.set(l*d,l*h,a*u,a*c);break;case"XZX":n.set(a*u,l*m,l*f,a*c);break;case"YXY":n.set(l*f,a*u,l*m,a*c);break;case"ZYZ":n.set(l*m,l*f,a*u,a*c);break;default:Ae("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function ls(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function Wt(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}var Wc={DEG2RAD:Bs,RAD2DEG:us,generateUUID:_s,clamp:Be,euclideanModulo:Hc,mapLinear:Em,inverseLerp:Am,lerp:zs,damp:Cm,pingpong:Rm,smoothstep:Pm,smootherstep:Lm,randInt:Im,randFloat:Dm,randFloatSpread:Nm,seededRandom:Fm,degToRad:km,radToDeg:Um,isPowerOfTwo:Om,ceilPowerOfTwo:Bm,floorPowerOfTwo:zm,setQuaternionFromProperEuler:Gm,normalize:Wt,denormalize:ls},$c=class $c{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Be(this.x,e.x,t.x),this.y=Be(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Be(this.x,e,t),this.y=Be(this.y,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Be(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(Be(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*i-o*s+e.x,this.y=r*s+o*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};$c.prototype.isVector2=!0;var Ee=$c,ni=class{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,r,o,a){let l=i[s+0],c=i[s+1],u=i[s+2],d=i[s+3],h=r[o+0],f=r[o+1],m=r[o+2],v=r[o+3];if(d!==v||l!==h||c!==f||u!==m){let g=l*h+c*f+u*m+d*v;g<0&&(h=-h,f=-f,m=-m,v=-v,g=-g);let p=1-a;if(g<.9995){let y=Math.acos(g),M=Math.sin(y);p=Math.sin(p*y)/M,a=Math.sin(a*y)/M,l=l*p+h*a,c=c*p+f*a,u=u*p+m*a,d=d*p+v*a}else{l=l*p+h*a,c=c*p+f*a,u=u*p+m*a,d=d*p+v*a;let y=1/Math.sqrt(l*l+c*c+u*u+d*d);l*=y,c*=y,u*=y,d*=y}}e[t]=l,e[t+1]=c,e[t+2]=u,e[t+3]=d}static multiplyQuaternionsFlat(e,t,i,s,r,o){let a=i[s],l=i[s+1],c=i[s+2],u=i[s+3],d=r[o],h=r[o+1],f=r[o+2],m=r[o+3];return e[t]=a*m+u*d+l*f-c*h,e[t+1]=l*m+u*h+c*d-a*f,e[t+2]=c*m+u*f+a*h-l*d,e[t+3]=u*m-a*d-l*h-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,s=e._y,r=e._z,o=e._order,a=Math.cos,l=Math.sin,c=a(i/2),u=a(s/2),d=a(r/2),h=l(i/2),f=l(s/2),m=l(r/2);switch(o){case"XYZ":this._x=h*u*d+c*f*m,this._y=c*f*d-h*u*m,this._z=c*u*m+h*f*d,this._w=c*u*d-h*f*m;break;case"YXZ":this._x=h*u*d+c*f*m,this._y=c*f*d-h*u*m,this._z=c*u*m-h*f*d,this._w=c*u*d+h*f*m;break;case"ZXY":this._x=h*u*d-c*f*m,this._y=c*f*d+h*u*m,this._z=c*u*m+h*f*d,this._w=c*u*d-h*f*m;break;case"ZYX":this._x=h*u*d-c*f*m,this._y=c*f*d+h*u*m,this._z=c*u*m-h*f*d,this._w=c*u*d+h*f*m;break;case"YZX":this._x=h*u*d+c*f*m,this._y=c*f*d+h*u*m,this._z=c*u*m-h*f*d,this._w=c*u*d-h*f*m;break;case"XZY":this._x=h*u*d-c*f*m,this._y=c*f*d-h*u*m,this._z=c*u*m+h*f*d,this._w=c*u*d+h*f*m;break;default:Ae("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],s=t[4],r=t[8],o=t[1],a=t[5],l=t[9],c=t[2],u=t[6],d=t[10],h=i+a+d;if(h>0){let f=.5/Math.sqrt(h+1);this._w=.25/f,this._x=(u-l)*f,this._y=(r-c)*f,this._z=(o-s)*f}else if(i>a&&i>d){let f=2*Math.sqrt(1+i-a-d);this._w=(u-l)/f,this._x=.25*f,this._y=(s+o)/f,this._z=(r+c)/f}else if(a>d){let f=2*Math.sqrt(1+a-i-d);this._w=(r-c)/f,this._x=(s+o)/f,this._y=.25*f,this._z=(l+u)/f}else{let f=2*Math.sqrt(1+d-i-a);this._w=(o-s)/f,this._x=(r+c)/f,this._y=(l+u)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Be(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,s=e._y,r=e._z,o=e._w,a=t._x,l=t._y,c=t._z,u=t._w;return this._x=i*u+o*a+s*c-r*l,this._y=s*u+o*l+r*a-i*c,this._z=r*u+o*c+i*l-s*a,this._w=o*u-i*a-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){let i=e._x,s=e._y,r=e._z,o=e._w,a=this.dot(e);a<0&&(i=-i,s=-s,r=-r,o=-o,a=-a);let l=1-t;if(a<.9995){let c=Math.acos(a),u=Math.sin(c);l=Math.sin(l*c)/u,t=Math.sin(t*c)/u,this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+o*t,this._onChangeCallback()}else this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+o*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},jc=class jc{constructor(e=0,t=0,i=0){this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(au.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(au.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*s,this.y=r[1]*t+r[4]*i+r[7]*s,this.z=r[2]*t+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*i+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*i+r[10]*s+r[14])*o,this}applyQuaternion(e){let t=this.x,i=this.y,s=this.z,r=e.x,o=e.y,a=e.z,l=e.w,c=2*(o*s-a*i),u=2*(a*t-r*s),d=2*(r*i-o*t);return this.x=t+l*c+o*d-a*u,this.y=i+l*u+a*c-r*d,this.z=s+l*d+r*u-o*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*s,this.y=r[1]*t+r[5]*i+r[9]*s,this.z=r[2]*t+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Be(this.x,e.x,t.x),this.y=Be(this.y,e.y,t.y),this.z=Be(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Be(this.x,e,t),this.y=Be(this.y,e,t),this.z=Be(this.z,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Be(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,s=e.y,r=e.z,o=t.x,a=t.y,l=t.z;return this.x=s*l-r*a,this.y=r*o-i*l,this.z=i*a-s*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return Yl.copy(this).projectOnVector(e),this.sub(Yl)}reflect(e){return this.sub(Yl.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(Be(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};jc.prototype.isVector3=!0;var P=jc,Yl=new P,au=new ni,Jc=class Jc{constructor(e,t,i,s,r,o,a,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,o,a,l,c)}set(e,t,i,s,r,o,a,l,c){let u=this.elements;return u[0]=e,u[1]=s,u[2]=a,u[3]=t,u[4]=r,u[5]=l,u[6]=i,u[7]=o,u[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,o=i[0],a=i[3],l=i[6],c=i[1],u=i[4],d=i[7],h=i[2],f=i[5],m=i[8],v=s[0],g=s[3],p=s[6],y=s[1],M=s[4],S=s[7],T=s[2],w=s[5],R=s[8];return r[0]=o*v+a*y+l*T,r[3]=o*g+a*M+l*w,r[6]=o*p+a*S+l*R,r[1]=c*v+u*y+d*T,r[4]=c*g+u*M+d*w,r[7]=c*p+u*S+d*R,r[2]=h*v+f*y+m*T,r[5]=h*g+f*M+m*w,r[8]=h*p+f*S+m*R,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],u=e[8];return t*o*u-t*a*c-i*r*u+i*a*l+s*r*c-s*o*l}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],u=e[8],d=u*o-a*c,h=a*l-u*r,f=c*r-o*l,m=t*d+i*h+s*f;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let v=1/m;return e[0]=d*v,e[1]=(s*c-u*i)*v,e[2]=(a*i-s*o)*v,e[3]=h*v,e[4]=(u*t-s*l)*v,e[5]=(s*r-a*t)*v,e[6]=f*v,e[7]=(i*l-c*t)*v,e[8]=(o*t-i*r)*v,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*o+c*a)+o+e,-s*c,s*l,-s*(-c*o+l*a)+a+t,0,0,1),this}scale(e,t){return this.premultiply(Zl.makeScale(e,t)),this}rotate(e){return this.premultiply(Zl.makeRotation(-e)),this}translate(e,t){return this.premultiply(Zl.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}};Jc.prototype.isMatrix3=!0;var Ie=Jc,Zl=new Ie,lu=new Ie().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),cu=new Ie().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Vm(){let n={enabled:!0,workingColorSpace:Vs,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===$e&&(s.r=Vi(s.r),s.g=Vi(s.g),s.b=Vi(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===$e&&(s.r=cs(s.r),s.g=cs(s.g),s.b=cs(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Zi?Hs:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return Ro("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),n.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return Ro("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),n.colorSpaceToWorking(s,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[Vs]:{primaries:e,whitePoint:i,transfer:Hs,toXYZ:lu,fromXYZ:cu,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:ii},outputColorSpaceConfig:{drawingBufferColorSpace:ii}},[ii]:{primaries:e,whitePoint:i,transfer:$e,toXYZ:lu,fromXYZ:cu,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:ii}}}),n}var Ve=Vm();function Vi(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function cs(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var $n,Po=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{$n===void 0&&($n=Xs("canvas")),$n.width=e.width,$n.height=e.height;let s=$n.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=$n}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Xs("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Vi(r[o]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(Vi(t[i]/255)*255):t[i]=Vi(t[i]);return{data:t,width:e.width,height:e.height}}else return Ae("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Hm=0,ds=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Hm++}),this.uuid=_s(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Kl(s[o].image)):r.push(Kl(s[o]))}else r=Kl(s);i.url=r}return t||(e.images[this.uuid]=i),i}};function Kl(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?Po.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(Ae("Texture: Unable to serialize Texture."),{})}var Wm=0,$l=new P,Yt=class n extends bi{constructor(e=n.DEFAULT_IMAGE,t=n.DEFAULT_MAPPING,i=Ri,s=Ri,r=kt,o=bn,a=pi,l=ai,c=n.DEFAULT_ANISOTROPY,u=Zi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Wm++}),this.uuid=_s(),this.name="",this.source=new ds(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new Ee(0,0),this.repeat=new Ee(1,1),this.center=new Ee(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ie,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize($l).x}get height(){return this.source.getSize($l).y}get depth(){return this.source.getSize($l).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let i=e[t];if(i===void 0){Ae(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Ae(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Lc)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Eo:e.x=e.x-Math.floor(e.x);break;case Ri:e.x=e.x<0?0:1;break;case Ao:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Eo:e.y=e.y-Math.floor(e.y);break;case Ri:e.y=e.y<0?0:1;break;case Ao:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Yt.DEFAULT_IMAGE=null;Yt.DEFAULT_MAPPING=Lc;Yt.DEFAULT_ANISOTROPY=1;var Qc=class Qc{constructor(e=0,t=0,i=0,s=1){this.x=e,this.y=t,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,s){return this.x=e,this.y=t,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*i+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*i+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*i+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*i+o[11]*s+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,s,r,l=e.elements,c=l[0],u=l[4],d=l[8],h=l[1],f=l[5],m=l[9],v=l[2],g=l[6],p=l[10];if(Math.abs(u-h)<.01&&Math.abs(d-v)<.01&&Math.abs(m-g)<.01){if(Math.abs(u+h)<.1&&Math.abs(d+v)<.1&&Math.abs(m+g)<.1&&Math.abs(c+f+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let M=(c+1)/2,S=(f+1)/2,T=(p+1)/2,w=(u+h)/4,R=(d+v)/4,x=(m+g)/4;return M>S&&M>T?M<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(M),s=w/i,r=R/i):S>T?S<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(S),i=w/s,r=x/s):T<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(T),i=R/r,s=x/r),this.set(i,s,r,t),this}let y=Math.sqrt((g-m)*(g-m)+(d-v)*(d-v)+(h-u)*(h-u));return Math.abs(y)<.001&&(y=1),this.x=(g-m)/y,this.y=(d-v)/y,this.z=(h-u)/y,this.w=Math.acos((c+f+p-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Be(this.x,e.x,t.x),this.y=Be(this.y,e.y,t.y),this.z=Be(this.z,e.z,t.z),this.w=Be(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Be(this.x,e,t),this.y=Be(this.y,e,t),this.z=Be(this.z,e,t),this.w=Be(this.w,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Be(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Qc.prototype.isVector4=!0;var vt=Qc,Lo=class extends bi{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:kt,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new vt(0,0,e,t),this.scissorTest=!1,this.viewport=new vt(0,0,e,t),this.textures=[];let s={width:e,height:t,depth:i.depth},r=new Yt(s),o=i.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview}_setTextureOptions(e={}){let t={minFilter:kt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=i,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new ds(s)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this.multiview=e.multiview,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ct=class extends Lo{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}},qs=class extends Yt{constructor(e=null,t=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Dt,this.minFilter=Dt,this.wrapR=Ri,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Io=class extends Yt{constructor(e=null,t=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Dt,this.minFilter=Dt,this.wrapR=Ri,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Qo=class Qo{constructor(e,t,i,s,r,o,a,l,c,u,d,h,f,m,v,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,o,a,l,c,u,d,h,f,m,v,g)}set(e,t,i,s,r,o,a,l,c,u,d,h,f,m,v,g){let p=this.elements;return p[0]=e,p[4]=t,p[8]=i,p[12]=s,p[1]=r,p[5]=o,p[9]=a,p[13]=l,p[2]=c,p[6]=u,p[10]=d,p[14]=h,p[3]=f,p[7]=m,p[11]=v,p[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Qo().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return this.determinant()===0?(e.set(1,0,0),t.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinant()===0)return this.identity();let t=this.elements,i=e.elements,s=1/jn.setFromMatrixColumn(e,0).length(),r=1/jn.setFromMatrixColumn(e,1).length(),o=1/jn.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*o,t[9]=i[9]*o,t[10]=i[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,s=e.y,r=e.z,o=Math.cos(i),a=Math.sin(i),l=Math.cos(s),c=Math.sin(s),u=Math.cos(r),d=Math.sin(r);if(e.order==="XYZ"){let h=o*u,f=o*d,m=a*u,v=a*d;t[0]=l*u,t[4]=-l*d,t[8]=c,t[1]=f+m*c,t[5]=h-v*c,t[9]=-a*l,t[2]=v-h*c,t[6]=m+f*c,t[10]=o*l}else if(e.order==="YXZ"){let h=l*u,f=l*d,m=c*u,v=c*d;t[0]=h+v*a,t[4]=m*a-f,t[8]=o*c,t[1]=o*d,t[5]=o*u,t[9]=-a,t[2]=f*a-m,t[6]=v+h*a,t[10]=o*l}else if(e.order==="ZXY"){let h=l*u,f=l*d,m=c*u,v=c*d;t[0]=h-v*a,t[4]=-o*d,t[8]=m+f*a,t[1]=f+m*a,t[5]=o*u,t[9]=v-h*a,t[2]=-o*c,t[6]=a,t[10]=o*l}else if(e.order==="ZYX"){let h=o*u,f=o*d,m=a*u,v=a*d;t[0]=l*u,t[4]=m*c-f,t[8]=h*c+v,t[1]=l*d,t[5]=v*c+h,t[9]=f*c-m,t[2]=-c,t[6]=a*l,t[10]=o*l}else if(e.order==="YZX"){let h=o*l,f=o*c,m=a*l,v=a*c;t[0]=l*u,t[4]=v-h*d,t[8]=m*d+f,t[1]=d,t[5]=o*u,t[9]=-a*u,t[2]=-c*u,t[6]=f*d+m,t[10]=h-v*d}else if(e.order==="XZY"){let h=o*l,f=o*c,m=a*l,v=a*c;t[0]=l*u,t[4]=-d,t[8]=c*u,t[1]=h*d+v,t[5]=o*u,t[9]=f*d-m,t[2]=m*d-f,t[6]=a*u,t[10]=v*d+h}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Xm,e,qm)}lookAt(e,t,i){let s=this.elements;return ei.subVectors(e,t),ei.lengthSq()===0&&(ei.z=1),ei.normalize(),tn.crossVectors(i,ei),tn.lengthSq()===0&&(Math.abs(i.z)===1?ei.x+=1e-4:ei.z+=1e-4,ei.normalize(),tn.crossVectors(i,ei)),tn.normalize(),Xr.crossVectors(ei,tn),s[0]=tn.x,s[4]=Xr.x,s[8]=ei.x,s[1]=tn.y,s[5]=Xr.y,s[9]=ei.y,s[2]=tn.z,s[6]=Xr.z,s[10]=ei.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,o=i[0],a=i[4],l=i[8],c=i[12],u=i[1],d=i[5],h=i[9],f=i[13],m=i[2],v=i[6],g=i[10],p=i[14],y=i[3],M=i[7],S=i[11],T=i[15],w=s[0],R=s[4],x=s[8],A=s[12],D=s[1],C=s[5],N=s[9],k=s[13],G=s[2],L=s[6],U=s[10],B=s[14],Y=s[3],j=s[7],le=s[11],ye=s[15];return r[0]=o*w+a*D+l*G+c*Y,r[4]=o*R+a*C+l*L+c*j,r[8]=o*x+a*N+l*U+c*le,r[12]=o*A+a*k+l*B+c*ye,r[1]=u*w+d*D+h*G+f*Y,r[5]=u*R+d*C+h*L+f*j,r[9]=u*x+d*N+h*U+f*le,r[13]=u*A+d*k+h*B+f*ye,r[2]=m*w+v*D+g*G+p*Y,r[6]=m*R+v*C+g*L+p*j,r[10]=m*x+v*N+g*U+p*le,r[14]=m*A+v*k+g*B+p*ye,r[3]=y*w+M*D+S*G+T*Y,r[7]=y*R+M*C+S*L+T*j,r[11]=y*x+M*N+S*U+T*le,r[15]=y*A+M*k+S*B+T*ye,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[12],o=e[1],a=e[5],l=e[9],c=e[13],u=e[2],d=e[6],h=e[10],f=e[14],m=e[3],v=e[7],g=e[11],p=e[15],y=l*f-c*h,M=a*f-c*d,S=a*h-l*d,T=o*f-c*u,w=o*h-l*u,R=o*d-a*u;return t*(v*y-g*M+p*S)-i*(m*y-g*T+p*w)+s*(m*M-v*T+p*R)-r*(m*S-v*w+g*R)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],u=e[8],d=e[9],h=e[10],f=e[11],m=e[12],v=e[13],g=e[14],p=e[15],y=t*a-i*o,M=t*l-s*o,S=t*c-r*o,T=i*l-s*a,w=i*c-r*a,R=s*c-r*l,x=u*v-d*m,A=u*g-h*m,D=u*p-f*m,C=d*g-h*v,N=d*p-f*v,k=h*p-f*g,G=y*k-M*N+S*C+T*D-w*A+R*x;if(G===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let L=1/G;return e[0]=(a*k-l*N+c*C)*L,e[1]=(s*N-i*k-r*C)*L,e[2]=(v*R-g*w+p*T)*L,e[3]=(h*w-d*R-f*T)*L,e[4]=(l*D-o*k-c*A)*L,e[5]=(t*k-s*D+r*A)*L,e[6]=(g*S-m*R-p*M)*L,e[7]=(u*R-h*S+f*M)*L,e[8]=(o*N-a*D+c*x)*L,e[9]=(i*D-t*N-r*x)*L,e[10]=(m*w-v*S+p*y)*L,e[11]=(d*S-u*w-f*y)*L,e[12]=(a*A-o*C-l*x)*L,e[13]=(t*C-i*A+s*x)*L,e[14]=(v*M-m*T-g*y)*L,e[15]=(u*T-d*M+h*y)*L,this}scale(e){let t=this.elements,i=e.x,s=e.y,r=e.z;return t[0]*=i,t[4]*=s,t[8]*=r,t[1]*=i,t[5]*=s,t[9]*=r,t[2]*=i,t[6]*=s,t[10]*=r,t[3]*=i,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),s=Math.sin(t),r=1-i,o=e.x,a=e.y,l=e.z,c=r*o,u=r*a;return this.set(c*o+i,c*a-s*l,c*l+s*a,0,c*a+s*l,u*a+i,u*l-s*o,0,c*l-s*a,u*l+s*o,r*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,r,o){return this.set(1,i,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){let s=this.elements,r=t._x,o=t._y,a=t._z,l=t._w,c=r+r,u=o+o,d=a+a,h=r*c,f=r*u,m=r*d,v=o*u,g=o*d,p=a*d,y=l*c,M=l*u,S=l*d,T=i.x,w=i.y,R=i.z;return s[0]=(1-(v+p))*T,s[1]=(f+S)*T,s[2]=(m-M)*T,s[3]=0,s[4]=(f-S)*w,s[5]=(1-(h+p))*w,s[6]=(g+y)*w,s[7]=0,s[8]=(m+M)*R,s[9]=(g-y)*R,s[10]=(1-(h+v))*R,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinant();if(r===0)return i.set(1,1,1),t.identity(),this;let o=jn.set(s[0],s[1],s[2]).length(),a=jn.set(s[4],s[5],s[6]).length(),l=jn.set(s[8],s[9],s[10]).length();r<0&&(o=-o),vi.copy(this);let c=1/o,u=1/a,d=1/l;return vi.elements[0]*=c,vi.elements[1]*=c,vi.elements[2]*=c,vi.elements[4]*=u,vi.elements[5]*=u,vi.elements[6]*=u,vi.elements[8]*=d,vi.elements[9]*=d,vi.elements[10]*=d,t.setFromRotationMatrix(vi),i.x=o,i.y=a,i.z=l,this}makePerspective(e,t,i,s,r,o,a=yi,l=!1){let c=this.elements,u=2*r/(t-e),d=2*r/(i-s),h=(t+e)/(t-e),f=(i+s)/(i-s),m,v;if(l)m=r/(o-r),v=o*r/(o-r);else if(a===yi)m=-(o+r)/(o-r),v=-2*o*r/(o-r);else if(a===Ws)m=-o/(o-r),v=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=u,c[4]=0,c[8]=h,c[12]=0,c[1]=0,c[5]=d,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=m,c[14]=v,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,s,r,o,a=yi,l=!1){let c=this.elements,u=2/(t-e),d=2/(i-s),h=-(t+e)/(t-e),f=-(i+s)/(i-s),m,v;if(l)m=1/(o-r),v=o/(o-r);else if(a===yi)m=-2/(o-r),v=-(o+r)/(o-r);else if(a===Ws)m=-1/(o-r),v=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=u,c[4]=0,c[8]=0,c[12]=h,c[1]=0,c[5]=d,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=m,c[14]=v,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}};Qo.prototype.isMatrix4=!0;var ft=Qo,jn=new P,vi=new ft,Xm=new P(0,0,0),qm=new P(1,1,1),tn=new P,Xr=new P,ei=new P,hu=new ft,uu=new ni,hn=class n{constructor(e=0,t=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let s=e.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],u=s[9],d=s[2],h=s[6],f=s[10];switch(t){case"XYZ":this._y=Math.asin(Be(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-u,f),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(h,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Be(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(Be(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(-d,f),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Be(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(h,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(Be(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,c),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-Be(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(h,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-u,f),this._y=0);break;default:Ae("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return hu.makeRotationFromQuaternion(e),this.setFromRotationMatrix(hu,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return uu.setFromEuler(this),this.setFromQuaternion(uu,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};hn.DEFAULT_ORDER="XYZ";var Ys=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Ym=0,du=new P,Jn=new ni,ki=new ft,qr=new P,Ns=new P,Zm=new P,Km=new ni,fu=new P(1,0,0),pu=new P(0,1,0),mu=new P(0,0,1),gu={type:"added"},$m={type:"removed"},Qn={type:"childadded",child:null},jl={type:"childremoved",child:null},Zt=class n extends bi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Ym++}),this.uuid=_s(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let e=new P,t=new hn,i=new ni,s=new P(1,1,1);function r(){i.setFromEuler(t,!1)}function o(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ft},normalMatrix:{value:new Ie}}),this.matrix=new ft,this.matrixWorld=new ft,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Ys,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Jn.setFromAxisAngle(e,t),this.quaternion.multiply(Jn),this}rotateOnWorldAxis(e,t){return Jn.setFromAxisAngle(e,t),this.quaternion.premultiply(Jn),this}rotateX(e){return this.rotateOnAxis(fu,e)}rotateY(e){return this.rotateOnAxis(pu,e)}rotateZ(e){return this.rotateOnAxis(mu,e)}translateOnAxis(e,t){return du.copy(e).applyQuaternion(this.quaternion),this.position.add(du.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(fu,e)}translateY(e){return this.translateOnAxis(pu,e)}translateZ(e){return this.translateOnAxis(mu,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(ki.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?qr.copy(e):qr.set(e,t,i);let s=this.parent;this.updateWorldMatrix(!0,!1),Ns.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ki.lookAt(Ns,qr,this.up):ki.lookAt(qr,Ns,this.up),this.quaternion.setFromRotationMatrix(ki),s&&(ki.extractRotation(s.matrixWorld),Jn.setFromRotationMatrix(ki),this.quaternion.premultiply(Jn.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(Re("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(gu),Qn.child=e,this.dispatchEvent(Qn),Qn.child=null):Re("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent($m),jl.child=e,this.dispatchEvent(jl),jl.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),ki.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),ki.multiply(e.parent.matrixWorld)),e.applyMatrix4(ki),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(gu),Qn.child=e,this.dispatchEvent(Qn),Qn.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){let o=this.children[i].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ns,e,Zm),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ns,Km,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,i=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*i-r[8]*s,r[13]+=i-r[1]*t-r[5]*i-r[9]*s,r[14]+=s-r[2]*t-r[6]*i-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t){let i=this.parent;if(e===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),this.static!==!1&&(s.static=this.static),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,u=l.length;c<u;c++){let d=l[c];r(e.shapes,d)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(e.materials,this.material[l]));s.material=a}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];s.animations.push(r(e.animations,l))}}if(t){let a=o(e.geometries),l=o(e.materials),c=o(e.textures),u=o(e.images),d=o(e.shapes),h=o(e.skeletons),f=o(e.animations),m=o(e.nodes);a.length>0&&(i.geometries=a),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),u.length>0&&(i.images=u),d.length>0&&(i.shapes=d),h.length>0&&(i.skeletons=h),f.length>0&&(i.animations=f),m.length>0&&(i.nodes=m)}return i.object=s,i;function o(a){let l=[];for(let c in a){let u=a[c];delete u.metadata,l.push(u)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let s=e.children[i];this.add(s.clone())}return this}};Zt.DEFAULT_UP=new P(0,1,0);Zt.DEFAULT_MATRIX_AUTO_UPDATE=!0;Zt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Gi=class extends Zt{constructor(){super(),this.isGroup=!0,this.type="Group"}},jm={type:"move"},fs=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Gi,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Gi,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new P,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new P),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Gi,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new P,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new P,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let s=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){o=!0;for(let v of e.hand.values()){let g=t.getJointPose(v,i),p=this._getHandJoint(c,v);g!==null&&(p.matrix.fromArray(g.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=g.radius),p.visible=g!==null}let u=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],h=u.position.distanceTo(d.position),f=.02,m=.005;c.inputState.pinching&&h>f+m?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&h<=f-m&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));a!==null&&(s=t.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(jm)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let i=new Gi;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}},pd={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},nn={h:0,s:0,l:0},Yr={h:0,s:0,l:0};function Jl(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}var _e=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=ii){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Ve.colorSpaceToWorking(this,t),this}setRGB(e,t,i,s=Ve.workingColorSpace){return this.r=e,this.g=t,this.b=i,Ve.colorSpaceToWorking(this,s),this}setHSL(e,t,i,s=Ve.workingColorSpace){if(e=Hc(e,1),t=Be(t,0,1),i=Be(i,0,1),t===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+t):i+t-i*t,o=2*i-r;this.r=Jl(o,r,e+1/3),this.g=Jl(o,r,e),this.b=Jl(o,r,e-1/3)}return Ve.colorSpaceToWorking(this,s),this}setStyle(e,t=ii){function i(r){r!==void 0&&parseFloat(r)<1&&Ae("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Ae("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);Ae("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=ii){let i=pd[e.toLowerCase()];return i!==void 0?this.setHex(i,t):Ae("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Vi(e.r),this.g=Vi(e.g),this.b=Vi(e.b),this}copyLinearToSRGB(e){return this.r=cs(e.r),this.g=cs(e.g),this.b=cs(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=ii){return Ve.workingToColorSpace(zt.copy(this),e),Math.round(Be(zt.r*255,0,255))*65536+Math.round(Be(zt.g*255,0,255))*256+Math.round(Be(zt.b*255,0,255))}getHexString(e=ii){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Ve.workingColorSpace){Ve.workingToColorSpace(zt.copy(this),t);let i=zt.r,s=zt.g,r=zt.b,o=Math.max(i,s,r),a=Math.min(i,s,r),l,c,u=(a+o)/2;if(a===o)l=0,c=0;else{let d=o-a;switch(c=u<=.5?d/(o+a):d/(2-o-a),o){case i:l=(s-r)/d+(s<r?6:0);break;case s:l=(r-i)/d+2;break;case r:l=(i-s)/d+4;break}l/=6}return e.h=l,e.s=c,e.l=u,e}getRGB(e,t=Ve.workingColorSpace){return Ve.workingToColorSpace(zt.copy(this),t),e.r=zt.r,e.g=zt.g,e.b=zt.b,e}getStyle(e=ii){Ve.workingToColorSpace(zt.copy(this),e);let t=zt.r,i=zt.g,s=zt.b;return e!==ii?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL(nn),this.setHSL(nn.h+e,nn.s+t,nn.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(nn),e.getHSL(Yr);let i=zs(nn.h,Yr.h,t),s=zs(nn.s,Yr.s,t),r=zs(nn.l,Yr.l,t);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*s,this.g=r[1]*t+r[4]*i+r[7]*s,this.b=r[2]*t+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},zt=new _e;_e.NAMES=pd;var Zs=class extends Zt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new hn,this.environmentIntensity=1,this.environmentRotation=new hn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}},xi=new P,Ui=new P,Ql=new P,Oi=new P,es=new P,ts=new P,vu=new P,ec=new P,tc=new P,ic=new P,nc=new vt,sc=new vt,rc=new vt,ln=class n{constructor(e=new P,t=new P,i=new P){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,s){s.subVectors(i,t),xi.subVectors(e,t),s.cross(xi);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,i,s,r){xi.subVectors(s,t),Ui.subVectors(i,t),Ql.subVectors(e,t);let o=xi.dot(xi),a=xi.dot(Ui),l=xi.dot(Ql),c=Ui.dot(Ui),u=Ui.dot(Ql),d=o*c-a*a;if(d===0)return r.set(0,0,0),null;let h=1/d,f=(c*l-a*u)*h,m=(o*u-a*l)*h;return r.set(1-f-m,m,f)}static containsPoint(e,t,i,s){return this.getBarycoord(e,t,i,s,Oi)===null?!1:Oi.x>=0&&Oi.y>=0&&Oi.x+Oi.y<=1}static getInterpolation(e,t,i,s,r,o,a,l){return this.getBarycoord(e,t,i,s,Oi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Oi.x),l.addScaledVector(o,Oi.y),l.addScaledVector(a,Oi.z),l)}static getInterpolatedAttribute(e,t,i,s,r,o){return nc.setScalar(0),sc.setScalar(0),rc.setScalar(0),nc.fromBufferAttribute(e,t),sc.fromBufferAttribute(e,i),rc.fromBufferAttribute(e,s),o.setScalar(0),o.addScaledVector(nc,r.x),o.addScaledVector(sc,r.y),o.addScaledVector(rc,r.z),o}static isFrontFacing(e,t,i,s){return xi.subVectors(i,t),Ui.subVectors(e,t),xi.cross(Ui).dot(s)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,s){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,i,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return xi.subVectors(this.c,this.b),Ui.subVectors(this.a,this.b),xi.cross(Ui).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return n.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return n.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,s,r){return n.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}containsPoint(e){return n.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return n.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let i=this.a,s=this.b,r=this.c,o,a;es.subVectors(s,i),ts.subVectors(r,i),ec.subVectors(e,i);let l=es.dot(ec),c=ts.dot(ec);if(l<=0&&c<=0)return t.copy(i);tc.subVectors(e,s);let u=es.dot(tc),d=ts.dot(tc);if(u>=0&&d<=u)return t.copy(s);let h=l*d-u*c;if(h<=0&&l>=0&&u<=0)return o=l/(l-u),t.copy(i).addScaledVector(es,o);ic.subVectors(e,r);let f=es.dot(ic),m=ts.dot(ic);if(m>=0&&f<=m)return t.copy(r);let v=f*c-l*m;if(v<=0&&c>=0&&m<=0)return a=c/(c-m),t.copy(i).addScaledVector(ts,a);let g=u*m-f*d;if(g<=0&&d-u>=0&&f-m>=0)return vu.subVectors(r,s),a=(d-u)/(d-u+(f-m)),t.copy(s).addScaledVector(vu,a);let p=1/(g+v+h);return o=v*p,a=h*p,t.copy(i).addScaledVector(es,o).addScaledVector(ts,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},un=class{constructor(e=new P(1/0,1/0,1/0),t=new P(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(_i.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(_i.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=_i.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,_i):_i.fromBufferAttribute(r,o),_i.applyMatrix4(e.matrixWorld),this.expandByPoint(_i);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Zr.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Zr.copy(i.boundingBox)),Zr.applyMatrix4(e.matrixWorld),this.union(Zr)}let s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,_i),_i.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Fs),Kr.subVectors(this.max,Fs),is.subVectors(e.a,Fs),ns.subVectors(e.b,Fs),ss.subVectors(e.c,Fs),sn.subVectors(ns,is),rn.subVectors(ss,ns),Rn.subVectors(is,ss);let t=[0,-sn.z,sn.y,0,-rn.z,rn.y,0,-Rn.z,Rn.y,sn.z,0,-sn.x,rn.z,0,-rn.x,Rn.z,0,-Rn.x,-sn.y,sn.x,0,-rn.y,rn.x,0,-Rn.y,Rn.x,0];return!oc(t,is,ns,ss,Kr)||(t=[1,0,0,0,1,0,0,0,1],!oc(t,is,ns,ss,Kr))?!1:($r.crossVectors(sn,rn),t=[$r.x,$r.y,$r.z],oc(t,is,ns,ss,Kr))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,_i).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(_i).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Bi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Bi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Bi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Bi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Bi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Bi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Bi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Bi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Bi),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Bi=[new P,new P,new P,new P,new P,new P,new P,new P],_i=new P,Zr=new un,is=new P,ns=new P,ss=new P,sn=new P,rn=new P,Rn=new P,Fs=new P,Kr=new P,$r=new P,Pn=new P;function oc(n,e,t,i,s){for(let r=0,o=n.length-3;r<=o;r+=3){Pn.fromArray(n,r);let a=s.x*Math.abs(Pn.x)+s.y*Math.abs(Pn.y)+s.z*Math.abs(Pn.z),l=e.dot(Pn),c=t.dot(Pn),u=i.dot(Pn);if(Math.max(-Math.max(l,c,u),Math.min(l,c,u))>a)return!1}return!0}var wt=new P,jr=new Ee,Jm=0,ke=class extends bi{constructor(e,t,i=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Jm++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=Mc,this.updateRanges=[],this.gpuType=wi,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)jr.fromBufferAttribute(this,t),jr.applyMatrix3(e),this.setXY(t,jr.x,jr.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)wt.fromBufferAttribute(this,t),wt.applyMatrix3(e),this.setXYZ(t,wt.x,wt.y,wt.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)wt.fromBufferAttribute(this,t),wt.applyMatrix4(e),this.setXYZ(t,wt.x,wt.y,wt.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)wt.fromBufferAttribute(this,t),wt.applyNormalMatrix(e),this.setXYZ(t,wt.x,wt.y,wt.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)wt.fromBufferAttribute(this,t),wt.transformDirection(e),this.setXYZ(t,wt.x,wt.y,wt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=ls(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=Wt(i,this.array)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=ls(t,this.array)),t}setX(e,t){return this.normalized&&(t=Wt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=ls(t,this.array)),t}setY(e,t){return this.normalized&&(t=Wt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=ls(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Wt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=ls(t,this.array)),t}setW(e,t){return this.normalized&&(t=Wt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=Wt(t,this.array),i=Wt(i,this.array)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=Wt(t,this.array),i=Wt(i,this.array),s=Wt(s,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e*=this.itemSize,this.normalized&&(t=Wt(t,this.array),i=Wt(i,this.array),s=Wt(s,this.array),r=Wt(r,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Mc&&(e.usage=this.usage),e}dispose(){this.dispatchEvent({type:"dispose"})}};var Ks=class extends ke{constructor(e,t,i){super(new Uint16Array(e),t,i)}};var $s=class extends ke{constructor(e,t,i){super(new Uint32Array(e),t,i)}};var Ft=class extends ke{constructor(e,t,i){super(new Float32Array(e),t,i)}},Qm=new un,ks=new P,ac=new P,dn=class{constructor(e=new P,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):Qm.setFromPoints(e).getCenter(i);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;ks.subVectors(e,this.center);let t=ks.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector(ks,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(ac.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(ks.copy(e.center).add(ac)),this.expandByPoint(ks.copy(e.center).sub(ac))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},eg=0,hi=new ft,lc=new Zt,rs=new P,ti=new un,Us=new un,It=new P,rt=class n extends bi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:eg++}),this.uuid=_s(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(wm(e)?$s:Ks)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new Ie().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return hi.makeRotationFromQuaternion(e),this.applyMatrix4(hi),this}rotateX(e){return hi.makeRotationX(e),this.applyMatrix4(hi),this}rotateY(e){return hi.makeRotationY(e),this.applyMatrix4(hi),this}rotateZ(e){return hi.makeRotationZ(e),this.applyMatrix4(hi),this}translate(e,t,i){return hi.makeTranslation(e,t,i),this.applyMatrix4(hi),this}scale(e,t,i){return hi.makeScale(e,t,i),this.applyMatrix4(hi),this}lookAt(e){return lc.lookAt(e),lc.updateMatrix(),this.applyMatrix4(lc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(rs).negate(),this.translate(rs.x,rs.y,rs.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let i=[];for(let s=0,r=e.length;s<r;s++){let o=e[s];i.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Ft(i,3))}else{let i=Math.min(e.length,t.count);for(let s=0;s<i;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&Ae("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new un);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Re("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new P(-1/0,-1/0,-1/0),new P(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){let r=t[i];ti.setFromBufferAttribute(r),this.morphTargetsRelative?(It.addVectors(this.boundingBox.min,ti.min),this.boundingBox.expandByPoint(It),It.addVectors(this.boundingBox.max,ti.max),this.boundingBox.expandByPoint(It)):(this.boundingBox.expandByPoint(ti.min),this.boundingBox.expandByPoint(ti.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Re('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new dn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Re("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new P,1/0);return}if(e){let i=this.boundingSphere.center;if(ti.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){let a=t[r];Us.setFromBufferAttribute(a),this.morphTargetsRelative?(It.addVectors(ti.min,Us.min),ti.expandByPoint(It),It.addVectors(ti.max,Us.max),ti.expandByPoint(It)):(ti.expandByPoint(Us.min),ti.expandByPoint(Us.max))}ti.getCenter(i);let s=0;for(let r=0,o=e.count;r<o;r++)It.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(It));if(t)for(let r=0,o=t.length;r<o;r++){let a=t[r],l=this.morphTargetsRelative;for(let c=0,u=a.count;c<u;c++)It.fromBufferAttribute(a,c),l&&(rs.fromBufferAttribute(e,c),It.add(rs)),s=Math.max(s,i.distanceToSquared(It))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Re('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){Re("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new ke(new Float32Array(4*i.count),4));let o=this.getAttribute("tangent"),a=[],l=[];for(let x=0;x<i.count;x++)a[x]=new P,l[x]=new P;let c=new P,u=new P,d=new P,h=new Ee,f=new Ee,m=new Ee,v=new P,g=new P;function p(x,A,D){c.fromBufferAttribute(i,x),u.fromBufferAttribute(i,A),d.fromBufferAttribute(i,D),h.fromBufferAttribute(r,x),f.fromBufferAttribute(r,A),m.fromBufferAttribute(r,D),u.sub(c),d.sub(c),f.sub(h),m.sub(h);let C=1/(f.x*m.y-m.x*f.y);isFinite(C)&&(v.copy(u).multiplyScalar(m.y).addScaledVector(d,-f.y).multiplyScalar(C),g.copy(d).multiplyScalar(f.x).addScaledVector(u,-m.x).multiplyScalar(C),a[x].add(v),a[A].add(v),a[D].add(v),l[x].add(g),l[A].add(g),l[D].add(g))}let y=this.groups;y.length===0&&(y=[{start:0,count:e.count}]);for(let x=0,A=y.length;x<A;++x){let D=y[x],C=D.start,N=D.count;for(let k=C,G=C+N;k<G;k+=3)p(e.getX(k+0),e.getX(k+1),e.getX(k+2))}let M=new P,S=new P,T=new P,w=new P;function R(x){T.fromBufferAttribute(s,x),w.copy(T);let A=a[x];M.copy(A),M.sub(T.multiplyScalar(T.dot(A))).normalize(),S.crossVectors(w,A);let C=S.dot(l[x])<0?-1:1;o.setXYZW(x,M.x,M.y,M.z,C)}for(let x=0,A=y.length;x<A;++x){let D=y[x],C=D.start,N=D.count;for(let k=C,G=C+N;k<G;k+=3)R(e.getX(k+0)),R(e.getX(k+1)),R(e.getX(k+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new ke(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let h=0,f=i.count;h<f;h++)i.setXYZ(h,0,0,0);let s=new P,r=new P,o=new P,a=new P,l=new P,c=new P,u=new P,d=new P;if(e)for(let h=0,f=e.count;h<f;h+=3){let m=e.getX(h+0),v=e.getX(h+1),g=e.getX(h+2);s.fromBufferAttribute(t,m),r.fromBufferAttribute(t,v),o.fromBufferAttribute(t,g),u.subVectors(o,r),d.subVectors(s,r),u.cross(d),a.fromBufferAttribute(i,m),l.fromBufferAttribute(i,v),c.fromBufferAttribute(i,g),a.add(u),l.add(u),c.add(u),i.setXYZ(m,a.x,a.y,a.z),i.setXYZ(v,l.x,l.y,l.z),i.setXYZ(g,c.x,c.y,c.z)}else for(let h=0,f=t.count;h<f;h+=3)s.fromBufferAttribute(t,h+0),r.fromBufferAttribute(t,h+1),o.fromBufferAttribute(t,h+2),u.subVectors(o,r),d.subVectors(s,r),u.cross(d),i.setXYZ(h+0,u.x,u.y,u.z),i.setXYZ(h+1,u.x,u.y,u.z),i.setXYZ(h+2,u.x,u.y,u.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)It.fromBufferAttribute(e,t),It.normalize(),e.setXYZ(t,It.x,It.y,It.z)}toNonIndexed(){function e(a,l){let c=a.array,u=a.itemSize,d=a.normalized,h=new c.constructor(l.length*u),f=0,m=0;for(let v=0,g=l.length;v<g;v++){a.isInterleavedBufferAttribute?f=l[v]*a.data.stride+a.offset:f=l[v]*u;for(let p=0;p<u;p++)h[m++]=c[f++]}return new ke(h,u,d)}if(this.index===null)return Ae("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new n,i=this.index.array,s=this.attributes;for(let a in s){let l=s[a],c=e(l,i);t.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let u=0,d=c.length;u<d;u++){let h=c[u],f=e(h,i);l.push(f)}t.morphAttributes[a]=l}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let l in i){let c=i[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],u=[];for(let d=0,h=c.length;d<h;d++){let f=c[d];u.push(f.toJSON(e.data))}u.length>0&&(s[l]=u,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let s=e.attributes;for(let c in s){let u=s[c];this.setAttribute(c,u.clone(t))}let r=e.morphAttributes;for(let c in r){let u=[],d=r[c];for(let h=0,f=d.length;h<f;h++)u.push(d[h].clone(t));this.morphAttributes[c]=u}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let c=0,u=o.length;c<u;c++){let d=o[c];this.addGroup(d.start,d.count,d.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}};var tg=0,Wi=class extends bi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:tg++}),this.uuid=_s(),this.name="",this.type="Material",this.blending=Nn,this.side=Hi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=vo,this.blendDst=xo,this.blendEquation=cn,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new _e(0,0,0),this.blendAlpha=0,this.depthFunc=Fn,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Sc,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Dn,this.stencilZFail=Dn,this.stencilZPass=Dn,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let i=e[t];if(i===void 0){Ae(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Ae(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==Nn&&(i.blending=this.blending),this.side!==Hi&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==vo&&(i.blendSrc=this.blendSrc),this.blendDst!==xo&&(i.blendDst=this.blendDst),this.blendEquation!==cn&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==Fn&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Sc&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Dn&&(i.stencilFail=this.stencilFail),this.stencilZFail!==Dn&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==Dn&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.allowOverride===!1&&(i.allowOverride=!1),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(t){let r=s(e.textures),o=s(e.images);r.length>0&&(i.textures=r),o.length>0&&(i.images=o)}return i}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,i=null;if(t!==null){let s=t.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}};var zi=new P,cc=new P,Jr=new P,on=new P,hc=new P,Qr=new P,uc=new P,fn=class{constructor(e=new P,t=new P(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,zi)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=zi.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(zi.copy(this.origin).addScaledVector(this.direction,t),zi.distanceToSquared(e))}distanceSqToSegment(e,t,i,s){cc.copy(e).add(t).multiplyScalar(.5),Jr.copy(t).sub(e).normalize(),on.copy(this.origin).sub(cc);let r=e.distanceTo(t)*.5,o=-this.direction.dot(Jr),a=on.dot(this.direction),l=-on.dot(Jr),c=on.lengthSq(),u=Math.abs(1-o*o),d,h,f,m;if(u>0)if(d=o*l-a,h=o*a-l,m=r*u,d>=0)if(h>=-m)if(h<=m){let v=1/u;d*=v,h*=v,f=d*(d+o*h+2*a)+h*(o*d+h+2*l)+c}else h=r,d=Math.max(0,-(o*h+a)),f=-d*d+h*(h+2*l)+c;else h=-r,d=Math.max(0,-(o*h+a)),f=-d*d+h*(h+2*l)+c;else h<=-m?(d=Math.max(0,-(-o*r+a)),h=d>0?-r:Math.min(Math.max(-r,-l),r),f=-d*d+h*(h+2*l)+c):h<=m?(d=0,h=Math.min(Math.max(-r,-l),r),f=h*(h+2*l)+c):(d=Math.max(0,-(o*r+a)),h=d>0?r:Math.min(Math.max(-r,-l),r),f=-d*d+h*(h+2*l)+c);else h=o>0?-r:r,d=Math.max(0,-(o*h+a)),f=-d*d+h*(h+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(cc).addScaledVector(Jr,h),f}intersectSphere(e,t){zi.subVectors(e.center,this.origin);let i=zi.dot(this.direction),s=zi.dot(zi)-i*i,r=e.radius*e.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=i-o,l=i+o;return l<0?null:a<0?this.at(l,t):this.at(a,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){let i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,s,r,o,a,l,c=1/this.direction.x,u=1/this.direction.y,d=1/this.direction.z,h=this.origin;return c>=0?(i=(e.min.x-h.x)*c,s=(e.max.x-h.x)*c):(i=(e.max.x-h.x)*c,s=(e.min.x-h.x)*c),u>=0?(r=(e.min.y-h.y)*u,o=(e.max.y-h.y)*u):(r=(e.max.y-h.y)*u,o=(e.min.y-h.y)*u),i>o||r>s||((r>i||isNaN(i))&&(i=r),(o<s||isNaN(s))&&(s=o),d>=0?(a=(e.min.z-h.z)*d,l=(e.max.z-h.z)*d):(a=(e.max.z-h.z)*d,l=(e.min.z-h.z)*d),i>l||a>s)||((a>i||i!==i)&&(i=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,t)}intersectsBox(e){return this.intersectBox(e,zi)!==null}intersectTriangle(e,t,i,s,r){hc.subVectors(t,e),Qr.subVectors(i,e),uc.crossVectors(hc,Qr);let o=this.direction.dot(uc),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;on.subVectors(this.origin,e);let l=a*this.direction.dot(Qr.crossVectors(on,Qr));if(l<0)return null;let c=a*this.direction.dot(hc.cross(on));if(c<0||l+c>o)return null;let u=-a*on.dot(uc);return u<0?null:this.at(u/o,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},kn=class extends Wi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new _e(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new hn,this.combine=Pc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},xu=new ft,Ln=new fn,eo=new dn,_u=new P,to=new P,io=new P,no=new P,dc=new P,so=new P,yu=new P,ro=new P,Kt=class extends Zt{constructor(e=new rt,t=new kn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){let i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,o=i.morphTargetsRelative;t.fromBufferAttribute(s,e);let a=this.morphTargetInfluences;if(r&&a){so.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let u=a[l],d=r[l];u!==0&&(dc.fromBufferAttribute(d,e),o?so.addScaledVector(dc,u):so.addScaledVector(dc.sub(t),u))}t.add(so)}return t}raycast(e,t){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),eo.copy(i.boundingSphere),eo.applyMatrix4(r),Ln.copy(e.ray).recast(e.near),!(eo.containsPoint(Ln.origin)===!1&&(Ln.intersectSphere(eo,_u)===null||Ln.origin.distanceToSquared(_u)>(e.far-e.near)**2))&&(xu.copy(r).invert(),Ln.copy(e.ray).applyMatrix4(xu),!(i.boundingBox!==null&&Ln.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,Ln)))}_computeIntersections(e,t,i){let s,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,u=r.attributes.uv1,d=r.attributes.normal,h=r.groups,f=r.drawRange;if(a!==null)if(Array.isArray(o))for(let m=0,v=h.length;m<v;m++){let g=h[m],p=o[g.materialIndex],y=Math.max(g.start,f.start),M=Math.min(a.count,Math.min(g.start+g.count,f.start+f.count));for(let S=y,T=M;S<T;S+=3){let w=a.getX(S),R=a.getX(S+1),x=a.getX(S+2);s=oo(this,p,e,i,c,u,d,w,R,x),s&&(s.faceIndex=Math.floor(S/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{let m=Math.max(0,f.start),v=Math.min(a.count,f.start+f.count);for(let g=m,p=v;g<p;g+=3){let y=a.getX(g),M=a.getX(g+1),S=a.getX(g+2);s=oo(this,o,e,i,c,u,d,y,M,S),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let m=0,v=h.length;m<v;m++){let g=h[m],p=o[g.materialIndex],y=Math.max(g.start,f.start),M=Math.min(l.count,Math.min(g.start+g.count,f.start+f.count));for(let S=y,T=M;S<T;S+=3){let w=S,R=S+1,x=S+2;s=oo(this,p,e,i,c,u,d,w,R,x),s&&(s.faceIndex=Math.floor(S/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{let m=Math.max(0,f.start),v=Math.min(l.count,f.start+f.count);for(let g=m,p=v;g<p;g+=3){let y=g,M=g+1,S=g+2;s=oo(this,o,e,i,c,u,d,y,M,S),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}}};function ig(n,e,t,i,s,r,o,a){let l;if(e.side===Xt?l=i.intersectTriangle(o,r,s,!0,a):l=i.intersectTriangle(s,r,o,e.side===Hi,a),l===null)return null;ro.copy(a),ro.applyMatrix4(n.matrixWorld);let c=t.ray.origin.distanceTo(ro);return c<t.near||c>t.far?null:{distance:c,point:ro.clone(),object:n}}function oo(n,e,t,i,s,r,o,a,l,c){n.getVertexPosition(a,to),n.getVertexPosition(l,io),n.getVertexPosition(c,no);let u=ig(n,e,t,i,to,io,no,yu);if(u){let d=new P;ln.getBarycoord(yu,to,io,no,d),s&&(u.uv=ln.getInterpolatedAttribute(s,a,l,c,d,new Ee)),r&&(u.uv1=ln.getInterpolatedAttribute(r,a,l,c,d,new Ee)),o&&(u.normal=ln.getInterpolatedAttribute(o,a,l,c,d,new P),u.normal.dot(i.direction)>0&&u.normal.multiplyScalar(-1));let h={a,b:l,c,normal:new P,materialIndex:0};ln.getNormal(to,io,no,h.normal),u.face=h,u.barycoord=d}return u}var Do=class extends Yt{constructor(e=null,t=1,i=1,s,r,o,a,l,c=Dt,u=Dt,d,h){super(null,o,a,l,c,u,s,r,d,h),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var fc=new P,ng=new P,sg=new Ie,ui=class{constructor(e=new P(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,s){return this.normal.set(e,t,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){let s=fc.subVectors(i,t).cross(ng.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,i=!0){let s=e.delta(fc),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let o=-(e.start.dot(this.normal)+this.constant)/r;return i===!0&&(o<0||o>1)?null:t.copy(e.start).addScaledVector(s,o)}intersectsLine(e){let t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let i=t||sg.getNormalMatrix(e),s=this.coplanarPoint(fc).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},In=new dn,rg=new Ee(.5,.5),ao=new P,js=class{constructor(e=new ui,t=new ui,i=new ui,s=new ui,r=new ui,o=new ui){this.planes=[e,t,i,s,r,o]}set(e,t,i,s,r,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(i),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(e){let t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=yi,i=!1){let s=this.planes,r=e.elements,o=r[0],a=r[1],l=r[2],c=r[3],u=r[4],d=r[5],h=r[6],f=r[7],m=r[8],v=r[9],g=r[10],p=r[11],y=r[12],M=r[13],S=r[14],T=r[15];if(s[0].setComponents(c-o,f-u,p-m,T-y).normalize(),s[1].setComponents(c+o,f+u,p+m,T+y).normalize(),s[2].setComponents(c+a,f+d,p+v,T+M).normalize(),s[3].setComponents(c-a,f-d,p-v,T-M).normalize(),i)s[4].setComponents(l,h,g,S).normalize(),s[5].setComponents(c-l,f-h,p-g,T-S).normalize();else if(s[4].setComponents(c-l,f-h,p-g,T-S).normalize(),t===yi)s[5].setComponents(c+l,f+h,p+g,T+S).normalize();else if(t===Ws)s[5].setComponents(l,h,g,S).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),In.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),In.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(In)}intersectsSprite(e){In.center.set(0,0,0);let t=rg.distanceTo(e.center);return In.radius=.7071067811865476+t,In.applyMatrix4(e.matrixWorld),this.intersectsSphere(In)}intersectsSphere(e){let t=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let i=0;i<6;i++){let s=t[i];if(ao.x=s.normal.x>0?e.max.x:e.min.x,ao.y=s.normal.y>0?e.max.y:e.min.y,ao.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(ao)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var Xi=class extends Wi{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new _e(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},No=new P,Fo=new P,bu=new ft,Os=new fn,lo=new dn,pc=new P,Su=new P,ko=class extends Zt{constructor(e=new rt,t=new Xi){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[0];for(let s=1,r=t.count;s<r;s++)No.fromBufferAttribute(t,s-1),Fo.fromBufferAttribute(t,s),i[s]=i[s-1],i[s]+=No.distanceTo(Fo);e.setAttribute("lineDistance",new Ft(i,1))}else Ae("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){let i=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,o=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),lo.copy(i.boundingSphere),lo.applyMatrix4(s),lo.radius+=r,e.ray.intersectsSphere(lo)===!1)return;bu.copy(s).invert(),Os.copy(e.ray).applyMatrix4(bu);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=this.isLineSegments?2:1,u=i.index,h=i.attributes.position;if(u!==null){let f=Math.max(0,o.start),m=Math.min(u.count,o.start+o.count);for(let v=f,g=m-1;v<g;v+=c){let p=u.getX(v),y=u.getX(v+1),M=co(this,e,Os,l,p,y,v);M&&t.push(M)}if(this.isLineLoop){let v=u.getX(m-1),g=u.getX(f),p=co(this,e,Os,l,v,g,m-1);p&&t.push(p)}}else{let f=Math.max(0,o.start),m=Math.min(h.count,o.start+o.count);for(let v=f,g=m-1;v<g;v+=c){let p=co(this,e,Os,l,v,v+1,v);p&&t.push(p)}if(this.isLineLoop){let v=co(this,e,Os,l,m-1,f,m-1);v&&t.push(v)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function co(n,e,t,i,s,r,o){let a=n.geometry.attributes.position;if(No.fromBufferAttribute(a,s),Fo.fromBufferAttribute(a,r),t.distanceSqToSegment(No,Fo,pc,Su)>i)return;pc.applyMatrix4(n.matrixWorld);let c=e.ray.origin.distanceTo(pc);if(!(c<e.near||c>e.far))return{distance:c,point:Su.clone().applyMatrix4(n.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:n}}var Mu=new P,wu=new P,Un=class extends ko{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[];for(let s=0,r=t.count;s<r;s+=2)Mu.fromBufferAttribute(t,s),wu.fromBufferAttribute(t,s+1),i[s]=s===0?0:i[s-1],i[s+1]=i[s]+Mu.distanceTo(wu);e.setAttribute("lineDistance",new Ft(i,1))}else Ae("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var qi=class extends Wi{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new _e(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Tu=new ft,wc=new fn,ho=new dn,uo=new P,di=class extends Zt{constructor(e=new rt,t=new qi){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let i=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,o=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),ho.copy(i.boundingSphere),ho.applyMatrix4(s),ho.radius+=r,e.ray.intersectsSphere(ho)===!1)return;Tu.copy(s).invert(),wc.copy(e.ray).applyMatrix4(Tu);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=i.index,d=i.attributes.position;if(c!==null){let h=Math.max(0,o.start),f=Math.min(c.count,o.start+o.count);for(let m=h,v=f;m<v;m++){let g=c.getX(m);uo.fromBufferAttribute(d,g),Eu(uo,g,l,s,e,t,this)}}else{let h=Math.max(0,o.start),f=Math.min(d.count,o.start+o.count);for(let m=h,v=f;m<v;m++)uo.fromBufferAttribute(d,m),Eu(uo,m,l,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function Eu(n,e,t,i,s,r,o){let a=wc.distanceSqToPoint(n);if(a<t){let l=new P;wc.closestPointToPoint(n,l),l.applyMatrix4(i);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:o})}}var Js=class extends Yt{constructor(e=[],t=yn,i,s,r,o,a,l,c,u){super(e,t,i,s,r,o,a,l,c,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}};var Yi=class extends Yt{constructor(e,t,i=Mi,s,r,o,a=Dt,l=Dt,c,u=Pi,d=1){if(u!==Pi&&u!==Sn)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let h={width:e,height:t,depth:d};super(h,s,r,o,a,l,u,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new ds(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},Uo=class extends Yi{constructor(e,t=Mi,i=yn,s,r,o=Dt,a=Dt,l,c=Pi){let u={width:e,height:e,depth:1},d=[u,u,u,u,u,u];super(e,e,t,i,s,r,o,a,l,c),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Qs=class extends Yt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},ps=class n extends rt{constructor(e=1,t=1,i=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],u=[],d=[],h=0,f=0;m("z","y","x",-1,-1,i,t,e,o,r,0),m("z","y","x",1,-1,i,t,-e,o,r,1),m("x","z","y",1,1,e,i,t,s,o,2),m("x","z","y",1,-1,e,i,-t,s,o,3),m("x","y","z",1,-1,e,t,i,s,r,4),m("x","y","z",-1,-1,e,t,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new Ft(c,3)),this.setAttribute("normal",new Ft(u,3)),this.setAttribute("uv",new Ft(d,2));function m(v,g,p,y,M,S,T,w,R,x,A){let D=S/R,C=T/x,N=S/2,k=T/2,G=w/2,L=R+1,U=x+1,B=0,Y=0,j=new P;for(let le=0;le<U;le++){let ye=le*C-k;for(let Se=0;Se<L;Se++){let Xe=Se*D-N;j[v]=Xe*y,j[g]=ye*M,j[p]=G,c.push(j.x,j.y,j.z),j[v]=0,j[g]=0,j[p]=w>0?1:-1,u.push(j.x,j.y,j.z),d.push(Se/R),d.push(1-le/x),B+=1}}for(let le=0;le<x;le++)for(let ye=0;ye<R;ye++){let Se=h+ye+L*le,Xe=h+ye+L*(le+1),Je=h+(ye+1)+L*(le+1),Ue=h+(ye+1)+L*le;l.push(Se,Xe,Ue),l.push(Xe,Je,Ue),Y+=6}a.addGroup(f,Y,A),f+=Y,h+=B}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};var Oo=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Ae("Curve: .getPoint() not implemented.")}getPointAt(e,t){let i=this.getUtoTmapping(e);return this.getPoint(i,t)}getPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return t}getSpacedPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPointAt(i/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],i,s=this.getPoint(0),r=0;t.push(0);for(let o=1;o<=e;o++)i=this.getPoint(o/e),r+=i.distanceTo(s),t.push(r),s=i;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let i=this.getLengths(),s=0,r=i.length,o;t?o=t:o=e*i[r-1];let a=0,l=r-1,c;for(;a<=l;)if(s=Math.floor(a+(l-a)/2),c=i[s]-o,c<0)a=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,i[s]===o)return s/(r-1);let u=i[s],h=i[s+1]-u,f=(o-u)/h;return(s+f)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let o=this.getPoint(s),a=this.getPoint(r),l=t||(o.isVector2?new Ee:new P);return l.copy(a).sub(o).normalize(),l}getTangentAt(e,t){let i=this.getUtoTmapping(e);return this.getTangent(i,t)}computeFrenetFrames(e,t=!1){let i=new P,s=[],r=[],o=[],a=new P,l=new ft;for(let f=0;f<=e;f++){let m=f/e;s[f]=this.getTangentAt(m,new P)}r[0]=new P,o[0]=new P;let c=Number.MAX_VALUE,u=Math.abs(s[0].x),d=Math.abs(s[0].y),h=Math.abs(s[0].z);u<=c&&(c=u,i.set(1,0,0)),d<=c&&(c=d,i.set(0,1,0)),h<=c&&i.set(0,0,1),a.crossVectors(s[0],i).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let f=1;f<=e;f++){if(r[f]=r[f-1].clone(),o[f]=o[f-1].clone(),a.crossVectors(s[f-1],s[f]),a.length()>Number.EPSILON){a.normalize();let m=Math.acos(Be(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(a,m))}o[f].crossVectors(s[f],r[f])}if(t===!0){let f=Math.acos(Be(r[0].dot(r[e]),-1,1));f/=e,s[0].dot(a.crossVectors(r[0],r[e]))>0&&(f=-f);for(let m=1;m<=e;m++)r[m].applyMatrix4(l.makeRotationAxis(s[m],f*m)),o[m].crossVectors(s[m],r[m])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}};function Xc(){let n=0,e=0,t=0,i=0;function s(r,o,a,l){n=r,e=a,t=-3*r+3*o-2*a-l,i=2*r-2*o+a+l}return{initCatmullRom:function(r,o,a,l,c){s(o,a,c*(a-r),c*(l-o))},initNonuniformCatmullRom:function(r,o,a,l,c,u,d){let h=(o-r)/c-(a-r)/(c+u)+(a-o)/u,f=(a-o)/u-(l-o)/(u+d)+(l-a)/d;h*=u,f*=u,s(o,a,h,f)},calc:function(r){let o=r*r,a=o*r;return n+e*r+t*o+i*a}}}var Au=new P,Cu=new P,mc=new Xc,gc=new Xc,vc=new Xc,er=class extends Oo{constructor(e=[],t=!1,i="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=i,this.tension=s}getPoint(e,t=new P){let i=t,s=this.points,r=s.length,o=(r-(this.closed?0:1))*e,a=Math.floor(o),l=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:l===0&&a===r-1&&(a=r-2,l=1);let c,u;this.closed||a>0?c=s[(a-1)%r]:(Cu.subVectors(s[0],s[1]).add(s[0]),c=Cu);let d=s[a%r],h=s[(a+1)%r];if(this.closed||a+2<r?u=s[(a+2)%r]:(Au.subVectors(s[r-1],s[r-2]).add(s[r-1]),u=Au),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,m=Math.pow(c.distanceToSquared(d),f),v=Math.pow(d.distanceToSquared(h),f),g=Math.pow(h.distanceToSquared(u),f);v<1e-4&&(v=1),m<1e-4&&(m=v),g<1e-4&&(g=v),mc.initNonuniformCatmullRom(c.x,d.x,h.x,u.x,m,v,g),gc.initNonuniformCatmullRom(c.y,d.y,h.y,u.y,m,v,g),vc.initNonuniformCatmullRom(c.z,d.z,h.z,u.z,m,v,g)}else this.curveType==="catmullrom"&&(mc.initCatmullRom(c.x,d.x,h.x,u.x,this.tension),gc.initCatmullRom(c.y,d.y,h.y,u.y,this.tension),vc.initCatmullRom(c.z,d.z,h.z,u.z,this.tension));return i.set(mc.calc(l),gc.calc(l),vc.calc(l)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(new P().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};var tr=class n extends rt{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};let r=e/2,o=t/2,a=Math.floor(i),l=Math.floor(s),c=a+1,u=l+1,d=e/a,h=t/l,f=[],m=[],v=[],g=[];for(let p=0;p<u;p++){let y=p*h-o;for(let M=0;M<c;M++){let S=M*d-r;m.push(S,-y,0),v.push(0,0,1),g.push(M/a),g.push(1-p/l)}}for(let p=0;p<l;p++)for(let y=0;y<a;y++){let M=y+c*p,S=y+c*(p+1),T=y+1+c*(p+1),w=y+1+c*p;f.push(M,S,w),f.push(S,T,w)}this.setIndex(f),this.setAttribute("position",new Ft(m,3)),this.setAttribute("normal",new Ft(v,3)),this.setAttribute("uv",new Ft(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.widthSegments,e.heightSegments)}};function zn(n){let e={};for(let t in n){e[t]={};for(let i in n[t]){let s=n[t][i];if(Ru(s))s.isRenderTargetTexture?(Ae("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone();else if(Array.isArray(s))if(Ru(s[0])){let r=[];for(let o=0,a=s.length;o<a;o++)r[o]=s[o].clone();e[t][i]=r}else e[t][i]=s.slice();else e[t][i]=s}}return e}function Ht(n){let e={};for(let t=0;t<n.length;t++){let i=zn(n[t]);for(let s in i)e[s]=i[s]}return e}function Ru(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function og(n){let e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function qc(n){let e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Ve.workingColorSpace}var Ki={clone:zn,merge:Ht},ag=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,lg=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,lt=class extends Wi{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=ag,this.fragmentShader=lg,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=zn(e.uniforms),this.uniformsGroups=og(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}},ms=class extends lt{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var Bo=class extends Wi{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=id,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},zo=class extends Wi{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};var ir=class extends Xi{constructor(e){super(),this.isLineDashedMaterial=!0,this.type="LineDashedMaterial",this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(e)}copy(e){return super.copy(e),this.scale=e.scale,this.dashSize=e.dashSize,this.gapSize=e.gapSize,this}};function fo(n,e){return!n||n.constructor===e?n:typeof e.BYTES_PER_ELEMENT=="number"?new e(n):Array.prototype.slice.call(n)}var pn=class{constructor(e,t,i,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,s=t[i],r=t[i-1];i:{e:{let o;t:{n:if(!(e<s)){for(let a=i+2;;){if(s===void 0){if(e<r)break n;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===a)break;if(r=s,s=t[++i],e<s)break e}o=t.length;break t}if(!(e>=r)){let a=t[1];e<a&&(i=2,r=a);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(s=r,r=t[--i-1],e>=r)break e}o=i,i=0;break t}break i}for(;i<o;){let a=i+o>>>1;e<t[a]?o=a:i=a+1}if(s=t[i],r=t[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=e*s;for(let o=0;o!==s;++o)t[o]=i[r+o];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Go=class extends pn{constructor(e,t,i,s){super(e,t,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:_c,endingEnd:_c}}intervalChanged_(e,t,i){let s=this.parameterPositions,r=e-2,o=e+1,a=s[r],l=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case yc:r=e,a=2*t-i;break;case bc:r=s.length-2,a=t+s[r]-s[r+1];break;default:r=e,a=i}if(l===void 0)switch(this.getSettings_().endingEnd){case yc:o=e,l=2*i-t;break;case bc:o=1,l=i+s[1]-s[0];break;default:o=e-1,l=t}let c=(i-t)*.5,u=this.valueSize;this._weightPrev=c/(t-a),this._weightNext=c/(l-i),this._offsetPrev=r*u,this._offsetNext=o*u}interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,u=this._offsetPrev,d=this._offsetNext,h=this._weightPrev,f=this._weightNext,m=(i-t)/(s-t),v=m*m,g=v*m,p=-h*g+2*h*v-h*m,y=(1+h)*g+(-1.5-2*h)*v+(-.5+h)*m+1,M=(-1-f)*g+(1.5+f)*v+.5*m,S=f*g-f*v;for(let T=0;T!==a;++T)r[T]=p*o[u+T]+y*o[c+T]+M*o[l+T]+S*o[d+T];return r}},Vo=class extends pn{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,u=(i-t)/(s-t),d=1-u;for(let h=0;h!==a;++h)r[h]=o[c+h]*d+o[l+h]*u;return r}},Ho=class extends pn{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e){return this.copySampleValue_(e-1)}},Wo=class extends pn{interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,u=this.settings||this.DefaultSettings_,d=u.inTangents,h=u.outTangents;if(!d||!h){let v=(i-t)/(s-t),g=1-v;for(let p=0;p!==a;++p)r[p]=o[c+p]*g+o[l+p]*v;return r}let f=a*2,m=e-1;for(let v=0;v!==a;++v){let g=o[c+v],p=o[l+v],y=m*f+v*2,M=h[y],S=h[y+1],T=e*f+v*2,w=d[T],R=d[T+1],x=(i-t)/(s-t),A,D,C,N,k;for(let G=0;G<8;G++){A=x*x,D=A*x,C=1-x,N=C*C,k=N*C;let U=k*t+3*N*x*M+3*C*A*w+D*s-i;if(Math.abs(U)<1e-10)break;let B=3*N*(M-t)+6*C*x*(w-M)+3*A*(s-w);if(Math.abs(B)<1e-10)break;x=x-U/B,x=Math.max(0,Math.min(1,x))}r[v]=k*g+3*N*x*S+3*C*A*R+D*p}return r}},si=class{constructor(e,t,i,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=fo(t,this.TimeBufferType),this.values=fo(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:fo(e.times,Array),values:fo(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(i.interpolation=s)}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new Ho(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Vo(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Go(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Wo(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.settings=this.settings),t}setInterpolation(e){let t;switch(e){case Gs:t=this.InterpolantFactoryMethodDiscrete;break;case Co:t=this.InterpolantFactoryMethodLinear;break;case go:t=this.InterpolantFactoryMethodSmooth;break;case xc:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return Ae("KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Gs;case this.InterpolantFactoryMethodLinear:return Co;case this.InterpolantFactoryMethodSmooth:return go;case this.InterpolantFactoryMethodBezier:return xc}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]*=e}return this}trim(e,t){let i=this.times,s=i.length,r=0,o=s-1;for(;r!==s&&i[r]<e;)++r;for(;o!==-1&&i[o]>t;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=i.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(Re("KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,s=this.values,r=i.length;r===0&&(Re("KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){let l=i[a];if(typeof l=="number"&&isNaN(l)){Re("KeyframeTrack: Time is not a valid number.",this,a,l),e=!1;break}if(o!==null&&o>l){Re("KeyframeTrack: Out of order keys.",this,a,l,o),e=!1;break}o=l}if(s!==void 0&&Tm(s))for(let a=0,l=s.length;a!==l;++a){let c=s[a];if(isNaN(c)){Re("KeyframeTrack: Value is not a valid number.",this,a,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===go,r=e.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=e[a],u=e[a+1];if(c!==u&&(a!==1||c!==e[0]))if(s)l=!0;else{let d=a*i,h=d-i,f=d+i;for(let m=0;m!==i;++m){let v=t[d+m];if(v!==t[h+m]||v!==t[f+m]){l=!0;break}}}if(l){if(a!==o){e[o]=e[a];let d=a*i,h=o*i;for(let f=0;f!==i;++f)t[h+f]=t[d+f]}++o}}if(r>0){e[o]=e[r];for(let a=r*i,l=o*i,c=0;c!==i;++c)t[l+c]=t[a+c];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=this.constructor,s=new i(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};si.prototype.ValueTypeName="";si.prototype.TimeBufferType=Float32Array;si.prototype.ValueBufferType=Float32Array;si.prototype.DefaultInterpolation=Co;var mn=class extends si{constructor(e,t,i){super(e,t,i)}};mn.prototype.ValueTypeName="bool";mn.prototype.ValueBufferType=Array;mn.prototype.DefaultInterpolation=Gs;mn.prototype.InterpolantFactoryMethodLinear=void 0;mn.prototype.InterpolantFactoryMethodSmooth=void 0;var Xo=class extends si{constructor(e,t,i,s){super(e,t,i,s)}};Xo.prototype.ValueTypeName="color";var qo=class extends si{constructor(e,t,i,s){super(e,t,i,s)}};qo.prototype.ValueTypeName="number";var Yo=class extends pn{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(i-t)/(s-t),c=e*a;for(let u=c+a;c!==u;c+=4)ni.slerpFlat(r,0,o,c-a,o,c,l);return r}},nr=class extends si{constructor(e,t,i,s){super(e,t,i,s)}InterpolantFactoryMethodLinear(e){return new Yo(this.times,this.values,this.getValueSize(),e)}};nr.prototype.ValueTypeName="quaternion";nr.prototype.InterpolantFactoryMethodSmooth=void 0;var gn=class extends si{constructor(e,t,i){super(e,t,i)}};gn.prototype.ValueTypeName="string";gn.prototype.ValueBufferType=Array;gn.prototype.DefaultInterpolation=Gs;gn.prototype.InterpolantFactoryMethodLinear=void 0;gn.prototype.InterpolantFactoryMethodSmooth=void 0;var Zo=class extends si{constructor(e,t,i,s){super(e,t,i,s)}};Zo.prototype.ValueTypeName="vector";var Ko=class{constructor(e,t,i){let s=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this._abortController=null,this.itemStart=function(u){a++,r===!1&&s.onStart!==void 0&&s.onStart(u,o,a),r=!0},this.itemEnd=function(u){o++,s.onProgress!==void 0&&s.onProgress(u,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(u){s.onError!==void 0&&s.onError(u)},this.resolveURL=function(u){return l?l(u):u},this.setURLModifier=function(u){return l=u,this},this.addHandler=function(u,d){return c.push(u,d),this},this.removeHandler=function(u){let d=c.indexOf(u);return d!==-1&&c.splice(d,2),this},this.getHandler=function(u){for(let d=0,h=c.length;d<h;d+=2){let f=c[d],m=c[d+1];if(f.global&&(f.lastIndex=0),f.test(u))return m}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},md=new Ko,$o=class{constructor(e){this.manager=e!==void 0?e:md,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let i=this;return new Promise(function(s,r){i.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};$o.DEFAULT_MATERIAL_NAME="__DEFAULT";var po=new P,mo=new ni,Ci=new P,sr=class extends Zt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ft,this.projectionMatrix=new ft,this.projectionMatrixInverse=new ft,this.coordinateSystem=yi,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(po,mo,Ci),Ci.x===1&&Ci.y===1&&Ci.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(po,mo,Ci.set(1,1,1)).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorld.decompose(po,mo,Ci),Ci.x===1&&Ci.y===1&&Ci.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(po,mo,Ci.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},an=new P,Pu=new Ee,Lu=new Ee,Gt=class extends sr{constructor(e=50,t=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=us*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Bs*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return us*2*Math.atan(Math.tan(Bs*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){an.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(an.x,an.y).multiplyScalar(-e/an.z),an.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(an.x,an.y).multiplyScalar(-e/an.z)}getViewSize(e,t){return this.getViewBounds(e,Pu,Lu),t.subVectors(Lu,Pu)}setViewOffset(e,t,i,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Bs*.5*this.fov)/this.zoom,i=2*t,s=this.aspect*i,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,t-=o.offsetY*i/c,s*=o.width/l,i*=o.height/c}let a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}};var On=class extends sr{constructor(e=-1,t=1,i=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-e,o=i+e,a=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=u*this.view.offsetY,l=a-u*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}};var os=-90,as=1,jo=class extends Zt{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Gt(os,as,e,t);s.layers=this.layers,this.add(s);let r=new Gt(os,as,e,t);r.layers=this.layers,this.add(r);let o=new Gt(os,as,e,t);o.layers=this.layers,this.add(o);let a=new Gt(os,as,e,t);a.layers=this.layers,this.add(a);let l=new Gt(os,as,e,t);l.layers=this.layers,this.add(l);let c=new Gt(os,as,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[i,s,r,o,a,l]=t;for(let c of t)this.remove(c);if(e===yi)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Ws)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,u]=this.children,d=e.getRenderTarget(),h=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),m=e.xr.enabled;e.xr.enabled=!1;let v=i.texture.generateMipmaps;i.texture.generateMipmaps=!1;let g=!1;e.isWebGLRenderer===!0?g=e.state.buffers.depth.getReversed():g=e.reversedDepthBuffer,e.setRenderTarget(i,0,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(i,1,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(i,2,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(i,3,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(i,4,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),i.texture.generateMipmaps=v,e.setRenderTarget(i,5,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,u),e.setRenderTarget(d,h,f),e.xr.enabled=m,i.texture.needsPMREMUpdate=!0}},Jo=class extends Gt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}},rr=class{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(e){this._document=e,e.hidden!==void 0&&(this._pageVisibilityHandler=cg.bind(this),e.addEventListener("visibilitychange",this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener("visibilitychange",this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(e){return this._timescale=e,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(e){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(e!==void 0?e:performance.now())-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}};function cg(){this._document.hidden===!1&&this.reset()}var Yc="\\[\\]\\.:\\/",hg=new RegExp("["+Yc+"]","g"),Zc="[^"+Yc+"]",ug="[^"+Yc.replace("\\.","")+"]",dg=/((?:WC+[\/:])*)/.source.replace("WC",Zc),fg=/(WCOD+)?/.source.replace("WCOD",ug),pg=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Zc),mg=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Zc),gg=new RegExp("^"+dg+fg+pg+mg+"$"),vg=["material","materials","bones","map"],Tc=class{constructor(e,t,i){let s=i||ht.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(e,t)}setValue(e,t){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}},ht=class n{constructor(e,t,i){this.path=t,this.parsedPath=i||n.parseTrackName(t),this.node=n.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new n.Composite(e,t,i):new n(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(hg,"")}static parseTrackName(e){let t=gg.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);vg.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===t||a.uuid===t)return a;let l=i(a.children);if(l)return l}return null},s=i(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)e[t++]=i[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=n.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){Ae("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=t.objectIndex;switch(i){case"materials":if(!e.material){Re("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){Re("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){Re("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let u=0;u<e.length;u++)if(e[u].name===c){c=u;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){Re("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){Re("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){Re("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(c!==void 0){if(e[c]===void 0){Re("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let o=e[s];if(o===void 0){let c=t.nodeName;Re("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){Re("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){Re("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ht.Composite=Tc;ht.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ht.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ht.prototype.GetterByBindingType=[ht.prototype._getValue_direct,ht.prototype._getValue_array,ht.prototype._getValue_arrayElement,ht.prototype._getValue_toArray];ht.prototype.SetterByBindingTypeAndVersioning=[[ht.prototype._setValue_direct,ht.prototype._setValue_direct_setNeedsUpdate,ht.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ht.prototype._setValue_array,ht.prototype._setValue_array_setNeedsUpdate,ht.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ht.prototype._setValue_arrayElement,ht.prototype._setValue_arrayElement_setNeedsUpdate,ht.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ht.prototype._setValue_fromArray,ht.prototype._setValue_fromArray_setNeedsUpdate,ht.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var xb=new Float32Array(1);var ri=class{constructor(e=1,t=0,i=0){this.radius=e,this.phi=t,this.theta=i}set(e,t,i){return this.radius=e,this.phi=t,this.theta=i,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=Be(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,i){return this.radius=Math.sqrt(e*e+t*t+i*i),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,i),this.phi=Math.acos(Be(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};var eh=class eh{constructor(e,t,i,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,i,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let i=0;i<4;i++)this.elements[i]=e[i+t];return this}set(e,t,i,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=i,r[3]=s,this}};eh.prototype.isMatrix2=!0;var Ec=eh;var or=class extends bi{constructor(e,t=null){super(),this.object=e,this.domElement=t,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(e){if(e===void 0){Ae("Controls: connect() now requires an element.");return}this.domElement!==null&&this.disconnect(),this.domElement=e}disconnect(){}dispose(){}update(){}};function Kc(n,e,t,i){let s=xg(i);switch(t){case kc:return n*e;case Oc:return n*e/s.components*s.byteLength;case aa:return n*e/s.components*s.byteLength;case Mn:return n*e*2/s.components*s.byteLength;case la:return n*e*2/s.components*s.byteLength;case Uc:return n*e*3/s.components*s.byteLength;case pi:return n*e*4/s.components*s.byteLength;case ca:return n*e*4/s.components*s.byteLength;case gr:case vr:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case xr:case _r:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case ua:case fa:return Math.max(n,16)*Math.max(e,8)/4;case ha:case da:return Math.max(n,8)*Math.max(e,8)/2;case pa:case ma:case va:case xa:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case ga:case yr:case _a:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case ya:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case ba:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case Sa:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case Ma:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case wa:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case Ta:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case Ea:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case Aa:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case Ca:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case Ra:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case Pa:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case La:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case Ia:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case Da:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case Na:case Fa:case ka:return Math.ceil(n/4)*Math.ceil(e/4)*16;case Ua:case Oa:return Math.ceil(n/4)*Math.ceil(e/4)*8;case br:case Ba:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function xg(n){switch(n){case ai:case Ic:return{byteLength:1,components:1};case vs:case Dc:case Vt:return{byteLength:2,components:1};case ra:case oa:return{byteLength:2,components:4};case Mi:case sa:case wi:return{byteLength:4,components:1};case Nc:case Fc:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:ea}}));typeof window<"u"&&(window.__THREE__?Ae("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=ea);/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function Od(){let n=null,e=!1,t=null,i=null;function s(r,o){t(r,o),i=n.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&n!==null&&(i=n.requestAnimationFrame(s),e=!0)},stop:function(){n!==null&&n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){n=r}}}function _g(n){let e=new WeakMap;function t(a,l){let c=a.array,u=a.usage,d=c.byteLength,h=n.createBuffer();n.bindBuffer(l,h),n.bufferData(l,c,u),a.onUploadCallback();let f;if(c instanceof Float32Array)f=n.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)f=n.HALF_FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?f=n.HALF_FLOAT:f=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=n.SHORT;else if(c instanceof Uint32Array)f=n.UNSIGNED_INT;else if(c instanceof Int32Array)f=n.INT;else if(c instanceof Int8Array)f=n.BYTE;else if(c instanceof Uint8Array)f=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:h,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:d}}function i(a,l,c){let u=l.array,d=l.updateRanges;if(n.bindBuffer(c,a),d.length===0)n.bufferSubData(c,0,u);else{d.sort((f,m)=>f.start-m.start);let h=0;for(let f=1;f<d.length;f++){let m=d[h],v=d[f];v.start<=m.start+m.count+1?m.count=Math.max(m.count,v.start+v.count-m.start):(++h,d[h]=v)}d.length=h+1;for(let f=0,m=d.length;f<m;f++){let v=d[f];n.bufferSubData(c,v.start*u.BYTES_PER_ELEMENT,u,v.start,v.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=e.get(a);l&&(n.deleteBuffer(l.buffer),e.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let u=e.get(a);(!u||u.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=e.get(a);if(c===void 0)e.set(a,t(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,a,l),c.version=a.version}}return{get:s,remove:r,update:o}}var yg=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,bg=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Sg=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Mg=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,wg=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Tg=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Eg=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Ag=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Cg=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,Rg=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Pg=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Lg=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Ig=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Dg=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Ng=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Fg=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,kg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Ug=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Og=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Bg=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,zg=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Gg=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Vg=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,Hg=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Wg=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Xg=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,qg=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Yg=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Zg=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Kg=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,$g="gl_FragColor = linearToOutputTexel( gl_FragColor );",jg=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Jg=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,Qg=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,e0=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,t0=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,i0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,n0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,s0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,r0=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,o0=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,a0=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,l0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,c0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,h0=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,u0=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,d0=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,f0=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,p0=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,m0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,g0=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,v0=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,x0=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
		vec3 iridescenceFresnelDielectric;
		vec3 iridescenceFresnelMetallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
vec3 BRDF_GGX_Multiscatter( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 singleScatter = BRDF_GGX( lightDir, viewDir, normal, material );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 dfgV = texture2D( dfgLUT, vec2( material.roughness, dotNV ) ).rg;
	vec2 dfgL = texture2D( dfgLUT, vec2( material.roughness, dotNL ) ).rg;
	vec3 FssEss_V = material.specularColorBlended * dfgV.x + material.specularF90 * dfgV.y;
	vec3 FssEss_L = material.specularColorBlended * dfgL.x + material.specularF90 * dfgL.y;
	float Ess_V = dfgV.x + dfgV.y;
	float Ess_L = dfgL.x + dfgL.y;
	float Ems_V = 1.0 - Ess_V;
	float Ems_L = 1.0 - Ess_L;
	vec3 Favg = material.specularColorBlended + ( 1.0 - material.specularColorBlended ) * 0.047619;
	vec3 Fms = FssEss_V * FssEss_L * Favg / ( 1.0 - Ems_V * Ems_L * Favg + EPSILON );
	float compensationFactor = Ems_V * Ems_L;
	vec3 multiScatter = Fms * compensationFactor;
	return singleScatter + multiScatter;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX_Multiscatter( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnelDielectric, material.roughness, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceFresnelMetallic, material.roughness, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( geometryNormal, geometryViewDir, material.diffuseColor, material.specularF90, material.roughness, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,_0=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( material.iridescenceFresnelDielectric, material.iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#ifdef USE_LIGHT_PROBES_GRID
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = inverseTransformDirection( geometryNormal, viewMatrix );
		irradiance += getLightProbeGridIrradiance( probeWorldPos, probeWorldNormal );
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,y0=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,b0=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,S0=`#ifdef USE_LIGHT_PROBES_GRID
uniform highp sampler3D probesSH;
uniform vec3 probesMin;
uniform vec3 probesMax;
uniform vec3 probesResolution;
vec3 getLightProbeGridIrradiance( vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 resMinusOne = res - 1.0;
	vec3 probeSpacing = gridRange / resMinusOne;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.0, 1.0 );
	uvw = uvw * resMinusOne / res + 0.5 / res;
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,M0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,w0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,T0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,E0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,A0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,C0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,R0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,P0=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,L0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,I0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,D0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,N0=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,F0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,k0=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,U0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,O0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,B0=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,z0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,G0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,V0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,H0=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,W0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,X0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,q0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Y0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Z0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,K0=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,$0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,j0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,J0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Q0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,ev=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,tv=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,iv=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float radius = shadowRadius * texelSize.x;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float dp = ( shadowCameraNear * ( shadowCameraFar - viewSpaceZ ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp -= shadowBias;
			#else
				float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp += shadowBias;
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			vec2 sample0 = vogelDiskSample( 0, 5, phi );
			vec2 sample1 = vogelDiskSample( 1, 5, phi );
			vec2 sample2 = vogelDiskSample( 2, 5, phi );
			vec2 sample3 = vogelDiskSample( 3, 5, phi );
			vec2 sample4 = vogelDiskSample( 4, 5, phi );
			shadow = (
				texture( shadowMap, vec4( bd3D + ( tangent * sample0.x + bitangent * sample0.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample1.x + bitangent * sample1.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample2.x + bitangent * sample2.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample3.x + bitangent * sample3.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample4.x + bitangent * sample4.y ) * texelSize, dp ) )
			) * 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,nv=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,sv=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,rv=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,ov=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,av=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,lv=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,cv=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,hv=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,uv=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,dv=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,fv=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,pv=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,mv=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,gv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,vv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,xv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,_v=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,yv=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,bv=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Sv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Mv=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,wv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Tv=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ev=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Av=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Cv=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Rv=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,Pv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Lv=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Iv=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Dv=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Nv=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Fv=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,kv=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Uv=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ov=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Bv=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,zv=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Gv=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Vv=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Hv=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Wv=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Xv=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,qv=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Yv=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Zv=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Kv=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,$v=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,jv=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Jv=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Qv=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,ze={alphahash_fragment:yg,alphahash_pars_fragment:bg,alphamap_fragment:Sg,alphamap_pars_fragment:Mg,alphatest_fragment:wg,alphatest_pars_fragment:Tg,aomap_fragment:Eg,aomap_pars_fragment:Ag,batching_pars_vertex:Cg,batching_vertex:Rg,begin_vertex:Pg,beginnormal_vertex:Lg,bsdfs:Ig,iridescence_fragment:Dg,bumpmap_pars_fragment:Ng,clipping_planes_fragment:Fg,clipping_planes_pars_fragment:kg,clipping_planes_pars_vertex:Ug,clipping_planes_vertex:Og,color_fragment:Bg,color_pars_fragment:zg,color_pars_vertex:Gg,color_vertex:Vg,common:Hg,cube_uv_reflection_fragment:Wg,defaultnormal_vertex:Xg,displacementmap_pars_vertex:qg,displacementmap_vertex:Yg,emissivemap_fragment:Zg,emissivemap_pars_fragment:Kg,colorspace_fragment:$g,colorspace_pars_fragment:jg,envmap_fragment:Jg,envmap_common_pars_fragment:Qg,envmap_pars_fragment:e0,envmap_pars_vertex:t0,envmap_physical_pars_fragment:d0,envmap_vertex:i0,fog_vertex:n0,fog_pars_vertex:s0,fog_fragment:r0,fog_pars_fragment:o0,gradientmap_pars_fragment:a0,lightmap_pars_fragment:l0,lights_lambert_fragment:c0,lights_lambert_pars_fragment:h0,lights_pars_begin:u0,lights_toon_fragment:f0,lights_toon_pars_fragment:p0,lights_phong_fragment:m0,lights_phong_pars_fragment:g0,lights_physical_fragment:v0,lights_physical_pars_fragment:x0,lights_fragment_begin:_0,lights_fragment_maps:y0,lights_fragment_end:b0,lightprobes_pars_fragment:S0,logdepthbuf_fragment:M0,logdepthbuf_pars_fragment:w0,logdepthbuf_pars_vertex:T0,logdepthbuf_vertex:E0,map_fragment:A0,map_pars_fragment:C0,map_particle_fragment:R0,map_particle_pars_fragment:P0,metalnessmap_fragment:L0,metalnessmap_pars_fragment:I0,morphinstance_vertex:D0,morphcolor_vertex:N0,morphnormal_vertex:F0,morphtarget_pars_vertex:k0,morphtarget_vertex:U0,normal_fragment_begin:O0,normal_fragment_maps:B0,normal_pars_fragment:z0,normal_pars_vertex:G0,normal_vertex:V0,normalmap_pars_fragment:H0,clearcoat_normal_fragment_begin:W0,clearcoat_normal_fragment_maps:X0,clearcoat_pars_fragment:q0,iridescence_pars_fragment:Y0,opaque_fragment:Z0,packing:K0,premultiplied_alpha_fragment:$0,project_vertex:j0,dithering_fragment:J0,dithering_pars_fragment:Q0,roughnessmap_fragment:ev,roughnessmap_pars_fragment:tv,shadowmap_pars_fragment:iv,shadowmap_pars_vertex:nv,shadowmap_vertex:sv,shadowmask_pars_fragment:rv,skinbase_vertex:ov,skinning_pars_vertex:av,skinning_vertex:lv,skinnormal_vertex:cv,specularmap_fragment:hv,specularmap_pars_fragment:uv,tonemapping_fragment:dv,tonemapping_pars_fragment:fv,transmission_fragment:pv,transmission_pars_fragment:mv,uv_pars_fragment:gv,uv_pars_vertex:vv,uv_vertex:xv,worldpos_vertex:_v,background_vert:yv,background_frag:bv,backgroundCube_vert:Sv,backgroundCube_frag:Mv,cube_vert:wv,cube_frag:Tv,depth_vert:Ev,depth_frag:Av,distance_vert:Cv,distance_frag:Rv,equirect_vert:Pv,equirect_frag:Lv,linedashed_vert:Iv,linedashed_frag:Dv,meshbasic_vert:Nv,meshbasic_frag:Fv,meshlambert_vert:kv,meshlambert_frag:Uv,meshmatcap_vert:Ov,meshmatcap_frag:Bv,meshnormal_vert:zv,meshnormal_frag:Gv,meshphong_vert:Vv,meshphong_frag:Hv,meshphysical_vert:Wv,meshphysical_frag:Xv,meshtoon_vert:qv,meshtoon_frag:Yv,points_vert:Zv,points_frag:Kv,shadow_vert:$v,shadow_frag:jv,sprite_vert:Jv,sprite_frag:Qv},he={common:{diffuse:{value:new _e(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ie},alphaMap:{value:null},alphaMapTransform:{value:new Ie},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ie}},envmap:{envMap:{value:null},envMapRotation:{value:new Ie},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ie}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ie}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ie},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ie},normalScale:{value:new Ee(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ie},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ie}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ie}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ie}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new _e(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new P},probesMax:{value:new P},probesResolution:{value:new P}},points:{diffuse:{value:new _e(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ie},alphaTest:{value:0},uvTransform:{value:new Ie}},sprite:{diffuse:{value:new _e(16777215)},opacity:{value:1},center:{value:new Ee(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ie},alphaMap:{value:null},alphaMapTransform:{value:new Ie},alphaTest:{value:0}}},Di={basic:{uniforms:Ht([he.common,he.specularmap,he.envmap,he.aomap,he.lightmap,he.fog]),vertexShader:ze.meshbasic_vert,fragmentShader:ze.meshbasic_frag},lambert:{uniforms:Ht([he.common,he.specularmap,he.envmap,he.aomap,he.lightmap,he.emissivemap,he.bumpmap,he.normalmap,he.displacementmap,he.fog,he.lights,{emissive:{value:new _e(0)},envMapIntensity:{value:1}}]),vertexShader:ze.meshlambert_vert,fragmentShader:ze.meshlambert_frag},phong:{uniforms:Ht([he.common,he.specularmap,he.envmap,he.aomap,he.lightmap,he.emissivemap,he.bumpmap,he.normalmap,he.displacementmap,he.fog,he.lights,{emissive:{value:new _e(0)},specular:{value:new _e(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:ze.meshphong_vert,fragmentShader:ze.meshphong_frag},standard:{uniforms:Ht([he.common,he.envmap,he.aomap,he.lightmap,he.emissivemap,he.bumpmap,he.normalmap,he.displacementmap,he.roughnessmap,he.metalnessmap,he.fog,he.lights,{emissive:{value:new _e(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ze.meshphysical_vert,fragmentShader:ze.meshphysical_frag},toon:{uniforms:Ht([he.common,he.aomap,he.lightmap,he.emissivemap,he.bumpmap,he.normalmap,he.displacementmap,he.gradientmap,he.fog,he.lights,{emissive:{value:new _e(0)}}]),vertexShader:ze.meshtoon_vert,fragmentShader:ze.meshtoon_frag},matcap:{uniforms:Ht([he.common,he.bumpmap,he.normalmap,he.displacementmap,he.fog,{matcap:{value:null}}]),vertexShader:ze.meshmatcap_vert,fragmentShader:ze.meshmatcap_frag},points:{uniforms:Ht([he.points,he.fog]),vertexShader:ze.points_vert,fragmentShader:ze.points_frag},dashed:{uniforms:Ht([he.common,he.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ze.linedashed_vert,fragmentShader:ze.linedashed_frag},depth:{uniforms:Ht([he.common,he.displacementmap]),vertexShader:ze.depth_vert,fragmentShader:ze.depth_frag},normal:{uniforms:Ht([he.common,he.bumpmap,he.normalmap,he.displacementmap,{opacity:{value:1}}]),vertexShader:ze.meshnormal_vert,fragmentShader:ze.meshnormal_frag},sprite:{uniforms:Ht([he.sprite,he.fog]),vertexShader:ze.sprite_vert,fragmentShader:ze.sprite_frag},background:{uniforms:{uvTransform:{value:new Ie},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ze.background_vert,fragmentShader:ze.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ie}},vertexShader:ze.backgroundCube_vert,fragmentShader:ze.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ze.cube_vert,fragmentShader:ze.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ze.equirect_vert,fragmentShader:ze.equirect_frag},distance:{uniforms:Ht([he.common,he.displacementmap,{referencePosition:{value:new P},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ze.distance_vert,fragmentShader:ze.distance_frag},shadow:{uniforms:Ht([he.lights,he.fog,{color:{value:new _e(0)},opacity:{value:1}}]),vertexShader:ze.shadow_vert,fragmentShader:ze.shadow_frag}};Di.physical={uniforms:Ht([Di.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ie},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ie},clearcoatNormalScale:{value:new Ee(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ie},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ie},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ie},sheen:{value:0},sheenColor:{value:new _e(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ie},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ie},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ie},transmissionSamplerSize:{value:new Ee},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ie},attenuationDistance:{value:0},attenuationColor:{value:new _e(0)},specularColor:{value:new _e(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ie},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ie},anisotropyVector:{value:new Ee},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ie}}]),vertexShader:ze.meshphysical_vert,fragmentShader:ze.meshphysical_frag};var Va={r:0,b:0,g:0},ex=new ft,Bd=new Ie;Bd.set(-1,0,0,0,1,0,0,0,1);function tx(n,e,t,i,s,r){let o=new _e(0),a=s===!0?0:1,l,c,u=null,d=0,h=null;function f(y){let M=y.isScene===!0?y.background:null;if(M&&M.isTexture){let S=y.backgroundBlurriness>0;M=e.get(M,S)}return M}function m(y){let M=!1,S=f(y);S===null?g(o,a):S&&S.isColor&&(g(S,1),M=!0);let T=n.xr.getEnvironmentBlendMode();T==="additive"?t.buffers.color.setClear(0,0,0,1,r):T==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(n.autoClear||M)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function v(y,M){let S=f(M);S&&(S.isCubeTexture||S.mapping===pr)?(c===void 0&&(c=new Kt(new ps(1,1,1),new lt({name:"BackgroundCubeMaterial",uniforms:zn(Di.backgroundCube.uniforms),vertexShader:Di.backgroundCube.vertexShader,fragmentShader:Di.backgroundCube.fragmentShader,side:Xt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(T,w,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=S,c.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(ex.makeRotationFromEuler(M.backgroundRotation)).transpose(),S.isCubeTexture&&S.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Bd),c.material.toneMapped=Ve.getTransfer(S.colorSpace)!==$e,(u!==S||d!==S.version||h!==n.toneMapping)&&(c.material.needsUpdate=!0,u=S,d=S.version,h=n.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null)):S&&S.isTexture&&(l===void 0&&(l=new Kt(new tr(2,2),new lt({name:"BackgroundMaterial",uniforms:zn(Di.background.uniforms),vertexShader:Di.background.vertexShader,fragmentShader:Di.background.fragmentShader,side:Hi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=S,l.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,l.material.toneMapped=Ve.getTransfer(S.colorSpace)!==$e,S.matrixAutoUpdate===!0&&S.updateMatrix(),l.material.uniforms.uvTransform.value.copy(S.matrix),(u!==S||d!==S.version||h!==n.toneMapping)&&(l.material.needsUpdate=!0,u=S,d=S.version,h=n.toneMapping),l.layers.enableAll(),y.unshift(l,l.geometry,l.material,0,0,null))}function g(y,M){y.getRGB(Va,qc(n)),t.buffers.color.setClear(Va.r,Va.g,Va.b,M,r)}function p(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return o},setClearColor:function(y,M=1){o.set(y),a=M,g(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(y){a=y,g(o,a)},render:m,addToRenderList:v,dispose:p}}function ix(n,e){let t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=h(null),r=s,o=!1;function a(C,N,k,G,L){let U=!1,B=d(C,G,k,N);r!==B&&(r=B,c(r.object)),U=f(C,G,k,L),U&&m(C,G,k,L),L!==null&&e.update(L,n.ELEMENT_ARRAY_BUFFER),(U||o)&&(o=!1,S(C,N,k,G),L!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(L).buffer))}function l(){return n.createVertexArray()}function c(C){return n.bindVertexArray(C)}function u(C){return n.deleteVertexArray(C)}function d(C,N,k,G){let L=G.wireframe===!0,U=i[N.id];U===void 0&&(U={},i[N.id]=U);let B=C.isInstancedMesh===!0?C.id:0,Y=U[B];Y===void 0&&(Y={},U[B]=Y);let j=Y[k.id];j===void 0&&(j={},Y[k.id]=j);let le=j[L];return le===void 0&&(le=h(l()),j[L]=le),le}function h(C){let N=[],k=[],G=[];for(let L=0;L<t;L++)N[L]=0,k[L]=0,G[L]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:N,enabledAttributes:k,attributeDivisors:G,object:C,attributes:{},index:null}}function f(C,N,k,G){let L=r.attributes,U=N.attributes,B=0,Y=k.getAttributes();for(let j in Y)if(Y[j].location>=0){let ye=L[j],Se=U[j];if(Se===void 0&&(j==="instanceMatrix"&&C.instanceMatrix&&(Se=C.instanceMatrix),j==="instanceColor"&&C.instanceColor&&(Se=C.instanceColor)),ye===void 0||ye.attribute!==Se||Se&&ye.data!==Se.data)return!0;B++}return r.attributesNum!==B||r.index!==G}function m(C,N,k,G){let L={},U=N.attributes,B=0,Y=k.getAttributes();for(let j in Y)if(Y[j].location>=0){let ye=U[j];ye===void 0&&(j==="instanceMatrix"&&C.instanceMatrix&&(ye=C.instanceMatrix),j==="instanceColor"&&C.instanceColor&&(ye=C.instanceColor));let Se={};Se.attribute=ye,ye&&ye.data&&(Se.data=ye.data),L[j]=Se,B++}r.attributes=L,r.attributesNum=B,r.index=G}function v(){let C=r.newAttributes;for(let N=0,k=C.length;N<k;N++)C[N]=0}function g(C){p(C,0)}function p(C,N){let k=r.newAttributes,G=r.enabledAttributes,L=r.attributeDivisors;k[C]=1,G[C]===0&&(n.enableVertexAttribArray(C),G[C]=1),L[C]!==N&&(n.vertexAttribDivisor(C,N),L[C]=N)}function y(){let C=r.newAttributes,N=r.enabledAttributes;for(let k=0,G=N.length;k<G;k++)N[k]!==C[k]&&(n.disableVertexAttribArray(k),N[k]=0)}function M(C,N,k,G,L,U,B){B===!0?n.vertexAttribIPointer(C,N,k,L,U):n.vertexAttribPointer(C,N,k,G,L,U)}function S(C,N,k,G){v();let L=G.attributes,U=k.getAttributes(),B=N.defaultAttributeValues;for(let Y in U){let j=U[Y];if(j.location>=0){let le=L[Y];if(le===void 0&&(Y==="instanceMatrix"&&C.instanceMatrix&&(le=C.instanceMatrix),Y==="instanceColor"&&C.instanceColor&&(le=C.instanceColor)),le!==void 0){let ye=le.normalized,Se=le.itemSize,Xe=e.get(le);if(Xe===void 0)continue;let Je=Xe.buffer,Ue=Xe.type,$=Xe.bytesPerElement,fe=Ue===n.INT||Ue===n.UNSIGNED_INT||le.gpuType===sa;if(le.isInterleavedBufferAttribute){let se=le.data,Ce=se.stride,De=le.offset;if(se.isInstancedInterleavedBuffer){for(let Pe=0;Pe<j.locationSize;Pe++)p(j.location+Pe,se.meshPerAttribute);C.isInstancedMesh!==!0&&G._maxInstanceCount===void 0&&(G._maxInstanceCount=se.meshPerAttribute*se.count)}else for(let Pe=0;Pe<j.locationSize;Pe++)g(j.location+Pe);n.bindBuffer(n.ARRAY_BUFFER,Je);for(let Pe=0;Pe<j.locationSize;Pe++)M(j.location+Pe,Se/j.locationSize,Ue,ye,Ce*$,(De+Se/j.locationSize*Pe)*$,fe)}else{if(le.isInstancedBufferAttribute){for(let se=0;se<j.locationSize;se++)p(j.location+se,le.meshPerAttribute);C.isInstancedMesh!==!0&&G._maxInstanceCount===void 0&&(G._maxInstanceCount=le.meshPerAttribute*le.count)}else for(let se=0;se<j.locationSize;se++)g(j.location+se);n.bindBuffer(n.ARRAY_BUFFER,Je);for(let se=0;se<j.locationSize;se++)M(j.location+se,Se/j.locationSize,Ue,ye,Se*$,Se/j.locationSize*se*$,fe)}}else if(B!==void 0){let ye=B[Y];if(ye!==void 0)switch(ye.length){case 2:n.vertexAttrib2fv(j.location,ye);break;case 3:n.vertexAttrib3fv(j.location,ye);break;case 4:n.vertexAttrib4fv(j.location,ye);break;default:n.vertexAttrib1fv(j.location,ye)}}}}y()}function T(){A();for(let C in i){let N=i[C];for(let k in N){let G=N[k];for(let L in G){let U=G[L];for(let B in U)u(U[B].object),delete U[B];delete G[L]}}delete i[C]}}function w(C){if(i[C.id]===void 0)return;let N=i[C.id];for(let k in N){let G=N[k];for(let L in G){let U=G[L];for(let B in U)u(U[B].object),delete U[B];delete G[L]}}delete i[C.id]}function R(C){for(let N in i){let k=i[N];for(let G in k){let L=k[G];if(L[C.id]===void 0)continue;let U=L[C.id];for(let B in U)u(U[B].object),delete U[B];delete L[C.id]}}}function x(C){for(let N in i){let k=i[N],G=C.isInstancedMesh===!0?C.id:0,L=k[G];if(L!==void 0){for(let U in L){let B=L[U];for(let Y in B)u(B[Y].object),delete B[Y];delete L[U]}delete k[G],Object.keys(k).length===0&&delete i[N]}}}function A(){D(),o=!0,r!==s&&(r=s,c(r.object))}function D(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:A,resetDefaultState:D,dispose:T,releaseStatesOfGeometry:w,releaseStatesOfObject:x,releaseStatesOfProgram:R,initAttributes:v,enableAttribute:g,disableUnusedAttributes:y}}function nx(n,e,t){let i;function s(l){i=l}function r(l,c){n.drawArrays(i,l,c),t.update(c,i,1)}function o(l,c,u){u!==0&&(n.drawArraysInstanced(i,l,c,u),t.update(c,i,u))}function a(l,c,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,u);let h=0;for(let f=0;f<u;f++)h+=c[f];t.update(h,i,1)}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function sx(n,e,t,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let R=e.get("EXT_texture_filter_anisotropic");s=n.getParameter(R.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(R){return!(R!==pi&&i.convert(R)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(R){let x=R===Vt&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(R!==ai&&i.convert(R)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&R!==wi&&!x)}function l(R){if(R==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";R="mediump"}return R==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",u=l(c);u!==c&&(Ae("WebGLRenderer:",c,"not supported, using",u,"instead."),c=u);let d=t.logarithmicDepthBuffer===!0,h=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control");t.reversedDepthBuffer===!0&&h===!1&&Ae("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.");let f=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),m=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=n.getParameter(n.MAX_TEXTURE_SIZE),g=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),p=n.getParameter(n.MAX_VERTEX_ATTRIBS),y=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),M=n.getParameter(n.MAX_VARYING_VECTORS),S=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),T=n.getParameter(n.MAX_SAMPLES),w=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:h,maxTextures:f,maxVertexTextures:m,maxTextureSize:v,maxCubemapSize:g,maxAttributes:p,maxVertexUniforms:y,maxVaryings:M,maxFragmentUniforms:S,maxSamples:T,samples:w}}function rx(n){let e=this,t=null,i=0,s=!1,r=!1,o=new ui,a=new Ie,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,h){let f=d.length!==0||h||i!==0||s;return s=h,i=d.length,f},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,h){t=u(d,h,0)},this.setState=function(d,h,f){let m=d.clippingPlanes,v=d.clipIntersection,g=d.clipShadows,p=n.get(d);if(!s||m===null||m.length===0||r&&!g)r?u(null):c();else{let y=r?0:i,M=y*4,S=p.clippingState||null;l.value=S,S=u(m,h,M,f);for(let T=0;T!==M;++T)S[T]=t[T];p.clippingState=S,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function u(d,h,f,m){let v=d!==null?d.length:0,g=null;if(v!==0){if(g=l.value,m!==!0||g===null){let p=f+v*4,y=h.matrixWorldInverse;a.getNormalMatrix(y),(g===null||g.length<p)&&(g=new Float32Array(p));for(let M=0,S=f;M!==v;++M,S+=4)o.copy(d[M]).applyMatrix4(y,a),o.normal.toArray(g,S),g[S+3]=o.constant}l.value=g,l.needsUpdate=!0}return e.numPlanes=v,e.numIntersection=0,g}}var wn=4,gd=[.125,.215,.35,.446,.526,.582],Gn=20,ox=256,Sr=new On,vd=new _e,th=null,ih=0,nh=0,sh=!1,ax=new P,Wa=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._sigmas=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,i=.1,s=100,r={}){let{size:o=256,position:a=ax}=r;th=this._renderer.getRenderTarget(),ih=this._renderer.getActiveCubeFace(),nh=this._renderer.getActiveMipmapLevel(),sh=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(o);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(e,i,s,l,a),t>0&&this._blur(l,0,0,t),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=yd(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=_d(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(th,ih,nh),this._renderer.xr.enabled=sh,e.scissorTest=!1,ys(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===yn||e.mapping===Bn?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),th=this._renderer.getRenderTarget(),ih=this._renderer.getActiveCubeFace(),nh=this._renderer.getActiveMipmapLevel(),sh=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let i=t||this._allocateTargets();return this._textureToCubeUV(e,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,i={magFilter:kt,minFilter:kt,generateMipmaps:!1,type:Vt,format:pi,colorSpace:Vs,depthBuffer:!1},s=xd(e,t,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=xd(e,t,i);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods,sigmas:this._sigmas}=lx(r)),this._blurMaterial=hx(r,e,t),this._ggxMaterial=cx(r,e,t)}return s}_compileMaterial(e){let t=new Kt(new rt,e);this._renderer.compile(t,Sr)}_sceneToCubeUV(e,t,i,s,r){let l=new Gt(90,1,t,i),c=[1,-1,1,1,1,1],u=[1,1,1,-1,-1,-1],d=this._renderer,h=d.autoClear,f=d.toneMapping;d.getClearColor(vd),d.toneMapping=oi,d.autoClear=!1,d.state.buffers.depth.getReversed()&&(d.setRenderTarget(s),d.clearDepth(),d.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new Kt(new ps,new kn({name:"PMREM.Background",side:Xt,depthWrite:!1,depthTest:!1})));let v=this._backgroundBox,g=v.material,p=!1,y=e.background;y?y.isColor&&(g.color.copy(y),e.background=null,p=!0):(g.color.copy(vd),p=!0);for(let M=0;M<6;M++){let S=M%3;S===0?(l.up.set(0,c[M],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+u[M],r.y,r.z)):S===1?(l.up.set(0,0,c[M]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+u[M],r.z)):(l.up.set(0,c[M],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+u[M]));let T=this._cubeSize;ys(s,S*T,M>2?T:0,T,T),d.setRenderTarget(s),p&&d.render(v,l),d.render(e,l)}d.toneMapping=f,d.autoClear=h,e.background=y}_textureToCubeUV(e,t){let i=this._renderer,s=e.mapping===yn||e.mapping===Bn;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=yd()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=_d());let r=s?this._cubemapMaterial:this._equirectMaterial,o=this._lodMeshes[0];o.material=r;let a=r.uniforms;a.envMap.value=e;let l=this._cubeSize;ys(t,0,0,3*l,2*l),i.setRenderTarget(t),i.render(o,Sr)}_applyPMREM(e){let t=this._renderer,i=t.autoClear;t.autoClear=!1;let s=this._lodMeshes.length;for(let r=1;r<s;r++)this._applyGGXFilter(e,r-1,r);t.autoClear=i}_applyGGXFilter(e,t,i){let s=this._renderer,r=this._pingPongRenderTarget,o=this._ggxMaterial,a=this._lodMeshes[i];a.material=o;let l=o.uniforms,c=i/(this._lodMeshes.length-1),u=t/(this._lodMeshes.length-1),d=Math.sqrt(c*c-u*u),h=0+c*1.25,f=d*h,{_lodMax:m}=this,v=this._sizeLods[i],g=3*v*(i>m-wn?i-m+wn:0),p=4*(this._cubeSize-v);l.envMap.value=e.texture,l.roughness.value=f,l.mipInt.value=m-t,ys(r,g,p,3*v,2*v),s.setRenderTarget(r),s.render(a,Sr),l.envMap.value=r.texture,l.roughness.value=0,l.mipInt.value=m-i,ys(e,g,p,3*v,2*v),s.setRenderTarget(e),s.render(a,Sr)}_blur(e,t,i,s,r){let o=this._pingPongRenderTarget;this._halfBlur(e,o,t,i,s,"latitudinal",r),this._halfBlur(o,e,i,i,s,"longitudinal",r)}_halfBlur(e,t,i,s,r,o,a){let l=this._renderer,c=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&Re("blur direction must be either latitudinal or longitudinal!");let u=3,d=this._lodMeshes[s];d.material=c;let h=c.uniforms,f=this._sizeLods[i]-1,m=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*Gn-1),v=r/m,g=isFinite(r)?1+Math.floor(u*v):Gn;g>Gn&&Ae(`sigmaRadians, ${r}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${Gn}`);let p=[],y=0;for(let R=0;R<Gn;++R){let x=R/v,A=Math.exp(-x*x/2);p.push(A),R===0?y+=A:R<g&&(y+=2*A)}for(let R=0;R<p.length;R++)p[R]=p[R]/y;h.envMap.value=e.texture,h.samples.value=g,h.weights.value=p,h.latitudinal.value=o==="latitudinal",a&&(h.poleAxis.value=a);let{_lodMax:M}=this;h.dTheta.value=m,h.mipInt.value=M-i;let S=this._sizeLods[s],T=3*S*(s>M-wn?s-M+wn:0),w=4*(this._cubeSize-S);ys(t,T,w,3*S,2*S),l.setRenderTarget(t),l.render(d,Sr)}};function lx(n){let e=[],t=[],i=[],s=n,r=n-wn+1+gd.length;for(let o=0;o<r;o++){let a=Math.pow(2,s);e.push(a);let l=1/a;o>n-wn?l=gd[o-n+wn-1]:o===0&&(l=0),t.push(l);let c=1/(a-2),u=-c,d=1+c,h=[u,u,d,u,d,d,u,u,d,d,u,d],f=6,m=6,v=3,g=2,p=1,y=new Float32Array(v*m*f),M=new Float32Array(g*m*f),S=new Float32Array(p*m*f);for(let w=0;w<f;w++){let R=w%3*2/3-1,x=w>2?0:-1,A=[R,x,0,R+2/3,x,0,R+2/3,x+1,0,R,x,0,R+2/3,x+1,0,R,x+1,0];y.set(A,v*m*w),M.set(h,g*m*w);let D=[w,w,w,w,w,w];S.set(D,p*m*w)}let T=new rt;T.setAttribute("position",new ke(y,v)),T.setAttribute("uv",new ke(M,g)),T.setAttribute("faceIndex",new ke(S,p)),i.push(new Kt(T,null)),s>wn&&s--}return{lodMeshes:i,sizeLods:e,sigmas:t}}function xd(n,e,t){let i=new Ct(n,e,t);return i.texture.mapping=pr,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function ys(n,e,t,i,s){n.viewport.set(e,t,i,s),n.scissor.set(e,t,i,s)}function cx(n,e,t){return new lt({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:ox,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:Ya(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float roughness;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359

			// Van der Corput radical inverse
			float radicalInverse_VdC(uint bits) {
				bits = (bits << 16u) | (bits >> 16u);
				bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
				bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
				bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
				bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
				return float(bits) * 2.3283064365386963e-10; // / 0x100000000
			}

			// Hammersley sequence
			vec2 hammersley(uint i, uint N) {
				return vec2(float(i) / float(N), radicalInverse_VdC(i));
			}

			// GGX VNDF importance sampling (Eric Heitz 2018)
			// "Sampling the GGX Distribution of Visible Normals"
			// https://jcgt.org/published/0007/04/01/
			vec3 importanceSampleGGX_VNDF(vec2 Xi, vec3 V, float roughness) {
				float alpha = roughness * roughness;

				// Section 4.1: Orthonormal basis
				vec3 T1 = vec3(1.0, 0.0, 0.0);
				vec3 T2 = cross(V, T1);

				// Section 4.2: Parameterization of projected area
				float r = sqrt(Xi.x);
				float phi = 2.0 * PI * Xi.y;
				float t1 = r * cos(phi);
				float t2 = r * sin(phi);
				float s = 0.5 * (1.0 + V.z);
				t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;

				// Section 4.3: Reprojection onto hemisphere
				vec3 Nh = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * V;

				// Section 3.4: Transform back to ellipsoid configuration
				return normalize(vec3(alpha * Nh.x, alpha * Nh.y, max(0.0, Nh.z)));
			}

			void main() {
				vec3 N = normalize(vOutputDirection);
				vec3 V = N; // Assume view direction equals normal for pre-filtering

				vec3 prefilteredColor = vec3(0.0);
				float totalWeight = 0.0;

				// For very low roughness, just sample the environment directly
				if (roughness < 0.001) {
					gl_FragColor = vec4(bilinearCubeUV(envMap, N, mipInt), 1.0);
					return;
				}

				// Tangent space basis for VNDF sampling
				vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
				vec3 tangent = normalize(cross(up, N));
				vec3 bitangent = cross(N, tangent);

				for(uint i = 0u; i < uint(GGX_SAMPLES); i++) {
					vec2 Xi = hammersley(i, uint(GGX_SAMPLES));

					// For PMREM, V = N, so in tangent space V is always (0, 0, 1)
					vec3 H_tangent = importanceSampleGGX_VNDF(Xi, vec3(0.0, 0.0, 1.0), roughness);

					// Transform H back to world space
					vec3 H = normalize(tangent * H_tangent.x + bitangent * H_tangent.y + N * H_tangent.z);
					vec3 L = normalize(2.0 * dot(V, H) * H - V);

					float NdotL = max(dot(N, L), 0.0);

					if(NdotL > 0.0) {
						// Sample environment at fixed mip level
						// VNDF importance sampling handles the distribution filtering
						vec3 sampleColor = bilinearCubeUV(envMap, L, mipInt);

						// Weight by NdotL for the split-sum approximation
						// VNDF PDF naturally accounts for the visible microfacet distribution
						prefilteredColor += sampleColor * NdotL;
						totalWeight += NdotL;
					}
				}

				if (totalWeight > 0.0) {
					prefilteredColor = prefilteredColor / totalWeight;
				}

				gl_FragColor = vec4(prefilteredColor, 1.0);
			}
		`,blending:fi,depthTest:!1,depthWrite:!1})}function hx(n,e,t){let i=new Float32Array(Gn),s=new P(0,1,0);return new lt({name:"SphericalGaussianBlur",defines:{n:Gn,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Ya(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:fi,depthTest:!1,depthWrite:!1})}function _d(){return new lt({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Ya(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:fi,depthTest:!1,depthWrite:!1})}function yd(){return new lt({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Ya(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:fi,depthTest:!1,depthWrite:!1})}function Ya(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}var Xa=class extends Ct{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];this.texture=new Js(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new ps(5,5,5),r=new lt({name:"CubemapFromEquirect",uniforms:zn(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Xt,blending:fi});r.uniforms.tEquirect.value=t;let o=new Kt(s,r),a=t.minFilter;return t.minFilter===bn&&(t.minFilter=kt),new jo(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,i=!0,s=!0){let r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,i,s);e.setRenderTarget(r)}};function ux(n){let e=new WeakMap,t=new WeakMap,i=null;function s(h,f=!1){return h==null?null:f?o(h):r(h)}function r(h){if(h&&h.isTexture){let f=h.mapping;if(f===ta||f===ia)if(e.has(h)){let m=e.get(h).texture;return a(m,h.mapping)}else{let m=h.image;if(m&&m.height>0){let v=new Xa(m.height);return v.fromEquirectangularTexture(n,h),e.set(h,v),h.addEventListener("dispose",c),a(v.texture,h.mapping)}else return null}}return h}function o(h){if(h&&h.isTexture){let f=h.mapping,m=f===ta||f===ia,v=f===yn||f===Bn;if(m||v){let g=t.get(h),p=g!==void 0?g.texture.pmremVersion:0;if(h.isRenderTargetTexture&&h.pmremVersion!==p)return i===null&&(i=new Wa(n)),g=m?i.fromEquirectangular(h,g):i.fromCubemap(h,g),g.texture.pmremVersion=h.pmremVersion,t.set(h,g),g.texture;if(g!==void 0)return g.texture;{let y=h.image;return m&&y&&y.height>0||v&&y&&l(y)?(i===null&&(i=new Wa(n)),g=m?i.fromEquirectangular(h):i.fromCubemap(h),g.texture.pmremVersion=h.pmremVersion,t.set(h,g),h.addEventListener("dispose",u),g.texture):null}}}return h}function a(h,f){return f===ta?h.mapping=yn:f===ia&&(h.mapping=Bn),h}function l(h){let f=0,m=6;for(let v=0;v<m;v++)h[v]!==void 0&&f++;return f===m}function c(h){let f=h.target;f.removeEventListener("dispose",c);let m=e.get(f);m!==void 0&&(e.delete(f),m.dispose())}function u(h){let f=h.target;f.removeEventListener("dispose",u);let m=t.get(f);m!==void 0&&(t.delete(f),m.dispose())}function d(){e=new WeakMap,t=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:s,dispose:d}}function dx(n){let e={};function t(i){if(e[i]!==void 0)return e[i];let s=n.getExtension(i);return e[i]=s,s}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){let s=t(i);return s===null&&Ro("WebGLRenderer: "+i+" extension not supported."),s}}}function fx(n,e,t,i){let s={},r=new WeakMap;function o(d){let h=d.target;h.index!==null&&e.remove(h.index);for(let m in h.attributes)e.remove(h.attributes[m]);h.removeEventListener("dispose",o),delete s[h.id];let f=r.get(h);f&&(e.remove(f),r.delete(h)),i.releaseStatesOfGeometry(h),h.isInstancedBufferGeometry===!0&&delete h._maxInstanceCount,t.memory.geometries--}function a(d,h){return s[h.id]===!0||(h.addEventListener("dispose",o),s[h.id]=!0,t.memory.geometries++),h}function l(d){let h=d.attributes;for(let f in h)e.update(h[f],n.ARRAY_BUFFER)}function c(d){let h=[],f=d.index,m=d.attributes.position,v=0;if(m===void 0)return;if(f!==null){let y=f.array;v=f.version;for(let M=0,S=y.length;M<S;M+=3){let T=y[M+0],w=y[M+1],R=y[M+2];h.push(T,w,w,R,R,T)}}else{let y=m.array;v=m.version;for(let M=0,S=y.length/3-1;M<S;M+=3){let T=M+0,w=M+1,R=M+2;h.push(T,w,w,R,R,T)}}let g=new(m.count>=65535?$s:Ks)(h,1);g.version=v;let p=r.get(d);p&&e.remove(p),r.set(d,g)}function u(d){let h=r.get(d);if(h){let f=d.index;f!==null&&h.version<f.version&&c(d)}else c(d);return r.get(d)}return{get:a,update:l,getWireframeAttribute:u}}function px(n,e,t){let i;function s(d){i=d}let r,o;function a(d){r=d.type,o=d.bytesPerElement}function l(d,h){n.drawElements(i,h,r,d*o),t.update(h,i,1)}function c(d,h,f){f!==0&&(n.drawElementsInstanced(i,h,r,d*o,f),t.update(h,i,f))}function u(d,h,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,h,0,r,d,0,f);let v=0;for(let g=0;g<f;g++)v+=h[g];t.update(v,i,1)}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=u}function mx(n){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,o,a){switch(t.calls++,o){case n.TRIANGLES:t.triangles+=a*(r/3);break;case n.LINES:t.lines+=a*(r/2);break;case n.LINE_STRIP:t.lines+=a*(r-1);break;case n.LINE_LOOP:t.lines+=a*r;break;case n.POINTS:t.points+=a*r;break;default:Re("WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:i}}function gx(n,e,t){let i=new WeakMap,s=new vt;function r(o,a,l){let c=o.morphTargetInfluences,u=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,d=u!==void 0?u.length:0,h=i.get(a);if(h===void 0||h.count!==d){let A=function(){R.dispose(),i.delete(a),a.removeEventListener("dispose",A)};h!==void 0&&h.texture.dispose();let f=a.morphAttributes.position!==void 0,m=a.morphAttributes.normal!==void 0,v=a.morphAttributes.color!==void 0,g=a.morphAttributes.position||[],p=a.morphAttributes.normal||[],y=a.morphAttributes.color||[],M=0;f===!0&&(M=1),m===!0&&(M=2),v===!0&&(M=3);let S=a.attributes.position.count*M,T=1;S>e.maxTextureSize&&(T=Math.ceil(S/e.maxTextureSize),S=e.maxTextureSize);let w=new Float32Array(S*T*4*d),R=new qs(w,S,T,d);R.type=wi,R.needsUpdate=!0;let x=M*4;for(let D=0;D<d;D++){let C=g[D],N=p[D],k=y[D],G=S*T*4*D;for(let L=0;L<C.count;L++){let U=L*x;f===!0&&(s.fromBufferAttribute(C,L),w[G+U+0]=s.x,w[G+U+1]=s.y,w[G+U+2]=s.z,w[G+U+3]=0),m===!0&&(s.fromBufferAttribute(N,L),w[G+U+4]=s.x,w[G+U+5]=s.y,w[G+U+6]=s.z,w[G+U+7]=0),v===!0&&(s.fromBufferAttribute(k,L),w[G+U+8]=s.x,w[G+U+9]=s.y,w[G+U+10]=s.z,w[G+U+11]=k.itemSize===4?s.w:1)}}h={count:d,texture:R,size:new Ee(S,T)},i.set(a,h),a.addEventListener("dispose",A)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",o.morphTexture,t);else{let f=0;for(let v=0;v<c.length;v++)f+=c[v];let m=a.morphTargetsRelative?1:1-f;l.getUniforms().setValue(n,"morphTargetBaseInfluence",m),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",h.texture,t),l.getUniforms().setValue(n,"morphTargetsTextureSize",h.size)}return{update:r}}function vx(n,e,t,i,s){let r=new WeakMap;function o(c){let u=s.render.frame,d=c.geometry,h=e.get(c,d);if(r.get(h)!==u&&(e.update(h),r.set(h,u)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==u&&(t.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,n.ARRAY_BUFFER),r.set(c,u))),c.isSkinnedMesh){let f=c.skeleton;r.get(f)!==u&&(f.update(),r.set(f,u))}return h}function a(){r=new WeakMap}function l(c){let u=c.target;u.removeEventListener("dispose",l),i.releaseStatesOfObject(u),t.remove(u.instanceMatrix),u.instanceColor!==null&&t.remove(u.instanceColor)}return{update:o,dispose:a}}var xx={[lr]:"LINEAR_TONE_MAPPING",[cr]:"REINHARD_TONE_MAPPING",[hr]:"CINEON_TONE_MAPPING",[_n]:"ACES_FILMIC_TONE_MAPPING",[dr]:"AGX_TONE_MAPPING",[fr]:"NEUTRAL_TONE_MAPPING",[ur]:"CUSTOM_TONE_MAPPING"};function _x(n,e,t,i,s){let r=new Ct(e,t,{type:n,depthBuffer:i,stencilBuffer:s,depthTexture:i?new Yi(e,t):void 0}),o=new Ct(e,t,{type:Vt,depthBuffer:!1,stencilBuffer:!1}),a=new rt;a.setAttribute("position",new Ft([-1,3,0,-1,-1,0,3,-1,0],3)),a.setAttribute("uv",new Ft([0,2,0,0,2,0],2));let l=new ms({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),c=new Kt(a,l),u=new On(-1,1,1,-1,0,1),d=null,h=null,f=!1,m,v=null,g=[],p=!1;this.setSize=function(y,M){r.setSize(y,M),o.setSize(y,M);for(let S=0;S<g.length;S++){let T=g[S];T.setSize&&T.setSize(y,M)}},this.setEffects=function(y){g=y,p=g.length>0&&g[0].isRenderPass===!0;let M=r.width,S=r.height;for(let T=0;T<g.length;T++){let w=g[T];w.setSize&&w.setSize(M,S)}},this.begin=function(y,M){if(f||y.toneMapping===oi&&g.length===0)return!1;if(v=M,M!==null){let S=M.width,T=M.height;(r.width!==S||r.height!==T)&&this.setSize(S,T)}return p===!1&&y.setRenderTarget(r),m=y.toneMapping,y.toneMapping=oi,!0},this.hasRenderPass=function(){return p},this.end=function(y,M){y.toneMapping=m,f=!0;let S=r,T=o;for(let w=0;w<g.length;w++){let R=g[w];if(R.enabled!==!1&&(R.render(y,T,S,M),R.needsSwap!==!1)){let x=S;S=T,T=x}}if(d!==y.outputColorSpace||h!==y.toneMapping){d=y.outputColorSpace,h=y.toneMapping,l.defines={},Ve.getTransfer(d)===$e&&(l.defines.SRGB_TRANSFER="");let w=xx[h];w&&(l.defines[w]=""),l.needsUpdate=!0}l.uniforms.tDiffuse.value=S.texture,y.setRenderTarget(v),y.render(c,u),v=null,f=!1},this.isCompositing=function(){return f},this.dispose=function(){r.depthTexture&&r.depthTexture.dispose(),r.dispose(),o.dispose(),a.dispose(),l.dispose()}}var zd=new Yt,ah=new Yi(1,1),Gd=new qs,Vd=new Io,Hd=new Js,bd=[],Sd=[],Md=new Float32Array(16),wd=new Float32Array(9),Td=new Float32Array(4);function Ss(n,e,t){let i=n[0];if(i<=0||i>0)return n;let s=e*t,r=bd[s];if(r===void 0&&(r=new Float32Array(s),bd[s]=r),e!==0){i.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,n[o].toArray(r,a)}return r}function Rt(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function Pt(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function Za(n,e){let t=Sd[e];t===void 0&&(t=new Int32Array(e),Sd[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function yx(n,e){let t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function bx(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Rt(t,e))return;n.uniform2fv(this.addr,e),Pt(t,e)}}function Sx(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Rt(t,e))return;n.uniform3fv(this.addr,e),Pt(t,e)}}function Mx(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Rt(t,e))return;n.uniform4fv(this.addr,e),Pt(t,e)}}function wx(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Rt(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),Pt(t,e)}else{if(Rt(t,i))return;Td.set(i),n.uniformMatrix2fv(this.addr,!1,Td),Pt(t,i)}}function Tx(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Rt(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),Pt(t,e)}else{if(Rt(t,i))return;wd.set(i),n.uniformMatrix3fv(this.addr,!1,wd),Pt(t,i)}}function Ex(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Rt(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),Pt(t,e)}else{if(Rt(t,i))return;Md.set(i),n.uniformMatrix4fv(this.addr,!1,Md),Pt(t,i)}}function Ax(n,e){let t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function Cx(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Rt(t,e))return;n.uniform2iv(this.addr,e),Pt(t,e)}}function Rx(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Rt(t,e))return;n.uniform3iv(this.addr,e),Pt(t,e)}}function Px(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Rt(t,e))return;n.uniform4iv(this.addr,e),Pt(t,e)}}function Lx(n,e){let t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function Ix(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Rt(t,e))return;n.uniform2uiv(this.addr,e),Pt(t,e)}}function Dx(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Rt(t,e))return;n.uniform3uiv(this.addr,e),Pt(t,e)}}function Nx(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Rt(t,e))return;n.uniform4uiv(this.addr,e),Pt(t,e)}}function Fx(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?(ah.compareFunction=t.isReversedDepthBuffer()?Ga:za,r=ah):r=zd,t.setTexture2D(e||r,s)}function kx(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(e||Vd,s)}function Ux(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTextureCube(e||Hd,s)}function Ox(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(e||Gd,s)}function Bx(n){switch(n){case 5126:return yx;case 35664:return bx;case 35665:return Sx;case 35666:return Mx;case 35674:return wx;case 35675:return Tx;case 35676:return Ex;case 5124:case 35670:return Ax;case 35667:case 35671:return Cx;case 35668:case 35672:return Rx;case 35669:case 35673:return Px;case 5125:return Lx;case 36294:return Ix;case 36295:return Dx;case 36296:return Nx;case 35678:case 36198:case 36298:case 36306:case 35682:return Fx;case 35679:case 36299:case 36307:return kx;case 35680:case 36300:case 36308:case 36293:return Ux;case 36289:case 36303:case 36311:case 36292:return Ox}}function zx(n,e){n.uniform1fv(this.addr,e)}function Gx(n,e){let t=Ss(e,this.size,2);n.uniform2fv(this.addr,t)}function Vx(n,e){let t=Ss(e,this.size,3);n.uniform3fv(this.addr,t)}function Hx(n,e){let t=Ss(e,this.size,4);n.uniform4fv(this.addr,t)}function Wx(n,e){let t=Ss(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function Xx(n,e){let t=Ss(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function qx(n,e){let t=Ss(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function Yx(n,e){n.uniform1iv(this.addr,e)}function Zx(n,e){n.uniform2iv(this.addr,e)}function Kx(n,e){n.uniform3iv(this.addr,e)}function $x(n,e){n.uniform4iv(this.addr,e)}function jx(n,e){n.uniform1uiv(this.addr,e)}function Jx(n,e){n.uniform2uiv(this.addr,e)}function Qx(n,e){n.uniform3uiv(this.addr,e)}function e_(n,e){n.uniform4uiv(this.addr,e)}function t_(n,e,t){let i=this.cache,s=e.length,r=Za(t,s);Rt(i,r)||(n.uniform1iv(this.addr,r),Pt(i,r));let o;this.type===n.SAMPLER_2D_SHADOW?o=ah:o=zd;for(let a=0;a!==s;++a)t.setTexture2D(e[a]||o,r[a])}function i_(n,e,t){let i=this.cache,s=e.length,r=Za(t,s);Rt(i,r)||(n.uniform1iv(this.addr,r),Pt(i,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||Vd,r[o])}function n_(n,e,t){let i=this.cache,s=e.length,r=Za(t,s);Rt(i,r)||(n.uniform1iv(this.addr,r),Pt(i,r));for(let o=0;o!==s;++o)t.setTextureCube(e[o]||Hd,r[o])}function s_(n,e,t){let i=this.cache,s=e.length,r=Za(t,s);Rt(i,r)||(n.uniform1iv(this.addr,r),Pt(i,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||Gd,r[o])}function r_(n){switch(n){case 5126:return zx;case 35664:return Gx;case 35665:return Vx;case 35666:return Hx;case 35674:return Wx;case 35675:return Xx;case 35676:return qx;case 5124:case 35670:return Yx;case 35667:case 35671:return Zx;case 35668:case 35672:return Kx;case 35669:case 35673:return $x;case 5125:return jx;case 36294:return Jx;case 36295:return Qx;case 36296:return e_;case 35678:case 36198:case 36298:case 36306:case 35682:return t_;case 35679:case 36299:case 36307:return i_;case 35680:case 36300:case 36308:case 36293:return n_;case 36289:case 36303:case 36311:case 36292:return s_}}var lh=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=Bx(t.type)}},ch=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=r_(t.type)}},hh=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(e,t[a.id],i)}}},rh=/(\w+)(\])?(\[|\.)?/g;function Ed(n,e){n.seq.push(e),n.map[e.id]=e}function o_(n,e,t){let i=n.name,s=i.length;for(rh.lastIndex=0;;){let r=rh.exec(i),o=rh.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){Ed(t,c===void 0?new lh(a,n,e):new ch(a,n,e));break}else{let d=t.map[a];d===void 0&&(d=new hh(a),Ed(t,d)),t=d}}}var bs=class{constructor(e,t){this.seq=[],this.map={};let i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let o=0;o<i;++o){let a=e.getActiveUniform(t,o),l=e.getUniformLocation(t,a.name);o_(a,l,this)}let s=[],r=[];for(let o of this.seq)o.type===e.SAMPLER_2D_SHADOW||o.type===e.SAMPLER_CUBE_SHADOW||o.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(o):r.push(o);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,i,s){let r=this.map[t];r!==void 0&&r.setValue(e,i,s)}setOptional(e,t,i){let s=t[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,t,i,s){for(let r=0,o=t.length;r!==o;++r){let a=t[r],l=i[a.id];l.needsUpdate!==!1&&a.setValue(e,l.value,s)}}static seqWithValue(e,t){let i=[];for(let s=0,r=e.length;s!==r;++s){let o=e[s];o.id in t&&i.push(o)}return i}};function Ad(n,e,t){let i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}var a_=37297,l_=0;function c_(n,e){let t=n.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){let a=o+1;i.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return i.join(`
`)}var Cd=new Ie;function h_(n){Ve._getMatrix(Cd,Ve.workingColorSpace,n);let e=`mat3( ${Cd.elements.map(t=>t.toFixed(4))} )`;switch(Ve.getTransfer(n)){case Hs:return[e,"LinearTransferOETF"];case $e:return[e,"sRGBTransferOETF"];default:return Ae("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function Rd(n,e,t){let i=n.getShaderParameter(e,n.COMPILE_STATUS),r=(n.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return t.toUpperCase()+`

`+r+`

`+c_(n.getShaderSource(e),a)}else return r}function u_(n,e){let t=h_(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}var d_={[lr]:"Linear",[cr]:"Reinhard",[hr]:"Cineon",[_n]:"ACESFilmic",[dr]:"AgX",[fr]:"Neutral",[ur]:"Custom"};function f_(n,e){let t=d_[e];return t===void 0?(Ae("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Ha=new P;function p_(){Ve.getLuminanceCoefficients(Ha);let n=Ha.x.toFixed(4),e=Ha.y.toFixed(4),t=Ha.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function m_(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(wr).join(`
`)}function g_(n){let e=[];for(let t in n){let i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function v_(n,e){let t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(e,s),o=r.name,a=1;r.type===n.FLOAT_MAT2&&(a=2),r.type===n.FLOAT_MAT3&&(a=3),r.type===n.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:n.getAttribLocation(e,o),locationSize:a}}return t}function wr(n){return n!==""}function Pd(n,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Ld(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var x_=/^[ \t]*#include +<([\w\d./]+)>/gm;function uh(n){return n.replace(x_,y_)}var __=new Map;function y_(n,e){let t=ze[e];if(t===void 0){let i=__.get(e);if(i!==void 0)t=ze[i],Ae('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,i);else throw new Error("Can not resolve #include <"+e+">")}return uh(t)}var b_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Id(n){return n.replace(b_,S_)}function S_(n,e,t,i){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Dd(n){let e=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?e+=`
#define HIGH_PRECISION`:n.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var M_={[ar]:"SHADOWMAP_TYPE_PCF",[gs]:"SHADOWMAP_TYPE_VSM"};function w_(n){return M_[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var T_={[yn]:"ENVMAP_TYPE_CUBE",[Bn]:"ENVMAP_TYPE_CUBE",[pr]:"ENVMAP_TYPE_CUBE_UV"};function E_(n){return n.envMap===!1?"ENVMAP_TYPE_CUBE":T_[n.envMapMode]||"ENVMAP_TYPE_CUBE"}var A_={[Bn]:"ENVMAP_MODE_REFRACTION"};function C_(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":A_[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}var R_={[Pc]:"ENVMAP_BLENDING_MULTIPLY",[Qu]:"ENVMAP_BLENDING_MIX",[ed]:"ENVMAP_BLENDING_ADD"};function P_(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":R_[n.combine]||"ENVMAP_BLENDING_NONE"}function L_(n){let e=n.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,i=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),7*16)),texelHeight:i,maxMip:t}}function I_(n,e,t,i){let s=n.getContext(),r=t.defines,o=t.vertexShader,a=t.fragmentShader,l=w_(t),c=E_(t),u=C_(t),d=P_(t),h=L_(t),f=m_(t),m=g_(r),v=s.createProgram(),g,p,y=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(wr).join(`
`),g.length>0&&(g+=`
`),p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(wr).join(`
`),p.length>0&&(p+=`
`)):(g=[Dd(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+u:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(wr).join(`
`),p=[Dd(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+u:"",t.envMap?"#define "+d:"",h?"#define CUBEUV_TEXEL_WIDTH "+h.texelWidth:"",h?"#define CUBEUV_TEXEL_HEIGHT "+h.texelHeight:"",h?"#define CUBEUV_MAX_MIP "+h.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.numLightProbeGrids>0?"#define USE_LIGHT_PROBES_GRID":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==oi?"#define TONE_MAPPING":"",t.toneMapping!==oi?ze.tonemapping_pars_fragment:"",t.toneMapping!==oi?f_("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",ze.colorspace_pars_fragment,u_("linearToOutputTexel",t.outputColorSpace),p_(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(wr).join(`
`)),o=uh(o),o=Pd(o,t),o=Ld(o,t),a=uh(a),a=Pd(a,t),a=Ld(a,t),o=Id(o),a=Id(a),t.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,g=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,p=["#define varying in",t.glslVersion===Gc?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Gc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let M=y+g+o,S=y+p+a,T=Ad(s,s.VERTEX_SHADER,M),w=Ad(s,s.FRAGMENT_SHADER,S);s.attachShader(v,T),s.attachShader(v,w),t.index0AttributeName!==void 0?s.bindAttribLocation(v,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(v,0,"position"),s.linkProgram(v);function R(C){if(n.debug.checkShaderErrors){let N=s.getProgramInfoLog(v)||"",k=s.getShaderInfoLog(T)||"",G=s.getShaderInfoLog(w)||"",L=N.trim(),U=k.trim(),B=G.trim(),Y=!0,j=!0;if(s.getProgramParameter(v,s.LINK_STATUS)===!1)if(Y=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,v,T,w);else{let le=Rd(s,T,"vertex"),ye=Rd(s,w,"fragment");Re("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(v,s.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+L+`
`+le+`
`+ye)}else L!==""?Ae("WebGLProgram: Program Info Log:",L):(U===""||B==="")&&(j=!1);j&&(C.diagnostics={runnable:Y,programLog:L,vertexShader:{log:U,prefix:g},fragmentShader:{log:B,prefix:p}})}s.deleteShader(T),s.deleteShader(w),x=new bs(s,v),A=v_(s,v)}let x;this.getUniforms=function(){return x===void 0&&R(this),x};let A;this.getAttributes=function(){return A===void 0&&R(this),A};let D=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return D===!1&&(D=s.getProgramParameter(v,a_)),D},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(v),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=l_++,this.cacheKey=e,this.usedTimes=1,this.program=v,this.vertexShader=T,this.fragmentShader=w,this}var D_=0,dh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,i=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(i),o=this._getShaderCacheForMaterial(e);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){let t=this.shaderCache,i=t.get(e);return i===void 0&&(i=new fh(e),t.set(e,i)),i}},fh=class{constructor(e){this.id=D_++,this.code=e,this.usedTimes=0}};function N_(n){return n===Mn||n===yr||n===br}function F_(n,e,t,i,s,r){let o=new Ys,a=new dh,l=new Set,c=[],u=new Map,d=i.logarithmicDepthBuffer,h=i.precision,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function m(x){return l.add(x),x===0?"uv":`uv${x}`}function v(x,A,D,C,N,k){let G=C.fog,L=N.geometry,U=x.isMeshStandardMaterial||x.isMeshLambertMaterial||x.isMeshPhongMaterial?C.environment:null,B=x.isMeshStandardMaterial||x.isMeshLambertMaterial&&!x.envMap||x.isMeshPhongMaterial&&!x.envMap,Y=e.get(x.envMap||U,B),j=Y&&Y.mapping===pr?Y.image.height:null,le=f[x.type];x.precision!==null&&(h=i.getMaxPrecision(x.precision),h!==x.precision&&Ae("WebGLProgram.getParameters:",x.precision,"not supported, using",h,"instead."));let ye=L.morphAttributes.position||L.morphAttributes.normal||L.morphAttributes.color,Se=ye!==void 0?ye.length:0,Xe=0;L.morphAttributes.position!==void 0&&(Xe=1),L.morphAttributes.normal!==void 0&&(Xe=2),L.morphAttributes.color!==void 0&&(Xe=3);let Je,Ue,$,fe;if(le){let Ne=Di[le];Je=Ne.vertexShader,Ue=Ne.fragmentShader}else Je=x.vertexShader,Ue=x.fragmentShader,a.update(x),$=a.getVertexShaderID(x),fe=a.getFragmentShaderID(x);let se=n.getRenderTarget(),Ce=n.state.buffers.depth.getReversed(),De=N.isInstancedMesh===!0,Pe=N.isBatchedMesh===!0,ut=!!x.map,qe=!!x.matcap,Qe=!!Y,ct=!!x.aoMap,He=!!x.lightMap,Et=!!x.bumpMap,dt=!!x.normalMap,Jt=!!x.displacementMap,F=!!x.emissiveMap,At=!!x.metalnessMap,Ye=!!x.roughnessMap,ot=x.anisotropy>0,ce=x.clearcoat>0,pt=x.dispersion>0,E=x.iridescence>0,_=x.sheen>0,z=x.transmission>0,Z=ot&&!!x.anisotropyMap,Q=ce&&!!x.clearcoatMap,ee=ce&&!!x.clearcoatNormalMap,ae=ce&&!!x.clearcoatRoughnessMap,X=E&&!!x.iridescenceMap,K=E&&!!x.iridescenceThicknessMap,pe=_&&!!x.sheenColorMap,ve=_&&!!x.sheenRoughnessMap,re=!!x.specularMap,te=!!x.specularColorMap,Le=!!x.specularIntensityMap,Oe=z&&!!x.transmissionMap,Ke=z&&!!x.thicknessMap,I=!!x.gradientMap,ie=!!x.alphaMap,q=x.alphaTest>0,me=!!x.alphaHash,oe=!!x.extensions,J=oi;x.toneMapped&&(se===null||se.isXRRenderTarget===!0)&&(J=n.toneMapping);let Me={shaderID:le,shaderType:x.type,shaderName:x.name,vertexShader:Je,fragmentShader:Ue,defines:x.defines,customVertexShaderID:$,customFragmentShaderID:fe,isRawShaderMaterial:x.isRawShaderMaterial===!0,glslVersion:x.glslVersion,precision:h,batching:Pe,batchingColor:Pe&&N._colorsTexture!==null,instancing:De,instancingColor:De&&N.instanceColor!==null,instancingMorph:De&&N.morphTexture!==null,outputColorSpace:se===null?n.outputColorSpace:se.isXRRenderTarget===!0?se.texture.colorSpace:Ve.workingColorSpace,alphaToCoverage:!!x.alphaToCoverage,map:ut,matcap:qe,envMap:Qe,envMapMode:Qe&&Y.mapping,envMapCubeUVHeight:j,aoMap:ct,lightMap:He,bumpMap:Et,normalMap:dt,displacementMap:Jt,emissiveMap:F,normalMapObjectSpace:dt&&x.normalMapType===nd,normalMapTangentSpace:dt&&x.normalMapType===Bc,packedNormalMap:dt&&x.normalMapType===Bc&&N_(x.normalMap.format),metalnessMap:At,roughnessMap:Ye,anisotropy:ot,anisotropyMap:Z,clearcoat:ce,clearcoatMap:Q,clearcoatNormalMap:ee,clearcoatRoughnessMap:ae,dispersion:pt,iridescence:E,iridescenceMap:X,iridescenceThicknessMap:K,sheen:_,sheenColorMap:pe,sheenRoughnessMap:ve,specularMap:re,specularColorMap:te,specularIntensityMap:Le,transmission:z,transmissionMap:Oe,thicknessMap:Ke,gradientMap:I,opaque:x.transparent===!1&&x.blending===Nn&&x.alphaToCoverage===!1,alphaMap:ie,alphaTest:q,alphaHash:me,combine:x.combine,mapUv:ut&&m(x.map.channel),aoMapUv:ct&&m(x.aoMap.channel),lightMapUv:He&&m(x.lightMap.channel),bumpMapUv:Et&&m(x.bumpMap.channel),normalMapUv:dt&&m(x.normalMap.channel),displacementMapUv:Jt&&m(x.displacementMap.channel),emissiveMapUv:F&&m(x.emissiveMap.channel),metalnessMapUv:At&&m(x.metalnessMap.channel),roughnessMapUv:Ye&&m(x.roughnessMap.channel),anisotropyMapUv:Z&&m(x.anisotropyMap.channel),clearcoatMapUv:Q&&m(x.clearcoatMap.channel),clearcoatNormalMapUv:ee&&m(x.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ae&&m(x.clearcoatRoughnessMap.channel),iridescenceMapUv:X&&m(x.iridescenceMap.channel),iridescenceThicknessMapUv:K&&m(x.iridescenceThicknessMap.channel),sheenColorMapUv:pe&&m(x.sheenColorMap.channel),sheenRoughnessMapUv:ve&&m(x.sheenRoughnessMap.channel),specularMapUv:re&&m(x.specularMap.channel),specularColorMapUv:te&&m(x.specularColorMap.channel),specularIntensityMapUv:Le&&m(x.specularIntensityMap.channel),transmissionMapUv:Oe&&m(x.transmissionMap.channel),thicknessMapUv:Ke&&m(x.thicknessMap.channel),alphaMapUv:ie&&m(x.alphaMap.channel),vertexTangents:!!L.attributes.tangent&&(dt||ot),vertexNormals:!!L.attributes.normal,vertexColors:x.vertexColors,vertexAlphas:x.vertexColors===!0&&!!L.attributes.color&&L.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!L.attributes.uv&&(ut||ie),fog:!!G,useFog:x.fog===!0,fogExp2:!!G&&G.isFogExp2,flatShading:x.wireframe===!1&&(x.flatShading===!0||L.attributes.normal===void 0&&dt===!1&&(x.isMeshLambertMaterial||x.isMeshPhongMaterial||x.isMeshStandardMaterial||x.isMeshPhysicalMaterial)),sizeAttenuation:x.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:Ce,skinning:N.isSkinnedMesh===!0,morphTargets:L.morphAttributes.position!==void 0,morphNormals:L.morphAttributes.normal!==void 0,morphColors:L.morphAttributes.color!==void 0,morphTargetsCount:Se,morphTextureStride:Xe,numDirLights:A.directional.length,numPointLights:A.point.length,numSpotLights:A.spot.length,numSpotLightMaps:A.spotLightMap.length,numRectAreaLights:A.rectArea.length,numHemiLights:A.hemi.length,numDirLightShadows:A.directionalShadowMap.length,numPointLightShadows:A.pointShadowMap.length,numSpotLightShadows:A.spotShadowMap.length,numSpotLightShadowsWithMaps:A.numSpotLightShadowsWithMaps,numLightProbes:A.numLightProbes,numLightProbeGrids:k.length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:x.dithering,shadowMapEnabled:n.shadowMap.enabled&&D.length>0,shadowMapType:n.shadowMap.type,toneMapping:J,decodeVideoTexture:ut&&x.map.isVideoTexture===!0&&Ve.getTransfer(x.map.colorSpace)===$e,decodeVideoTextureEmissive:F&&x.emissiveMap.isVideoTexture===!0&&Ve.getTransfer(x.emissiveMap.colorSpace)===$e,premultipliedAlpha:x.premultipliedAlpha,doubleSided:x.side===Li,flipSided:x.side===Xt,useDepthPacking:x.depthPacking>=0,depthPacking:x.depthPacking||0,index0AttributeName:x.index0AttributeName,extensionClipCullDistance:oe&&x.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(oe&&x.extensions.multiDraw===!0||Pe)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:x.customProgramCacheKey()};return Me.vertexUv1s=l.has(1),Me.vertexUv2s=l.has(2),Me.vertexUv3s=l.has(3),l.clear(),Me}function g(x){let A=[];if(x.shaderID?A.push(x.shaderID):(A.push(x.customVertexShaderID),A.push(x.customFragmentShaderID)),x.defines!==void 0)for(let D in x.defines)A.push(D),A.push(x.defines[D]);return x.isRawShaderMaterial===!1&&(p(A,x),y(A,x),A.push(n.outputColorSpace)),A.push(x.customProgramCacheKey),A.join()}function p(x,A){x.push(A.precision),x.push(A.outputColorSpace),x.push(A.envMapMode),x.push(A.envMapCubeUVHeight),x.push(A.mapUv),x.push(A.alphaMapUv),x.push(A.lightMapUv),x.push(A.aoMapUv),x.push(A.bumpMapUv),x.push(A.normalMapUv),x.push(A.displacementMapUv),x.push(A.emissiveMapUv),x.push(A.metalnessMapUv),x.push(A.roughnessMapUv),x.push(A.anisotropyMapUv),x.push(A.clearcoatMapUv),x.push(A.clearcoatNormalMapUv),x.push(A.clearcoatRoughnessMapUv),x.push(A.iridescenceMapUv),x.push(A.iridescenceThicknessMapUv),x.push(A.sheenColorMapUv),x.push(A.sheenRoughnessMapUv),x.push(A.specularMapUv),x.push(A.specularColorMapUv),x.push(A.specularIntensityMapUv),x.push(A.transmissionMapUv),x.push(A.thicknessMapUv),x.push(A.combine),x.push(A.fogExp2),x.push(A.sizeAttenuation),x.push(A.morphTargetsCount),x.push(A.morphAttributeCount),x.push(A.numDirLights),x.push(A.numPointLights),x.push(A.numSpotLights),x.push(A.numSpotLightMaps),x.push(A.numHemiLights),x.push(A.numRectAreaLights),x.push(A.numDirLightShadows),x.push(A.numPointLightShadows),x.push(A.numSpotLightShadows),x.push(A.numSpotLightShadowsWithMaps),x.push(A.numLightProbes),x.push(A.shadowMapType),x.push(A.toneMapping),x.push(A.numClippingPlanes),x.push(A.numClipIntersection),x.push(A.depthPacking)}function y(x,A){o.disableAll(),A.instancing&&o.enable(0),A.instancingColor&&o.enable(1),A.instancingMorph&&o.enable(2),A.matcap&&o.enable(3),A.envMap&&o.enable(4),A.normalMapObjectSpace&&o.enable(5),A.normalMapTangentSpace&&o.enable(6),A.clearcoat&&o.enable(7),A.iridescence&&o.enable(8),A.alphaTest&&o.enable(9),A.vertexColors&&o.enable(10),A.vertexAlphas&&o.enable(11),A.vertexUv1s&&o.enable(12),A.vertexUv2s&&o.enable(13),A.vertexUv3s&&o.enable(14),A.vertexTangents&&o.enable(15),A.anisotropy&&o.enable(16),A.alphaHash&&o.enable(17),A.batching&&o.enable(18),A.dispersion&&o.enable(19),A.batchingColor&&o.enable(20),A.gradientMap&&o.enable(21),A.packedNormalMap&&o.enable(22),A.vertexNormals&&o.enable(23),x.push(o.mask),o.disableAll(),A.fog&&o.enable(0),A.useFog&&o.enable(1),A.flatShading&&o.enable(2),A.logarithmicDepthBuffer&&o.enable(3),A.reversedDepthBuffer&&o.enable(4),A.skinning&&o.enable(5),A.morphTargets&&o.enable(6),A.morphNormals&&o.enable(7),A.morphColors&&o.enable(8),A.premultipliedAlpha&&o.enable(9),A.shadowMapEnabled&&o.enable(10),A.doubleSided&&o.enable(11),A.flipSided&&o.enable(12),A.useDepthPacking&&o.enable(13),A.dithering&&o.enable(14),A.transmission&&o.enable(15),A.sheen&&o.enable(16),A.opaque&&o.enable(17),A.pointsUvs&&o.enable(18),A.decodeVideoTexture&&o.enable(19),A.decodeVideoTextureEmissive&&o.enable(20),A.alphaToCoverage&&o.enable(21),A.numLightProbeGrids>0&&o.enable(22),x.push(o.mask)}function M(x){let A=f[x.type],D;if(A){let C=Di[A];D=Ki.clone(C.uniforms)}else D=x.uniforms;return D}function S(x,A){let D=u.get(A);return D!==void 0?++D.usedTimes:(D=new I_(n,A,x,s),c.push(D),u.set(A,D)),D}function T(x){if(--x.usedTimes===0){let A=c.indexOf(x);c[A]=c[c.length-1],c.pop(),u.delete(x.cacheKey),x.destroy()}}function w(x){a.remove(x)}function R(){a.dispose()}return{getParameters:v,getProgramCacheKey:g,getUniforms:M,acquireProgram:S,releaseProgram:T,releaseShaderCache:w,programs:c,dispose:R}}function k_(){let n=new WeakMap;function e(o){return n.has(o)}function t(o){let a=n.get(o);return a===void 0&&(a={},n.set(o,a)),a}function i(o){n.delete(o)}function s(o,a,l){n.get(o)[a]=l}function r(){n=new WeakMap}return{has:e,get:t,remove:i,update:s,dispose:r}}function U_(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.materialVariant!==e.materialVariant?n.materialVariant-e.materialVariant:n.z!==e.z?n.z-e.z:n.id-e.id}function Nd(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function Fd(){let n=[],e=0,t=[],i=[],s=[];function r(){e=0,t.length=0,i.length=0,s.length=0}function o(h){let f=0;return h.isInstancedMesh&&(f+=2),h.isSkinnedMesh&&(f+=1),f}function a(h,f,m,v,g,p){let y=n[e];return y===void 0?(y={id:h.id,object:h,geometry:f,material:m,materialVariant:o(h),groupOrder:v,renderOrder:h.renderOrder,z:g,group:p},n[e]=y):(y.id=h.id,y.object=h,y.geometry=f,y.material=m,y.materialVariant=o(h),y.groupOrder=v,y.renderOrder=h.renderOrder,y.z=g,y.group=p),e++,y}function l(h,f,m,v,g,p){let y=a(h,f,m,v,g,p);m.transmission>0?i.push(y):m.transparent===!0?s.push(y):t.push(y)}function c(h,f,m,v,g,p){let y=a(h,f,m,v,g,p);m.transmission>0?i.unshift(y):m.transparent===!0?s.unshift(y):t.unshift(y)}function u(h,f){t.length>1&&t.sort(h||U_),i.length>1&&i.sort(f||Nd),s.length>1&&s.sort(f||Nd)}function d(){for(let h=e,f=n.length;h<f;h++){let m=n[h];if(m.id===null)break;m.id=null,m.object=null,m.geometry=null,m.material=null,m.group=null}}return{opaque:t,transmissive:i,transparent:s,init:r,push:l,unshift:c,finish:d,sort:u}}function O_(){let n=new WeakMap;function e(i,s){let r=n.get(i),o;return r===void 0?(o=new Fd,n.set(i,[o])):s>=r.length?(o=new Fd,r.push(o)):o=r[s],o}function t(){n=new WeakMap}return{get:e,dispose:t}}function B_(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new P,color:new _e};break;case"SpotLight":t={position:new P,direction:new P,color:new _e,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new P,color:new _e,distance:0,decay:0};break;case"HemisphereLight":t={direction:new P,skyColor:new _e,groundColor:new _e};break;case"RectAreaLight":t={color:new _e,position:new P,halfWidth:new P,halfHeight:new P};break}return n[e.id]=t,t}}}function z_(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ee};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ee};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ee,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}var G_=0;function V_(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function H_(n){let e=new B_,t=z_(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new P);let s=new P,r=new ft,o=new ft;function a(c){let u=0,d=0,h=0;for(let A=0;A<9;A++)i.probe[A].set(0,0,0);let f=0,m=0,v=0,g=0,p=0,y=0,M=0,S=0,T=0,w=0,R=0;c.sort(V_);for(let A=0,D=c.length;A<D;A++){let C=c[A],N=C.color,k=C.intensity,G=C.distance,L=null;if(C.shadow&&C.shadow.map&&(C.shadow.map.texture.format===Mn?L=C.shadow.map.texture:L=C.shadow.map.depthTexture||C.shadow.map.texture),C.isAmbientLight)u+=N.r*k,d+=N.g*k,h+=N.b*k;else if(C.isLightProbe){for(let U=0;U<9;U++)i.probe[U].addScaledVector(C.sh.coefficients[U],k);R++}else if(C.isDirectionalLight){let U=e.get(C);if(U.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){let B=C.shadow,Y=t.get(C);Y.shadowIntensity=B.intensity,Y.shadowBias=B.bias,Y.shadowNormalBias=B.normalBias,Y.shadowRadius=B.radius,Y.shadowMapSize=B.mapSize,i.directionalShadow[f]=Y,i.directionalShadowMap[f]=L,i.directionalShadowMatrix[f]=C.shadow.matrix,y++}i.directional[f]=U,f++}else if(C.isSpotLight){let U=e.get(C);U.position.setFromMatrixPosition(C.matrixWorld),U.color.copy(N).multiplyScalar(k),U.distance=G,U.coneCos=Math.cos(C.angle),U.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),U.decay=C.decay,i.spot[v]=U;let B=C.shadow;if(C.map&&(i.spotLightMap[T]=C.map,T++,B.updateMatrices(C),C.castShadow&&w++),i.spotLightMatrix[v]=B.matrix,C.castShadow){let Y=t.get(C);Y.shadowIntensity=B.intensity,Y.shadowBias=B.bias,Y.shadowNormalBias=B.normalBias,Y.shadowRadius=B.radius,Y.shadowMapSize=B.mapSize,i.spotShadow[v]=Y,i.spotShadowMap[v]=L,S++}v++}else if(C.isRectAreaLight){let U=e.get(C);U.color.copy(N).multiplyScalar(k),U.halfWidth.set(C.width*.5,0,0),U.halfHeight.set(0,C.height*.5,0),i.rectArea[g]=U,g++}else if(C.isPointLight){let U=e.get(C);if(U.color.copy(C.color).multiplyScalar(C.intensity),U.distance=C.distance,U.decay=C.decay,C.castShadow){let B=C.shadow,Y=t.get(C);Y.shadowIntensity=B.intensity,Y.shadowBias=B.bias,Y.shadowNormalBias=B.normalBias,Y.shadowRadius=B.radius,Y.shadowMapSize=B.mapSize,Y.shadowCameraNear=B.camera.near,Y.shadowCameraFar=B.camera.far,i.pointShadow[m]=Y,i.pointShadowMap[m]=L,i.pointShadowMatrix[m]=C.shadow.matrix,M++}i.point[m]=U,m++}else if(C.isHemisphereLight){let U=e.get(C);U.skyColor.copy(C.color).multiplyScalar(k),U.groundColor.copy(C.groundColor).multiplyScalar(k),i.hemi[p]=U,p++}}g>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=he.LTC_FLOAT_1,i.rectAreaLTC2=he.LTC_FLOAT_2):(i.rectAreaLTC1=he.LTC_HALF_1,i.rectAreaLTC2=he.LTC_HALF_2)),i.ambient[0]=u,i.ambient[1]=d,i.ambient[2]=h;let x=i.hash;(x.directionalLength!==f||x.pointLength!==m||x.spotLength!==v||x.rectAreaLength!==g||x.hemiLength!==p||x.numDirectionalShadows!==y||x.numPointShadows!==M||x.numSpotShadows!==S||x.numSpotMaps!==T||x.numLightProbes!==R)&&(i.directional.length=f,i.spot.length=v,i.rectArea.length=g,i.point.length=m,i.hemi.length=p,i.directionalShadow.length=y,i.directionalShadowMap.length=y,i.pointShadow.length=M,i.pointShadowMap.length=M,i.spotShadow.length=S,i.spotShadowMap.length=S,i.directionalShadowMatrix.length=y,i.pointShadowMatrix.length=M,i.spotLightMatrix.length=S+T-w,i.spotLightMap.length=T,i.numSpotLightShadowsWithMaps=w,i.numLightProbes=R,x.directionalLength=f,x.pointLength=m,x.spotLength=v,x.rectAreaLength=g,x.hemiLength=p,x.numDirectionalShadows=y,x.numPointShadows=M,x.numSpotShadows=S,x.numSpotMaps=T,x.numLightProbes=R,i.version=G_++)}function l(c,u){let d=0,h=0,f=0,m=0,v=0,g=u.matrixWorldInverse;for(let p=0,y=c.length;p<y;p++){let M=c[p];if(M.isDirectionalLight){let S=i.directional[d];S.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),S.direction.sub(s),S.direction.transformDirection(g),d++}else if(M.isSpotLight){let S=i.spot[f];S.position.setFromMatrixPosition(M.matrixWorld),S.position.applyMatrix4(g),S.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),S.direction.sub(s),S.direction.transformDirection(g),f++}else if(M.isRectAreaLight){let S=i.rectArea[m];S.position.setFromMatrixPosition(M.matrixWorld),S.position.applyMatrix4(g),o.identity(),r.copy(M.matrixWorld),r.premultiply(g),o.extractRotation(r),S.halfWidth.set(M.width*.5,0,0),S.halfHeight.set(0,M.height*.5,0),S.halfWidth.applyMatrix4(o),S.halfHeight.applyMatrix4(o),m++}else if(M.isPointLight){let S=i.point[h];S.position.setFromMatrixPosition(M.matrixWorld),S.position.applyMatrix4(g),h++}else if(M.isHemisphereLight){let S=i.hemi[v];S.direction.setFromMatrixPosition(M.matrixWorld),S.direction.transformDirection(g),v++}}}return{setup:a,setupView:l,state:i}}function kd(n){let e=new H_(n),t=[],i=[],s=[];function r(h){d.camera=h,t.length=0,i.length=0,s.length=0}function o(h){t.push(h)}function a(h){i.push(h)}function l(h){s.push(h)}function c(){e.setup(t)}function u(h){e.setupView(t,h)}let d={lightsArray:t,shadowsArray:i,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:d,setupLights:c,setupLightsView:u,pushLight:o,pushShadow:a,pushLightProbeGrid:l}}function W_(n){let e=new WeakMap;function t(s,r=0){let o=e.get(s),a;return o===void 0?(a=new kd(n),e.set(s,[a])):r>=o.length?(a=new kd(n),o.push(a)):a=o[r],a}function i(){e=new WeakMap}return{get:t,dispose:i}}var X_=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,q_=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,Y_=[new P(1,0,0),new P(-1,0,0),new P(0,1,0),new P(0,-1,0),new P(0,0,1),new P(0,0,-1)],Z_=[new P(0,-1,0),new P(0,-1,0),new P(0,0,1),new P(0,0,-1),new P(0,-1,0),new P(0,-1,0)],Ud=new ft,Mr=new P,oh=new P;function K_(n,e,t){let i=new js,s=new Ee,r=new Ee,o=new vt,a=new Bo,l=new zo,c={},u=t.maxTextureSize,d={[Hi]:Xt,[Xt]:Hi,[Li]:Li},h=new lt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ee},radius:{value:4}},vertexShader:X_,fragmentShader:q_}),f=h.clone();f.defines.HORIZONTAL_PASS=1;let m=new rt;m.setAttribute("position",new ke(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let v=new Kt(m,h),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=ar;let p=this.type;this.render=function(w,R,x){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||w.length===0)return;this.type===Nu&&(Ae("WebGLShadowMap: PCFSoftShadowMap has been deprecated. Using PCFShadowMap instead."),this.type=ar);let A=n.getRenderTarget(),D=n.getActiveCubeFace(),C=n.getActiveMipmapLevel(),N=n.state;N.setBlending(fi),N.buffers.depth.getReversed()===!0?N.buffers.color.setClear(0,0,0,0):N.buffers.color.setClear(1,1,1,1),N.buffers.depth.setTest(!0),N.setScissorTest(!1);let k=p!==this.type;k&&R.traverse(function(G){G.material&&(Array.isArray(G.material)?G.material.forEach(L=>L.needsUpdate=!0):G.material.needsUpdate=!0)});for(let G=0,L=w.length;G<L;G++){let U=w[G],B=U.shadow;if(B===void 0){Ae("WebGLShadowMap:",U,"has no shadow.");continue}if(B.autoUpdate===!1&&B.needsUpdate===!1)continue;s.copy(B.mapSize);let Y=B.getFrameExtents();s.multiply(Y),r.copy(B.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/Y.x),s.x=r.x*Y.x,B.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/Y.y),s.y=r.y*Y.y,B.mapSize.y=r.y));let j=n.state.buffers.depth.getReversed();if(B.camera._reversedDepth=j,B.map===null||k===!0){if(B.map!==null&&(B.map.depthTexture!==null&&(B.map.depthTexture.dispose(),B.map.depthTexture=null),B.map.dispose()),this.type===gs){if(U.isPointLight){Ae("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}B.map=new Ct(s.x,s.y,{format:Mn,type:Vt,minFilter:kt,magFilter:kt,generateMipmaps:!1}),B.map.texture.name=U.name+".shadowMap",B.map.depthTexture=new Yi(s.x,s.y,wi),B.map.depthTexture.name=U.name+".shadowMapDepth",B.map.depthTexture.format=Pi,B.map.depthTexture.compareFunction=null,B.map.depthTexture.minFilter=Dt,B.map.depthTexture.magFilter=Dt}else U.isPointLight?(B.map=new Xa(s.x),B.map.depthTexture=new Uo(s.x,Mi)):(B.map=new Ct(s.x,s.y),B.map.depthTexture=new Yi(s.x,s.y,Mi)),B.map.depthTexture.name=U.name+".shadowMap",B.map.depthTexture.format=Pi,this.type===ar?(B.map.depthTexture.compareFunction=j?Ga:za,B.map.depthTexture.minFilter=kt,B.map.depthTexture.magFilter=kt):(B.map.depthTexture.compareFunction=null,B.map.depthTexture.minFilter=Dt,B.map.depthTexture.magFilter=Dt);B.camera.updateProjectionMatrix()}let le=B.map.isWebGLCubeRenderTarget?6:1;for(let ye=0;ye<le;ye++){if(B.map.isWebGLCubeRenderTarget)n.setRenderTarget(B.map,ye),n.clear();else{ye===0&&(n.setRenderTarget(B.map),n.clear());let Se=B.getViewport(ye);o.set(r.x*Se.x,r.y*Se.y,r.x*Se.z,r.y*Se.w),N.viewport(o)}if(U.isPointLight){let Se=B.camera,Xe=B.matrix,Je=U.distance||Se.far;Je!==Se.far&&(Se.far=Je,Se.updateProjectionMatrix()),Mr.setFromMatrixPosition(U.matrixWorld),Se.position.copy(Mr),oh.copy(Se.position),oh.add(Y_[ye]),Se.up.copy(Z_[ye]),Se.lookAt(oh),Se.updateMatrixWorld(),Xe.makeTranslation(-Mr.x,-Mr.y,-Mr.z),Ud.multiplyMatrices(Se.projectionMatrix,Se.matrixWorldInverse),B._frustum.setFromProjectionMatrix(Ud,Se.coordinateSystem,Se.reversedDepth)}else B.updateMatrices(U);i=B.getFrustum(),S(R,x,B.camera,U,this.type)}B.isPointLightShadow!==!0&&this.type===gs&&y(B,x),B.needsUpdate=!1}p=this.type,g.needsUpdate=!1,n.setRenderTarget(A,D,C)};function y(w,R){let x=e.update(v);h.defines.VSM_SAMPLES!==w.blurSamples&&(h.defines.VSM_SAMPLES=w.blurSamples,f.defines.VSM_SAMPLES=w.blurSamples,h.needsUpdate=!0,f.needsUpdate=!0),w.mapPass===null&&(w.mapPass=new Ct(s.x,s.y,{format:Mn,type:Vt})),h.uniforms.shadow_pass.value=w.map.depthTexture,h.uniforms.resolution.value=w.mapSize,h.uniforms.radius.value=w.radius,n.setRenderTarget(w.mapPass),n.clear(),n.renderBufferDirect(R,null,x,h,v,null),f.uniforms.shadow_pass.value=w.mapPass.texture,f.uniforms.resolution.value=w.mapSize,f.uniforms.radius.value=w.radius,n.setRenderTarget(w.map),n.clear(),n.renderBufferDirect(R,null,x,f,v,null)}function M(w,R,x,A){let D=null,C=x.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(C!==void 0)D=C;else if(D=x.isPointLight===!0?l:a,n.localClippingEnabled&&R.clipShadows===!0&&Array.isArray(R.clippingPlanes)&&R.clippingPlanes.length!==0||R.displacementMap&&R.displacementScale!==0||R.alphaMap&&R.alphaTest>0||R.map&&R.alphaTest>0||R.alphaToCoverage===!0){let N=D.uuid,k=R.uuid,G=c[N];G===void 0&&(G={},c[N]=G);let L=G[k];L===void 0&&(L=D.clone(),G[k]=L,R.addEventListener("dispose",T)),D=L}if(D.visible=R.visible,D.wireframe=R.wireframe,A===gs?D.side=R.shadowSide!==null?R.shadowSide:R.side:D.side=R.shadowSide!==null?R.shadowSide:d[R.side],D.alphaMap=R.alphaMap,D.alphaTest=R.alphaToCoverage===!0?.5:R.alphaTest,D.map=R.map,D.clipShadows=R.clipShadows,D.clippingPlanes=R.clippingPlanes,D.clipIntersection=R.clipIntersection,D.displacementMap=R.displacementMap,D.displacementScale=R.displacementScale,D.displacementBias=R.displacementBias,D.wireframeLinewidth=R.wireframeLinewidth,D.linewidth=R.linewidth,x.isPointLight===!0&&D.isMeshDistanceMaterial===!0){let N=n.properties.get(D);N.light=x}return D}function S(w,R,x,A,D){if(w.visible===!1)return;if(w.layers.test(R.layers)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&D===gs)&&(!w.frustumCulled||i.intersectsObject(w))){w.modelViewMatrix.multiplyMatrices(x.matrixWorldInverse,w.matrixWorld);let k=e.update(w),G=w.material;if(Array.isArray(G)){let L=k.groups;for(let U=0,B=L.length;U<B;U++){let Y=L[U],j=G[Y.materialIndex];if(j&&j.visible){let le=M(w,j,A,D);w.onBeforeShadow(n,w,R,x,k,le,Y),n.renderBufferDirect(x,null,k,le,w,Y),w.onAfterShadow(n,w,R,x,k,le,Y)}}}else if(G.visible){let L=M(w,G,A,D);w.onBeforeShadow(n,w,R,x,k,L,null),n.renderBufferDirect(x,null,k,L,w,null),w.onAfterShadow(n,w,R,x,k,L,null)}}let N=w.children;for(let k=0,G=N.length;k<G;k++)S(N[k],R,x,A,D)}function T(w){w.target.removeEventListener("dispose",T);for(let x in c){let A=c[x],D=w.target.uuid;D in A&&(A[D].dispose(),delete A[D])}}}function $_(n,e){function t(){let I=!1,ie=new vt,q=null,me=new vt(0,0,0,0);return{setMask:function(oe){q!==oe&&!I&&(n.colorMask(oe,oe,oe,oe),q=oe)},setLocked:function(oe){I=oe},setClear:function(oe,J,Me,Ne,_t){_t===!0&&(oe*=Ne,J*=Ne,Me*=Ne),ie.set(oe,J,Me,Ne),me.equals(ie)===!1&&(n.clearColor(oe,J,Me,Ne),me.copy(ie))},reset:function(){I=!1,q=null,me.set(-1,0,0,0)}}}function i(){let I=!1,ie=!1,q=null,me=null,oe=null;return{setReversed:function(J){if(ie!==J){let Me=e.get("EXT_clip_control");J?Me.clipControlEXT(Me.LOWER_LEFT_EXT,Me.ZERO_TO_ONE_EXT):Me.clipControlEXT(Me.LOWER_LEFT_EXT,Me.NEGATIVE_ONE_TO_ONE_EXT),ie=J;let Ne=oe;oe=null,this.setClear(Ne)}},getReversed:function(){return ie},setTest:function(J){J?se(n.DEPTH_TEST):Ce(n.DEPTH_TEST)},setMask:function(J){q!==J&&!I&&(n.depthMask(J),q=J)},setFunc:function(J){if(ie&&(J=fd[J]),me!==J){switch(J){case _o:n.depthFunc(n.NEVER);break;case yo:n.depthFunc(n.ALWAYS);break;case bo:n.depthFunc(n.LESS);break;case Fn:n.depthFunc(n.LEQUAL);break;case So:n.depthFunc(n.EQUAL);break;case Mo:n.depthFunc(n.GEQUAL);break;case wo:n.depthFunc(n.GREATER);break;case To:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}me=J}},setLocked:function(J){I=J},setClear:function(J){oe!==J&&(oe=J,ie&&(J=1-J),n.clearDepth(J))},reset:function(){I=!1,q=null,me=null,oe=null,ie=!1}}}function s(){let I=!1,ie=null,q=null,me=null,oe=null,J=null,Me=null,Ne=null,_t=null;return{setTest:function(et){I||(et?se(n.STENCIL_TEST):Ce(n.STENCIL_TEST))},setMask:function(et){ie!==et&&!I&&(n.stencilMask(et),ie=et)},setFunc:function(et,Fi,Ei){(q!==et||me!==Fi||oe!==Ei)&&(n.stencilFunc(et,Fi,Ei),q=et,me=Fi,oe=Ei)},setOp:function(et,Fi,Ei){(J!==et||Me!==Fi||Ne!==Ei)&&(n.stencilOp(et,Fi,Ei),J=et,Me=Fi,Ne=Ei)},setLocked:function(et){I=et},setClear:function(et){_t!==et&&(n.clearStencil(et),_t=et)},reset:function(){I=!1,ie=null,q=null,me=null,oe=null,J=null,Me=null,Ne=null,_t=null}}}let r=new t,o=new i,a=new s,l=new WeakMap,c=new WeakMap,u={},d={},h={},f=new WeakMap,m=[],v=null,g=!1,p=null,y=null,M=null,S=null,T=null,w=null,R=null,x=new _e(0,0,0),A=0,D=!1,C=null,N=null,k=null,G=null,L=null,U=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),B=!1,Y=0,j=n.getParameter(n.VERSION);j.indexOf("WebGL")!==-1?(Y=parseFloat(/^WebGL (\d)/.exec(j)[1]),B=Y>=1):j.indexOf("OpenGL ES")!==-1&&(Y=parseFloat(/^OpenGL ES (\d)/.exec(j)[1]),B=Y>=2);let le=null,ye={},Se=n.getParameter(n.SCISSOR_BOX),Xe=n.getParameter(n.VIEWPORT),Je=new vt().fromArray(Se),Ue=new vt().fromArray(Xe);function $(I,ie,q,me){let oe=new Uint8Array(4),J=n.createTexture();n.bindTexture(I,J),n.texParameteri(I,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(I,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Me=0;Me<q;Me++)I===n.TEXTURE_3D||I===n.TEXTURE_2D_ARRAY?n.texImage3D(ie,0,n.RGBA,1,1,me,0,n.RGBA,n.UNSIGNED_BYTE,oe):n.texImage2D(ie+Me,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,oe);return J}let fe={};fe[n.TEXTURE_2D]=$(n.TEXTURE_2D,n.TEXTURE_2D,1),fe[n.TEXTURE_CUBE_MAP]=$(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),fe[n.TEXTURE_2D_ARRAY]=$(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),fe[n.TEXTURE_3D]=$(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),se(n.DEPTH_TEST),o.setFunc(Fn),Et(!1),dt(Ac),se(n.CULL_FACE),ct(fi);function se(I){u[I]!==!0&&(n.enable(I),u[I]=!0)}function Ce(I){u[I]!==!1&&(n.disable(I),u[I]=!1)}function De(I,ie){return h[I]!==ie?(n.bindFramebuffer(I,ie),h[I]=ie,I===n.DRAW_FRAMEBUFFER&&(h[n.FRAMEBUFFER]=ie),I===n.FRAMEBUFFER&&(h[n.DRAW_FRAMEBUFFER]=ie),!0):!1}function Pe(I,ie){let q=m,me=!1;if(I){q=f.get(ie),q===void 0&&(q=[],f.set(ie,q));let oe=I.textures;if(q.length!==oe.length||q[0]!==n.COLOR_ATTACHMENT0){for(let J=0,Me=oe.length;J<Me;J++)q[J]=n.COLOR_ATTACHMENT0+J;q.length=oe.length,me=!0}}else q[0]!==n.BACK&&(q[0]=n.BACK,me=!0);me&&n.drawBuffers(q)}function ut(I){return v!==I?(n.useProgram(I),v=I,!0):!1}let qe={[cn]:n.FUNC_ADD,[ku]:n.FUNC_SUBTRACT,[Uu]:n.FUNC_REVERSE_SUBTRACT};qe[Ou]=n.MIN,qe[Bu]=n.MAX;let Qe={[zu]:n.ZERO,[Gu]:n.ONE,[Vu]:n.SRC_COLOR,[vo]:n.SRC_ALPHA,[Zu]:n.SRC_ALPHA_SATURATE,[qu]:n.DST_COLOR,[Wu]:n.DST_ALPHA,[Hu]:n.ONE_MINUS_SRC_COLOR,[xo]:n.ONE_MINUS_SRC_ALPHA,[Yu]:n.ONE_MINUS_DST_COLOR,[Xu]:n.ONE_MINUS_DST_ALPHA,[Ku]:n.CONSTANT_COLOR,[$u]:n.ONE_MINUS_CONSTANT_COLOR,[ju]:n.CONSTANT_ALPHA,[Ju]:n.ONE_MINUS_CONSTANT_ALPHA};function ct(I,ie,q,me,oe,J,Me,Ne,_t,et){if(I===fi){g===!0&&(Ce(n.BLEND),g=!1);return}if(g===!1&&(se(n.BLEND),g=!0),I!==Fu){if(I!==p||et!==D){if((y!==cn||T!==cn)&&(n.blendEquation(n.FUNC_ADD),y=cn,T=cn),et)switch(I){case Nn:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case xn:n.blendFunc(n.ONE,n.ONE);break;case Cc:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Rc:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:Re("WebGLState: Invalid blending: ",I);break}else switch(I){case Nn:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case xn:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case Cc:Re("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Rc:Re("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Re("WebGLState: Invalid blending: ",I);break}M=null,S=null,w=null,R=null,x.set(0,0,0),A=0,p=I,D=et}return}oe=oe||ie,J=J||q,Me=Me||me,(ie!==y||oe!==T)&&(n.blendEquationSeparate(qe[ie],qe[oe]),y=ie,T=oe),(q!==M||me!==S||J!==w||Me!==R)&&(n.blendFuncSeparate(Qe[q],Qe[me],Qe[J],Qe[Me]),M=q,S=me,w=J,R=Me),(Ne.equals(x)===!1||_t!==A)&&(n.blendColor(Ne.r,Ne.g,Ne.b,_t),x.copy(Ne),A=_t),p=I,D=!1}function He(I,ie){I.side===Li?Ce(n.CULL_FACE):se(n.CULL_FACE);let q=I.side===Xt;ie&&(q=!q),Et(q),I.blending===Nn&&I.transparent===!1?ct(fi):ct(I.blending,I.blendEquation,I.blendSrc,I.blendDst,I.blendEquationAlpha,I.blendSrcAlpha,I.blendDstAlpha,I.blendColor,I.blendAlpha,I.premultipliedAlpha),o.setFunc(I.depthFunc),o.setTest(I.depthTest),o.setMask(I.depthWrite),r.setMask(I.colorWrite);let me=I.stencilWrite;a.setTest(me),me&&(a.setMask(I.stencilWriteMask),a.setFunc(I.stencilFunc,I.stencilRef,I.stencilFuncMask),a.setOp(I.stencilFail,I.stencilZFail,I.stencilZPass)),F(I.polygonOffset,I.polygonOffsetFactor,I.polygonOffsetUnits),I.alphaToCoverage===!0?se(n.SAMPLE_ALPHA_TO_COVERAGE):Ce(n.SAMPLE_ALPHA_TO_COVERAGE)}function Et(I){C!==I&&(I?n.frontFace(n.CW):n.frontFace(n.CCW),C=I)}function dt(I){I!==Iu?(se(n.CULL_FACE),I!==N&&(I===Ac?n.cullFace(n.BACK):I===Du?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):Ce(n.CULL_FACE),N=I}function Jt(I){I!==k&&(B&&n.lineWidth(I),k=I)}function F(I,ie,q){I?(se(n.POLYGON_OFFSET_FILL),(G!==ie||L!==q)&&(G=ie,L=q,o.getReversed()&&(ie=-ie),n.polygonOffset(ie,q))):Ce(n.POLYGON_OFFSET_FILL)}function At(I){I?se(n.SCISSOR_TEST):Ce(n.SCISSOR_TEST)}function Ye(I){I===void 0&&(I=n.TEXTURE0+U-1),le!==I&&(n.activeTexture(I),le=I)}function ot(I,ie,q){q===void 0&&(le===null?q=n.TEXTURE0+U-1:q=le);let me=ye[q];me===void 0&&(me={type:void 0,texture:void 0},ye[q]=me),(me.type!==I||me.texture!==ie)&&(le!==q&&(n.activeTexture(q),le=q),n.bindTexture(I,ie||fe[I]),me.type=I,me.texture=ie)}function ce(){let I=ye[le];I!==void 0&&I.type!==void 0&&(n.bindTexture(I.type,null),I.type=void 0,I.texture=void 0)}function pt(){try{n.compressedTexImage2D(...arguments)}catch(I){Re("WebGLState:",I)}}function E(){try{n.compressedTexImage3D(...arguments)}catch(I){Re("WebGLState:",I)}}function _(){try{n.texSubImage2D(...arguments)}catch(I){Re("WebGLState:",I)}}function z(){try{n.texSubImage3D(...arguments)}catch(I){Re("WebGLState:",I)}}function Z(){try{n.compressedTexSubImage2D(...arguments)}catch(I){Re("WebGLState:",I)}}function Q(){try{n.compressedTexSubImage3D(...arguments)}catch(I){Re("WebGLState:",I)}}function ee(){try{n.texStorage2D(...arguments)}catch(I){Re("WebGLState:",I)}}function ae(){try{n.texStorage3D(...arguments)}catch(I){Re("WebGLState:",I)}}function X(){try{n.texImage2D(...arguments)}catch(I){Re("WebGLState:",I)}}function K(){try{n.texImage3D(...arguments)}catch(I){Re("WebGLState:",I)}}function pe(I){return d[I]!==void 0?d[I]:n.getParameter(I)}function ve(I,ie){d[I]!==ie&&(n.pixelStorei(I,ie),d[I]=ie)}function re(I){Je.equals(I)===!1&&(n.scissor(I.x,I.y,I.z,I.w),Je.copy(I))}function te(I){Ue.equals(I)===!1&&(n.viewport(I.x,I.y,I.z,I.w),Ue.copy(I))}function Le(I,ie){let q=c.get(ie);q===void 0&&(q=new WeakMap,c.set(ie,q));let me=q.get(I);me===void 0&&(me=n.getUniformBlockIndex(ie,I.name),q.set(I,me))}function Oe(I,ie){let me=c.get(ie).get(I);l.get(ie)!==me&&(n.uniformBlockBinding(ie,me,I.__bindingPointIndex),l.set(ie,me))}function Ke(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),o.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),n.pixelStorei(n.PACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.pixelStorei(n.PACK_ROW_LENGTH,0),n.pixelStorei(n.PACK_SKIP_PIXELS,0),n.pixelStorei(n.PACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_ROW_LENGTH,0),n.pixelStorei(n.UNPACK_IMAGE_HEIGHT,0),n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_SKIP_IMAGES,0),u={},d={},le=null,ye={},h={},f=new WeakMap,m=[],v=null,g=!1,p=null,y=null,M=null,S=null,T=null,w=null,R=null,x=new _e(0,0,0),A=0,D=!1,C=null,N=null,k=null,G=null,L=null,Je.set(0,0,n.canvas.width,n.canvas.height),Ue.set(0,0,n.canvas.width,n.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:se,disable:Ce,bindFramebuffer:De,drawBuffers:Pe,useProgram:ut,setBlending:ct,setMaterial:He,setFlipSided:Et,setCullFace:dt,setLineWidth:Jt,setPolygonOffset:F,setScissorTest:At,activeTexture:Ye,bindTexture:ot,unbindTexture:ce,compressedTexImage2D:pt,compressedTexImage3D:E,texImage2D:X,texImage3D:K,pixelStorei:ve,getParameter:pe,updateUBOMapping:Le,uniformBlockBinding:Oe,texStorage2D:ee,texStorage3D:ae,texSubImage2D:_,texSubImage3D:z,compressedTexSubImage2D:Z,compressedTexSubImage3D:Q,scissor:re,viewport:te,reset:Ke}}function j_(n,e,t,i,s,r,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Ee,u=new WeakMap,d=new Set,h,f=new WeakMap,m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function v(E,_){return m?new OffscreenCanvas(E,_):Xs("canvas")}function g(E,_,z){let Z=1,Q=pt(E);if((Q.width>z||Q.height>z)&&(Z=z/Math.max(Q.width,Q.height)),Z<1)if(typeof HTMLImageElement<"u"&&E instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&E instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&E instanceof ImageBitmap||typeof VideoFrame<"u"&&E instanceof VideoFrame){let ee=Math.floor(Z*Q.width),ae=Math.floor(Z*Q.height);h===void 0&&(h=v(ee,ae));let X=_?v(ee,ae):h;return X.width=ee,X.height=ae,X.getContext("2d").drawImage(E,0,0,ee,ae),Ae("WebGLRenderer: Texture has been resized from ("+Q.width+"x"+Q.height+") to ("+ee+"x"+ae+")."),X}else return"data"in E&&Ae("WebGLRenderer: Image in DataTexture is too big ("+Q.width+"x"+Q.height+")."),E;return E}function p(E){return E.generateMipmaps}function y(E){n.generateMipmap(E)}function M(E){return E.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:E.isWebGL3DRenderTarget?n.TEXTURE_3D:E.isWebGLArrayRenderTarget||E.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function S(E,_,z,Z,Q,ee=!1){if(E!==null){if(n[E]!==void 0)return n[E];Ae("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+E+"'")}let ae;Z&&(ae=e.get("EXT_texture_norm16"),ae||Ae("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let X=_;if(_===n.RED&&(z===n.FLOAT&&(X=n.R32F),z===n.HALF_FLOAT&&(X=n.R16F),z===n.UNSIGNED_BYTE&&(X=n.R8),z===n.UNSIGNED_SHORT&&ae&&(X=ae.R16_EXT),z===n.SHORT&&ae&&(X=ae.R16_SNORM_EXT)),_===n.RED_INTEGER&&(z===n.UNSIGNED_BYTE&&(X=n.R8UI),z===n.UNSIGNED_SHORT&&(X=n.R16UI),z===n.UNSIGNED_INT&&(X=n.R32UI),z===n.BYTE&&(X=n.R8I),z===n.SHORT&&(X=n.R16I),z===n.INT&&(X=n.R32I)),_===n.RG&&(z===n.FLOAT&&(X=n.RG32F),z===n.HALF_FLOAT&&(X=n.RG16F),z===n.UNSIGNED_BYTE&&(X=n.RG8),z===n.UNSIGNED_SHORT&&ae&&(X=ae.RG16_EXT),z===n.SHORT&&ae&&(X=ae.RG16_SNORM_EXT)),_===n.RG_INTEGER&&(z===n.UNSIGNED_BYTE&&(X=n.RG8UI),z===n.UNSIGNED_SHORT&&(X=n.RG16UI),z===n.UNSIGNED_INT&&(X=n.RG32UI),z===n.BYTE&&(X=n.RG8I),z===n.SHORT&&(X=n.RG16I),z===n.INT&&(X=n.RG32I)),_===n.RGB_INTEGER&&(z===n.UNSIGNED_BYTE&&(X=n.RGB8UI),z===n.UNSIGNED_SHORT&&(X=n.RGB16UI),z===n.UNSIGNED_INT&&(X=n.RGB32UI),z===n.BYTE&&(X=n.RGB8I),z===n.SHORT&&(X=n.RGB16I),z===n.INT&&(X=n.RGB32I)),_===n.RGBA_INTEGER&&(z===n.UNSIGNED_BYTE&&(X=n.RGBA8UI),z===n.UNSIGNED_SHORT&&(X=n.RGBA16UI),z===n.UNSIGNED_INT&&(X=n.RGBA32UI),z===n.BYTE&&(X=n.RGBA8I),z===n.SHORT&&(X=n.RGBA16I),z===n.INT&&(X=n.RGBA32I)),_===n.RGB&&(z===n.UNSIGNED_SHORT&&ae&&(X=ae.RGB16_EXT),z===n.SHORT&&ae&&(X=ae.RGB16_SNORM_EXT),z===n.UNSIGNED_INT_5_9_9_9_REV&&(X=n.RGB9_E5),z===n.UNSIGNED_INT_10F_11F_11F_REV&&(X=n.R11F_G11F_B10F)),_===n.RGBA){let K=ee?Hs:Ve.getTransfer(Q);z===n.FLOAT&&(X=n.RGBA32F),z===n.HALF_FLOAT&&(X=n.RGBA16F),z===n.UNSIGNED_BYTE&&(X=K===$e?n.SRGB8_ALPHA8:n.RGBA8),z===n.UNSIGNED_SHORT&&ae&&(X=ae.RGBA16_EXT),z===n.SHORT&&ae&&(X=ae.RGBA16_SNORM_EXT),z===n.UNSIGNED_SHORT_4_4_4_4&&(X=n.RGBA4),z===n.UNSIGNED_SHORT_5_5_5_1&&(X=n.RGB5_A1)}return(X===n.R16F||X===n.R32F||X===n.RG16F||X===n.RG32F||X===n.RGBA16F||X===n.RGBA32F)&&e.get("EXT_color_buffer_float"),X}function T(E,_){let z;return E?_===null||_===Mi||_===xs?z=n.DEPTH24_STENCIL8:_===wi?z=n.DEPTH32F_STENCIL8:_===vs&&(z=n.DEPTH24_STENCIL8,Ae("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):_===null||_===Mi||_===xs?z=n.DEPTH_COMPONENT24:_===wi?z=n.DEPTH_COMPONENT32F:_===vs&&(z=n.DEPTH_COMPONENT16),z}function w(E,_){return p(E)===!0||E.isFramebufferTexture&&E.minFilter!==Dt&&E.minFilter!==kt?Math.log2(Math.max(_.width,_.height))+1:E.mipmaps!==void 0&&E.mipmaps.length>0?E.mipmaps.length:E.isCompressedTexture&&Array.isArray(E.image)?_.mipmaps.length:1}function R(E){let _=E.target;_.removeEventListener("dispose",R),A(_),_.isVideoTexture&&u.delete(_),_.isHTMLTexture&&d.delete(_)}function x(E){let _=E.target;_.removeEventListener("dispose",x),C(_)}function A(E){let _=i.get(E);if(_.__webglInit===void 0)return;let z=E.source,Z=f.get(z);if(Z){let Q=Z[_.__cacheKey];Q.usedTimes--,Q.usedTimes===0&&D(E),Object.keys(Z).length===0&&f.delete(z)}i.remove(E)}function D(E){let _=i.get(E);n.deleteTexture(_.__webglTexture);let z=E.source,Z=f.get(z);delete Z[_.__cacheKey],o.memory.textures--}function C(E){let _=i.get(E);if(E.depthTexture&&(E.depthTexture.dispose(),i.remove(E.depthTexture)),E.isWebGLCubeRenderTarget)for(let Z=0;Z<6;Z++){if(Array.isArray(_.__webglFramebuffer[Z]))for(let Q=0;Q<_.__webglFramebuffer[Z].length;Q++)n.deleteFramebuffer(_.__webglFramebuffer[Z][Q]);else n.deleteFramebuffer(_.__webglFramebuffer[Z]);_.__webglDepthbuffer&&n.deleteRenderbuffer(_.__webglDepthbuffer[Z])}else{if(Array.isArray(_.__webglFramebuffer))for(let Z=0;Z<_.__webglFramebuffer.length;Z++)n.deleteFramebuffer(_.__webglFramebuffer[Z]);else n.deleteFramebuffer(_.__webglFramebuffer);if(_.__webglDepthbuffer&&n.deleteRenderbuffer(_.__webglDepthbuffer),_.__webglMultisampledFramebuffer&&n.deleteFramebuffer(_.__webglMultisampledFramebuffer),_.__webglColorRenderbuffer)for(let Z=0;Z<_.__webglColorRenderbuffer.length;Z++)_.__webglColorRenderbuffer[Z]&&n.deleteRenderbuffer(_.__webglColorRenderbuffer[Z]);_.__webglDepthRenderbuffer&&n.deleteRenderbuffer(_.__webglDepthRenderbuffer)}let z=E.textures;for(let Z=0,Q=z.length;Z<Q;Z++){let ee=i.get(z[Z]);ee.__webglTexture&&(n.deleteTexture(ee.__webglTexture),o.memory.textures--),i.remove(z[Z])}i.remove(E)}let N=0;function k(){N=0}function G(){return N}function L(E){N=E}function U(){let E=N;return E>=s.maxTextures&&Ae("WebGLTextures: Trying to use "+E+" texture units while this GPU supports only "+s.maxTextures),N+=1,E}function B(E){let _=[];return _.push(E.wrapS),_.push(E.wrapT),_.push(E.wrapR||0),_.push(E.magFilter),_.push(E.minFilter),_.push(E.anisotropy),_.push(E.internalFormat),_.push(E.format),_.push(E.type),_.push(E.generateMipmaps),_.push(E.premultiplyAlpha),_.push(E.flipY),_.push(E.unpackAlignment),_.push(E.colorSpace),_.join()}function Y(E,_){let z=i.get(E);if(E.isVideoTexture&&ot(E),E.isRenderTargetTexture===!1&&E.isExternalTexture!==!0&&E.version>0&&z.__version!==E.version){let Z=E.image;if(Z===null)Ae("WebGLRenderer: Texture marked for update but no image data found.");else if(Z.complete===!1)Ae("WebGLRenderer: Texture marked for update but image is incomplete");else{Ce(z,E,_);return}}else E.isExternalTexture&&(z.__webglTexture=E.sourceTexture?E.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,z.__webglTexture,n.TEXTURE0+_)}function j(E,_){let z=i.get(E);if(E.isRenderTargetTexture===!1&&E.version>0&&z.__version!==E.version){Ce(z,E,_);return}else E.isExternalTexture&&(z.__webglTexture=E.sourceTexture?E.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,z.__webglTexture,n.TEXTURE0+_)}function le(E,_){let z=i.get(E);if(E.isRenderTargetTexture===!1&&E.version>0&&z.__version!==E.version){Ce(z,E,_);return}t.bindTexture(n.TEXTURE_3D,z.__webglTexture,n.TEXTURE0+_)}function ye(E,_){let z=i.get(E);if(E.isCubeDepthTexture!==!0&&E.version>0&&z.__version!==E.version){De(z,E,_);return}t.bindTexture(n.TEXTURE_CUBE_MAP,z.__webglTexture,n.TEXTURE0+_)}let Se={[Eo]:n.REPEAT,[Ri]:n.CLAMP_TO_EDGE,[Ao]:n.MIRRORED_REPEAT},Xe={[Dt]:n.NEAREST,[td]:n.NEAREST_MIPMAP_NEAREST,[mr]:n.NEAREST_MIPMAP_LINEAR,[kt]:n.LINEAR,[na]:n.LINEAR_MIPMAP_NEAREST,[bn]:n.LINEAR_MIPMAP_LINEAR},Je={[sd]:n.NEVER,[cd]:n.ALWAYS,[rd]:n.LESS,[za]:n.LEQUAL,[od]:n.EQUAL,[Ga]:n.GEQUAL,[ad]:n.GREATER,[ld]:n.NOTEQUAL};function Ue(E,_){if(_.type===wi&&e.has("OES_texture_float_linear")===!1&&(_.magFilter===kt||_.magFilter===na||_.magFilter===mr||_.magFilter===bn||_.minFilter===kt||_.minFilter===na||_.minFilter===mr||_.minFilter===bn)&&Ae("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(E,n.TEXTURE_WRAP_S,Se[_.wrapS]),n.texParameteri(E,n.TEXTURE_WRAP_T,Se[_.wrapT]),(E===n.TEXTURE_3D||E===n.TEXTURE_2D_ARRAY)&&n.texParameteri(E,n.TEXTURE_WRAP_R,Se[_.wrapR]),n.texParameteri(E,n.TEXTURE_MAG_FILTER,Xe[_.magFilter]),n.texParameteri(E,n.TEXTURE_MIN_FILTER,Xe[_.minFilter]),_.compareFunction&&(n.texParameteri(E,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(E,n.TEXTURE_COMPARE_FUNC,Je[_.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(_.magFilter===Dt||_.minFilter!==mr&&_.minFilter!==bn||_.type===wi&&e.has("OES_texture_float_linear")===!1)return;if(_.anisotropy>1||i.get(_).__currentAnisotropy){let z=e.get("EXT_texture_filter_anisotropic");n.texParameterf(E,z.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(_.anisotropy,s.getMaxAnisotropy())),i.get(_).__currentAnisotropy=_.anisotropy}}}function $(E,_){let z=!1;E.__webglInit===void 0&&(E.__webglInit=!0,_.addEventListener("dispose",R));let Z=_.source,Q=f.get(Z);Q===void 0&&(Q={},f.set(Z,Q));let ee=B(_);if(ee!==E.__cacheKey){Q[ee]===void 0&&(Q[ee]={texture:n.createTexture(),usedTimes:0},o.memory.textures++,z=!0),Q[ee].usedTimes++;let ae=Q[E.__cacheKey];ae!==void 0&&(Q[E.__cacheKey].usedTimes--,ae.usedTimes===0&&D(_)),E.__cacheKey=ee,E.__webglTexture=Q[ee].texture}return z}function fe(E,_,z){return Math.floor(Math.floor(E/z)/_)}function se(E,_,z,Z){let ee=E.updateRanges;if(ee.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,_.width,_.height,z,Z,_.data);else{ee.sort((ve,re)=>ve.start-re.start);let ae=0;for(let ve=1;ve<ee.length;ve++){let re=ee[ae],te=ee[ve],Le=re.start+re.count,Oe=fe(te.start,_.width,4),Ke=fe(re.start,_.width,4);te.start<=Le+1&&Oe===Ke&&fe(te.start+te.count-1,_.width,4)===Oe?re.count=Math.max(re.count,te.start+te.count-re.start):(++ae,ee[ae]=te)}ee.length=ae+1;let X=t.getParameter(n.UNPACK_ROW_LENGTH),K=t.getParameter(n.UNPACK_SKIP_PIXELS),pe=t.getParameter(n.UNPACK_SKIP_ROWS);t.pixelStorei(n.UNPACK_ROW_LENGTH,_.width);for(let ve=0,re=ee.length;ve<re;ve++){let te=ee[ve],Le=Math.floor(te.start/4),Oe=Math.ceil(te.count/4),Ke=Le%_.width,I=Math.floor(Le/_.width),ie=Oe,q=1;t.pixelStorei(n.UNPACK_SKIP_PIXELS,Ke),t.pixelStorei(n.UNPACK_SKIP_ROWS,I),t.texSubImage2D(n.TEXTURE_2D,0,Ke,I,ie,q,z,Z,_.data)}E.clearUpdateRanges(),t.pixelStorei(n.UNPACK_ROW_LENGTH,X),t.pixelStorei(n.UNPACK_SKIP_PIXELS,K),t.pixelStorei(n.UNPACK_SKIP_ROWS,pe)}}function Ce(E,_,z){let Z=n.TEXTURE_2D;(_.isDataArrayTexture||_.isCompressedArrayTexture)&&(Z=n.TEXTURE_2D_ARRAY),_.isData3DTexture&&(Z=n.TEXTURE_3D);let Q=$(E,_),ee=_.source;t.bindTexture(Z,E.__webglTexture,n.TEXTURE0+z);let ae=i.get(ee);if(ee.version!==ae.__version||Q===!0){if(t.activeTexture(n.TEXTURE0+z),(typeof ImageBitmap<"u"&&_.image instanceof ImageBitmap)===!1){let q=Ve.getPrimaries(Ve.workingColorSpace),me=_.colorSpace===Zi?null:Ve.getPrimaries(_.colorSpace),oe=_.colorSpace===Zi||q===me?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,_.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,_.premultiplyAlpha),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,oe)}t.pixelStorei(n.UNPACK_ALIGNMENT,_.unpackAlignment);let K=g(_.image,!1,s.maxTextureSize);K=ce(_,K);let pe=r.convert(_.format,_.colorSpace),ve=r.convert(_.type),re=S(_.internalFormat,pe,ve,_.normalized,_.colorSpace,_.isVideoTexture);Ue(Z,_);let te,Le=_.mipmaps,Oe=_.isVideoTexture!==!0,Ke=ae.__version===void 0||Q===!0,I=ee.dataReady,ie=w(_,K);if(_.isDepthTexture)re=T(_.format===Sn,_.type),Ke&&(Oe?t.texStorage2D(n.TEXTURE_2D,1,re,K.width,K.height):t.texImage2D(n.TEXTURE_2D,0,re,K.width,K.height,0,pe,ve,null));else if(_.isDataTexture)if(Le.length>0){Oe&&Ke&&t.texStorage2D(n.TEXTURE_2D,ie,re,Le[0].width,Le[0].height);for(let q=0,me=Le.length;q<me;q++)te=Le[q],Oe?I&&t.texSubImage2D(n.TEXTURE_2D,q,0,0,te.width,te.height,pe,ve,te.data):t.texImage2D(n.TEXTURE_2D,q,re,te.width,te.height,0,pe,ve,te.data);_.generateMipmaps=!1}else Oe?(Ke&&t.texStorage2D(n.TEXTURE_2D,ie,re,K.width,K.height),I&&se(_,K,pe,ve)):t.texImage2D(n.TEXTURE_2D,0,re,K.width,K.height,0,pe,ve,K.data);else if(_.isCompressedTexture)if(_.isCompressedArrayTexture){Oe&&Ke&&t.texStorage3D(n.TEXTURE_2D_ARRAY,ie,re,Le[0].width,Le[0].height,K.depth);for(let q=0,me=Le.length;q<me;q++)if(te=Le[q],_.format!==pi)if(pe!==null)if(Oe){if(I)if(_.layerUpdates.size>0){let oe=Kc(te.width,te.height,_.format,_.type);for(let J of _.layerUpdates){let Me=te.data.subarray(J*oe/te.data.BYTES_PER_ELEMENT,(J+1)*oe/te.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,q,0,0,J,te.width,te.height,1,pe,Me)}_.clearLayerUpdates()}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,q,0,0,0,te.width,te.height,K.depth,pe,te.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,q,re,te.width,te.height,K.depth,0,te.data,0,0);else Ae("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Oe?I&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,q,0,0,0,te.width,te.height,K.depth,pe,ve,te.data):t.texImage3D(n.TEXTURE_2D_ARRAY,q,re,te.width,te.height,K.depth,0,pe,ve,te.data)}else{Oe&&Ke&&t.texStorage2D(n.TEXTURE_2D,ie,re,Le[0].width,Le[0].height);for(let q=0,me=Le.length;q<me;q++)te=Le[q],_.format!==pi?pe!==null?Oe?I&&t.compressedTexSubImage2D(n.TEXTURE_2D,q,0,0,te.width,te.height,pe,te.data):t.compressedTexImage2D(n.TEXTURE_2D,q,re,te.width,te.height,0,te.data):Ae("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Oe?I&&t.texSubImage2D(n.TEXTURE_2D,q,0,0,te.width,te.height,pe,ve,te.data):t.texImage2D(n.TEXTURE_2D,q,re,te.width,te.height,0,pe,ve,te.data)}else if(_.isDataArrayTexture)if(Oe){if(Ke&&t.texStorage3D(n.TEXTURE_2D_ARRAY,ie,re,K.width,K.height,K.depth),I)if(_.layerUpdates.size>0){let q=Kc(K.width,K.height,_.format,_.type);for(let me of _.layerUpdates){let oe=K.data.subarray(me*q/K.data.BYTES_PER_ELEMENT,(me+1)*q/K.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,me,K.width,K.height,1,pe,ve,oe)}_.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,K.width,K.height,K.depth,pe,ve,K.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,re,K.width,K.height,K.depth,0,pe,ve,K.data);else if(_.isData3DTexture)Oe?(Ke&&t.texStorage3D(n.TEXTURE_3D,ie,re,K.width,K.height,K.depth),I&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,K.width,K.height,K.depth,pe,ve,K.data)):t.texImage3D(n.TEXTURE_3D,0,re,K.width,K.height,K.depth,0,pe,ve,K.data);else if(_.isFramebufferTexture){if(Ke)if(Oe)t.texStorage2D(n.TEXTURE_2D,ie,re,K.width,K.height);else{let q=K.width,me=K.height;for(let oe=0;oe<ie;oe++)t.texImage2D(n.TEXTURE_2D,oe,re,q,me,0,pe,ve,null),q>>=1,me>>=1}}else if(_.isHTMLTexture){if("texElementImage2D"in n){let q=n.canvas;if(q.hasAttribute("layoutsubtree")||q.setAttribute("layoutsubtree","true"),K.parentNode!==q){q.appendChild(K),d.add(_),q.onpaint=Ne=>{let _t=Ne.changedElements;for(let et of d)_t.includes(et.image)&&(et.needsUpdate=!0)},q.requestPaint();return}let me=0,oe=n.RGBA,J=n.RGBA,Me=n.UNSIGNED_BYTE;n.texElementImage2D(n.TEXTURE_2D,me,oe,J,Me,K),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)}}else if(Le.length>0){if(Oe&&Ke){let q=pt(Le[0]);t.texStorage2D(n.TEXTURE_2D,ie,re,q.width,q.height)}for(let q=0,me=Le.length;q<me;q++)te=Le[q],Oe?I&&t.texSubImage2D(n.TEXTURE_2D,q,0,0,pe,ve,te):t.texImage2D(n.TEXTURE_2D,q,re,pe,ve,te);_.generateMipmaps=!1}else if(Oe){if(Ke){let q=pt(K);t.texStorage2D(n.TEXTURE_2D,ie,re,q.width,q.height)}I&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,pe,ve,K)}else t.texImage2D(n.TEXTURE_2D,0,re,pe,ve,K);p(_)&&y(Z),ae.__version=ee.version,_.onUpdate&&_.onUpdate(_)}E.__version=_.version}function De(E,_,z){if(_.image.length!==6)return;let Z=$(E,_),Q=_.source;t.bindTexture(n.TEXTURE_CUBE_MAP,E.__webglTexture,n.TEXTURE0+z);let ee=i.get(Q);if(Q.version!==ee.__version||Z===!0){t.activeTexture(n.TEXTURE0+z);let ae=Ve.getPrimaries(Ve.workingColorSpace),X=_.colorSpace===Zi?null:Ve.getPrimaries(_.colorSpace),K=_.colorSpace===Zi||ae===X?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,_.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,_.premultiplyAlpha),t.pixelStorei(n.UNPACK_ALIGNMENT,_.unpackAlignment),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,K);let pe=_.isCompressedTexture||_.image[0].isCompressedTexture,ve=_.image[0]&&_.image[0].isDataTexture,re=[];for(let J=0;J<6;J++)!pe&&!ve?re[J]=g(_.image[J],!0,s.maxCubemapSize):re[J]=ve?_.image[J].image:_.image[J],re[J]=ce(_,re[J]);let te=re[0],Le=r.convert(_.format,_.colorSpace),Oe=r.convert(_.type),Ke=S(_.internalFormat,Le,Oe,_.normalized,_.colorSpace),I=_.isVideoTexture!==!0,ie=ee.__version===void 0||Z===!0,q=Q.dataReady,me=w(_,te);Ue(n.TEXTURE_CUBE_MAP,_);let oe;if(pe){I&&ie&&t.texStorage2D(n.TEXTURE_CUBE_MAP,me,Ke,te.width,te.height);for(let J=0;J<6;J++){oe=re[J].mipmaps;for(let Me=0;Me<oe.length;Me++){let Ne=oe[Me];_.format!==pi?Le!==null?I?q&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,Me,0,0,Ne.width,Ne.height,Le,Ne.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,Me,Ke,Ne.width,Ne.height,0,Ne.data):Ae("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):I?q&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,Me,0,0,Ne.width,Ne.height,Le,Oe,Ne.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,Me,Ke,Ne.width,Ne.height,0,Le,Oe,Ne.data)}}}else{if(oe=_.mipmaps,I&&ie){oe.length>0&&me++;let J=pt(re[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,me,Ke,J.width,J.height)}for(let J=0;J<6;J++)if(ve){I?q&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,0,0,re[J].width,re[J].height,Le,Oe,re[J].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,Ke,re[J].width,re[J].height,0,Le,Oe,re[J].data);for(let Me=0;Me<oe.length;Me++){let _t=oe[Me].image[J].image;I?q&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,Me+1,0,0,_t.width,_t.height,Le,Oe,_t.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,Me+1,Ke,_t.width,_t.height,0,Le,Oe,_t.data)}}else{I?q&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,0,0,Le,Oe,re[J]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,Ke,Le,Oe,re[J]);for(let Me=0;Me<oe.length;Me++){let Ne=oe[Me];I?q&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,Me+1,0,0,Le,Oe,Ne.image[J]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+J,Me+1,Ke,Le,Oe,Ne.image[J])}}}p(_)&&y(n.TEXTURE_CUBE_MAP),ee.__version=Q.version,_.onUpdate&&_.onUpdate(_)}E.__version=_.version}function Pe(E,_,z,Z,Q,ee){let ae=r.convert(z.format,z.colorSpace),X=r.convert(z.type),K=S(z.internalFormat,ae,X,z.normalized,z.colorSpace),pe=i.get(_),ve=i.get(z);if(ve.__renderTarget=_,!pe.__hasExternalTextures){let re=Math.max(1,_.width>>ee),te=Math.max(1,_.height>>ee);Q===n.TEXTURE_3D||Q===n.TEXTURE_2D_ARRAY?t.texImage3D(Q,ee,K,re,te,_.depth,0,ae,X,null):t.texImage2D(Q,ee,K,re,te,0,ae,X,null)}t.bindFramebuffer(n.FRAMEBUFFER,E),Ye(_)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,Z,Q,ve.__webglTexture,0,At(_)):(Q===n.TEXTURE_2D||Q>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&Q<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,Z,Q,ve.__webglTexture,ee),t.bindFramebuffer(n.FRAMEBUFFER,null)}function ut(E,_,z){if(n.bindRenderbuffer(n.RENDERBUFFER,E),_.depthBuffer){let Z=_.depthTexture,Q=Z&&Z.isDepthTexture?Z.type:null,ee=T(_.stencilBuffer,Q),ae=_.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;Ye(_)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,At(_),ee,_.width,_.height):z?n.renderbufferStorageMultisample(n.RENDERBUFFER,At(_),ee,_.width,_.height):n.renderbufferStorage(n.RENDERBUFFER,ee,_.width,_.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,ae,n.RENDERBUFFER,E)}else{let Z=_.textures;for(let Q=0;Q<Z.length;Q++){let ee=Z[Q],ae=r.convert(ee.format,ee.colorSpace),X=r.convert(ee.type),K=S(ee.internalFormat,ae,X,ee.normalized,ee.colorSpace);Ye(_)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,At(_),K,_.width,_.height):z?n.renderbufferStorageMultisample(n.RENDERBUFFER,At(_),K,_.width,_.height):n.renderbufferStorage(n.RENDERBUFFER,K,_.width,_.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function qe(E,_,z){let Z=_.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(n.FRAMEBUFFER,E),!(_.depthTexture&&_.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let Q=i.get(_.depthTexture);if(Q.__renderTarget=_,(!Q.__webglTexture||_.depthTexture.image.width!==_.width||_.depthTexture.image.height!==_.height)&&(_.depthTexture.image.width=_.width,_.depthTexture.image.height=_.height,_.depthTexture.needsUpdate=!0),Z){if(Q.__webglInit===void 0&&(Q.__webglInit=!0,_.depthTexture.addEventListener("dispose",R)),Q.__webglTexture===void 0){Q.__webglTexture=n.createTexture(),t.bindTexture(n.TEXTURE_CUBE_MAP,Q.__webglTexture),Ue(n.TEXTURE_CUBE_MAP,_.depthTexture);let pe=r.convert(_.depthTexture.format),ve=r.convert(_.depthTexture.type),re;_.depthTexture.format===Pi?re=n.DEPTH_COMPONENT24:_.depthTexture.format===Sn&&(re=n.DEPTH24_STENCIL8);for(let te=0;te<6;te++)n.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+te,0,re,_.width,_.height,0,pe,ve,null)}}else Y(_.depthTexture,0);let ee=Q.__webglTexture,ae=At(_),X=Z?n.TEXTURE_CUBE_MAP_POSITIVE_X+z:n.TEXTURE_2D,K=_.depthTexture.format===Sn?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(_.depthTexture.format===Pi)Ye(_)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,K,X,ee,0,ae):n.framebufferTexture2D(n.FRAMEBUFFER,K,X,ee,0);else if(_.depthTexture.format===Sn)Ye(_)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,K,X,ee,0,ae):n.framebufferTexture2D(n.FRAMEBUFFER,K,X,ee,0);else throw new Error("Unknown depthTexture format")}function Qe(E){let _=i.get(E),z=E.isWebGLCubeRenderTarget===!0;if(_.__boundDepthTexture!==E.depthTexture){let Z=E.depthTexture;if(_.__depthDisposeCallback&&_.__depthDisposeCallback(),Z){let Q=()=>{delete _.__boundDepthTexture,delete _.__depthDisposeCallback,Z.removeEventListener("dispose",Q)};Z.addEventListener("dispose",Q),_.__depthDisposeCallback=Q}_.__boundDepthTexture=Z}if(E.depthTexture&&!_.__autoAllocateDepthBuffer)if(z)for(let Z=0;Z<6;Z++)qe(_.__webglFramebuffer[Z],E,Z);else{let Z=E.texture.mipmaps;Z&&Z.length>0?qe(_.__webglFramebuffer[0],E,0):qe(_.__webglFramebuffer,E,0)}else if(z){_.__webglDepthbuffer=[];for(let Z=0;Z<6;Z++)if(t.bindFramebuffer(n.FRAMEBUFFER,_.__webglFramebuffer[Z]),_.__webglDepthbuffer[Z]===void 0)_.__webglDepthbuffer[Z]=n.createRenderbuffer(),ut(_.__webglDepthbuffer[Z],E,!1);else{let Q=E.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ee=_.__webglDepthbuffer[Z];n.bindRenderbuffer(n.RENDERBUFFER,ee),n.framebufferRenderbuffer(n.FRAMEBUFFER,Q,n.RENDERBUFFER,ee)}}else{let Z=E.texture.mipmaps;if(Z&&Z.length>0?t.bindFramebuffer(n.FRAMEBUFFER,_.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,_.__webglFramebuffer),_.__webglDepthbuffer===void 0)_.__webglDepthbuffer=n.createRenderbuffer(),ut(_.__webglDepthbuffer,E,!1);else{let Q=E.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ee=_.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,ee),n.framebufferRenderbuffer(n.FRAMEBUFFER,Q,n.RENDERBUFFER,ee)}}t.bindFramebuffer(n.FRAMEBUFFER,null)}function ct(E,_,z){let Z=i.get(E);_!==void 0&&Pe(Z.__webglFramebuffer,E,E.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),z!==void 0&&Qe(E)}function He(E){let _=E.texture,z=i.get(E),Z=i.get(_);E.addEventListener("dispose",x);let Q=E.textures,ee=E.isWebGLCubeRenderTarget===!0,ae=Q.length>1;if(ae||(Z.__webglTexture===void 0&&(Z.__webglTexture=n.createTexture()),Z.__version=_.version,o.memory.textures++),ee){z.__webglFramebuffer=[];for(let X=0;X<6;X++)if(_.mipmaps&&_.mipmaps.length>0){z.__webglFramebuffer[X]=[];for(let K=0;K<_.mipmaps.length;K++)z.__webglFramebuffer[X][K]=n.createFramebuffer()}else z.__webglFramebuffer[X]=n.createFramebuffer()}else{if(_.mipmaps&&_.mipmaps.length>0){z.__webglFramebuffer=[];for(let X=0;X<_.mipmaps.length;X++)z.__webglFramebuffer[X]=n.createFramebuffer()}else z.__webglFramebuffer=n.createFramebuffer();if(ae)for(let X=0,K=Q.length;X<K;X++){let pe=i.get(Q[X]);pe.__webglTexture===void 0&&(pe.__webglTexture=n.createTexture(),o.memory.textures++)}if(E.samples>0&&Ye(E)===!1){z.__webglMultisampledFramebuffer=n.createFramebuffer(),z.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,z.__webglMultisampledFramebuffer);for(let X=0;X<Q.length;X++){let K=Q[X];z.__webglColorRenderbuffer[X]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,z.__webglColorRenderbuffer[X]);let pe=r.convert(K.format,K.colorSpace),ve=r.convert(K.type),re=S(K.internalFormat,pe,ve,K.normalized,K.colorSpace,E.isXRRenderTarget===!0),te=At(E);n.renderbufferStorageMultisample(n.RENDERBUFFER,te,re,E.width,E.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+X,n.RENDERBUFFER,z.__webglColorRenderbuffer[X])}n.bindRenderbuffer(n.RENDERBUFFER,null),E.depthBuffer&&(z.__webglDepthRenderbuffer=n.createRenderbuffer(),ut(z.__webglDepthRenderbuffer,E,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(ee){t.bindTexture(n.TEXTURE_CUBE_MAP,Z.__webglTexture),Ue(n.TEXTURE_CUBE_MAP,_);for(let X=0;X<6;X++)if(_.mipmaps&&_.mipmaps.length>0)for(let K=0;K<_.mipmaps.length;K++)Pe(z.__webglFramebuffer[X][K],E,_,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+X,K);else Pe(z.__webglFramebuffer[X],E,_,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+X,0);p(_)&&y(n.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(ae){for(let X=0,K=Q.length;X<K;X++){let pe=Q[X],ve=i.get(pe),re=n.TEXTURE_2D;(E.isWebGL3DRenderTarget||E.isWebGLArrayRenderTarget)&&(re=E.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(re,ve.__webglTexture),Ue(re,pe),Pe(z.__webglFramebuffer,E,pe,n.COLOR_ATTACHMENT0+X,re,0),p(pe)&&y(re)}t.unbindTexture()}else{let X=n.TEXTURE_2D;if((E.isWebGL3DRenderTarget||E.isWebGLArrayRenderTarget)&&(X=E.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(X,Z.__webglTexture),Ue(X,_),_.mipmaps&&_.mipmaps.length>0)for(let K=0;K<_.mipmaps.length;K++)Pe(z.__webglFramebuffer[K],E,_,n.COLOR_ATTACHMENT0,X,K);else Pe(z.__webglFramebuffer,E,_,n.COLOR_ATTACHMENT0,X,0);p(_)&&y(X),t.unbindTexture()}E.depthBuffer&&Qe(E)}function Et(E){let _=E.textures;for(let z=0,Z=_.length;z<Z;z++){let Q=_[z];if(p(Q)){let ee=M(E),ae=i.get(Q).__webglTexture;t.bindTexture(ee,ae),y(ee),t.unbindTexture()}}}let dt=[],Jt=[];function F(E){if(E.samples>0){if(Ye(E)===!1){let _=E.textures,z=E.width,Z=E.height,Q=n.COLOR_BUFFER_BIT,ee=E.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ae=i.get(E),X=_.length>1;if(X)for(let pe=0;pe<_.length;pe++)t.bindFramebuffer(n.FRAMEBUFFER,ae.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+pe,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,ae.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+pe,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,ae.__webglMultisampledFramebuffer);let K=E.texture.mipmaps;K&&K.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,ae.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,ae.__webglFramebuffer);for(let pe=0;pe<_.length;pe++){if(E.resolveDepthBuffer&&(E.depthBuffer&&(Q|=n.DEPTH_BUFFER_BIT),E.stencilBuffer&&E.resolveStencilBuffer&&(Q|=n.STENCIL_BUFFER_BIT)),X){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,ae.__webglColorRenderbuffer[pe]);let ve=i.get(_[pe]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,ve,0)}n.blitFramebuffer(0,0,z,Z,0,0,z,Z,Q,n.NEAREST),l===!0&&(dt.length=0,Jt.length=0,dt.push(n.COLOR_ATTACHMENT0+pe),E.depthBuffer&&E.resolveDepthBuffer===!1&&(dt.push(ee),Jt.push(ee),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,Jt)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,dt))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),X)for(let pe=0;pe<_.length;pe++){t.bindFramebuffer(n.FRAMEBUFFER,ae.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+pe,n.RENDERBUFFER,ae.__webglColorRenderbuffer[pe]);let ve=i.get(_[pe]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,ae.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+pe,n.TEXTURE_2D,ve,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,ae.__webglMultisampledFramebuffer)}else if(E.depthBuffer&&E.resolveDepthBuffer===!1&&l){let _=E.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[_])}}}function At(E){return Math.min(s.maxSamples,E.samples)}function Ye(E){let _=i.get(E);return E.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&_.__useRenderToTexture!==!1}function ot(E){let _=o.render.frame;u.get(E)!==_&&(u.set(E,_),E.update())}function ce(E,_){let z=E.colorSpace,Z=E.format,Q=E.type;return E.isCompressedTexture===!0||E.isVideoTexture===!0||z!==Vs&&z!==Zi&&(Ve.getTransfer(z)===$e?(Z!==pi||Q!==ai)&&Ae("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Re("WebGLTextures: Unsupported texture color space:",z)),_}function pt(E){return typeof HTMLImageElement<"u"&&E instanceof HTMLImageElement?(c.width=E.naturalWidth||E.width,c.height=E.naturalHeight||E.height):typeof VideoFrame<"u"&&E instanceof VideoFrame?(c.width=E.displayWidth,c.height=E.displayHeight):(c.width=E.width,c.height=E.height),c}this.allocateTextureUnit=U,this.resetTextureUnits=k,this.getTextureUnits=G,this.setTextureUnits=L,this.setTexture2D=Y,this.setTexture2DArray=j,this.setTexture3D=le,this.setTextureCube=ye,this.rebindTextures=ct,this.setupRenderTarget=He,this.updateRenderTargetMipmap=Et,this.updateMultisampleRenderTarget=F,this.setupDepthRenderbuffer=Qe,this.setupFrameBufferTexture=Pe,this.useMultisampledRTT=Ye,this.isReversedDepthBuffer=function(){return t.buffers.depth.getReversed()}}function J_(n,e){function t(i,s=Zi){let r,o=Ve.getTransfer(s);if(i===ai)return n.UNSIGNED_BYTE;if(i===ra)return n.UNSIGNED_SHORT_4_4_4_4;if(i===oa)return n.UNSIGNED_SHORT_5_5_5_1;if(i===Nc)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Fc)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===Ic)return n.BYTE;if(i===Dc)return n.SHORT;if(i===vs)return n.UNSIGNED_SHORT;if(i===sa)return n.INT;if(i===Mi)return n.UNSIGNED_INT;if(i===wi)return n.FLOAT;if(i===Vt)return n.HALF_FLOAT;if(i===kc)return n.ALPHA;if(i===Uc)return n.RGB;if(i===pi)return n.RGBA;if(i===Pi)return n.DEPTH_COMPONENT;if(i===Sn)return n.DEPTH_STENCIL;if(i===Oc)return n.RED;if(i===aa)return n.RED_INTEGER;if(i===Mn)return n.RG;if(i===la)return n.RG_INTEGER;if(i===ca)return n.RGBA_INTEGER;if(i===gr||i===vr||i===xr||i===_r)if(o===$e)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===gr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===vr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===xr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===_r)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===gr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===vr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===xr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===_r)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===ha||i===ua||i===da||i===fa)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===ha)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===ua)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===da)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===fa)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===pa||i===ma||i===ga||i===va||i===xa||i===yr||i===_a)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===pa||i===ma)return o===$e?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===ga)return o===$e?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===va)return r.COMPRESSED_R11_EAC;if(i===xa)return r.COMPRESSED_SIGNED_R11_EAC;if(i===yr)return r.COMPRESSED_RG11_EAC;if(i===_a)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===ya||i===ba||i===Sa||i===Ma||i===wa||i===Ta||i===Ea||i===Aa||i===Ca||i===Ra||i===Pa||i===La||i===Ia||i===Da)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===ya)return o===$e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===ba)return o===$e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Sa)return o===$e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Ma)return o===$e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===wa)return o===$e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Ta)return o===$e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Ea)return o===$e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Aa)return o===$e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Ca)return o===$e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Ra)return o===$e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Pa)return o===$e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===La)return o===$e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Ia)return o===$e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Da)return o===$e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Na||i===Fa||i===ka)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===Na)return o===$e?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Fa)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===ka)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Ua||i===Oa||i===br||i===Ba)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===Ua)return r.COMPRESSED_RED_RGTC1_EXT;if(i===Oa)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===br)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Ba)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===xs?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}var Q_=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,ey=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,ph=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let i=new Qs(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,i=new lt({vertexShader:Q_,fragmentShader:ey,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Kt(new tr(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},mh=class extends bi{constructor(e,t){super();let i=this,s=null,r=1,o=null,a="local-floor",l=1,c=null,u=null,d=null,h=null,f=null,m=null,v=typeof XRWebGLBinding<"u",g=new ph,p={},y=t.getContextAttributes(),M=null,S=null,T=[],w=[],R=new Ee,x=null,A=new Gt;A.viewport=new vt;let D=new Gt;D.viewport=new vt;let C=[A,D],N=new Jo,k=null,G=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function($){let fe=T[$];return fe===void 0&&(fe=new fs,T[$]=fe),fe.getTargetRaySpace()},this.getControllerGrip=function($){let fe=T[$];return fe===void 0&&(fe=new fs,T[$]=fe),fe.getGripSpace()},this.getHand=function($){let fe=T[$];return fe===void 0&&(fe=new fs,T[$]=fe),fe.getHandSpace()};function L($){let fe=w.indexOf($.inputSource);if(fe===-1)return;let se=T[fe];se!==void 0&&(se.update($.inputSource,$.frame,c||o),se.dispatchEvent({type:$.type,data:$.inputSource}))}function U(){s.removeEventListener("select",L),s.removeEventListener("selectstart",L),s.removeEventListener("selectend",L),s.removeEventListener("squeeze",L),s.removeEventListener("squeezestart",L),s.removeEventListener("squeezeend",L),s.removeEventListener("end",U),s.removeEventListener("inputsourceschange",B);for(let $=0;$<T.length;$++){let fe=w[$];fe!==null&&(w[$]=null,T[$].disconnect(fe))}k=null,G=null,g.reset();for(let $ in p)delete p[$];e.setRenderTarget(M),f=null,h=null,d=null,s=null,S=null,Ue.stop(),i.isPresenting=!1,e.setPixelRatio(x),e.setSize(R.width,R.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function($){r=$,i.isPresenting===!0&&Ae("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function($){a=$,i.isPresenting===!0&&Ae("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function($){c=$},this.getBaseLayer=function(){return h!==null?h:f},this.getBinding=function(){return d===null&&v&&(d=new XRWebGLBinding(s,t)),d},this.getFrame=function(){return m},this.getSession=function(){return s},this.setSession=async function($){if(s=$,s!==null){if(M=e.getRenderTarget(),s.addEventListener("select",L),s.addEventListener("selectstart",L),s.addEventListener("selectend",L),s.addEventListener("squeeze",L),s.addEventListener("squeezestart",L),s.addEventListener("squeezeend",L),s.addEventListener("end",U),s.addEventListener("inputsourceschange",B),y.xrCompatible!==!0&&await t.makeXRCompatible(),x=e.getPixelRatio(),e.getSize(R),v&&"createProjectionLayer"in XRWebGLBinding.prototype){let se=null,Ce=null,De=null;y.depth&&(De=y.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,se=y.stencil?Sn:Pi,Ce=y.stencil?xs:Mi);let Pe={colorFormat:t.RGBA8,depthFormat:De,scaleFactor:r};d=this.getBinding(),h=d.createProjectionLayer(Pe),s.updateRenderState({layers:[h]}),e.setPixelRatio(1),e.setSize(h.textureWidth,h.textureHeight,!1),S=new Ct(h.textureWidth,h.textureHeight,{format:pi,type:ai,depthTexture:new Yi(h.textureWidth,h.textureHeight,Ce,void 0,void 0,void 0,void 0,void 0,void 0,se),stencilBuffer:y.stencil,colorSpace:e.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1})}else{let se={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,t,se),s.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),S=new Ct(f.framebufferWidth,f.framebufferHeight,{format:pi,type:ai,colorSpace:e.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}S.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),Ue.setContext(s),Ue.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function B($){for(let fe=0;fe<$.removed.length;fe++){let se=$.removed[fe],Ce=w.indexOf(se);Ce>=0&&(w[Ce]=null,T[Ce].disconnect(se))}for(let fe=0;fe<$.added.length;fe++){let se=$.added[fe],Ce=w.indexOf(se);if(Ce===-1){for(let Pe=0;Pe<T.length;Pe++)if(Pe>=w.length){w.push(se),Ce=Pe;break}else if(w[Pe]===null){w[Pe]=se,Ce=Pe;break}if(Ce===-1)break}let De=T[Ce];De&&De.connect(se)}}let Y=new P,j=new P;function le($,fe,se){Y.setFromMatrixPosition(fe.matrixWorld),j.setFromMatrixPosition(se.matrixWorld);let Ce=Y.distanceTo(j),De=fe.projectionMatrix.elements,Pe=se.projectionMatrix.elements,ut=De[14]/(De[10]-1),qe=De[14]/(De[10]+1),Qe=(De[9]+1)/De[5],ct=(De[9]-1)/De[5],He=(De[8]-1)/De[0],Et=(Pe[8]+1)/Pe[0],dt=ut*He,Jt=ut*Et,F=Ce/(-He+Et),At=F*-He;if(fe.matrixWorld.decompose($.position,$.quaternion,$.scale),$.translateX(At),$.translateZ(F),$.matrixWorld.compose($.position,$.quaternion,$.scale),$.matrixWorldInverse.copy($.matrixWorld).invert(),De[10]===-1)$.projectionMatrix.copy(fe.projectionMatrix),$.projectionMatrixInverse.copy(fe.projectionMatrixInverse);else{let Ye=ut+F,ot=qe+F,ce=dt-At,pt=Jt+(Ce-At),E=Qe*qe/ot*Ye,_=ct*qe/ot*Ye;$.projectionMatrix.makePerspective(ce,pt,E,_,Ye,ot),$.projectionMatrixInverse.copy($.projectionMatrix).invert()}}function ye($,fe){fe===null?$.matrixWorld.copy($.matrix):$.matrixWorld.multiplyMatrices(fe.matrixWorld,$.matrix),$.matrixWorldInverse.copy($.matrixWorld).invert()}this.updateCamera=function($){if(s===null)return;let fe=$.near,se=$.far;g.texture!==null&&(g.depthNear>0&&(fe=g.depthNear),g.depthFar>0&&(se=g.depthFar)),N.near=D.near=A.near=fe,N.far=D.far=A.far=se,(k!==N.near||G!==N.far)&&(s.updateRenderState({depthNear:N.near,depthFar:N.far}),k=N.near,G=N.far),N.layers.mask=$.layers.mask|6,A.layers.mask=N.layers.mask&-5,D.layers.mask=N.layers.mask&-3;let Ce=$.parent,De=N.cameras;ye(N,Ce);for(let Pe=0;Pe<De.length;Pe++)ye(De[Pe],Ce);De.length===2?le(N,A,D):N.projectionMatrix.copy(A.projectionMatrix),Se($,N,Ce)};function Se($,fe,se){se===null?$.matrix.copy(fe.matrixWorld):($.matrix.copy(se.matrixWorld),$.matrix.invert(),$.matrix.multiply(fe.matrixWorld)),$.matrix.decompose($.position,$.quaternion,$.scale),$.updateMatrixWorld(!0),$.projectionMatrix.copy(fe.projectionMatrix),$.projectionMatrixInverse.copy(fe.projectionMatrixInverse),$.isPerspectiveCamera&&($.fov=us*2*Math.atan(1/$.projectionMatrix.elements[5]),$.zoom=1)}this.getCamera=function(){return N},this.getFoveation=function(){if(!(h===null&&f===null))return l},this.setFoveation=function($){l=$,h!==null&&(h.fixedFoveation=$),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=$)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(N)},this.getCameraTexture=function($){return p[$]};let Xe=null;function Je($,fe){if(u=fe.getViewerPose(c||o),m=fe,u!==null){let se=u.views;f!==null&&(e.setRenderTargetFramebuffer(S,f.framebuffer),e.setRenderTarget(S));let Ce=!1;se.length!==N.cameras.length&&(N.cameras.length=0,Ce=!0);for(let qe=0;qe<se.length;qe++){let Qe=se[qe],ct=null;if(f!==null)ct=f.getViewport(Qe);else{let Et=d.getViewSubImage(h,Qe);ct=Et.viewport,qe===0&&(e.setRenderTargetTextures(S,Et.colorTexture,Et.depthStencilTexture),e.setRenderTarget(S))}let He=C[qe];He===void 0&&(He=new Gt,He.layers.enable(qe),He.viewport=new vt,C[qe]=He),He.matrix.fromArray(Qe.transform.matrix),He.matrix.decompose(He.position,He.quaternion,He.scale),He.projectionMatrix.fromArray(Qe.projectionMatrix),He.projectionMatrixInverse.copy(He.projectionMatrix).invert(),He.viewport.set(ct.x,ct.y,ct.width,ct.height),qe===0&&(N.matrix.copy(He.matrix),N.matrix.decompose(N.position,N.quaternion,N.scale)),Ce===!0&&N.cameras.push(He)}let De=s.enabledFeatures;if(De&&De.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&v){d=i.getBinding();let qe=d.getDepthInformation(se[0]);qe&&qe.isValid&&qe.texture&&g.init(qe,s.renderState)}if(De&&De.includes("camera-access")&&v){e.state.unbindTexture(),d=i.getBinding();for(let qe=0;qe<se.length;qe++){let Qe=se[qe].camera;if(Qe){let ct=p[Qe];ct||(ct=new Qs,p[Qe]=ct);let He=d.getCameraImage(Qe);ct.sourceTexture=He}}}}for(let se=0;se<T.length;se++){let Ce=w[se],De=T[se];Ce!==null&&De!==void 0&&De.update(Ce,fe,c||o)}Xe&&Xe($,fe),fe.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:fe}),m=null}let Ue=new Od;Ue.setAnimationLoop(Je),this.setAnimationLoop=function($){Xe=$},this.dispose=function(){}}},ty=new ft,Wd=new Ie;Wd.set(-1,0,0,0,1,0,0,0,1);function iy(n,e){function t(g,p){g.matrixAutoUpdate===!0&&g.updateMatrix(),p.value.copy(g.matrix)}function i(g,p){p.color.getRGB(g.fogColor.value,qc(n)),p.isFog?(g.fogNear.value=p.near,g.fogFar.value=p.far):p.isFogExp2&&(g.fogDensity.value=p.density)}function s(g,p,y,M,S){p.isNodeMaterial?p.uniformsNeedUpdate=!1:p.isMeshBasicMaterial?r(g,p):p.isMeshLambertMaterial?(r(g,p),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)):p.isMeshToonMaterial?(r(g,p),d(g,p)):p.isMeshPhongMaterial?(r(g,p),u(g,p),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)):p.isMeshStandardMaterial?(r(g,p),h(g,p),p.isMeshPhysicalMaterial&&f(g,p,S)):p.isMeshMatcapMaterial?(r(g,p),m(g,p)):p.isMeshDepthMaterial?r(g,p):p.isMeshDistanceMaterial?(r(g,p),v(g,p)):p.isMeshNormalMaterial?r(g,p):p.isLineBasicMaterial?(o(g,p),p.isLineDashedMaterial&&a(g,p)):p.isPointsMaterial?l(g,p,y,M):p.isSpriteMaterial?c(g,p):p.isShadowMaterial?(g.color.value.copy(p.color),g.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(g,p){g.opacity.value=p.opacity,p.color&&g.diffuse.value.copy(p.color),p.emissive&&g.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(g.map.value=p.map,t(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,t(p.alphaMap,g.alphaMapTransform)),p.bumpMap&&(g.bumpMap.value=p.bumpMap,t(p.bumpMap,g.bumpMapTransform),g.bumpScale.value=p.bumpScale,p.side===Xt&&(g.bumpScale.value*=-1)),p.normalMap&&(g.normalMap.value=p.normalMap,t(p.normalMap,g.normalMapTransform),g.normalScale.value.copy(p.normalScale),p.side===Xt&&g.normalScale.value.negate()),p.displacementMap&&(g.displacementMap.value=p.displacementMap,t(p.displacementMap,g.displacementMapTransform),g.displacementScale.value=p.displacementScale,g.displacementBias.value=p.displacementBias),p.emissiveMap&&(g.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,g.emissiveMapTransform)),p.specularMap&&(g.specularMap.value=p.specularMap,t(p.specularMap,g.specularMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest);let y=e.get(p),M=y.envMap,S=y.envMapRotation;M&&(g.envMap.value=M,g.envMapRotation.value.setFromMatrix4(ty.makeRotationFromEuler(S)).transpose(),M.isCubeTexture&&M.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(Wd),g.reflectivity.value=p.reflectivity,g.ior.value=p.ior,g.refractionRatio.value=p.refractionRatio),p.lightMap&&(g.lightMap.value=p.lightMap,g.lightMapIntensity.value=p.lightMapIntensity,t(p.lightMap,g.lightMapTransform)),p.aoMap&&(g.aoMap.value=p.aoMap,g.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,g.aoMapTransform))}function o(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,p.map&&(g.map.value=p.map,t(p.map,g.mapTransform))}function a(g,p){g.dashSize.value=p.dashSize,g.totalSize.value=p.dashSize+p.gapSize,g.scale.value=p.scale}function l(g,p,y,M){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.size.value=p.size*y,g.scale.value=M*.5,p.map&&(g.map.value=p.map,t(p.map,g.uvTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,t(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function c(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.rotation.value=p.rotation,p.map&&(g.map.value=p.map,t(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,t(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function u(g,p){g.specular.value.copy(p.specular),g.shininess.value=Math.max(p.shininess,1e-4)}function d(g,p){p.gradientMap&&(g.gradientMap.value=p.gradientMap)}function h(g,p){g.metalness.value=p.metalness,p.metalnessMap&&(g.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,g.metalnessMapTransform)),g.roughness.value=p.roughness,p.roughnessMap&&(g.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,g.roughnessMapTransform)),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)}function f(g,p,y){g.ior.value=p.ior,p.sheen>0&&(g.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),g.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(g.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,g.sheenColorMapTransform)),p.sheenRoughnessMap&&(g.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,g.sheenRoughnessMapTransform))),p.clearcoat>0&&(g.clearcoat.value=p.clearcoat,g.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(g.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,g.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(g.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Xt&&g.clearcoatNormalScale.value.negate())),p.dispersion>0&&(g.dispersion.value=p.dispersion),p.iridescence>0&&(g.iridescence.value=p.iridescence,g.iridescenceIOR.value=p.iridescenceIOR,g.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(g.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,g.iridescenceMapTransform)),p.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),p.transmission>0&&(g.transmission.value=p.transmission,g.transmissionSamplerMap.value=y.texture,g.transmissionSamplerSize.value.set(y.width,y.height),p.transmissionMap&&(g.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,g.transmissionMapTransform)),g.thickness.value=p.thickness,p.thicknessMap&&(g.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=p.attenuationDistance,g.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(g.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(g.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=p.specularIntensity,g.specularColor.value.copy(p.specularColor),p.specularColorMap&&(g.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,g.specularColorMapTransform)),p.specularIntensityMap&&(g.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,g.specularIntensityMapTransform))}function m(g,p){p.matcap&&(g.matcap.value=p.matcap)}function v(g,p){let y=e.get(p).light;g.referencePosition.value.setFromMatrixPosition(y.matrixWorld),g.nearDistance.value=y.shadow.camera.near,g.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function ny(n,e,t,i){let s={},r={},o=[],a=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function l(y,M){let S=M.program;i.uniformBlockBinding(y,S)}function c(y,M){let S=s[y.id];S===void 0&&(m(y),S=u(y),s[y.id]=S,y.addEventListener("dispose",g));let T=M.program;i.updateUBOMapping(y,T);let w=e.render.frame;r[y.id]!==w&&(h(y),r[y.id]=w)}function u(y){let M=d();y.__bindingPointIndex=M;let S=n.createBuffer(),T=y.__size,w=y.usage;return n.bindBuffer(n.UNIFORM_BUFFER,S),n.bufferData(n.UNIFORM_BUFFER,T,w),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,M,S),S}function d(){for(let y=0;y<a;y++)if(o.indexOf(y)===-1)return o.push(y),y;return Re("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function h(y){let M=s[y.id],S=y.uniforms,T=y.__cache;n.bindBuffer(n.UNIFORM_BUFFER,M);for(let w=0,R=S.length;w<R;w++){let x=Array.isArray(S[w])?S[w]:[S[w]];for(let A=0,D=x.length;A<D;A++){let C=x[A];if(f(C,w,A,T)===!0){let N=C.__offset,k=Array.isArray(C.value)?C.value:[C.value],G=0;for(let L=0;L<k.length;L++){let U=k[L],B=v(U);typeof U=="number"||typeof U=="boolean"?(C.__data[0]=U,n.bufferSubData(n.UNIFORM_BUFFER,N+G,C.__data)):U.isMatrix3?(C.__data[0]=U.elements[0],C.__data[1]=U.elements[1],C.__data[2]=U.elements[2],C.__data[3]=0,C.__data[4]=U.elements[3],C.__data[5]=U.elements[4],C.__data[6]=U.elements[5],C.__data[7]=0,C.__data[8]=U.elements[6],C.__data[9]=U.elements[7],C.__data[10]=U.elements[8],C.__data[11]=0):ArrayBuffer.isView(U)?C.__data.set(new U.constructor(U.buffer,U.byteOffset,C.__data.length)):(U.toArray(C.__data,G),G+=B.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,N,C.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function f(y,M,S,T){let w=y.value,R=M+"_"+S;if(T[R]===void 0)return typeof w=="number"||typeof w=="boolean"?T[R]=w:ArrayBuffer.isView(w)?T[R]=w.slice():T[R]=w.clone(),!0;{let x=T[R];if(typeof w=="number"||typeof w=="boolean"){if(x!==w)return T[R]=w,!0}else{if(ArrayBuffer.isView(w))return!0;if(x.equals(w)===!1)return x.copy(w),!0}}return!1}function m(y){let M=y.uniforms,S=0,T=16;for(let R=0,x=M.length;R<x;R++){let A=Array.isArray(M[R])?M[R]:[M[R]];for(let D=0,C=A.length;D<C;D++){let N=A[D],k=Array.isArray(N.value)?N.value:[N.value];for(let G=0,L=k.length;G<L;G++){let U=k[G],B=v(U),Y=S%T,j=Y%B.boundary,le=Y+j;S+=j,le!==0&&T-le<B.storage&&(S+=T-le),N.__data=new Float32Array(B.storage/Float32Array.BYTES_PER_ELEMENT),N.__offset=S,S+=B.storage}}}let w=S%T;return w>0&&(S+=T-w),y.__size=S,y.__cache={},this}function v(y){let M={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(M.boundary=4,M.storage=4):y.isVector2?(M.boundary=8,M.storage=8):y.isVector3||y.isColor?(M.boundary=16,M.storage=12):y.isVector4?(M.boundary=16,M.storage=16):y.isMatrix3?(M.boundary=48,M.storage=48):y.isMatrix4?(M.boundary=64,M.storage=64):y.isTexture?Ae("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(y)?(M.boundary=16,M.storage=y.byteLength):Ae("WebGLRenderer: Unsupported uniform value type.",y),M}function g(y){let M=y.target;M.removeEventListener("dispose",g);let S=o.indexOf(M.__bindingPointIndex);o.splice(S,1),n.deleteBuffer(s[M.id]),delete s[M.id],delete r[M.id]}function p(){for(let y in s)n.deleteBuffer(s[y]);o=[],s={},r={}}return{bind:l,update:c,dispose:p}}var sy=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Ii=null;function ry(){return Ii===null&&(Ii=new Do(sy,16,16,Mn,Vt),Ii.name="DFG_LUT",Ii.minFilter=kt,Ii.magFilter=kt,Ii.wrapS=Ri,Ii.wrapT=Ri,Ii.generateMipmaps=!1,Ii.needsUpdate=!0),Ii}var qa=class{constructor(e={}){let{canvas:t=hd(),context:i=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:h=!1,outputBufferType:f=ai}=e;this.isWebGLRenderer=!0;let m;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");m=i.getContextAttributes().alpha}else m=o;let v=f,g=new Set([ca,la,aa]),p=new Set([ai,Mi,vs,xs,ra,oa]),y=new Uint32Array(4),M=new Int32Array(4),S=new P,T=null,w=null,R=[],x=[],A=null;this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=oi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let D=this,C=!1,N=null;this._outputColorSpace=ii;let k=0,G=0,L=null,U=-1,B=null,Y=new vt,j=new vt,le=null,ye=new _e(0),Se=0,Xe=t.width,Je=t.height,Ue=1,$=null,fe=null,se=new vt(0,0,Xe,Je),Ce=new vt(0,0,Xe,Je),De=!1,Pe=new js,ut=!1,qe=!1,Qe=new ft,ct=new P,He=new vt,Et={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},dt=!1;function Jt(){return L===null?Ue:1}let F=i;function At(b,O){return t.getContext(b,O)}try{let b={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:u,failIfMajorPerformanceCaveat:d};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${ea}`),t.addEventListener("webglcontextlost",J,!1),t.addEventListener("webglcontextrestored",Me,!1),t.addEventListener("webglcontextcreationerror",Ne,!1),F===null){let O="webgl2";if(F=At(O,b),F===null)throw At(O)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(b){throw Re("WebGLRenderer: "+b.message),b}let Ye,ot,ce,pt,E,_,z,Z,Q,ee,ae,X,K,pe,ve,re,te,Le,Oe,Ke,I,ie,q;function me(){Ye=new dx(F),Ye.init(),I=new J_(F,Ye),ot=new sx(F,Ye,e,I),ce=new $_(F,Ye),ot.reversedDepthBuffer&&h&&ce.buffers.depth.setReversed(!0),pt=new mx(F),E=new k_,_=new j_(F,Ye,ce,E,ot,I,pt),z=new ux(D),Z=new _g(F),ie=new ix(F,Z),Q=new fx(F,Z,pt,ie),ee=new vx(F,Q,Z,ie,pt),Le=new gx(F,ot,_),ve=new rx(E),ae=new F_(D,z,Ye,ot,ie,ve),X=new iy(D,E),K=new O_,pe=new W_(Ye),te=new tx(D,z,ce,ee,m,l),re=new K_(D,ee,ot),q=new ny(F,pt,ot,ce),Oe=new nx(F,Ye,pt),Ke=new px(F,Ye,pt),pt.programs=ae.programs,D.capabilities=ot,D.extensions=Ye,D.properties=E,D.renderLists=K,D.shadowMap=re,D.state=ce,D.info=pt}me(),v!==ai&&(A=new _x(v,t.width,t.height,s,r));let oe=new mh(D,F);this.xr=oe,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){let b=Ye.get("WEBGL_lose_context");b&&b.loseContext()},this.forceContextRestore=function(){let b=Ye.get("WEBGL_lose_context");b&&b.restoreContext()},this.getPixelRatio=function(){return Ue},this.setPixelRatio=function(b){b!==void 0&&(Ue=b,this.setSize(Xe,Je,!1))},this.getSize=function(b){return b.set(Xe,Je)},this.setSize=function(b,O,W=!0){if(oe.isPresenting){Ae("WebGLRenderer: Can't change size while VR device is presenting.");return}Xe=b,Je=O,t.width=Math.floor(b*Ue),t.height=Math.floor(O*Ue),W===!0&&(t.style.width=b+"px",t.style.height=O+"px"),A!==null&&A.setSize(t.width,t.height),this.setViewport(0,0,b,O)},this.getDrawingBufferSize=function(b){return b.set(Xe*Ue,Je*Ue).floor()},this.setDrawingBufferSize=function(b,O,W){Xe=b,Je=O,Ue=W,t.width=Math.floor(b*W),t.height=Math.floor(O*W),this.setViewport(0,0,b,O)},this.setEffects=function(b){if(v===ai){Re("THREE.WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(b){for(let O=0;O<b.length;O++)if(b[O].isOutputPass===!0){Ae("THREE.WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}A.setEffects(b||[])},this.getCurrentViewport=function(b){return b.copy(Y)},this.getViewport=function(b){return b.copy(se)},this.setViewport=function(b,O,W,V){b.isVector4?se.set(b.x,b.y,b.z,b.w):se.set(b,O,W,V),ce.viewport(Y.copy(se).multiplyScalar(Ue).round())},this.getScissor=function(b){return b.copy(Ce)},this.setScissor=function(b,O,W,V){b.isVector4?Ce.set(b.x,b.y,b.z,b.w):Ce.set(b,O,W,V),ce.scissor(j.copy(Ce).multiplyScalar(Ue).round())},this.getScissorTest=function(){return De},this.setScissorTest=function(b){ce.setScissorTest(De=b)},this.setOpaqueSort=function(b){$=b},this.setTransparentSort=function(b){fe=b},this.getClearColor=function(b){return b.copy(te.getClearColor())},this.setClearColor=function(){te.setClearColor(...arguments)},this.getClearAlpha=function(){return te.getClearAlpha()},this.setClearAlpha=function(){te.setClearAlpha(...arguments)},this.clear=function(b=!0,O=!0,W=!0){let V=0;if(b){let H=!1;if(L!==null){let de=L.texture.format;H=g.has(de)}if(H){let de=L.texture.type,xe=p.has(de),ue=te.getClearColor(),be=te.getClearAlpha(),we=ue.r,Fe=ue.g,Ge=ue.b;xe?(y[0]=we,y[1]=Fe,y[2]=Ge,y[3]=be,F.clearBufferuiv(F.COLOR,0,y)):(M[0]=we,M[1]=Fe,M[2]=Ge,M[3]=be,F.clearBufferiv(F.COLOR,0,M))}else V|=F.COLOR_BUFFER_BIT}O&&(V|=F.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),W&&(V|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),V!==0&&F.clear(V)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(b){b.setRenderer(this),N=b},this.dispose=function(){t.removeEventListener("webglcontextlost",J,!1),t.removeEventListener("webglcontextrestored",Me,!1),t.removeEventListener("webglcontextcreationerror",Ne,!1),te.dispose(),K.dispose(),pe.dispose(),E.dispose(),z.dispose(),ee.dispose(),ie.dispose(),q.dispose(),ae.dispose(),oe.dispose(),oe.removeEventListener("sessionstart",Kh),oe.removeEventListener("sessionend",$h),En.stop()};function J(b){b.preventDefault(),Vc("WebGLRenderer: Context Lost."),C=!0}function Me(){Vc("WebGLRenderer: Context Restored."),C=!1;let b=pt.autoReset,O=re.enabled,W=re.autoUpdate,V=re.needsUpdate,H=re.type;me(),pt.autoReset=b,re.enabled=O,re.autoUpdate=W,re.needsUpdate=V,re.type=H}function Ne(b){Re("WebGLRenderer: A WebGL context could not be created. Reason: ",b.statusMessage)}function _t(b){let O=b.target;O.removeEventListener("dispose",_t),et(O)}function et(b){Fi(b),E.remove(b)}function Fi(b){let O=E.get(b).programs;O!==void 0&&(O.forEach(function(W){ae.releaseProgram(W)}),b.isShaderMaterial&&ae.releaseShaderCache(b))}this.renderBufferDirect=function(b,O,W,V,H,de){O===null&&(O=Et);let xe=H.isMesh&&H.matrixWorld.determinant()<0,ue=gm(b,O,W,V,H);ce.setMaterial(V,xe);let be=W.index,we=1;if(V.wireframe===!0){if(be=Q.getWireframeAttribute(W),be===void 0)return;we=2}let Fe=W.drawRange,Ge=W.attributes.position,Te=Fe.start*we,tt=(Fe.start+Fe.count)*we;de!==null&&(Te=Math.max(Te,de.start*we),tt=Math.min(tt,(de.start+de.count)*we)),be!==null?(Te=Math.max(Te,0),tt=Math.min(tt,be.count)):Ge!=null&&(Te=Math.max(Te,0),tt=Math.min(tt,Ge.count));let yt=tt-Te;if(yt<0||yt===1/0)return;ie.setup(H,V,ue,W,be);let mt,nt=Oe;if(be!==null&&(mt=Z.get(be),nt=Ke,nt.setIndex(mt)),H.isMesh)V.wireframe===!0?(ce.setLineWidth(V.wireframeLinewidth*Jt()),nt.setMode(F.LINES)):nt.setMode(F.TRIANGLES);else if(H.isLine){let Ot=V.linewidth;Ot===void 0&&(Ot=1),ce.setLineWidth(Ot*Jt()),H.isLineSegments?nt.setMode(F.LINES):H.isLineLoop?nt.setMode(F.LINE_LOOP):nt.setMode(F.LINE_STRIP)}else H.isPoints?nt.setMode(F.POINTS):H.isSprite&&nt.setMode(F.TRIANGLES);if(H.isBatchedMesh)if(Ye.get("WEBGL_multi_draw"))nt.renderMultiDraw(H._multiDrawStarts,H._multiDrawCounts,H._multiDrawCount);else{let Ot=H._multiDrawStarts,ge=H._multiDrawCounts,Qt=H._multiDrawCount,Ze=be?Z.get(be).bytesPerElement:1,ci=E.get(V).currentProgram.getUniforms();for(let Ai=0;Ai<Qt;Ai++)ci.setValue(F,"_gl_DrawID",Ai),nt.render(Ot[Ai]/Ze,ge[Ai])}else if(H.isInstancedMesh)nt.renderInstances(Te,yt,H.count);else if(W.isInstancedBufferGeometry){let Ot=W._maxInstanceCount!==void 0?W._maxInstanceCount:1/0,ge=Math.min(W.instanceCount,Ot);nt.renderInstances(Te,yt,ge)}else nt.render(Te,yt)};function Ei(b,O,W){b.transparent===!0&&b.side===Li&&b.forceSinglePass===!1?(b.side=Xt,b.needsUpdate=!0,zr(b,O,W),b.side=Hi,b.needsUpdate=!0,zr(b,O,W),b.side=Li):zr(b,O,W)}this.compile=function(b,O,W=null){W===null&&(W=b),w=pe.get(W),w.init(O),x.push(w),W.traverseVisible(function(H){H.isLight&&H.layers.test(O.layers)&&(w.pushLight(H),H.castShadow&&w.pushShadow(H))}),b!==W&&b.traverseVisible(function(H){H.isLight&&H.layers.test(O.layers)&&(w.pushLight(H),H.castShadow&&w.pushShadow(H))}),w.setupLights();let V=new Set;return b.traverse(function(H){if(!(H.isMesh||H.isPoints||H.isLine||H.isSprite))return;let de=H.material;if(de)if(Array.isArray(de))for(let xe=0;xe<de.length;xe++){let ue=de[xe];Ei(ue,W,H),V.add(ue)}else Ei(de,W,H),V.add(de)}),w=x.pop(),V},this.compileAsync=function(b,O,W=null){let V=this.compile(b,O,W);return new Promise(H=>{function de(){if(V.forEach(function(xe){E.get(xe).currentProgram.isReady()&&V.delete(xe)}),V.size===0){H(b);return}setTimeout(de,10)}Ye.get("KHR_parallel_shader_compile")!==null?de():setTimeout(de,10)})};let Wl=null;function pm(b){Wl&&Wl(b)}function Kh(){En.stop()}function $h(){En.start()}let En=new Od;En.setAnimationLoop(pm),typeof self<"u"&&En.setContext(self),this.setAnimationLoop=function(b){Wl=b,oe.setAnimationLoop(b),b===null?En.stop():En.start()},oe.addEventListener("sessionstart",Kh),oe.addEventListener("sessionend",$h),this.render=function(b,O){if(O!==void 0&&O.isCamera!==!0){Re("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(C===!0)return;N!==null&&N.renderStart(b,O);let W=oe.enabled===!0&&oe.isPresenting===!0,V=A!==null&&(L===null||W)&&A.begin(D,L);if(b.matrixWorldAutoUpdate===!0&&b.updateMatrixWorld(),O.parent===null&&O.matrixWorldAutoUpdate===!0&&O.updateMatrixWorld(),oe.enabled===!0&&oe.isPresenting===!0&&(A===null||A.isCompositing()===!1)&&(oe.cameraAutoUpdate===!0&&oe.updateCamera(O),O=oe.getCamera()),b.isScene===!0&&b.onBeforeRender(D,b,O,L),w=pe.get(b,x.length),w.init(O),w.state.textureUnits=_.getTextureUnits(),x.push(w),Qe.multiplyMatrices(O.projectionMatrix,O.matrixWorldInverse),Pe.setFromProjectionMatrix(Qe,yi,O.reversedDepth),qe=this.localClippingEnabled,ut=ve.init(this.clippingPlanes,qe),T=K.get(b,R.length),T.init(),R.push(T),oe.enabled===!0&&oe.isPresenting===!0){let xe=D.xr.getDepthSensingMesh();xe!==null&&Xl(xe,O,-1/0,D.sortObjects)}Xl(b,O,0,D.sortObjects),T.finish(),D.sortObjects===!0&&T.sort($,fe),dt=oe.enabled===!1||oe.isPresenting===!1||oe.hasDepthSensing()===!1,dt&&te.addToRenderList(T,b),this.info.render.frame++,ut===!0&&ve.beginShadows();let H=w.state.shadowsArray;if(re.render(H,b,O),ut===!0&&ve.endShadows(),this.info.autoReset===!0&&this.info.reset(),(V&&A.hasRenderPass())===!1){let xe=T.opaque,ue=T.transmissive;if(w.setupLights(),O.isArrayCamera){let be=O.cameras;if(ue.length>0)for(let we=0,Fe=be.length;we<Fe;we++){let Ge=be[we];Jh(xe,ue,b,Ge)}dt&&te.render(b);for(let we=0,Fe=be.length;we<Fe;we++){let Ge=be[we];jh(T,b,Ge,Ge.viewport)}}else ue.length>0&&Jh(xe,ue,b,O),dt&&te.render(b),jh(T,b,O)}L!==null&&G===0&&(_.updateMultisampleRenderTarget(L),_.updateRenderTargetMipmap(L)),V&&A.end(D),b.isScene===!0&&b.onAfterRender(D,b,O),ie.resetDefaultState(),U=-1,B=null,x.pop(),x.length>0?(w=x[x.length-1],_.setTextureUnits(w.state.textureUnits),ut===!0&&ve.setGlobalState(D.clippingPlanes,w.state.camera)):w=null,R.pop(),R.length>0?T=R[R.length-1]:T=null,N!==null&&N.renderEnd()};function Xl(b,O,W,V){if(b.visible===!1)return;if(b.layers.test(O.layers)){if(b.isGroup)W=b.renderOrder;else if(b.isLOD)b.autoUpdate===!0&&b.update(O);else if(b.isLightProbeGrid)w.pushLightProbeGrid(b);else if(b.isLight)w.pushLight(b),b.castShadow&&w.pushShadow(b);else if(b.isSprite){if(!b.frustumCulled||Pe.intersectsSprite(b)){V&&He.setFromMatrixPosition(b.matrixWorld).applyMatrix4(Qe);let xe=ee.update(b),ue=b.material;ue.visible&&T.push(b,xe,ue,W,He.z,null)}}else if((b.isMesh||b.isLine||b.isPoints)&&(!b.frustumCulled||Pe.intersectsObject(b))){let xe=ee.update(b),ue=b.material;if(V&&(b.boundingSphere!==void 0?(b.boundingSphere===null&&b.computeBoundingSphere(),He.copy(b.boundingSphere.center)):(xe.boundingSphere===null&&xe.computeBoundingSphere(),He.copy(xe.boundingSphere.center)),He.applyMatrix4(b.matrixWorld).applyMatrix4(Qe)),Array.isArray(ue)){let be=xe.groups;for(let we=0,Fe=be.length;we<Fe;we++){let Ge=be[we],Te=ue[Ge.materialIndex];Te&&Te.visible&&T.push(b,xe,Te,W,He.z,Ge)}}else ue.visible&&T.push(b,xe,ue,W,He.z,null)}}let de=b.children;for(let xe=0,ue=de.length;xe<ue;xe++)Xl(de[xe],O,W,V)}function jh(b,O,W,V){let{opaque:H,transmissive:de,transparent:xe}=b;w.setupLightsView(W),ut===!0&&ve.setGlobalState(D.clippingPlanes,W),V&&ce.viewport(Y.copy(V)),H.length>0&&Br(H,O,W),de.length>0&&Br(de,O,W),xe.length>0&&Br(xe,O,W),ce.buffers.depth.setTest(!0),ce.buffers.depth.setMask(!0),ce.buffers.color.setMask(!0),ce.setPolygonOffset(!1)}function Jh(b,O,W,V){if((W.isScene===!0?W.overrideMaterial:null)!==null)return;if(w.state.transmissionRenderTarget[V.id]===void 0){let Te=Ye.has("EXT_color_buffer_half_float")||Ye.has("EXT_color_buffer_float");w.state.transmissionRenderTarget[V.id]=new Ct(1,1,{generateMipmaps:!0,type:Te?Vt:ai,minFilter:bn,samples:Math.max(4,ot.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Ve.workingColorSpace})}let de=w.state.transmissionRenderTarget[V.id],xe=V.viewport||Y;de.setSize(xe.z*D.transmissionResolutionScale,xe.w*D.transmissionResolutionScale);let ue=D.getRenderTarget(),be=D.getActiveCubeFace(),we=D.getActiveMipmapLevel();D.setRenderTarget(de),D.getClearColor(ye),Se=D.getClearAlpha(),Se<1&&D.setClearColor(16777215,.5),D.clear(),dt&&te.render(W);let Fe=D.toneMapping;D.toneMapping=oi;let Ge=V.viewport;if(V.viewport!==void 0&&(V.viewport=void 0),w.setupLightsView(V),ut===!0&&ve.setGlobalState(D.clippingPlanes,V),Br(b,W,V),_.updateMultisampleRenderTarget(de),_.updateRenderTargetMipmap(de),Ye.has("WEBGL_multisampled_render_to_texture")===!1){let Te=!1;for(let tt=0,yt=O.length;tt<yt;tt++){let mt=O[tt],{object:nt,geometry:Ot,material:ge,group:Qt}=mt;if(ge.side===Li&&nt.layers.test(V.layers)){let Ze=ge.side;ge.side=Xt,ge.needsUpdate=!0,Qh(nt,W,V,Ot,ge,Qt),ge.side=Ze,ge.needsUpdate=!0,Te=!0}}Te===!0&&(_.updateMultisampleRenderTarget(de),_.updateRenderTargetMipmap(de))}D.setRenderTarget(ue,be,we),D.setClearColor(ye,Se),Ge!==void 0&&(V.viewport=Ge),D.toneMapping=Fe}function Br(b,O,W){let V=O.isScene===!0?O.overrideMaterial:null;for(let H=0,de=b.length;H<de;H++){let xe=b[H],{object:ue,geometry:be,group:we}=xe,Fe=xe.material;Fe.allowOverride===!0&&V!==null&&(Fe=V),ue.layers.test(W.layers)&&Qh(ue,O,W,be,Fe,we)}}function Qh(b,O,W,V,H,de){b.onBeforeRender(D,O,W,V,H,de),b.modelViewMatrix.multiplyMatrices(W.matrixWorldInverse,b.matrixWorld),b.normalMatrix.getNormalMatrix(b.modelViewMatrix),H.onBeforeRender(D,O,W,V,b,de),H.transparent===!0&&H.side===Li&&H.forceSinglePass===!1?(H.side=Xt,H.needsUpdate=!0,D.renderBufferDirect(W,O,V,H,b,de),H.side=Hi,H.needsUpdate=!0,D.renderBufferDirect(W,O,V,H,b,de),H.side=Li):D.renderBufferDirect(W,O,V,H,b,de),b.onAfterRender(D,O,W,V,H,de)}function zr(b,O,W){O.isScene!==!0&&(O=Et);let V=E.get(b),H=w.state.lights,de=w.state.shadowsArray,xe=H.state.version,ue=ae.getParameters(b,H.state,de,O,W,w.state.lightProbeGridArray),be=ae.getProgramCacheKey(ue),we=V.programs;V.environment=b.isMeshStandardMaterial||b.isMeshLambertMaterial||b.isMeshPhongMaterial?O.environment:null,V.fog=O.fog;let Fe=b.isMeshStandardMaterial||b.isMeshLambertMaterial&&!b.envMap||b.isMeshPhongMaterial&&!b.envMap;V.envMap=z.get(b.envMap||V.environment,Fe),V.envMapRotation=V.environment!==null&&b.envMap===null?O.environmentRotation:b.envMapRotation,we===void 0&&(b.addEventListener("dispose",_t),we=new Map,V.programs=we);let Ge=we.get(be);if(Ge!==void 0){if(V.currentProgram===Ge&&V.lightsStateVersion===xe)return tu(b,ue),Ge}else ue.uniforms=ae.getUniforms(b),N!==null&&b.isNodeMaterial&&N.build(b,W,ue),b.onBeforeCompile(ue,D),Ge=ae.acquireProgram(ue,be),we.set(be,Ge),V.uniforms=ue.uniforms;let Te=V.uniforms;return(!b.isShaderMaterial&&!b.isRawShaderMaterial||b.clipping===!0)&&(Te.clippingPlanes=ve.uniform),tu(b,ue),V.needsLights=xm(b),V.lightsStateVersion=xe,V.needsLights&&(Te.ambientLightColor.value=H.state.ambient,Te.lightProbe.value=H.state.probe,Te.directionalLights.value=H.state.directional,Te.directionalLightShadows.value=H.state.directionalShadow,Te.spotLights.value=H.state.spot,Te.spotLightShadows.value=H.state.spotShadow,Te.rectAreaLights.value=H.state.rectArea,Te.ltc_1.value=H.state.rectAreaLTC1,Te.ltc_2.value=H.state.rectAreaLTC2,Te.pointLights.value=H.state.point,Te.pointLightShadows.value=H.state.pointShadow,Te.hemisphereLights.value=H.state.hemi,Te.directionalShadowMatrix.value=H.state.directionalShadowMatrix,Te.spotLightMatrix.value=H.state.spotLightMatrix,Te.spotLightMap.value=H.state.spotLightMap,Te.pointShadowMatrix.value=H.state.pointShadowMatrix),V.lightProbeGrid=w.state.lightProbeGridArray.length>0,V.currentProgram=Ge,V.uniformsList=null,Ge}function eu(b){if(b.uniformsList===null){let O=b.currentProgram.getUniforms();b.uniformsList=bs.seqWithValue(O.seq,b.uniforms)}return b.uniformsList}function tu(b,O){let W=E.get(b);W.outputColorSpace=O.outputColorSpace,W.batching=O.batching,W.batchingColor=O.batchingColor,W.instancing=O.instancing,W.instancingColor=O.instancingColor,W.instancingMorph=O.instancingMorph,W.skinning=O.skinning,W.morphTargets=O.morphTargets,W.morphNormals=O.morphNormals,W.morphColors=O.morphColors,W.morphTargetsCount=O.morphTargetsCount,W.numClippingPlanes=O.numClippingPlanes,W.numIntersection=O.numClipIntersection,W.vertexAlphas=O.vertexAlphas,W.vertexTangents=O.vertexTangents,W.toneMapping=O.toneMapping}function mm(b,O){if(b.length===0)return null;if(b.length===1)return b[0].texture!==null?b[0]:null;S.setFromMatrixPosition(O.matrixWorld);for(let W=0,V=b.length;W<V;W++){let H=b[W];if(H.texture!==null&&H.boundingBox.containsPoint(S))return H}return null}function gm(b,O,W,V,H){O.isScene!==!0&&(O=Et),_.resetTextureUnits();let de=O.fog,xe=V.isMeshStandardMaterial||V.isMeshLambertMaterial||V.isMeshPhongMaterial?O.environment:null,ue=L===null?D.outputColorSpace:L.isXRRenderTarget===!0?L.texture.colorSpace:Ve.workingColorSpace,be=V.isMeshStandardMaterial||V.isMeshLambertMaterial&&!V.envMap||V.isMeshPhongMaterial&&!V.envMap,we=z.get(V.envMap||xe,be),Fe=V.vertexColors===!0&&!!W.attributes.color&&W.attributes.color.itemSize===4,Ge=!!W.attributes.tangent&&(!!V.normalMap||V.anisotropy>0),Te=!!W.morphAttributes.position,tt=!!W.morphAttributes.normal,yt=!!W.morphAttributes.color,mt=oi;V.toneMapped&&(L===null||L.isXRRenderTarget===!0)&&(mt=D.toneMapping);let nt=W.morphAttributes.position||W.morphAttributes.normal||W.morphAttributes.color,Ot=nt!==void 0?nt.length:0,ge=E.get(V),Qt=w.state.lights;if(ut===!0&&(qe===!0||b!==B)){let at=b===B&&V.id===U;ve.setState(V,b,at)}let Ze=!1;V.version===ge.__version?(ge.needsLights&&ge.lightsStateVersion!==Qt.state.version||ge.outputColorSpace!==ue||H.isBatchedMesh&&ge.batching===!1||!H.isBatchedMesh&&ge.batching===!0||H.isBatchedMesh&&ge.batchingColor===!0&&H.colorTexture===null||H.isBatchedMesh&&ge.batchingColor===!1&&H.colorTexture!==null||H.isInstancedMesh&&ge.instancing===!1||!H.isInstancedMesh&&ge.instancing===!0||H.isSkinnedMesh&&ge.skinning===!1||!H.isSkinnedMesh&&ge.skinning===!0||H.isInstancedMesh&&ge.instancingColor===!0&&H.instanceColor===null||H.isInstancedMesh&&ge.instancingColor===!1&&H.instanceColor!==null||H.isInstancedMesh&&ge.instancingMorph===!0&&H.morphTexture===null||H.isInstancedMesh&&ge.instancingMorph===!1&&H.morphTexture!==null||ge.envMap!==we||V.fog===!0&&ge.fog!==de||ge.numClippingPlanes!==void 0&&(ge.numClippingPlanes!==ve.numPlanes||ge.numIntersection!==ve.numIntersection)||ge.vertexAlphas!==Fe||ge.vertexTangents!==Ge||ge.morphTargets!==Te||ge.morphNormals!==tt||ge.morphColors!==yt||ge.toneMapping!==mt||ge.morphTargetsCount!==Ot||!!ge.lightProbeGrid!=w.state.lightProbeGridArray.length>0)&&(Ze=!0):(Ze=!0,ge.__version=V.version);let ci=ge.currentProgram;Ze===!0&&(ci=zr(V,O,H),N&&V.isNodeMaterial&&N.onUpdateProgram(V,ci,ge));let Ai=!1,Ji=!1,Yn=!1,st=ci.getUniforms(),bt=ge.uniforms;if(ce.useProgram(ci.program)&&(Ai=!0,Ji=!0,Yn=!0),V.id!==U&&(U=V.id,Ji=!0),ge.needsLights){let at=mm(w.state.lightProbeGridArray,H);ge.lightProbeGrid!==at&&(ge.lightProbeGrid=at,Ji=!0)}if(Ai||B!==b){ce.buffers.depth.getReversed()&&b.reversedDepth!==!0&&(b._reversedDepth=!0,b.updateProjectionMatrix()),st.setValue(F,"projectionMatrix",b.projectionMatrix),st.setValue(F,"viewMatrix",b.matrixWorldInverse);let en=st.map.cameraPosition;en!==void 0&&en.setValue(F,ct.setFromMatrixPosition(b.matrixWorld)),ot.logarithmicDepthBuffer&&st.setValue(F,"logDepthBufFC",2/(Math.log(b.far+1)/Math.LN2)),(V.isMeshPhongMaterial||V.isMeshToonMaterial||V.isMeshLambertMaterial||V.isMeshBasicMaterial||V.isMeshStandardMaterial||V.isShaderMaterial)&&st.setValue(F,"isOrthographic",b.isOrthographicCamera===!0),B!==b&&(B=b,Ji=!0,Yn=!0)}if(ge.needsLights&&(Qt.state.directionalShadowMap.length>0&&st.setValue(F,"directionalShadowMap",Qt.state.directionalShadowMap,_),Qt.state.spotShadowMap.length>0&&st.setValue(F,"spotShadowMap",Qt.state.spotShadowMap,_),Qt.state.pointShadowMap.length>0&&st.setValue(F,"pointShadowMap",Qt.state.pointShadowMap,_)),H.isSkinnedMesh){st.setOptional(F,H,"bindMatrix"),st.setOptional(F,H,"bindMatrixInverse");let at=H.skeleton;at&&(at.boneTexture===null&&at.computeBoneTexture(),st.setValue(F,"boneTexture",at.boneTexture,_))}H.isBatchedMesh&&(st.setOptional(F,H,"batchingTexture"),st.setValue(F,"batchingTexture",H._matricesTexture,_),st.setOptional(F,H,"batchingIdTexture"),st.setValue(F,"batchingIdTexture",H._indirectTexture,_),st.setOptional(F,H,"batchingColorTexture"),H._colorsTexture!==null&&st.setValue(F,"batchingColorTexture",H._colorsTexture,_));let Qi=W.morphAttributes;if((Qi.position!==void 0||Qi.normal!==void 0||Qi.color!==void 0)&&Le.update(H,W,ci),(Ji||ge.receiveShadow!==H.receiveShadow)&&(ge.receiveShadow=H.receiveShadow,st.setValue(F,"receiveShadow",H.receiveShadow)),(V.isMeshStandardMaterial||V.isMeshLambertMaterial||V.isMeshPhongMaterial)&&V.envMap===null&&O.environment!==null&&(bt.envMapIntensity.value=O.environmentIntensity),bt.dfgLUT!==void 0&&(bt.dfgLUT.value=ry()),Ji){if(st.setValue(F,"toneMappingExposure",D.toneMappingExposure),ge.needsLights&&vm(bt,Yn),de&&V.fog===!0&&X.refreshFogUniforms(bt,de),X.refreshMaterialUniforms(bt,V,Ue,Je,w.state.transmissionRenderTarget[b.id]),ge.needsLights&&ge.lightProbeGrid){let at=ge.lightProbeGrid;bt.probesSH.value=at.texture,bt.probesMin.value.copy(at.boundingBox.min),bt.probesMax.value.copy(at.boundingBox.max),bt.probesResolution.value.copy(at.resolution)}bs.upload(F,eu(ge),bt,_)}if(V.isShaderMaterial&&V.uniformsNeedUpdate===!0&&(bs.upload(F,eu(ge),bt,_),V.uniformsNeedUpdate=!1),V.isSpriteMaterial&&st.setValue(F,"center",H.center),st.setValue(F,"modelViewMatrix",H.modelViewMatrix),st.setValue(F,"normalMatrix",H.normalMatrix),st.setValue(F,"modelMatrix",H.matrixWorld),V.uniformsGroups!==void 0){let at=V.uniformsGroups;for(let en=0,Zn=at.length;en<Zn;en++){let iu=at[en];q.update(iu,ci),q.bind(iu,ci)}}return ci}function vm(b,O){b.ambientLightColor.needsUpdate=O,b.lightProbe.needsUpdate=O,b.directionalLights.needsUpdate=O,b.directionalLightShadows.needsUpdate=O,b.pointLights.needsUpdate=O,b.pointLightShadows.needsUpdate=O,b.spotLights.needsUpdate=O,b.spotLightShadows.needsUpdate=O,b.rectAreaLights.needsUpdate=O,b.hemisphereLights.needsUpdate=O}function xm(b){return b.isMeshLambertMaterial||b.isMeshToonMaterial||b.isMeshPhongMaterial||b.isMeshStandardMaterial||b.isShadowMaterial||b.isShaderMaterial&&b.lights===!0}this.getActiveCubeFace=function(){return k},this.getActiveMipmapLevel=function(){return G},this.getRenderTarget=function(){return L},this.setRenderTargetTextures=function(b,O,W){let V=E.get(b);V.__autoAllocateDepthBuffer=b.resolveDepthBuffer===!1,V.__autoAllocateDepthBuffer===!1&&(V.__useRenderToTexture=!1),E.get(b.texture).__webglTexture=O,E.get(b.depthTexture).__webglTexture=V.__autoAllocateDepthBuffer?void 0:W,V.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(b,O){let W=E.get(b);W.__webglFramebuffer=O,W.__useDefaultFramebuffer=O===void 0};let _m=F.createFramebuffer();this.setRenderTarget=function(b,O=0,W=0){L=b,k=O,G=W;let V=null,H=!1,de=!1;if(b){let ue=E.get(b);if(ue.__useDefaultFramebuffer!==void 0){ce.bindFramebuffer(F.FRAMEBUFFER,ue.__webglFramebuffer),Y.copy(b.viewport),j.copy(b.scissor),le=b.scissorTest,ce.viewport(Y),ce.scissor(j),ce.setScissorTest(le),U=-1;return}else if(ue.__webglFramebuffer===void 0)_.setupRenderTarget(b);else if(ue.__hasExternalTextures)_.rebindTextures(b,E.get(b.texture).__webglTexture,E.get(b.depthTexture).__webglTexture);else if(b.depthBuffer){let Fe=b.depthTexture;if(ue.__boundDepthTexture!==Fe){if(Fe!==null&&E.has(Fe)&&(b.width!==Fe.image.width||b.height!==Fe.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");_.setupDepthRenderbuffer(b)}}let be=b.texture;(be.isData3DTexture||be.isDataArrayTexture||be.isCompressedArrayTexture)&&(de=!0);let we=E.get(b).__webglFramebuffer;b.isWebGLCubeRenderTarget?(Array.isArray(we[O])?V=we[O][W]:V=we[O],H=!0):b.samples>0&&_.useMultisampledRTT(b)===!1?V=E.get(b).__webglMultisampledFramebuffer:Array.isArray(we)?V=we[W]:V=we,Y.copy(b.viewport),j.copy(b.scissor),le=b.scissorTest}else Y.copy(se).multiplyScalar(Ue).floor(),j.copy(Ce).multiplyScalar(Ue).floor(),le=De;if(W!==0&&(V=_m),ce.bindFramebuffer(F.FRAMEBUFFER,V)&&ce.drawBuffers(b,V),ce.viewport(Y),ce.scissor(j),ce.setScissorTest(le),H){let ue=E.get(b.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+O,ue.__webglTexture,W)}else if(de){let ue=O;for(let be=0;be<b.textures.length;be++){let we=E.get(b.textures[be]);F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0+be,we.__webglTexture,W,ue)}}else if(b!==null&&W!==0){let ue=E.get(b.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,ue.__webglTexture,W)}U=-1},this.readRenderTargetPixels=function(b,O,W,V,H,de,xe,ue=0){if(!(b&&b.isWebGLRenderTarget)){Re("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let be=E.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&xe!==void 0&&(be=be[xe]),be){ce.bindFramebuffer(F.FRAMEBUFFER,be);try{let we=b.textures[ue],Fe=we.format,Ge=we.type;if(b.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+ue),!ot.textureFormatReadable(Fe)){Re("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!ot.textureTypeReadable(Ge)){Re("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}O>=0&&O<=b.width-V&&W>=0&&W<=b.height-H&&F.readPixels(O,W,V,H,I.convert(Fe),I.convert(Ge),de)}finally{let we=L!==null?E.get(L).__webglFramebuffer:null;ce.bindFramebuffer(F.FRAMEBUFFER,we)}}},this.readRenderTargetPixelsAsync=async function(b,O,W,V,H,de,xe,ue=0){if(!(b&&b.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let be=E.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&xe!==void 0&&(be=be[xe]),be)if(O>=0&&O<=b.width-V&&W>=0&&W<=b.height-H){ce.bindFramebuffer(F.FRAMEBUFFER,be);let we=b.textures[ue],Fe=we.format,Ge=we.type;if(b.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+ue),!ot.textureFormatReadable(Fe))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!ot.textureTypeReadable(Ge))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Te=F.createBuffer();F.bindBuffer(F.PIXEL_PACK_BUFFER,Te),F.bufferData(F.PIXEL_PACK_BUFFER,de.byteLength,F.STREAM_READ),F.readPixels(O,W,V,H,I.convert(Fe),I.convert(Ge),0);let tt=L!==null?E.get(L).__webglFramebuffer:null;ce.bindFramebuffer(F.FRAMEBUFFER,tt);let yt=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0);return F.flush(),await dd(F,yt,4),F.bindBuffer(F.PIXEL_PACK_BUFFER,Te),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,de),F.deleteBuffer(Te),F.deleteSync(yt),de}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(b,O=null,W=0){let V=Math.pow(2,-W),H=Math.floor(b.image.width*V),de=Math.floor(b.image.height*V),xe=O!==null?O.x:0,ue=O!==null?O.y:0;_.setTexture2D(b,0),F.copyTexSubImage2D(F.TEXTURE_2D,W,0,0,xe,ue,H,de),ce.unbindTexture()};let ym=F.createFramebuffer(),bm=F.createFramebuffer();this.copyTextureToTexture=function(b,O,W=null,V=null,H=0,de=0){let xe,ue,be,we,Fe,Ge,Te,tt,yt,mt=b.isCompressedTexture?b.mipmaps[de]:b.image;if(W!==null)xe=W.max.x-W.min.x,ue=W.max.y-W.min.y,be=W.isBox3?W.max.z-W.min.z:1,we=W.min.x,Fe=W.min.y,Ge=W.isBox3?W.min.z:0;else{let bt=Math.pow(2,-H);xe=Math.floor(mt.width*bt),ue=Math.floor(mt.height*bt),b.isDataArrayTexture?be=mt.depth:b.isData3DTexture?be=Math.floor(mt.depth*bt):be=1,we=0,Fe=0,Ge=0}V!==null?(Te=V.x,tt=V.y,yt=V.z):(Te=0,tt=0,yt=0);let nt=I.convert(O.format),Ot=I.convert(O.type),ge;O.isData3DTexture?(_.setTexture3D(O,0),ge=F.TEXTURE_3D):O.isDataArrayTexture||O.isCompressedArrayTexture?(_.setTexture2DArray(O,0),ge=F.TEXTURE_2D_ARRAY):(_.setTexture2D(O,0),ge=F.TEXTURE_2D),ce.activeTexture(F.TEXTURE0),ce.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,O.flipY),ce.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,O.premultiplyAlpha),ce.pixelStorei(F.UNPACK_ALIGNMENT,O.unpackAlignment);let Qt=ce.getParameter(F.UNPACK_ROW_LENGTH),Ze=ce.getParameter(F.UNPACK_IMAGE_HEIGHT),ci=ce.getParameter(F.UNPACK_SKIP_PIXELS),Ai=ce.getParameter(F.UNPACK_SKIP_ROWS),Ji=ce.getParameter(F.UNPACK_SKIP_IMAGES);ce.pixelStorei(F.UNPACK_ROW_LENGTH,mt.width),ce.pixelStorei(F.UNPACK_IMAGE_HEIGHT,mt.height),ce.pixelStorei(F.UNPACK_SKIP_PIXELS,we),ce.pixelStorei(F.UNPACK_SKIP_ROWS,Fe),ce.pixelStorei(F.UNPACK_SKIP_IMAGES,Ge);let Yn=b.isDataArrayTexture||b.isData3DTexture,st=O.isDataArrayTexture||O.isData3DTexture;if(b.isDepthTexture){let bt=E.get(b),Qi=E.get(O),at=E.get(bt.__renderTarget),en=E.get(Qi.__renderTarget);ce.bindFramebuffer(F.READ_FRAMEBUFFER,at.__webglFramebuffer),ce.bindFramebuffer(F.DRAW_FRAMEBUFFER,en.__webglFramebuffer);for(let Zn=0;Zn<be;Zn++)Yn&&(F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,E.get(b).__webglTexture,H,Ge+Zn),F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,E.get(O).__webglTexture,de,yt+Zn)),F.blitFramebuffer(we,Fe,xe,ue,Te,tt,xe,ue,F.DEPTH_BUFFER_BIT,F.NEAREST);ce.bindFramebuffer(F.READ_FRAMEBUFFER,null),ce.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else if(H!==0||b.isRenderTargetTexture||E.has(b)){let bt=E.get(b),Qi=E.get(O);ce.bindFramebuffer(F.READ_FRAMEBUFFER,ym),ce.bindFramebuffer(F.DRAW_FRAMEBUFFER,bm);for(let at=0;at<be;at++)Yn?F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,bt.__webglTexture,H,Ge+at):F.framebufferTexture2D(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,bt.__webglTexture,H),st?F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Qi.__webglTexture,de,yt+at):F.framebufferTexture2D(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,Qi.__webglTexture,de),H!==0?F.blitFramebuffer(we,Fe,xe,ue,Te,tt,xe,ue,F.COLOR_BUFFER_BIT,F.NEAREST):st?F.copyTexSubImage3D(ge,de,Te,tt,yt+at,we,Fe,xe,ue):F.copyTexSubImage2D(ge,de,Te,tt,we,Fe,xe,ue);ce.bindFramebuffer(F.READ_FRAMEBUFFER,null),ce.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else st?b.isDataTexture||b.isData3DTexture?F.texSubImage3D(ge,de,Te,tt,yt,xe,ue,be,nt,Ot,mt.data):O.isCompressedArrayTexture?F.compressedTexSubImage3D(ge,de,Te,tt,yt,xe,ue,be,nt,mt.data):F.texSubImage3D(ge,de,Te,tt,yt,xe,ue,be,nt,Ot,mt):b.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,de,Te,tt,xe,ue,nt,Ot,mt.data):b.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,de,Te,tt,mt.width,mt.height,nt,mt.data):F.texSubImage2D(F.TEXTURE_2D,de,Te,tt,xe,ue,nt,Ot,mt);ce.pixelStorei(F.UNPACK_ROW_LENGTH,Qt),ce.pixelStorei(F.UNPACK_IMAGE_HEIGHT,Ze),ce.pixelStorei(F.UNPACK_SKIP_PIXELS,ci),ce.pixelStorei(F.UNPACK_SKIP_ROWS,Ai),ce.pixelStorei(F.UNPACK_SKIP_IMAGES,Ji),de===0&&O.generateMipmaps&&F.generateMipmap(ge),ce.unbindTexture()},this.initRenderTarget=function(b){E.get(b).__webglFramebuffer===void 0&&_.setupRenderTarget(b)},this.initTexture=function(b){b.isCubeTexture?_.setTextureCube(b,0):b.isData3DTexture?_.setTexture3D(b,0):b.isDataArrayTexture||b.isCompressedArrayTexture?_.setTexture2DArray(b,0):_.setTexture2D(b,0),ce.unbindTexture()},this.resetState=function(){k=0,G=0,L=null,ce.reset(),ie.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return yi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Ve._getDrawingBufferColorSpace(e),t.unpackColorSpace=Ve._getUnpackColorSpace()}};function Vn(n){return Number.isFinite(n)?Math.min(Math.max(Math.round(n),5),50):20}function Xd(n){return n.tag?n.tags[0]??n.name:n.tags[0]??null}function Ka(n,e=12,t=null){if(e<=0)return[];let i=new Map;for(let o of n.nodes)if(!(o.tag||o.unresolved))for(let a of new Set(o.tags))i.set(a,(i.get(a)??0)+1);let s=[...i.entries()].sort((o,a)=>a[1]-o[1]||(o[0]<a[0]?-1:o[0]>a[0]?1:0)).map(([o,a])=>({id:`tag:${o}`,name:o,count:a})),r=s.slice(0,e);if(t&&!r.some(o=>o.id===t)){let o=s.find(a=>a.id===t);o&&r.push(o)}return r}function qd(n,e){return n===e?null:e}function oy(n,e,t){if(!t)return null;let i=t.startsWith("tag:")?t.slice(4):t,s=new Set,r=null;for(let l=0;l<n.nodes.length;l++){let c=n.nodes[l];c&&(c.tag&&c.id===`tag:${i}`?(r=l,s.add(l)):!c.tag&&!c.unresolved&&c.tags.includes(i)&&s.add(l))}if(s.size===0||r!==null&&s.size===1)return null;let o=new Set;if(r!==null){let l=e.offset[r]??0,c=e.offset[r+1]??l;for(let u=l;u<c;u++)o.add(e.linkOf[u]??0)}for(let l=0;l<n.links.length;l++){let c=n.links[l];c&&s.has(c.source)&&s.has(c.target)&&o.add(l)}let a=[...o].sort((l,c)=>l-c);return{tagIndex:r,nodeIndices:s,linkIndices:a}}function Yd(n,e,t,i){if(!t||!i)return{id:null,focus:null};let s=oy(n,e,i);return s?{id:i,focus:s}:{id:null,focus:null}}var $i={bloom:{strength:.35,radius:.35,threshold:.22},physics:{repel:170,linkDistance:55,linkStrength:1.1,centerPull:.05,flatten:.55,coreGravity:.1,spiral:.02},look:{nodeSize:1,linkOpacity:.14,linkCurve:.35,twinkle:.5,sizeBy:"degree"},space:{nebula:.35,fieldStars:.25,clusterClouds:.3},cruise:!0,cruiseSpeed:1,showUnresolved:!1,showOrphans:!0,showTags:!1,tagLens:null,colorByTag:!1,showTagHubs:!1,tagHubLimit:20,hiddenFolders:[],filterQuery:"",showGhostEdges:!1,showStarfield:!0,colorTheme:"imported",qualityOverride:"auto",preset:"deep-space",activePreset:"galaxy",customPresets:[],language:"auto",panelSections:{},panelWidth:300,hintsSeen:!1,selectionDepth:1,tour:{speed:1},colorGroups:[],positionCache:{}};function Zd(n){let e=$i,t=n??{},i=n??{},s=(r,o)=>typeof r=="number"&&isFinite(r)?r:o;return{bloom:{strength:s(t.bloom?.strength,e.bloom.strength),radius:s(t.bloom?.radius,e.bloom.radius),threshold:s(t.bloom?.threshold,e.bloom.threshold)},physics:{repel:s(t.physics?.repel,e.physics.repel),linkDistance:s(t.physics?.linkDistance,e.physics.linkDistance),linkStrength:s(t.physics?.linkStrength,e.physics.linkStrength),centerPull:s(t.physics?.centerPull,e.physics.centerPull),flatten:s(t.physics?.flatten,e.physics.flatten),coreGravity:s(t.physics?.coreGravity,e.physics.coreGravity),spiral:s(t.physics?.spiral,e.physics.spiral)},look:{nodeSize:s(t.look?.nodeSize,e.look.nodeSize),linkOpacity:s(t.look?.linkOpacity,e.look.linkOpacity),linkCurve:s(t.look?.linkCurve,e.look.linkCurve),twinkle:s(t.look?.twinkle,e.look.twinkle),sizeBy:["degree","fileSize","uniform"].includes(t.look?.sizeBy)?t.look?.sizeBy:e.look.sizeBy},space:{nebula:s(t.space?.nebula,e.space.nebula),fieldStars:s(t.space?.fieldStars,e.space.fieldStars),clusterClouds:s(t.space?.clusterClouds,e.space.clusterClouds)},cruise:typeof i.cruise=="boolean"?i.cruise:e.cruise,cruiseSpeed:s(i.cruiseSpeed,e.cruiseSpeed),showUnresolved:typeof i.showUnresolved=="boolean"?i.showUnresolved:e.showUnresolved,showOrphans:typeof i.showOrphans=="boolean"?i.showOrphans:e.showOrphans,showTags:typeof i.showTags=="boolean"?i.showTags:e.showTags,tagLens:typeof i.tagLens=="string"?i.tagLens:null,colorByTag:typeof i.colorByTag=="boolean"?i.colorByTag:e.colorByTag,showTagHubs:typeof i.showTagHubs=="boolean"?i.showTagHubs:e.showTagHubs,tagHubLimit:Vn(s(i.tagHubLimit,e.tagHubLimit)),hiddenFolders:Array.isArray(i.hiddenFolders)?i.hiddenFolders.filter(r=>typeof r=="string"):e.hiddenFolders,filterQuery:typeof i.filterQuery=="string"?i.filterQuery:e.filterQuery,showGhostEdges:typeof i.showGhostEdges=="boolean"?i.showGhostEdges:e.showGhostEdges,showStarfield:typeof i.showStarfield=="boolean"?i.showStarfield:e.showStarfield,colorTheme:typeof i.colorTheme=="string"?i.colorTheme:e.colorTheme,qualityOverride:["auto","high","low","mobile"].includes(i.qualityOverride)?i.qualityOverride:e.qualityOverride,preset:i.preset==="adaptive"?"adaptive":"deep-space",activePreset:typeof i.activePreset=="string"?i.activePreset:e.activePreset,customPresets:Array.isArray(i.customPresets)?i.customPresets.filter(r=>!!r&&typeof r.id=="string"&&typeof r.physics=="object"&&typeof r.bloom=="object"&&typeof r.look=="object").map(r=>({...r,look:{...r.look,linkCurve:s(r.look.linkCurve,0)},space:{nebula:s(r.space?.nebula,0),fieldStars:s(r.space?.fieldStars,0),clusterClouds:s(r.space?.clusterClouds,0)}})):[],language:["auto","en","zh","de","it","es","pt"].includes(i.language)?i.language:e.language,panelSections:i.panelSections&&typeof i.panelSections=="object"&&!Array.isArray(i.panelSections)?Object.fromEntries(Object.entries(i.panelSections).filter(([,r])=>typeof r=="boolean")):{},panelWidth:Math.min(Math.max(s(i.panelWidth,e.panelWidth),240),480),hintsSeen:typeof i.hintsSeen=="boolean"?i.hintsSeen:e.hintsSeen,selectionDepth:i.selectionDepth===2?2:1,tour:{speed:s(i.tour?.speed,e.tour.speed)},colorGroups:Array.isArray(i.colorGroups)?i.colorGroups.filter(r=>typeof r?.query=="string"&&typeof r?.color=="string"):[],positionCache:i.positionCache&&typeof i.positionCache=="object"?i.positionCache:{}}}function Tr(n){return{charge:-n.repel,linkDistance:n.linkDistance,linkStrength:n.linkStrength,centerPull:n.centerPull,flatten:n.flatten,coreGravity:n.coreGravity,spiral:n.spiral,velocityDecay:.6}}async function Kd(n){try{let e=An(n.vault.configDir+"/graph.json");if(!await n.vault.adapter.exists(e))return null;let t=JSON.parse(await n.vault.adapter.read(e)),i=[];for(let s of t.colorGroups??[]){let r=typeof s.query=="string"?s.query.trim():"",o=s.color?.rgb;!r||typeof o!="number"||i.push({query:r,color:`#${(o&16777215).toString(16).padStart(6,"0")}`})}return i}catch{return null}}var Ms=[{id:"hubble",name:"\u54C8\u52C3\u6DF1\u7A7A",colors:["#46d4dc","#ffc35c","#d05a32","#7fd0a0","#e8d9a0","#5a9bd8","#d87fa8","#9a7fe0","#cfd8e8"]},{id:"tiktok",name:"\u6296\u97F3\u9713\u8679",colors:["#25f4ee","#fe2c55","#ffffff","#7ae8e2","#ff7a9c","#19b8b2","#c2244a","#a8f0ec","#ffd0dc"]},{id:"sunset",name:"\u843D\u65E5\u80F6\u7247",colors:["#f58529","#dd2a7b","#8134af","#515bd4","#feda77","#e1306c","#c13584","#fd8d32","#405de6"]},{id:"cyber",name:"\u8D5B\u535A\u90FD\u5E02",colors:["#fcee0a","#00f0ff","#ff003c","#9d00ff","#00ff9f","#ff6ec7","#3df5ff","#ffe600","#c800ff"]},{id:"matrix",name:"\u9ED1\u5BA2\u5E1D\u56FD",colors:["#00ff41","#33ff66","#00cc34","#66ff8c","#00b32d","#80ffa0","#1aff4d","#00e639","#4dff79"]},{id:"aurora",name:"\u6781\u5149",colors:["#1db954","#00d4ff","#7f5fff","#38f0c0","#4fa8ff","#9f7fff","#22e6a8","#66c2ff","#b08fff"]}];function $a(n){let e=n.indexOf("/");return e===-1?"":n.slice(0,e)}function jd(n,e,t,i){let s=[],r=new Map;for(let d of n)r.set(d.path,s.length),s.push({id:d.path,name:d.basename,folderTop:$a(d.path),degree:0,inDegree:0,outDegree:0,fileSize:d.size??0,tags:i.includeTags?[...new Set(d.tags??[])]:[],unresolved:!1,tag:!1});let o=[],a=(d,h)=>{o.push({source:d,target:h});let f=s[d],m=s[h];f&&(f.degree++,f.outDegree++),m&&(m.degree++,m.inDegree++)};for(let d of Object.keys(e)){let h=r.get(d);if(h===void 0)continue;let f=e[d]??{};for(let m of Object.keys(f)){let v=r.get(m);v!==void 0&&a(h,v)}}if(i.includeUnresolved)for(let d of Object.keys(t)){let h=r.get(d);if(h===void 0)continue;let f=t[d]??{};for(let m of Object.keys(f)){let v=`unresolved:${m}`,g=r.get(v);g===void 0&&(g=s.length,r.set(v,g),s.push({id:v,name:m,folderTop:"__unresolved__",degree:0,inDegree:0,outDegree:0,fileSize:0,tags:[],unresolved:!0,tag:!1})),a(h,g)}}if(i.includeTags&&i.includeTagHubs){let d=Vn(i.tagHubLimit??20),h=Ka({nodes:s,links:o},d),f=new Map;for(let m of h){let v=s.length;f.set(m.name,v),r.set(m.id,v),s.push({id:m.id,name:m.name,folderTop:"__tag__",degree:0,inDegree:0,outDegree:0,fileSize:0,tags:[m.name],unresolved:!1,tag:!0})}for(let m=0;m<s.length;m++){let v=s[m];if(!(!v||v.tag||v.unresolved))for(let g of v.tags){let p=f.get(g);p!==void 0&&a(m,p)}}}let l={nodes:s,links:o};i.includeOrphans||(l=$d(l,d=>d.degree>0));let c=i.nodeCap??null;if(c!==null&&l.nodes.length>c){let d=[...l.nodes.entries()].sort((f,m)=>m[1].degree-f[1].degree||f[0]-m[0]),h=new Set(d.slice(0,c).map(([f])=>f));l=$d(l,(f,m)=>h.has(m))}let u=i.linkCap??null;if(u!==null&&l.links.length>u){let d=h=>l.nodes[h]?.degree??0;l={nodes:l.nodes,links:[...l.links.entries()].sort((h,f)=>Math.min(d(f[1].source),d(f[1].target))-Math.min(d(h[1].source),d(h[1].target))||h[0]-f[0]).slice(0,u).map(([,h])=>h)}}return l}function $d(n,e){let t=new Map,i=[];n.nodes.forEach((r,o)=>{e(r,o)&&(t.set(o,i.length),i.push(r))});let s=[];for(let r of n.links){let o=t.get(r.source),a=t.get(r.target);o!==void 0&&a!==void 0&&s.push({source:o,target:a})}return{nodes:i,links:s}}var ay={file:"file",path:"path"};function gh(n){let e=[],t=0,i=n.length;for(;t<i;){for(;t<i&&n[t]===" ";)t++;if(t>=i)break;let s=!1;n[t]==="-"&&(s=!0,t++);let r="path",o=n.indexOf(":",t);if(o>t){let l=n.slice(t,o).toLowerCase(),c=ay[l];c&&!l.includes(" ")&&!l.includes('"')&&(r=c,t=o+1)}let a="";if(n[t]==='"'){t++;let l=n.indexOf('"',t);l===-1?(a=n.slice(t),t=i):(a=n.slice(t,l),t=l+1)}else{let l=t;for(;t<i&&n[t]!==" ";)t++;a=n.slice(l,t)}a.length>0&&e.push({field:r,value:a.toLowerCase(),negate:s})}return e}function ly(n,e){for(let t of e)if((t.field==="file"?n.basename:n.path).toLowerCase().includes(t.value)===t.negate)return!1;return!0}function vh(n){return n.hiddenFolders.size>0||n.query.length>0}function cy(n,e){return e.hiddenFolders.size>0&&e.hiddenFolders.has($a(n.path))?!1:ly(n,e.query)}function Jd(n,e){return vh(e)?n.filter(t=>cy(t,e)):n}function Qd(n){let e=new Map;for(let t of n){let i=$a(t.path);e.set(i,(e.get(i)??0)+1)}return[...e.entries()].map(([t,i])=>({folder:t,count:i})).sort((t,i)=>i.count-t.count||t.folder.localeCompare(i.folder))}function ef(n){let e=n.nodes.length,t=n.links.length,i=new Int32Array(e+1);for(let a of n.links)i[a.source+1]=(i[a.source+1]??0)+1,i[a.target+1]=(i[a.target+1]??0)+1;for(let a=0;a<e;a++)i[a+1]=(i[a+1]??0)+(i[a]??0);let s=new Int32Array(2*t),r=new Int32Array(2*t),o=new Int32Array(e);for(let a=0;a<e;a++)o[a]=i[a]??0;for(let a=0;a<t;a++){let l=n.links[a];if(!l)continue;let c=l.source,u=l.target,d=o[c]??0;s[d]=u,r[d]=a,o[c]=d+1;let h=o[u]??0;s[h]=c,r[h]=a,o[u]=h+1}return{offset:i,neighbor:s,linkOf:r}}function tf(n,e,t){if(e===t)return[e];let i=new Map([[e,-1]]),s=[e],r=0;for(;r<s.length;){let l=s[r++]??-1;if(l===t)break;let c=n.offset[l]??0,u=n.offset[l+1]??0;for(let d=c;d<u;d++){let h=n.neighbor[d]??0;i.has(h)||(i.set(h,l),s.push(h))}}if(!i.has(t))return[];let o=[],a=t;for(;a!==void 0&&a!==-1;)o.push(a),a=i.get(a);return o.reverse()}function nf(n,e,t){let i=new Map([[e,0]]),s=[],r=[],o=[e];for(let a=1;a<=t;a++){let l=[];for(let c of o){let u=n.offset[c]??0,d=n.offset[c+1]??0;for(let h=u;h<d;h++){let f=n.neighbor[h]??0,m=n.linkOf[h]??0,v=i.get(f);a===1?s.push(m):(v===void 0||v===2)&&r.push(m),v===void 0&&(i.set(f,a),a<t&&l.push(f))}}o=l}return{depthOf:i,linkTier1:s,linkTier2:r}}function ja(n){let e=2166136261;for(let t=0;t<n.length;t++)e^=n.charCodeAt(t),e=Math.imul(e,16777619);return e>>>0}function xh(n){return ja(n)/4294967295}function sf(n,e){let t=xh(n),i=xh(n+":v"),s=xh(n+":w"),r=e*Math.cbrt(t),o=2*Math.PI*i,a=Math.acos(2*s-1);return[r*Math.sin(a)*Math.cos(o),r*Math.sin(a)*Math.sin(o),r*Math.cos(a)]}function Ja(n){return 80*Math.cbrt(Math.max(n,1)/1e3)}async function rf(n){try{let e=An(n.vault.configDir+"/plugins/constellation/ghost-edges.json");if(!await n.vault.adapter.exists(e))return null;let t=JSON.parse(await n.vault.adapter.read(e));if(typeof t.version!="number"||t.version>1)return null;let i=[];for(let s of t.edges??[]){let r=s;typeof r.source!="string"||typeof r.target!="string"||r.source===r.target||i.push({source:r.source,target:r.target,state:r.state==="deferred"?"deferred":"pending",score:typeof r.score=="number"&&isFinite(r.score)?Math.min(Math.max(r.score,0),1):.5})}return i}catch{return null}}var hy=new Set(["md","canvas"]);function Qa(n){return n.filter(e=>hy.has(e.extension.toLowerCase()))}function ws(n){return n.extension.toLowerCase()==="md"}var el=class{constructor(){this.links={};this.revisions=new Map}capture(e){return this.revisions.has(e)||this.revisions.set(e,0),this.revisions.get(e)??0}mark(e){let t=this.capture(e)+1;return this.revisions.set(e,t),t}remove(e){this.mark(e);let t=this.links[e]!==void 0;return delete this.links[e],t}removeTree(e){let t=!1,i=new Set([...this.revisions.keys(),...Object.keys(this.links)]);for(let s of i)af(s,e)&&(t=this.remove(s)||t);return t}renameFile(e,t,i){let s=this.renameTargets(o=>o===e?t:o);if(!i)return s;let r=this.links[e];return this.remove(e),this.mark(t),r!==void 0&&(this.links[t]=r,s=!0),s}renameTree(e,t){let i=o=>dy(o,e,t),s=this.renameTargets(i),r=Object.entries(this.links);for(let[o,a]of r){let l=i(o);l!==o&&(this.remove(o),this.mark(l),this.links[l]=a,s=!0)}for(let o of[...this.revisions.keys()]){let a=i(o);a!==o&&(this.mark(o),this.mark(a))}return s}apply(e,t,i){if(this.capture(e)!==t)return{accepted:!1,changed:!1};let s=this.links[e],r=s===void 0||!fy(s,i);return r&&(this.links[e]=i),{accepted:!0,changed:r}}asLinkTable(){return this.links}renameTargets(e){let t=!1;for(let[i,s]of Object.entries(this.links)){let r={},o=!1;for(let[a,l]of Object.entries(s)){let c=e(a);r[c]=Math.max(r[c]??0,l),o||=c!==a}o&&(this.links[i]=r,t=!0)}return t}};function uy(n){let e=[];for(let t of n.trim().replaceAll("\\","/").split("/"))!t||t==="."||(t===".."?e.pop():e.push(t));return e.join("/")}function _h(n){let e;try{e=JSON.parse(n)}catch{return null}if(!e||typeof e!="object"||!Array.isArray(e.nodes))return null;let t={};for(let i of e.nodes){if(!i||typeof i!="object")continue;let s=i;if(s.type!=="file"||typeof s.file!="string")continue;let r=uy(s.file);r&&(t[r]=(t[r]??0)+1)}return t}function of(n,e){let t={...n};for(let[i,s]of Object.entries(e)){let o={...n[i]??{}};for(let[a,l]of Object.entries(s))o[a]=Math.max(o[a]??0,l);t[i]=o}return t}function af(n,e){let t=e.endsWith("/")?e:`${e}/`;return n.startsWith(t)}function dy(n,e,t){return af(n,e)?`${t}${n.slice(e.length)}`:n}function fy(n,e){let t=Object.keys(n),i=Object.keys(e);return t.length===i.length&&t.every(s=>n[s]===e[s])}var tl=class extends Vr{constructor(t){super();this.app=t;this.data={nodes:[],links:[]};this.positions=new Float32Array(0);this.adjacency={offset:new Int32Array(1),neighbor:new Int32Array(0),linkOf:new Int32Array(0)};this.includeUnresolved=!1;this.includeOrphans=!0;this.includeTags=!1;this.showTagHubs=!1;this.tagHubLimit=20;this.filter={hiddenFolders:new Set,query:[]};this.folders=[];this.nodeCap=null;this.linkCap=null;this.onChanged=null;this.ghostLinks=[];this.showGhostEdges=!0;this.ghostRaw=[];this.ghostKey="";this.canvasLinks=new el;this.dirtyCanvasPaths=new Set;this.structuralCanvasPaths=new Set;this.active=!1}init(t,i,s,r,o,a,l){this.includeUnresolved=t,this.includeOrphans=i,this.includeTags=s,this.showTagHubs=r,this.tagHubLimit=Vn(o),this.filter={hiddenFolders:new Set(a.hiddenFolders),query:gh(a.query)},this.onChanged=l,this.active=!0;let c=Cn(()=>this.rebuild(!0),800,!0),u=Cn(()=>{let h=[...this.dirtyCanvasPaths],f=new Set(this.structuralCanvasPaths);this.dirtyCanvasPaths.clear(),this.structuralCanvasPaths.clear(),this.refreshCanvasFiles(h,f)},800,!0),d=(h,f=!1)=>{this.canvasLinks.mark(h),this.dirtyCanvasPaths.add(h),f&&this.structuralCanvasPaths.add(h),u()};this.register(()=>{this.active=!1,c.cancel(),u.cancel(),this.dirtyCanvasPaths.clear(),this.structuralCanvasPaths.clear()}),this.registerEvent(this.app.metadataCache.on("resolved",c)),this.registerEvent(this.app.vault.on("create",h=>{Hn(h)?d(h.path,!0):h instanceof gi&&ws(h)&&c()})),this.registerEvent(this.app.vault.on("modify",h=>{Hn(h)&&d(h.path)})),this.registerEvent(this.app.vault.on("rename",(h,f)=>{if(h instanceof Kn){this.canvasLinks.renameTree(f,h.path);let g=this.app.vault.getFiles().filter(p=>Hn(p)&&py(p.path,h.path));g.length===0?c():g.forEach(p=>d(p.path,!0));return}let m=yh(f),v=Hn(h);m&&v?(this.canvasLinks.renameFile(f,h.path,!0),d(h.path,!0)):m?(this.canvasLinks.remove(f),c()):v?(this.canvasLinks.renameFile(f,h.path,!1),d(h.path,!0)):(lf(f)||h instanceof gi&&ws(h))&&(this.canvasLinks.renameFile(f,h.path,!1),c())})),this.registerEvent(this.app.vault.on("delete",h=>{h instanceof Kn?this.canvasLinks.removeTree(h.path):(Hn(h)||yh(h.path))&&this.canvasLinks.remove(h.path),(h instanceof Kn||yh(h.path)||lf(h.path))&&c()}))}async ensureCacheReady(){await this.loadCanvasLinks()}async loadCanvasLinks(){let t=this.app.vault.getFiles().filter(Hn);for(let i=0;i<t.length;i+=8)if(await Promise.all(t.slice(i,i+8).map(async s=>{let r=s.path,o=this.canvasLinks.capture(r);try{let a=_h(await this.app.vault.cachedRead(s));this.active&&a!==null&&this.canvasLinks.apply(r,o,a)}catch{}})),!this.active)return}async refreshCanvasFiles(t,i){if(t.length===0)return;let s=t.some(r=>i.has(r));for(let r of new Set(t)){let o=this.canvasLinks.capture(r),a=this.app.vault.getAbstractFileByPath(r);if(!(a instanceof gi)||!Hn(a)){s=this.canvasLinks.remove(r)||s;continue}try{let l=_h(await this.app.vault.cachedRead(a));if(!this.active)return;if(l===null)continue;s=this.canvasLinks.apply(r,o,l).accepted||s}catch{}}s&&this.active&&this.rebuild(!0)}setIncludeUnresolved(t){t!==this.includeUnresolved&&(this.includeUnresolved=t,this.rebuild(!0))}getIncludeUnresolved(){return this.includeUnresolved}setCaps(t,i){t===this.nodeCap&&i===this.linkCap||(this.nodeCap=t,this.linkCap=i,this.rebuild(!0))}setIncludeOrphans(t){t!==this.includeOrphans&&(this.includeOrphans=t,this.rebuild(!0))}setIncludeTags(t){t!==this.includeTags&&(this.includeTags=t,this.rebuild(!0))}setTagHubs(t,i){let s=Vn(i);t===this.showTagHubs&&s===this.tagHubLimit||(this.showTagHubs=t,this.tagHubLimit=s,this.includeTags&&this.rebuild(!0))}setFilterQuery(t){let i=gh(t);my(i,this.filter.query)||(this.filter={hiddenFolders:this.filter.hiddenFolders,query:i},this.rebuild(!0))}setHiddenFolders(t){let i=new Set(t),s=this.filter.hiddenFolders;i.size===s.size&&[...i].every(r=>s.has(r))||(this.filter={hiddenFolders:i,query:this.filter.query},this.rebuild(!0))}isFiltered(){return vh(this.filter)}setShowGhostEdges(t){t!==this.showGhostEdges&&(this.showGhostEdges=t,this.resolveGhost(),this.onChanged?.())}resolveGhost(){if(!this.showGhostEdges||this.ghostRaw.length===0){this.ghostLinks=[];return}let t=new Map;this.data.nodes.forEach((s,r)=>t.set(s.id,r));let i=[];for(let s of this.ghostRaw){let r=t.get(s.source),o=t.get(s.target);r===void 0||o===void 0||r===o||i.push({source:r,target:o,score:s.state==="deferred"?s.score*.6:s.score})}this.ghostLinks=i}async refreshGhost(){let t=await rf(this.app)??[],i=JSON.stringify(t);i!==this.ghostKey&&(this.ghostKey=i,this.ghostRaw=t,this.resolveGhost(),this.onChanged?.())}rebuild(t){let i=this.includeTags,s=Qa(this.app.vault.getFiles());this.folders=Qd(s);let r=Jd(s,this.filter).map(h=>{let f={path:h.path,basename:h.basename,size:h.stat.size};if(i&&ws(h)){let m=this.app.metadataCache.getFileCache(h);f.tags=m?Wr(m)??[]:[]}return f}),o=of(this.app.metadataCache.resolvedLinks,this.canvasLinks.asLinkTable()),a=jd(r,o,this.app.metadataCache.unresolvedLinks,{includeUnresolved:this.includeUnresolved,includeOrphans:this.includeOrphans,includeTags:this.includeTags,includeTagHubs:this.includeTags&&this.showTagHubs,tagHubLimit:this.tagHubLimit,nodeCap:this.nodeCap,linkCap:this.linkCap}),l=new Map;t&&this.data.nodes.forEach((h,f)=>l.set(h.id,f));let c=this.positions,u=Ja(a.nodes.length),d=new Float32Array(a.nodes.length*3);a.nodes.forEach((h,f)=>{let m=l.get(h.id);if(m!==void 0&&m*3+2<c.length)d[f*3]=c[m*3]??0,d[f*3+1]=c[m*3+1]??0,d[f*3+2]=c[m*3+2]??0;else{let[v,g,p]=sf(h.id,u);d[f*3]=v,d[f*3+1]=g,d[f*3+2]=p}}),this.data=a,this.positions=d,this.adjacency=ef(a),this.resolveGhost(),this.onChanged?.(),this.refreshGhost()}};function yh(n){return n.toLowerCase().endsWith(".canvas")}function lf(n){return n.toLowerCase().endsWith(".md")}function Hn(n){return n instanceof gi&&n.extension.toLowerCase()==="canvas"}function py(n,e){let t=e.endsWith("/")?e:`${e}/`;return n.startsWith(t)}function my(n,e){if(n.length!==e.length)return!1;for(let t=0;t<n.length;t++){let i=n[t],s=e[t];if(!i||!s||i.field!==s.field||i.value!==s.value||i.negate!==s.negate)return!1}return!0}function cf(n){let e=+this._x.call(null,n);return hf(this.cover(e),e,n)}function hf(n,e,t){if(isNaN(e))return n;var i,s=n._root,r={data:t},o=n._x0,a=n._x1,l,c,u,d,h;if(!s)return n._root=r,n;for(;s.length;)if((u=e>=(l=(o+a)/2))?o=l:a=l,i=s,!(s=s[d=+u]))return i[d]=r,n;if(c=+n._x.call(null,s.data),e===c)return r.next=s,i?i[d]=r:n._root=r,n;do i=i?i[d]=new Array(2):n._root=new Array(2),(u=e>=(l=(o+a)/2))?o=l:a=l;while((d=+u)==(h=+(c>=l)));return i[h]=s,i[d]=r,n}function uf(n){Array.isArray(n)||(n=Array.from(n));let e=n.length,t=new Float64Array(e),i=1/0,s=-1/0;for(let r=0,o;r<e;++r)isNaN(o=+this._x.call(null,n[r]))||(t[r]=o,o<i&&(i=o),o>s&&(s=o));if(i>s)return this;this.cover(i).cover(s);for(let r=0;r<e;++r)hf(this,t[r],n[r]);return this}function df(n){if(isNaN(n=+n))return this;var e=this._x0,t=this._x1;if(isNaN(e))t=(e=Math.floor(n))+1;else{for(var i=t-e||1,s=this._root,r,o;e>n||n>=t;)switch(o=+(n<e),r=new Array(2),r[o]=s,s=r,i*=2,o){case 0:t=e+i;break;case 1:e=t-i;break}this._root&&this._root.length&&(this._root=s)}return this._x0=e,this._x1=t,this}function ff(){var n=[];return this.visit(function(e){if(!e.length)do n.push(e.data);while(e=e.next)}),n}function pf(n){return arguments.length?this.cover(+n[0][0]).cover(+n[1][0]):isNaN(this._x0)?void 0:[[this._x0],[this._x1]]}function mi(n,e,t){this.node=n,this.x0=e,this.x1=t}function mf(n,e){var t,i=this._x0,s,r,o=this._x1,a=[],l=this._root,c,u;for(l&&a.push(new mi(l,i,o)),e==null?e=1/0:(i=n-e,o=n+e);c=a.pop();)if(!(!(l=c.node)||(s=c.x0)>o||(r=c.x1)<i))if(l.length){var d=(s+r)/2;a.push(new mi(l[1],d,r),new mi(l[0],s,d)),(u=+(n>=d))&&(c=a[a.length-1],a[a.length-1]=a[a.length-1-u],a[a.length-1-u]=c)}else{var h=Math.abs(n-+this._x.call(null,l.data));h<e&&(e=h,i=n-h,o=n+h,t=l.data)}return t}function gf(n){if(isNaN(l=+this._x.call(null,n)))return this;var e,t=this._root,i,s,r,o=this._x0,a=this._x1,l,c,u,d,h;if(!t)return this;if(t.length)for(;;){if((u=l>=(c=(o+a)/2))?o=c:a=c,e=t,!(t=t[d=+u]))return this;if(!t.length)break;e[d+1&1]&&(i=e,h=d)}for(;t.data!==n;)if(s=t,!(t=t.next))return this;return(r=t.next)&&delete t.next,s?(r?s.next=r:delete s.next,this):e?(r?e[d]=r:delete e[d],(t=e[0]||e[1])&&t===(e[1]||e[0])&&!t.length&&(i?i[h]=t:this._root=t),this):(this._root=r,this)}function vf(n){for(var e=0,t=n.length;e<t;++e)this.remove(n[e]);return this}function xf(){return this._root}function _f(){var n=0;return this.visit(function(e){if(!e.length)do++n;while(e=e.next)}),n}function yf(n){var e=[],t,i=this._root,s,r,o;for(i&&e.push(new mi(i,this._x0,this._x1));t=e.pop();)if(!n(i=t.node,r=t.x0,o=t.x1)&&i.length){var a=(r+o)/2;(s=i[1])&&e.push(new mi(s,a,o)),(s=i[0])&&e.push(new mi(s,r,a))}return this}function bf(n){var e=[],t=[],i;for(this._root&&e.push(new mi(this._root,this._x0,this._x1));i=e.pop();){var s=i.node;if(s.length){var r,o=i.x0,a=i.x1,l=(o+a)/2;(r=s[0])&&e.push(new mi(r,o,l)),(r=s[1])&&e.push(new mi(r,l,a))}t.push(i)}for(;i=t.pop();)n(i.node,i.x0,i.x1);return this}function Sf(n){return n[0]}function Mf(n){return arguments.length?(this._x=n,this):this._x}function Er(n,e){var t=new bh(e??Sf,NaN,NaN);return n==null?t:t.addAll(n)}function bh(n,e,t){this._x=n,this._x0=e,this._x1=t,this._root=void 0}function wf(n){for(var e={data:n.data},t=e;n=n.next;)t=t.next={data:n.data};return e}var $t=Er.prototype=bh.prototype;$t.copy=function(){var n=new bh(this._x,this._x0,this._x1),e=this._root,t,i;if(!e)return n;if(!e.length)return n._root=wf(e),n;for(t=[{source:e,target:n._root=new Array(2)}];e=t.pop();)for(var s=0;s<2;++s)(i=e.source[s])&&(i.length?t.push({source:i,target:e.target[s]=new Array(2)}):e.target[s]=wf(i));return n};$t.add=cf;$t.addAll=uf;$t.cover=df;$t.data=ff;$t.extent=pf;$t.find=mf;$t.remove=gf;$t.removeAll=vf;$t.root=xf;$t.size=_f;$t.visit=yf;$t.visitAfter=bf;$t.x=Mf;function Tf(n){let e=+this._x.call(null,n),t=+this._y.call(null,n);return Ef(this.cover(e,t),e,t,n)}function Ef(n,e,t,i){if(isNaN(e)||isNaN(t))return n;var s,r=n._root,o={data:i},a=n._x0,l=n._y0,c=n._x1,u=n._y1,d,h,f,m,v,g,p,y;if(!r)return n._root=o,n;for(;r.length;)if((v=e>=(d=(a+c)/2))?a=d:c=d,(g=t>=(h=(l+u)/2))?l=h:u=h,s=r,!(r=r[p=g<<1|v]))return s[p]=o,n;if(f=+n._x.call(null,r.data),m=+n._y.call(null,r.data),e===f&&t===m)return o.next=r,s?s[p]=o:n._root=o,n;do s=s?s[p]=new Array(4):n._root=new Array(4),(v=e>=(d=(a+c)/2))?a=d:c=d,(g=t>=(h=(l+u)/2))?l=h:u=h;while((p=g<<1|v)===(y=(m>=h)<<1|f>=d));return s[y]=r,s[p]=o,n}function Af(n){var e,t,i=n.length,s,r,o=new Array(i),a=new Array(i),l=1/0,c=1/0,u=-1/0,d=-1/0;for(t=0;t<i;++t)isNaN(s=+this._x.call(null,e=n[t]))||isNaN(r=+this._y.call(null,e))||(o[t]=s,a[t]=r,s<l&&(l=s),s>u&&(u=s),r<c&&(c=r),r>d&&(d=r));if(l>u||c>d)return this;for(this.cover(l,c).cover(u,d),t=0;t<i;++t)Ef(this,o[t],a[t],n[t]);return this}function Cf(n,e){if(isNaN(n=+n)||isNaN(e=+e))return this;var t=this._x0,i=this._y0,s=this._x1,r=this._y1;if(isNaN(t))s=(t=Math.floor(n))+1,r=(i=Math.floor(e))+1;else{for(var o=s-t||1,a=this._root,l,c;t>n||n>=s||i>e||e>=r;)switch(c=(e<i)<<1|n<t,l=new Array(4),l[c]=a,a=l,o*=2,c){case 0:s=t+o,r=i+o;break;case 1:t=s-o,r=i+o;break;case 2:s=t+o,i=r-o;break;case 3:t=s-o,i=r-o;break}this._root&&this._root.length&&(this._root=a)}return this._x0=t,this._y0=i,this._x1=s,this._y1=r,this}function Rf(){var n=[];return this.visit(function(e){if(!e.length)do n.push(e.data);while(e=e.next)}),n}function Pf(n){return arguments.length?this.cover(+n[0][0],+n[0][1]).cover(+n[1][0],+n[1][1]):isNaN(this._x0)?void 0:[[this._x0,this._y0],[this._x1,this._y1]]}function Nt(n,e,t,i,s){this.node=n,this.x0=e,this.y0=t,this.x1=i,this.y1=s}function Lf(n,e,t){var i,s=this._x0,r=this._y0,o,a,l,c,u=this._x1,d=this._y1,h=[],f=this._root,m,v;for(f&&h.push(new Nt(f,s,r,u,d)),t==null?t=1/0:(s=n-t,r=e-t,u=n+t,d=e+t,t*=t);m=h.pop();)if(!(!(f=m.node)||(o=m.x0)>u||(a=m.y0)>d||(l=m.x1)<s||(c=m.y1)<r))if(f.length){var g=(o+l)/2,p=(a+c)/2;h.push(new Nt(f[3],g,p,l,c),new Nt(f[2],o,p,g,c),new Nt(f[1],g,a,l,p),new Nt(f[0],o,a,g,p)),(v=(e>=p)<<1|n>=g)&&(m=h[h.length-1],h[h.length-1]=h[h.length-1-v],h[h.length-1-v]=m)}else{var y=n-+this._x.call(null,f.data),M=e-+this._y.call(null,f.data),S=y*y+M*M;if(S<t){var T=Math.sqrt(t=S);s=n-T,r=e-T,u=n+T,d=e+T,i=f.data}}return i}function If(n){if(isNaN(u=+this._x.call(null,n))||isNaN(d=+this._y.call(null,n)))return this;var e,t=this._root,i,s,r,o=this._x0,a=this._y0,l=this._x1,c=this._y1,u,d,h,f,m,v,g,p;if(!t)return this;if(t.length)for(;;){if((m=u>=(h=(o+l)/2))?o=h:l=h,(v=d>=(f=(a+c)/2))?a=f:c=f,e=t,!(t=t[g=v<<1|m]))return this;if(!t.length)break;(e[g+1&3]||e[g+2&3]||e[g+3&3])&&(i=e,p=g)}for(;t.data!==n;)if(s=t,!(t=t.next))return this;return(r=t.next)&&delete t.next,s?(r?s.next=r:delete s.next,this):e?(r?e[g]=r:delete e[g],(t=e[0]||e[1]||e[2]||e[3])&&t===(e[3]||e[2]||e[1]||e[0])&&!t.length&&(i?i[p]=t:this._root=t),this):(this._root=r,this)}function Df(n){for(var e=0,t=n.length;e<t;++e)this.remove(n[e]);return this}function Nf(){return this._root}function Ff(){var n=0;return this.visit(function(e){if(!e.length)do++n;while(e=e.next)}),n}function kf(n){var e=[],t,i=this._root,s,r,o,a,l;for(i&&e.push(new Nt(i,this._x0,this._y0,this._x1,this._y1));t=e.pop();)if(!n(i=t.node,r=t.x0,o=t.y0,a=t.x1,l=t.y1)&&i.length){var c=(r+a)/2,u=(o+l)/2;(s=i[3])&&e.push(new Nt(s,c,u,a,l)),(s=i[2])&&e.push(new Nt(s,r,u,c,l)),(s=i[1])&&e.push(new Nt(s,c,o,a,u)),(s=i[0])&&e.push(new Nt(s,r,o,c,u))}return this}function Uf(n){var e=[],t=[],i;for(this._root&&e.push(new Nt(this._root,this._x0,this._y0,this._x1,this._y1));i=e.pop();){var s=i.node;if(s.length){var r,o=i.x0,a=i.y0,l=i.x1,c=i.y1,u=(o+l)/2,d=(a+c)/2;(r=s[0])&&e.push(new Nt(r,o,a,u,d)),(r=s[1])&&e.push(new Nt(r,u,a,l,d)),(r=s[2])&&e.push(new Nt(r,o,d,u,c)),(r=s[3])&&e.push(new Nt(r,u,d,l,c))}t.push(i)}for(;i=t.pop();)n(i.node,i.x0,i.y0,i.x1,i.y1);return this}function Of(n){return n[0]}function Bf(n){return arguments.length?(this._x=n,this):this._x}function zf(n){return n[1]}function Gf(n){return arguments.length?(this._y=n,this):this._y}function Ar(n,e,t){var i=new Sh(e??Of,t??zf,NaN,NaN,NaN,NaN);return n==null?i:i.addAll(n)}function Sh(n,e,t,i,s,r){this._x=n,this._y=e,this._x0=t,this._y0=i,this._x1=s,this._y1=r,this._root=void 0}function Vf(n){for(var e={data:n.data},t=e;n=n.next;)t=t.next={data:n.data};return e}var qt=Ar.prototype=Sh.prototype;qt.copy=function(){var n=new Sh(this._x,this._y,this._x0,this._y0,this._x1,this._y1),e=this._root,t,i;if(!e)return n;if(!e.length)return n._root=Vf(e),n;for(t=[{source:e,target:n._root=new Array(4)}];e=t.pop();)for(var s=0;s<4;++s)(i=e.source[s])&&(i.length?t.push({source:i,target:e.target[s]=new Array(4)}):e.target[s]=Vf(i));return n};qt.add=Tf;qt.addAll=Af;qt.cover=Cf;qt.data=Rf;qt.extent=Pf;qt.find=Lf;qt.remove=If;qt.removeAll=Df;qt.root=Nf;qt.size=Ff;qt.visit=kf;qt.visitAfter=Uf;qt.x=Bf;qt.y=Gf;function Hf(n){let e=+this._x.call(null,n),t=+this._y.call(null,n),i=+this._z.call(null,n);return Wf(this.cover(e,t,i),e,t,i,n)}function Wf(n,e,t,i,s){if(isNaN(e)||isNaN(t)||isNaN(i))return n;var r,o=n._root,a={data:s},l=n._x0,c=n._y0,u=n._z0,d=n._x1,h=n._y1,f=n._z1,m,v,g,p,y,M,S,T,w,R,x;if(!o)return n._root=a,n;for(;o.length;)if((S=e>=(m=(l+d)/2))?l=m:d=m,(T=t>=(v=(c+h)/2))?c=v:h=v,(w=i>=(g=(u+f)/2))?u=g:f=g,r=o,!(o=o[R=w<<2|T<<1|S]))return r[R]=a,n;if(p=+n._x.call(null,o.data),y=+n._y.call(null,o.data),M=+n._z.call(null,o.data),e===p&&t===y&&i===M)return a.next=o,r?r[R]=a:n._root=a,n;do r=r?r[R]=new Array(8):n._root=new Array(8),(S=e>=(m=(l+d)/2))?l=m:d=m,(T=t>=(v=(c+h)/2))?c=v:h=v,(w=i>=(g=(u+f)/2))?u=g:f=g;while((R=w<<2|T<<1|S)===(x=(M>=g)<<2|(y>=v)<<1|p>=m));return r[x]=o,r[R]=a,n}function Xf(n){Array.isArray(n)||(n=Array.from(n));let e=n.length,t=new Float64Array(e),i=new Float64Array(e),s=new Float64Array(e),r=1/0,o=1/0,a=1/0,l=-1/0,c=-1/0,u=-1/0;for(let d=0,h,f,m,v;d<e;++d)isNaN(f=+this._x.call(null,h=n[d]))||isNaN(m=+this._y.call(null,h))||isNaN(v=+this._z.call(null,h))||(t[d]=f,i[d]=m,s[d]=v,f<r&&(r=f),f>l&&(l=f),m<o&&(o=m),m>c&&(c=m),v<a&&(a=v),v>u&&(u=v));if(r>l||o>c||a>u)return this;this.cover(r,o,a).cover(l,c,u);for(let d=0;d<e;++d)Wf(this,t[d],i[d],s[d],n[d]);return this}function qf(n,e,t){if(isNaN(n=+n)||isNaN(e=+e)||isNaN(t=+t))return this;var i=this._x0,s=this._y0,r=this._z0,o=this._x1,a=this._y1,l=this._z1;if(isNaN(i))o=(i=Math.floor(n))+1,a=(s=Math.floor(e))+1,l=(r=Math.floor(t))+1;else{for(var c=o-i||1,u=this._root,d,h;i>n||n>=o||s>e||e>=a||r>t||t>=l;)switch(h=(t<r)<<2|(e<s)<<1|n<i,d=new Array(8),d[h]=u,u=d,c*=2,h){case 0:o=i+c,a=s+c,l=r+c;break;case 1:i=o-c,a=s+c,l=r+c;break;case 2:o=i+c,s=a-c,l=r+c;break;case 3:i=o-c,s=a-c,l=r+c;break;case 4:o=i+c,a=s+c,r=l-c;break;case 5:i=o-c,a=s+c,r=l-c;break;case 6:o=i+c,s=a-c,r=l-c;break;case 7:i=o-c,s=a-c,r=l-c;break}this._root&&this._root.length&&(this._root=u)}return this._x0=i,this._y0=s,this._z0=r,this._x1=o,this._y1=a,this._z1=l,this}function Yf(){var n=[];return this.visit(function(e){if(!e.length)do n.push(e.data);while(e=e.next)}),n}function Zf(n){return arguments.length?this.cover(+n[0][0],+n[0][1],+n[0][2]).cover(+n[1][0],+n[1][1],+n[1][2]):isNaN(this._x0)?void 0:[[this._x0,this._y0,this._z0],[this._x1,this._y1,this._z1]]}function je(n,e,t,i,s,r,o){this.node=n,this.x0=e,this.y0=t,this.z0=i,this.x1=s,this.y1=r,this.z1=o}function Kf(n,e,t,i){var s,r=this._x0,o=this._y0,a=this._z0,l,c,u,d,h,f,m=this._x1,v=this._y1,g=this._z1,p=[],y=this._root,M,S;for(y&&p.push(new je(y,r,o,a,m,v,g)),i==null?i=1/0:(r=n-i,o=e-i,a=t-i,m=n+i,v=e+i,g=t+i,i*=i);M=p.pop();)if(!(!(y=M.node)||(l=M.x0)>m||(c=M.y0)>v||(u=M.z0)>g||(d=M.x1)<r||(h=M.y1)<o||(f=M.z1)<a))if(y.length){var T=(l+d)/2,w=(c+h)/2,R=(u+f)/2;p.push(new je(y[7],T,w,R,d,h,f),new je(y[6],l,w,R,T,h,f),new je(y[5],T,c,R,d,w,f),new je(y[4],l,c,R,T,w,f),new je(y[3],T,w,u,d,h,R),new je(y[2],l,w,u,T,h,R),new je(y[1],T,c,u,d,w,R),new je(y[0],l,c,u,T,w,R)),(S=(t>=R)<<2|(e>=w)<<1|n>=T)&&(M=p[p.length-1],p[p.length-1]=p[p.length-1-S],p[p.length-1-S]=M)}else{var x=n-+this._x.call(null,y.data),A=e-+this._y.call(null,y.data),D=t-+this._z.call(null,y.data),C=x*x+A*A+D*D;if(C<i){var N=Math.sqrt(i=C);r=n-N,o=e-N,a=t-N,m=n+N,v=e+N,g=t+N,s=y.data}}return s}var gy=(n,e,t,i,s,r)=>Math.sqrt((n-i)**2+(e-s)**2+(t-r)**2);function $f(n,e,t,i){let s=[],r=n-i,o=e-i,a=t-i,l=n+i,c=e+i,u=t+i;return this.visit((d,h,f,m,v,g,p)=>{if(!d.length)do{let y=d.data;gy(n,e,t,this._x(y),this._y(y),this._z(y))<=i&&s.push(y)}while(d=d.next);return h>l||f>c||m>u||v<r||g<o||p<a}),s}function jf(n){if(isNaN(h=+this._x.call(null,n))||isNaN(f=+this._y.call(null,n))||isNaN(m=+this._z.call(null,n)))return this;var e,t=this._root,i,s,r,o=this._x0,a=this._y0,l=this._z0,c=this._x1,u=this._y1,d=this._z1,h,f,m,v,g,p,y,M,S,T,w;if(!t)return this;if(t.length)for(;;){if((y=h>=(v=(o+c)/2))?o=v:c=v,(M=f>=(g=(a+u)/2))?a=g:u=g,(S=m>=(p=(l+d)/2))?l=p:d=p,e=t,!(t=t[T=S<<2|M<<1|y]))return this;if(!t.length)break;(e[T+1&7]||e[T+2&7]||e[T+3&7]||e[T+4&7]||e[T+5&7]||e[T+6&7]||e[T+7&7])&&(i=e,w=T)}for(;t.data!==n;)if(s=t,!(t=t.next))return this;return(r=t.next)&&delete t.next,s?(r?s.next=r:delete s.next,this):e?(r?e[T]=r:delete e[T],(t=e[0]||e[1]||e[2]||e[3]||e[4]||e[5]||e[6]||e[7])&&t===(e[7]||e[6]||e[5]||e[4]||e[3]||e[2]||e[1]||e[0])&&!t.length&&(i?i[w]=t:this._root=t),this):(this._root=r,this)}function Jf(n){for(var e=0,t=n.length;e<t;++e)this.remove(n[e]);return this}function Qf(){return this._root}function ep(){var n=0;return this.visit(function(e){if(!e.length)do++n;while(e=e.next)}),n}function tp(n){var e=[],t,i=this._root,s,r,o,a,l,c,u;for(i&&e.push(new je(i,this._x0,this._y0,this._z0,this._x1,this._y1,this._z1));t=e.pop();)if(!n(i=t.node,r=t.x0,o=t.y0,a=t.z0,l=t.x1,c=t.y1,u=t.z1)&&i.length){var d=(r+l)/2,h=(o+c)/2,f=(a+u)/2;(s=i[7])&&e.push(new je(s,d,h,f,l,c,u)),(s=i[6])&&e.push(new je(s,r,h,f,d,c,u)),(s=i[5])&&e.push(new je(s,d,o,f,l,h,u)),(s=i[4])&&e.push(new je(s,r,o,f,d,h,u)),(s=i[3])&&e.push(new je(s,d,h,a,l,c,f)),(s=i[2])&&e.push(new je(s,r,h,a,d,c,f)),(s=i[1])&&e.push(new je(s,d,o,a,l,h,f)),(s=i[0])&&e.push(new je(s,r,o,a,d,h,f))}return this}function ip(n){var e=[],t=[],i;for(this._root&&e.push(new je(this._root,this._x0,this._y0,this._z0,this._x1,this._y1,this._z1));i=e.pop();){var s=i.node;if(s.length){var r,o=i.x0,a=i.y0,l=i.z0,c=i.x1,u=i.y1,d=i.z1,h=(o+c)/2,f=(a+u)/2,m=(l+d)/2;(r=s[0])&&e.push(new je(r,o,a,l,h,f,m)),(r=s[1])&&e.push(new je(r,h,a,l,c,f,m)),(r=s[2])&&e.push(new je(r,o,f,l,h,u,m)),(r=s[3])&&e.push(new je(r,h,f,l,c,u,m)),(r=s[4])&&e.push(new je(r,o,a,m,h,f,d)),(r=s[5])&&e.push(new je(r,h,a,m,c,f,d)),(r=s[6])&&e.push(new je(r,o,f,m,h,u,d)),(r=s[7])&&e.push(new je(r,h,f,m,c,u,d))}t.push(i)}for(;i=t.pop();)n(i.node,i.x0,i.y0,i.z0,i.x1,i.y1,i.z1);return this}function np(n){return n[0]}function sp(n){return arguments.length?(this._x=n,this):this._x}function rp(n){return n[1]}function op(n){return arguments.length?(this._y=n,this):this._y}function ap(n){return n[2]}function lp(n){return arguments.length?(this._z=n,this):this._z}function Cr(n,e,t,i){var s=new Mh(e??np,t??rp,i??ap,NaN,NaN,NaN,NaN,NaN,NaN);return n==null?s:s.addAll(n)}function Mh(n,e,t,i,s,r,o,a,l){this._x=n,this._y=e,this._z=t,this._x0=i,this._y0=s,this._z0=r,this._x1=o,this._y1=a,this._z1=l,this._root=void 0}function cp(n){for(var e={data:n.data},t=e;n=n.next;)t=t.next={data:n.data};return e}var Ut=Cr.prototype=Mh.prototype;Ut.copy=function(){var n=new Mh(this._x,this._y,this._z,this._x0,this._y0,this._z0,this._x1,this._y1,this._z1),e=this._root,t,i;if(!e)return n;if(!e.length)return n._root=cp(e),n;for(t=[{source:e,target:n._root=new Array(8)}];e=t.pop();)for(var s=0;s<8;++s)(i=e.source[s])&&(i.length?t.push({source:i,target:e.target[s]=new Array(8)}):e.target[s]=cp(i));return n};Ut.add=Hf;Ut.addAll=Xf;Ut.cover=qf;Ut.data=Yf;Ut.extent=Zf;Ut.find=Kf;Ut.findAllWithinRadius=$f;Ut.remove=jf;Ut.removeAll=Jf;Ut.root=Qf;Ut.size=ep;Ut.visit=tp;Ut.visitAfter=ip;Ut.x=sp;Ut.y=op;Ut.z=lp;function xt(n){return function(){return n}}function Ti(n){return(n()-.5)*1e-6}function vy(n){return n.index}function hp(n,e){var t=n.get(e);if(!t)throw new Error("node not found: "+e);return t}function wh(n){var e=vy,t=h,i,s=xt(30),r,o,a,l,c,u,d=1;n==null&&(n=[]);function h(p){return 1/Math.min(l[p.source.index],l[p.target.index])}function f(p){for(var y=0,M=n.length;y<d;++y)for(var S=0,T,w,R,x=0,A=0,D=0,C,N;S<M;++S)T=n[S],w=T.source,R=T.target,x=R.x+R.vx-w.x-w.vx||Ti(u),a>1&&(A=R.y+R.vy-w.y-w.vy||Ti(u)),a>2&&(D=R.z+R.vz-w.z-w.vz||Ti(u)),C=Math.sqrt(x*x+A*A+D*D),C=(C-r[S])/C*p*i[S],x*=C,A*=C,D*=C,R.vx-=x*(N=c[S]),a>1&&(R.vy-=A*N),a>2&&(R.vz-=D*N),w.vx+=x*(N=1-N),a>1&&(w.vy+=A*N),a>2&&(w.vz+=D*N)}function m(){if(o){var p,y=o.length,M=n.length,S=new Map(o.map((w,R)=>[e(w,R,o),w])),T;for(p=0,l=new Array(y);p<M;++p)T=n[p],T.index=p,typeof T.source!="object"&&(T.source=hp(S,T.source)),typeof T.target!="object"&&(T.target=hp(S,T.target)),l[T.source.index]=(l[T.source.index]||0)+1,l[T.target.index]=(l[T.target.index]||0)+1;for(p=0,c=new Array(M);p<M;++p)T=n[p],c[p]=l[T.source.index]/(l[T.source.index]+l[T.target.index]);i=new Array(M),v(),r=new Array(M),g()}}function v(){if(o)for(var p=0,y=n.length;p<y;++p)i[p]=+t(n[p],p,n)}function g(){if(o)for(var p=0,y=n.length;p<y;++p)r[p]=+s(n[p],p,n)}return f.initialize=function(p,...y){o=p,u=y.find(M=>typeof M=="function")||Math.random,a=y.find(M=>[1,2,3].includes(M))||2,m()},f.links=function(p){return arguments.length?(n=p,m(),f):n},f.id=function(p){return arguments.length?(e=p,f):e},f.iterations=function(p){return arguments.length?(d=+p,f):d},f.strength=function(p){return arguments.length?(t=typeof p=="function"?p:xt(+p),v(),f):t},f.distance=function(p){return arguments.length?(s=typeof p=="function"?p:xt(+p),g(),f):s},f}var xy={value:()=>{}};function dp(){for(var n=0,e=arguments.length,t={},i;n<e;++n){if(!(i=arguments[n]+"")||i in t||/[\s.]/.test(i))throw new Error("illegal type: "+i);t[i]=[]}return new il(t)}function il(n){this._=n}function _y(n,e){return n.trim().split(/^|\s+/).map(function(t){var i="",s=t.indexOf(".");if(s>=0&&(i=t.slice(s+1),t=t.slice(0,s)),t&&!e.hasOwnProperty(t))throw new Error("unknown type: "+t);return{type:t,name:i}})}il.prototype=dp.prototype={constructor:il,on:function(n,e){var t=this._,i=_y(n+"",t),s,r=-1,o=i.length;if(arguments.length<2){for(;++r<o;)if((s=(n=i[r]).type)&&(s=yy(t[s],n.name)))return s;return}if(e!=null&&typeof e!="function")throw new Error("invalid callback: "+e);for(;++r<o;)if(s=(n=i[r]).type)t[s]=up(t[s],n.name,e);else if(e==null)for(s in t)t[s]=up(t[s],n.name,null);return this},copy:function(){var n={},e=this._;for(var t in e)n[t]=e[t].slice();return new il(n)},call:function(n,e){if((s=arguments.length-2)>0)for(var t=new Array(s),i=0,s,r;i<s;++i)t[i]=arguments[i+2];if(!this._.hasOwnProperty(n))throw new Error("unknown type: "+n);for(r=this._[n],i=0,s=r.length;i<s;++i)r[i].value.apply(e,t)},apply:function(n,e,t){if(!this._.hasOwnProperty(n))throw new Error("unknown type: "+n);for(var i=this._[n],s=0,r=i.length;s<r;++s)i[s].value.apply(e,t)}};function yy(n,e){for(var t=0,i=n.length,s;t<i;++t)if((s=n[t]).name===e)return s.value}function up(n,e,t){for(var i=0,s=n.length;i<s;++i)if(n[i].name===e){n[i]=xy,n=n.slice(0,i).concat(n.slice(i+1));break}return t!=null&&n.push({name:e,value:t}),n}var Th=dp;var Ts=0,Pr=0,Rr=0,pp=1e3,nl,Lr,sl=0,Wn=0,rl=0,Ir=typeof performance=="object"&&performance.now?performance:Date,mp=typeof window=="object"&&window.requestAnimationFrame?window.requestAnimationFrame.bind(window):function(n){setTimeout(n,17)};function Ch(){return Wn||(mp(by),Wn=Ir.now()+rl)}function by(){Wn=0}function Eh(){this._call=this._time=this._next=null}Eh.prototype=ol.prototype={constructor:Eh,restart:function(n,e,t){if(typeof n!="function")throw new TypeError("callback is not a function");t=(t==null?Ch():+t)+(e==null?0:+e),!this._next&&Lr!==this&&(Lr?Lr._next=this:nl=this,Lr=this),this._call=n,this._time=t,Ah()},stop:function(){this._call&&(this._call=null,this._time=1/0,Ah())}};function ol(n,e,t){var i=new Eh;return i.restart(n,e,t),i}function gp(){Ch(),++Ts;for(var n=nl,e;n;)(e=Wn-n._time)>=0&&n._call.call(void 0,e),n=n._next;--Ts}function fp(){Wn=(sl=Ir.now())+rl,Ts=Pr=0;try{gp()}finally{Ts=0,My(),Wn=0}}function Sy(){var n=Ir.now(),e=n-sl;e>pp&&(rl-=e,sl=n)}function My(){for(var n,e=nl,t,i=1/0;e;)e._call?(i>e._time&&(i=e._time),n=e,e=e._next):(t=e._next,e._next=null,e=n?n._next=t:nl=t);Lr=n,Ah(i)}function Ah(n){if(!Ts){Pr&&(Pr=clearTimeout(Pr));var e=n-Wn;e>24?(n<1/0&&(Pr=setTimeout(fp,n-Ir.now()-rl)),Rr&&(Rr=clearInterval(Rr))):(Rr||(sl=Ir.now(),Rr=setInterval(Sy,pp)),Ts=1,mp(fp))}}function vp(){let n=1;return()=>(n=(1664525*n+1013904223)%4294967296)/4294967296}var xp=3;function al(n){return n.x}function Rh(n){return n.y}function _p(n){return n.z}var wy=10,Ty=Math.PI*(3-Math.sqrt(5)),Ey=Math.PI*20/(9+Math.sqrt(221));function Ph(n,e){e=e||2;var t=Math.min(xp,Math.max(1,Math.round(e))),i,s=1,r=.001,o=1-Math.pow(r,1/300),a=0,l=.6,c=new Map,u=ol(f),d=Th("tick","end"),h=vp();n==null&&(n=[]);function f(){m(),d.call("tick",i),s<r&&(u.stop(),d.call("end",i))}function m(p){var y,M=n.length,S;p===void 0&&(p=1);for(var T=0;T<p;++T)for(s+=(a-s)*o,c.forEach(function(w){w(s)}),y=0;y<M;++y)S=n[y],S.fx==null?S.x+=S.vx*=l:(S.x=S.fx,S.vx=0),t>1&&(S.fy==null?S.y+=S.vy*=l:(S.y=S.fy,S.vy=0)),t>2&&(S.fz==null?S.z+=S.vz*=l:(S.z=S.fz,S.vz=0));return i}function v(){for(var p=0,y=n.length,M;p<y;++p){if(M=n[p],M.index=p,M.fx!=null&&(M.x=M.fx),M.fy!=null&&(M.y=M.fy),M.fz!=null&&(M.z=M.fz),isNaN(M.x)||t>1&&isNaN(M.y)||t>2&&isNaN(M.z)){var S=wy*(t>2?Math.cbrt(.5+p):t>1?Math.sqrt(.5+p):p),T=p*Ty,w=p*Ey;t===1?M.x=S:t===2?(M.x=S*Math.cos(T),M.y=S*Math.sin(T)):(M.x=S*Math.sin(T)*Math.cos(w),M.y=S*Math.cos(T),M.z=S*Math.sin(T)*Math.sin(w))}(isNaN(M.vx)||t>1&&isNaN(M.vy)||t>2&&isNaN(M.vz))&&(M.vx=0,t>1&&(M.vy=0),t>2&&(M.vz=0))}}function g(p){return p.initialize&&p.initialize(n,h,t),p}return v(),i={tick:m,restart:function(){return u.restart(f),i},stop:function(){return u.stop(),i},numDimensions:function(p){return arguments.length?(t=Math.min(xp,Math.max(1,Math.round(p))),c.forEach(g),i):t},nodes:function(p){return arguments.length?(n=p,v(),c.forEach(g),i):n},alpha:function(p){return arguments.length?(s=+p,i):s},alphaMin:function(p){return arguments.length?(r=+p,i):r},alphaDecay:function(p){return arguments.length?(o=+p,i):+o},alphaTarget:function(p){return arguments.length?(a=+p,i):a},velocityDecay:function(p){return arguments.length?(l=1-p,i):1-l},randomSource:function(p){return arguments.length?(h=p,c.forEach(g),i):h},force:function(p,y){return arguments.length>1?(y==null?c.delete(p):c.set(p,g(y)),i):c.get(p)},find:function(){var p=Array.prototype.slice.call(arguments),y=p.shift()||0,M=(t>1?p.shift():null)||0,S=(t>2?p.shift():null)||0,T=p.shift()||1/0,w=0,R=n.length,x,A,D,C,N,k;for(T*=T,w=0;w<R;++w)N=n[w],x=y-N.x,A=M-(N.y||0),D=S-(N.z||0),C=x*x+A*A+D*D,C<T&&(k=N,T=C);return k},on:function(p,y){return arguments.length>1?(d.on(p,y),i):d.on(p)}}}function Lh(){var n,e,t,i,s,r=xt(-30),o,a=1,l=1/0,c=.81;function u(m){var v,g=n.length,p=(e===1?Er(n,al):e===2?Ar(n,al,Rh):e===3?Cr(n,al,Rh,_p):null).visitAfter(h);for(s=m,v=0;v<g;++v)t=n[v],p.visit(f)}function d(){if(n){var m,v=n.length,g;for(o=new Array(v),m=0;m<v;++m)g=n[m],o[g.index]=+r(g,m,n)}}function h(m){var v=0,g,p,y=0,M,S,T,w,R=m.length;if(R){for(M=S=T=w=0;w<R;++w)(g=m[w])&&(p=Math.abs(g.value))&&(v+=g.value,y+=p,M+=p*(g.x||0),S+=p*(g.y||0),T+=p*(g.z||0));v*=Math.sqrt(4/R),m.x=M/y,e>1&&(m.y=S/y),e>2&&(m.z=T/y)}else{g=m,g.x=g.data.x,e>1&&(g.y=g.data.y),e>2&&(g.z=g.data.z);do v+=o[g.data.index];while(g=g.next)}m.value=v}function f(m,v,g,p,y){if(!m.value)return!0;var M=[g,p,y][e-1],S=m.x-t.x,T=e>1?m.y-t.y:0,w=e>2?m.z-t.z:0,R=M-v,x=S*S+T*T+w*w;if(R*R/c<x)return x<l&&(S===0&&(S=Ti(i),x+=S*S),e>1&&T===0&&(T=Ti(i),x+=T*T),e>2&&w===0&&(w=Ti(i),x+=w*w),x<a&&(x=Math.sqrt(a*x)),t.vx+=S*m.value*s/x,e>1&&(t.vy+=T*m.value*s/x),e>2&&(t.vz+=w*m.value*s/x)),!0;if(m.length||x>=l)return;(m.data!==t||m.next)&&(S===0&&(S=Ti(i),x+=S*S),e>1&&T===0&&(T=Ti(i),x+=T*T),e>2&&w===0&&(w=Ti(i),x+=w*w),x<a&&(x=Math.sqrt(a*x)));do m.data!==t&&(R=o[m.data.index]*s/x,t.vx+=S*R,e>1&&(t.vy+=T*R),e>2&&(t.vz+=w*R));while(m=m.next)}return u.initialize=function(m,...v){n=m,i=v.find(g=>typeof g=="function")||Math.random,e=v.find(g=>[1,2,3].includes(g))||2,d()},u.strength=function(m){return arguments.length?(r=typeof m=="function"?m:xt(+m),d(),u):r},u.distanceMin=function(m){return arguments.length?(a=m*m,u):Math.sqrt(a)},u.distanceMax=function(m){return arguments.length?(l=m*m,u):Math.sqrt(l)},u.theta=function(m){return arguments.length?(c=m*m,u):Math.sqrt(c)},u}function Ih(n){var e=xt(.1),t,i,s;typeof n!="function"&&(n=xt(n==null?0:+n));function r(a){for(var l=0,c=t.length,u;l<c;++l)u=t[l],u.vx+=(s[l]-u.x)*i[l]*a}function o(){if(t){var a,l=t.length;for(i=new Array(l),s=new Array(l),a=0;a<l;++a)i[a]=isNaN(s[a]=+n(t[a],a,t))?0:+e(t[a],a,t)}}return r.initialize=function(a){t=a,o()},r.strength=function(a){return arguments.length?(e=typeof a=="function"?a:xt(+a),o(),r):e},r.x=function(a){return arguments.length?(n=typeof a=="function"?a:xt(+a),o(),r):n},r}function Dh(n){var e=xt(.1),t,i,s;typeof n!="function"&&(n=xt(n==null?0:+n));function r(a){for(var l=0,c=t.length,u;l<c;++l)u=t[l],u.vy+=(s[l]-u.y)*i[l]*a}function o(){if(t){var a,l=t.length;for(i=new Array(l),s=new Array(l),a=0;a<l;++a)i[a]=isNaN(s[a]=+n(t[a],a,t))?0:+e(t[a],a,t)}}return r.initialize=function(a){t=a,o()},r.strength=function(a){return arguments.length?(e=typeof a=="function"?a:xt(+a),o(),r):e},r.y=function(a){return arguments.length?(n=typeof a=="function"?a:xt(+a),o(),r):n},r}function Nh(n){var e=xt(.1),t,i,s;typeof n!="function"&&(n=xt(n==null?0:+n));function r(a){for(var l=0,c=t.length,u;l<c;++l)u=t[l],u.vz+=(s[l]-u.z)*i[l]*a}function o(){if(t){var a,l=t.length;for(i=new Array(l),s=new Array(l),a=0;a<l;++a)i[a]=isNaN(s[a]=+n(t[a],a,t))?0:+e(t[a],a,t)}}return r.initialize=function(a){t=a,o()},r.strength=function(a){return arguments.length?(e=typeof a=="function"?a:xt(+a),o(),r):e},r.z=function(a){return arguments.length?(n=typeof a=="function"?a:xt(+a),o(),r):n},r}function Fh(n,e){let t=[],i=1,s=r=>{if(n!==0)for(let o of t){let a=o.x??0,l=o.z??0,c=Math.hypot(a,l);if(c<1e-4)continue;let u=Math.min(Math.max((e[o.index??0]||1)/i,.3),3),d=n*u*r*c/200;o.vx=(o.vx??0)-a/c*d,o.vz=(o.vz??0)-l/c*d}};return s.initialize=r=>{t=r;let o=0;for(let a of r)o+=e[a.index??0]||1;i=r.length?o/r.length:1},s}function kh(n){let e=[],t=i=>{if(n!==0)for(let s of e){let r=s.x??0,o=s.z??0,a=Math.hypot(r,o);if(a<.001)continue;let l=1/(1+a/160),c=n*i*l;s.vx=(s.vx??0)+-o/a*c*a,s.vz=(s.vz??0)+r/a*c*a}};return t.initialize=i=>{e=i},t}var Dr=class{constructor(){this.positions=new Float32Array(0);this.sim=null;this.simNodes=[];this.degrees=[];this.settled=!0;this._ticks=0}get ticks(){return this._ticks}init(e,t,i,s=1){this.dispose(),this.positions=t,this.degrees=e.nodes.map(o=>Math.max(o.degree,1)),this.simNodes=e.nodes.map((o,a)=>({x:t[a*3]??0,y:t[a*3+1]??0,z:t[a*3+2]??0}));let r=e.links.map(o=>({source:o.source,target:o.target}));this.sim=Ph(this.simNodes,3).alphaDecay(1-Math.pow(.001,1/300)).velocityDecay(i.velocityDecay).force("link",wh(r).distance(i.linkDistance).strength(this.linkStrengthFn(i.linkStrength))).force("charge",Lh().strength(i.charge).distanceMax(800)).force("x",Ih(0).strength(i.centerPull)).force("y",Dh(0).strength(i.centerPull+i.flatten)).force("z",Nh(0).strength(i.centerPull)).force("core",Fh(i.coreGravity,this.degrees)).force("spiral",kh(i.spiral)).stop(),this.sim.alpha(s),this._ticks=0,this.settled=!1}linkStrengthFn(e){let t=this.degrees;return i=>{let s=typeof i.source=="number"?i.source:i.source.index??0,r=typeof i.target=="number"?i.target:i.target.index??0,o=1/Math.min(t[s]??1,t[r]??1);return Math.min(o*e,1)}}updateParams(e){let t=this.sim;if(!t)return;t.force("charge")?.strength(e.charge);let i=t.force("link");i?.distance(e.linkDistance),i?.strength(this.linkStrengthFn(e.linkStrength)),t.force("x")?.strength(e.centerPull),t.force("y")?.strength(e.centerPull+e.flatten),t.force("z")?.strength(e.centerPull),t.force("core",Fh(e.coreGravity,this.degrees)),t.force("spiral",kh(e.spiral)),this.reheat(.5)}step(){let e=this.sim;if(!e||this.settled)return!1;e.tick(),this._ticks++;let t=this.positions,i=this.simNodes;for(let s=0;s<i.length;s++){let r=i[s];r&&(t[s*3]=r.x,t[s*3+1]=r.y,t[s*3+2]=r.z)}return e.alpha()<e.alphaMin()&&(this.settled=!0),!this.settled}isSettled(){return this.settled}reheat(e=.3){this.sim&&(this.sim.alpha(Math.max(this.sim.alpha(),e)),this.settled=!1)}dispose(){this.sim?.stop(),this.sim=null,this.simNodes=[],this.settled=!0}};var ll=class{constructor(){this.positions=new Float32Array(0);this.worker=null;this.url="";this.dirty=!1;this.settled=!0;this._ticks=0}get ticks(){return this._ticks}init(e,t,i,s=1){this.disposeWorker(),this.positions=t,this._ticks=0,this.dirty=!1,this.worker=new Worker("/vendor/galaxy-view/force.js"),this.worker.onmessage=d=>{let h=d.data;if(h.type!=="tick")return;let f=new Float32Array(h.buffer);this.positions.set(f.subarray(0,this.positions.length)),this._ticks=h.ticks,this.settled=h.settled,this.dirty=!0,this.worker?.postMessage({type:"buffer",buffer:h.buffer},[h.buffer])};let r=e.nodes.length,o=new Float32Array(t),a=new Uint32Array(e.links.length*2);e.links.forEach((d,h)=>{a[h*2]=d.source,a[h*2+1]=d.target});let l=new Float32Array(r);e.nodes.forEach((d,h)=>l[h]=Math.max(d.degree,1));let c=new ArrayBuffer(r*3*4),u=new ArrayBuffer(r*3*4);this.settled=s<.001,this.worker.postMessage({type:"init",count:r,positions:o.buffer,links:a.buffer,degrees:l.buffer,params:i,initialAlpha:s,bufA:c,bufB:u},[o.buffer,a.buffer,l.buffer,c,u])}step(){let e=this.dirty;return this.dirty=!1,e}isSettled(){return this.settled}reheat(e=.3){this.settled=!1,this.worker?.postMessage({type:"reheat",alpha:e})}updateParams(e){this.settled=!1,this.worker?.postMessage({type:"params",params:e})}disposeWorker(){this.worker&&(this.worker.onmessage=null,this.worker.terminate()),this.worker=null,this.url&&(URL.revokeObjectURL(this.url),this.url="")}dispose(){this.disposeWorker(),this.settled=!0,this.dirty=!1}};var Es={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};var li=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},Ay=new On(-1,1,1,-1,0,1),Uh=class extends rt{constructor(){super(),this.setAttribute("position",new Ft([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new Ft([0,2,0,0,2,0],2))}},Cy=new Uh,Tn=class{constructor(e){this._mesh=new Kt(Cy,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,Ay)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};var cl=class extends li{constructor(e,t="tDiffuse"){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof lt?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=Ki.clone(e.uniforms),this.material=new lt({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new Tn(this.material)}render(e,t,i){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=i.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var Nr=class extends li{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,i){let s=e.getContext(),r=e.state;r.buffers.color.setMask(!1),r.buffers.depth.setMask(!1),r.buffers.color.setLocked(!0),r.buffers.depth.setLocked(!0);let o,a;this.inverse?(o=0,a=1):(o=1,a=0),r.buffers.stencil.setTest(!0),r.buffers.stencil.setOp(s.REPLACE,s.REPLACE,s.REPLACE),r.buffers.stencil.setFunc(s.ALWAYS,o,4294967295),r.buffers.stencil.setClear(a),r.buffers.stencil.setLocked(!0),e.setRenderTarget(i),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),r.buffers.color.setLocked(!1),r.buffers.depth.setLocked(!1),r.buffers.color.setMask(!0),r.buffers.depth.setMask(!0),r.buffers.stencil.setLocked(!1),r.buffers.stencil.setFunc(s.EQUAL,1,4294967295),r.buffers.stencil.setOp(s.KEEP,s.KEEP,s.KEEP),r.buffers.stencil.setLocked(!0)}},hl=class extends li{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}};var ul=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let i=e.getSize(new Ee);this._width=i.width,this._height=i.height,t=new Ct(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:Vt}),t.texture.name="EffectComposer.rt1"}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new cl(Es),this.copyPass.material.blending=fi,this.timer=new rr}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),i=!1;for(let s=0,r=this.passes.length;s<r;s++){let o=this.passes[s];if(o.enabled!==!1){if(o.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(s),o.render(this.renderer,this.writeBuffer,this.readBuffer,e,i),o.needsSwap){if(i){let a=this.renderer.getContext(),l=this.renderer.state.buffers.stencil;l.setFunc(a.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),l.setFunc(a.EQUAL,1,4294967295)}this.swapBuffers()}Nr!==void 0&&(o instanceof Nr?i=!0:o instanceof hl&&(i=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new Ee);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let i=this._width*this._pixelRatio,s=this._height*this._pixelRatio;this.renderTarget1.setSize(i,s),this.renderTarget2.setSize(i,s);for(let r=0;r<this.passes.length;r++)this.passes[r].setSize(i,s)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var dl=class extends li{constructor(e,t,i=null,s=null,r=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=i,this.clearColor=s,this.clearAlpha=r,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new _e}render(e,t,i){let s=e.autoClear;e.autoClear=!1;let r,o;this.overrideMaterial!==null&&(o=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(r=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:i),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(r),this.overrideMaterial!==null&&(this.scene.overrideMaterial=o),e.autoClear=s}};var yp={name:"LuminosityHighPassShader",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new _e(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};var As=class n extends li{constructor(e,t=1,i,s){super(),this.strength=t,this.radius=i,this.threshold=s,this.resolution=e!==void 0?new Ee(e.x,e.y):new Ee(256,256),this.clearColor=new _e(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let r=Math.round(this.resolution.x/2),o=Math.round(this.resolution.y/2);this.renderTargetBright=new Ct(r,o,{type:Vt}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let u=0;u<this.nMips;u++){let d=new Ct(r,o,{type:Vt});d.texture.name="UnrealBloomPass.h"+u,d.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(d);let h=new Ct(r,o,{type:Vt});h.texture.name="UnrealBloomPass.v"+u,h.texture.generateMipmaps=!1,this.renderTargetsVertical.push(h),r=Math.round(r/2),o=Math.round(o/2)}let a=yp;this.highPassUniforms=Ki.clone(a.uniforms),this.highPassUniforms.luminosityThreshold.value=s,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new lt({uniforms:this.highPassUniforms,vertexShader:a.vertexShader,fragmentShader:a.fragmentShader}),this.separableBlurMaterials=[];let l=[6,10,14,18,22];r=Math.round(this.resolution.x/2),o=Math.round(this.resolution.y/2);for(let u=0;u<this.nMips;u++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(l[u])),this.separableBlurMaterials[u].uniforms.invSize.value=new Ee(1/r,1/o),r=Math.round(r/2),o=Math.round(o/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new P(1,1,1),new P(1,1,1),new P(1,1,1),new P(1,1,1),new P(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=Ki.clone(Es.uniforms),this.blendMaterial=new lt({uniforms:this.copyUniforms,vertexShader:Es.vertexShader,fragmentShader:Es.fragmentShader,premultipliedAlpha:!0,blending:xn,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new _e,this._oldClearAlpha=1,this._basic=new kn,this._fsQuad=new Tn(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let i=Math.round(e/2),s=Math.round(t/2);this.renderTargetBright.setSize(i,s);for(let r=0;r<this.nMips;r++)this.renderTargetsHorizontal[r].setSize(i,s),this.renderTargetsVertical[r].setSize(i,s),this.separableBlurMaterials[r].uniforms.invSize.value=new Ee(1/i,1/s),i=Math.round(i/2),s=Math.round(s/2)}render(e,t,i,s,r){e.getClearColor(this._oldClearColor),this._oldClearAlpha=e.getClearAlpha();let o=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),r&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=i.texture,e.setRenderTarget(null),e.clear(),this._fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=i.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this._fsQuad.render(e);let a=this.renderTargetBright;for(let l=0;l<this.nMips;l++)this._fsQuad.material=this.separableBlurMaterials[l],this.separableBlurMaterials[l].uniforms.colorTexture.value=a.texture,this.separableBlurMaterials[l].uniforms.direction.value=n.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[l]),e.clear(),this._fsQuad.render(e),this.separableBlurMaterials[l].uniforms.colorTexture.value=this.renderTargetsHorizontal[l].texture,this.separableBlurMaterials[l].uniforms.direction.value=n.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[l]),e.clear(),this._fsQuad.render(e),a=this.renderTargetsVertical[l];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this._fsQuad.render(e),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,r&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(i),this._fsQuad.render(e)),e.setClearColor(this._oldClearColor,this._oldClearAlpha),e.autoClear=o}_getSeparableBlurMaterial(e){let t=[],i=e/3;for(let s=0;s<e;s++)t.push(.39894*Math.exp(-.5*s*s/(i*i))/i);return new lt({defines:{KERNEL_RADIUS:e},uniforms:{colorTexture:{value:null},invSize:{value:new Ee(.5,.5)},direction:{value:new Ee(.5,.5)},gaussianCoefficients:{value:t}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float gaussianCoefficients[KERNEL_RADIUS];

				void main() {

					float weightSum = gaussianCoefficients[0];
					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * weightSum;

					for ( int i = 1; i < KERNEL_RADIUS; i ++ ) {

						float x = float( i );
						float w = gaussianCoefficients[i];
						vec2 uvOffset = direction * invSize * x;
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * w;

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(e){return new lt({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}};As.BlurDirectionX=new Ee(1,0);As.BlurDirectionY=new Ee(0,1);var Fr={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};var fl=class extends li{constructor(){super(),this.isOutputPass=!0,this.uniforms=Ki.clone(Fr.uniforms),this.material=new ms({name:Fr.name,uniforms:this.uniforms,vertexShader:Fr.vertexShader,fragmentShader:Fr.fragmentShader}),this._fsQuad=new Tn(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,i){this.uniforms.tDiffuse.value=i.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},Ve.getTransfer(this._outputColorSpace)===$e&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===lr?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===cr?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===hr?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===_n?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===dr?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===fr?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===ur&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var Oh=13.200000000000001;var pl={strength:.6,radius:.4,threshold:.18};var Ni={angularSpeed:.022,elevationDeg:8,elevationPeriodS:90,radiusBreath:.04,radiusPeriodS:60,resumeDelayMs:6e3,rampUpMs:2e3},ji={distancePerRadius:12,minDistance:40,maxDistance:140,azimuthOffsetRad:15*Math.PI/180,minMs:800,maxMs:1800,msPerWorldUnit:.45},ml=8e-4;function gl(n,e){return n>.001?Math.max(e,1):1}function bp(n,e,t,i,s,r){let o=0;for(let a=0;a<s.length;a++){let l=s[a];if(!l){for(let p=0;p<r*2;p++){let y=o*3;n[y]=0,n[y+1]=0,n[y+2]=0,e[y]=0,e[y+1]=0,e[y+2]=0,t[o]=0,o++}continue}let c=l.source*3,u=l.target*3,d=i[c]??0,h=i[c+1]??0,f=i[c+2]??0,m=i[u]??0,v=i[u+1]??0,g=i[u+2]??0;for(let p=0;p<r;p++)for(let y=0;y<2;y++){let M=o*3;n[M]=d,n[M+1]=h,n[M+2]=f,e[M]=m,e[M+1]=v,e[M+2]=g,t[o]=(p+y)/r,o++}}}function Bh(n,e,t,i,s){let r=s*.32,o=0;for(let a=0;a<t.length;a++){let l=t[a];if(!l){o+=i*6;continue}let c=l.source*3,u=l.target*3,d=e[c]??0,h=e[c+1]??0,f=e[c+2]??0,m=e[u]??0,v=e[u+1]??0,g=e[u+2]??0;if(i===1||r<=0){n[o++]=d,n[o++]=h,n[o++]=f,n[o++]=m,n[o++]=v,n[o++]=g;continue}let p=(d+m)/2,y=(h+v)/2,M=(f+g)/2,S=Math.hypot(m-d,v-h,g-f),T=Math.hypot(p,y,M),w,R,x;if(T>.001)w=p/T,R=y/T,x=M/T;else{let U=m-d,B=g-f,Y=Math.hypot(B,U);Y>1e-6?(w=B/Y,R=0,x=-U/Y):(w=1,R=0,x=0)}let A=r*S,D=p+w*A,C=y+R*A,N=M+x*A,k=d,G=h,L=f;for(let U=1;U<=i;U++){let B=U/i,Y=(1-B)*(1-B),j=2*(1-B)*B,le=B*B,ye=Y*d+j*D+le*m,Se=Y*h+j*C+le*v,Xe=Y*f+j*N+le*g;n[o++]=k,n[o++]=G,n[o++]=L,n[o++]=ye,n[o++]=Se,n[o++]=Xe,k=ye,G=Se,L=Xe}}}function zh(n){return n!==void 0&&Number.isFinite(n)?n:0}function Sp(n,e,t){let i=Number.isFinite(n)?Math.min(Math.max(n,0),1):n>0?1:0,s=Number.isFinite(t)&&t>0?t:1,o=(Number.isFinite(e)?Math.max(e,0):0)/s*.55,a=Math.min(Math.max((i-o)/.45,0),1);return 1-Math.pow(1-a,3)}function Mp(n,e){let t=1,i=Math.min(Math.max(Math.floor(e),0),Math.floor(n.length/3));for(let s=0;s<i;s++){let r=Math.hypot(zh(n[s*3]),zh(n[s*3+1]),zh(n[s*3+2]));r>t&&(t=r)}return t}var wp=`
vec3 revealPosition(vec3 targetPosition) {
	if (uRevealActive < 0.5) return targetPosition;
	float delay = (length(targetPosition) / max(uRevealMaxRadius, 0.0001)) * ${.55.toFixed(2)};
	float localProgress = clamp((uRevealProgress - delay) / ${.45.toFixed(2)}, 0.0, 1.0);
	float scale = 1.0 - pow(1.0 - localProgress, 3.0);
	return targetPosition * scale;
}
`,Tp=`
attribute float aSize;
attribute float aGhost;
attribute float aDim;
varying vec3 vColor;
varying float vGhost;
varying float vDim;
uniform float uPixelScale; // drawingBufferHeight / (2\xB7tan(fov/2))
uniform float uSizeMul; // \u63A7\u5236\u9762\u677F\u300C\u8282\u70B9\u5927\u5C0F\u300D\u500D\u7387
uniform float uMaxPoint; // \u8BBE\u5907\u50CF\u7D20\u94B3\u5236\uFF1A\u7A7F\u884C\u661F\u56E2\u65F6\u9632\u6EE1\u5C4F\u5927\u7CBE\u7075\u6253\u7206\u586B\u5145\u7387\uFF08M3\uFF09
uniform float uRevealActive;
uniform float uRevealProgress;
uniform float uRevealMaxRadius;

${wp}

void main() {
	vColor = color;
	vGhost = aGhost;
	vDim = aDim;
	vec4 mv = modelViewMatrix * vec4(revealPosition(position), 1.0);
	gl_PointSize = min(aSize * uSizeMul * uPixelScale / max(-mv.z, 1.0), uMaxPoint);
	gl_Position = projectionMatrix * mv;
}
`,Ep=`
varying vec3 vColor;
varying float vGhost;
varying float vDim;
uniform float uLightMode; // 0 = \u6DF1\u7A7A\uFF08\u767D\u70ED\u6838\u5FC3\uFF09\uFF0C1 = \u6668\u663C\uFF08\u58A8\u6C34\u5706\u76D8 + rim\uFF09

void main() {
	vec2 uv = gl_PointCoord - 0.5;
	float d = length(uv);

	float core = smoothstep(0.18, 0.0, d) * 0.55 * (1.0 - vGhost) * (1.0 - uLightMode);
	vec3 col = mix(vColor, vec3(1.0), core);

	// \u6668\u663C\uFF1A\u5916\u7F18 1px \u6DF1\u8272 rim\uFF0C\u8BA9\u8282\u70B9\u300C\u5750\u5728\u7EB8\u4E0A\u300D
	float rim = smoothstep(0.40, 0.46, d) * smoothstep(0.50, 0.46, d);
	col = mix(col, col * 0.72, rim * uLightMode);

	float alpha = smoothstep(0.5, 0.42, d) * mix(1.0, 0.45, vGhost) * vDim;
	if (alpha < 0.01) discard;
	gl_FragColor = vec4(col, alpha);
}
`,Iy=`
attribute vec3 aSourcePosition;
attribute vec3 aTargetPosition;
attribute float aCurveT;
uniform float uLinkCurvature;
uniform float uRevealActive;
uniform float uRevealProgress;
uniform float uRevealMaxRadius;

${wp}
`,Dy=`
	vec3 source = revealPosition(aSourcePosition);
	vec3 target = revealPosition(aTargetPosition);
	vec3 midpoint = (source + target) * 0.5;
	vec3 edge = target - source;
	float edgeLength = length(edge);
	float midpointRadius = length(midpoint);
	vec3 direction;
	if (midpointRadius > 0.001) {
		direction = midpoint / midpointRadius;
	} else {
		float perpendicularLength = length(vec2(edge.z, edge.x));
		direction = perpendicularLength > 0.000001
			? vec3(edge.z / perpendicularLength, 0.0, -edge.x / perpendicularLength)
			: vec3(1.0, 0.0, 0.0);
	}
	vec3 control = midpoint + direction * (uLinkCurvature * ${.32.toFixed(2)} * edgeLength);
	float inverseT = 1.0 - aCurveT;
	vec3 curvePosition =
		inverseT * inverseT * source +
		2.0 * inverseT * aCurveT * control +
		aCurveT * aCurveT * target;
	vec3 transformed = curvePosition;
`;function Ap(n,e){let t="void main() {",i="#include <begin_vertex>";if(!n.vertexShader.includes(t)||!n.vertexShader.includes(i))throw new Error("Three line shader anchors changed; reveal patch cannot be applied safely");Object.assign(n.uniforms,e),n.vertexShader=n.vertexShader.replace(t,`${Iy}
${t}`).replace(i,Dy)}function Cs(n){let e=n.map(t=>({prefix:t.query.startsWith("path:")?t.query.slice(5).trim():null,raw:t.query,color:new _e(t.color)}));return t=>{if(t.tag)return Lp;if(t.unresolved)return Pp;for(let i of e)if(i.prefix!==null?t.id.startsWith(i.prefix):t.id.includes(i.raw))return i.color;return Np(t.folderTop,!1)}}var kr=n=>n.tag?Lp:Np(n.folderTop,n.unresolved),Cp=new Map;function Rp(n){return e=>{if(e.unresolved)return n(e);let t=Xd(e);if(!t)return n(e);let i=Cp.get(t);return i||(i=new _e().setHSL(ja(t)%360/360,.68,.6),Cp.set(t,i)),i}}var vl=[0,40,80,120,160,200,240,280,320],Ny=new _e("#9aa4b2"),Pp=new _e("#7a8499"),Lp=new _e("#d8a94b"),xl=new Map;function Ip(n,e){xl.clear();let t=0;for(let i of n){if(i===""||e(i))continue;let s=vl[t%vl.length]??0;xl.set(i,new _e().setHSL(s/360,.6,.6)),t++}}function Dp(n,e){return e.some(t=>{let i=t.query.startsWith("path:")?t.query.slice(5).trim():null;return i===null?n.includes(t.query):`${n}/`.startsWith(i)||n===i.replace(/\/$/,"")})}function Np(n,e){if(e)return Pp;if(n==="")return Ny;let t=xl.get(n);if(!t){let i=vl[ja(n)%vl.length]??0;t=new _e().setHSL(i/360,.6,.6),xl.set(n,t)}return t}function Fp(n,e){let t=n.clone().lerp(e,.5),i={h:0,s:0,l:0};return t.getHSL(i),t.setHSL(i.h,i.s*.4,Math.min(i.l,.35)),t}var Fy=[{count:2600,size:1.2},{count:900,size:2},{count:250,size:3}],kp=new _e("#9da8c4"),Up=new _e("#ffffff"),Op=new _e("#ffe9c9"),Bp=new _e("#bfd3ff");function zp(n){let e=n>>>0;return()=>{e=e+1831565813>>>0;let t=e;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}}function Gh(n){for(let e of n.children){let t=e;t.geometry.dispose(),t.material.dispose()}}var _l=class{constructor(e,t){this.geometry=e;this.starCount=t;this.active=null;this.nextIn=3;this.attr=e.getAttribute("color"),this.baseColors=new Float32Array(this.attr.array)}update(e,t){if(this.active){this.active.t+=e;let i=this.active.t,s=1.6,r=this.attr.array,o=this.active.index*3,a=i>=s?1:1+2.2*Math.sin(Math.PI*i/s);r[o]=(this.baseColors[o]??1)*a,r[o+1]=(this.baseColors[o+1]??1)*a,r[o+2]=(this.baseColors[o+2]??1)*a,this.attr.needsUpdate=!0,i>=s&&(this.active=null);return}t<=.01||(this.nextIn-=e,this.nextIn<=0&&(this.active={index:Math.floor(Math.random()*this.starCount),t:0},this.nextIn=Math.min(Math.max(-Math.log(Math.random()+1e-9)*(6/t),1.5),90)))}};function Gp(n,e,t=1){let i=Math.max(Math.round(1200*e*t),1),s=zp(3108379),r=new Float32Array(i*3),o=new Float32Array(i*3);for(let u=0;u<i;u++){let d=n*(.3+.7*Math.cbrt(s())),h=2*Math.PI*s(),f=Math.acos(2*s()-1);r[u*3]=d*Math.sin(f)*Math.cos(h),r[u*3+1]=d*Math.sin(f)*Math.sin(h),r[u*3+2]=d*Math.cos(f);let m=s(),v=(m<.85?kp.clone().lerp(Up,s()):m<.95?Op.clone():Bp.clone()).multiplyScalar(.75);o[u*3]=v.r,o[u*3+1]=v.g,o[u*3+2]=v.b}let a=new rt;a.setAttribute("position",new ke(r,3)),a.setAttribute("color",new ke(o,3));let l=new qi({size:2.4,sizeAttenuation:!0,vertexColors:!0,transparent:!0,opacity:.6,depthWrite:!1}),c=new di(a,l);return c.renderOrder=-1,c.frustumCulled=!1,c}function Vh(n,e=1){let t=new Gi,i=zp(5340353),s=null;for(let r of Fy){let o={count:Math.max(Math.round(r.count*e),50),size:r.size},a=new Float32Array(o.count*3),l=new Float32Array(o.count*3);for(let h=0;h<o.count;h++){let f=2*Math.PI*i(),m=Math.acos(2*i()-1),v=n*(.95+.1*i());a[h*3]=v*Math.sin(m)*Math.cos(f),a[h*3+1]=v*Math.sin(m)*Math.sin(f),a[h*3+2]=v*Math.cos(m);let g=i(),p=g<.85?kp.clone().lerp(Up,i()):g<.95?Op.clone():Bp.clone();o.size>=3&&i()<.03&&p.multiplyScalar(1.8),l[h*3]=p.r,l[h*3+1]=p.g,l[h*3+2]=p.b}let c=new rt;c.setAttribute("position",new ke(a,3)),c.setAttribute("color",new ke(l,3));let u=new qi({size:o.size,sizeAttenuation:!1,vertexColors:!0,transparent:!0,opacity:.55,depthWrite:!1}),d=new di(c,u);d.renderOrder=-1,t.add(d),o.size>=3&&(s=new _l(c,o.count))}return{group:t,twinkler:s??new _l(new rt().setAttribute("color",new ke(new Float32Array(3),3)),1)}}var Hh=null;function ky(){return Hh||(Hh=new Float64Array(2048)),Hh}function St(n){return n!==void 0&&Number.isFinite(n)?n:0}function Vp(n,e,t,i,s){let r=Math.min(Math.max(Math.floor(t),0),Math.floor(n.length/3),Math.floor(e.length/3));if(r===0)return{center:[0,0,0],scale:1,sourceRadius:0};let o=0,a=0,l=0,c=0;for(let f=0;f<r;f++){let m=Math.max(St(s?.[f]),0);o+=m,a+=St(n[f*3])*m,l+=St(n[f*3+1])*m,c+=St(n[f*3+2])*m}let u=o>0;if(u)a/=o,l/=o,c/=o;else{for(let f=0;f<r;f++)a+=St(n[f*3]),l+=St(n[f*3+1]),c+=St(n[f*3+2]);a/=r,l/=r,c/=r}let d=0;if(u){let f=0;for(let m=0;m<r;m++){if(Math.max(St(s?.[m]),0)<=0)continue;let v=St(n[m*3])-a,g=St(n[m*3+1])-l,p=St(n[m*3+2])-c,y=Math.hypot(v,g,p);y>f&&(f=y)}if(f>0){let m=ky();m.fill(0);for(let p=0;p<r;p++){let y=Math.max(St(s?.[p]),0);if(y<=0)continue;let M=St(n[p*3])-a,S=St(n[p*3+1])-l,T=St(n[p*3+2])-c,w=Math.hypot(M,S,T),R=Math.min(Math.floor(w/f*2048),2047);m[R]=(m[R]??0)+y}let v=o*.95,g=0;for(let p=0;p<2048;p++)if(g+=m[p]??0,g>=v){d=(p+1)/2048*f;break}d===0&&(d=f)}}else for(let f=0;f<r;f++){let m=St(n[f*3])-a,v=St(n[f*3+1])-l,g=St(n[f*3+2])-c;d=Math.max(d,Math.hypot(m,v,g))}let h=d>i&&i>0?i/d:1;for(let f=0;f<r;f++)e[f*3]=(St(n[f*3])-a)*h,e[f*3+1]=(St(n[f*3+1])-l)*h,e[f*3+2]=(St(n[f*3+2])-c)*h;return{center:[a,l,c],scale:h,sourceRadius:d}}function yl(n,e,t){let i=n*374761393+e*668265263+t*1442695|0;return i=Math.imul(i^i>>>13,1274126177),((i^i>>>16)>>>0)/4294967296}function Uy(n){let e=n>>>0;return()=>{e=e+1831565813>>>0;let t=e;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}}var Oy=4e-4,By=`
attribute float aSize;
attribute vec3 aColor;
varying vec3 vColor;
uniform float uPixelScale;
uniform float uMaxPoint;

void main() {
	vColor = aColor;
	vec4 mv = modelViewMatrix * vec4(position, 1.0);
	gl_PointSize = min(aSize * uPixelScale / max(-mv.z, 1.0), uMaxPoint);
	gl_Position = projectionMatrix * mv;
}
`,zy=`
varying vec3 vColor;
uniform float uIntensity;

void main() {
	// r: 0=\u4E2D\u5FC3 \u2192 1=\u7CBE\u7075\u534A\u5F84\uFF1B\u5F88\u8F6F\u7684\u9AD8\u65AF\uFF0C\u8BA9\u76F8\u90BB\u4E91\u7247\u65E0\u7F1D\u878D\u5408\u6210\u96FE\uFF08\u4E0D\u662F\u4E00\u9897\u9897\u5706\u6591\uFF09
	float r = length(gl_PointCoord - 0.5) * 2.0;
	float a = exp(-r * r * 2.6) - 0.0743; // r=1 \u5904\u7CBE\u786E\u5F52\u96F6\uFF1B\u7CFB\u6570\u504F\u5927=\u4E2D\u5FC3\u4E0D\u5B9E\u3001\u8FB9\u7F18\u66F4\u98D8
	if (a < 0.003) discard;
	// \u7CFB\u6570\u538B\u5230\u300C\u8584\u5982\u96FE\u300D\uFF1A\u989C\u8272 0.30 / \u900F\u660E\u5EA6 0.22\u2014\u2014\u52A0\u8272\u53E0\u52A0\u4E0B\u6D53\u5904\u4ECD\u6210\u8272\uFF0C\u4F46\u4E0D\u518D\u6709\u5B9E\u4F53\u5757\u611F
	gl_FragColor = vec4(vColor * uIntensity * 0.30, a * uIntensity * 0.22);
}
`,Hp=6,Wp=24,Ur=Hp*Wp,Ml=class{constructor(e){this.scale=1;this.count=0;this.radius=e;let t=new rt;t.setAttribute("position",new ke(new Float32Array(Ur*3),3)),t.setAttribute("aColor",new ke(new Float32Array(Ur*3),3)),t.setAttribute("aSize",new ke(new Float32Array(Ur),1)),t.setDrawRange(0,0);let i=new lt({vertexShader:By,fragmentShader:zy,transparent:!0,depthWrite:!1,blending:xn,uniforms:{uPixelScale:{value:1},uMaxPoint:{value:1600},uIntensity:{value:0}}});this.object=new di(t,i),this.object.renderOrder=-1,this.object.frustumCulled=!1}setQuality(e){this.scale=e}bake(e,t){let i=Uy(40503),s=this.object.geometry.getAttribute("position"),r=this.object.geometry.getAttribute("aColor"),o=this.object.geometry.getAttribute("aSize"),a=s.array,l=r.array,c=o.array,u=this.radius,d=new _e(e),h=new _e(t),f={h:0,s:0,l:0},m=new _e,v=Math.max(2,Math.round(Hp*this.scale)),g=Math.max(6,Math.round(Wp*this.scale)),p=0;for(let y=0;y<v&&p<Ur;y++){let M=2*Math.PI*i(),S=Math.acos(2*i()-1),T=u*(.7+1.7*i()),w=T*Math.sin(S)*Math.cos(M),R=T*Math.sin(S)*Math.sin(M)*.75,x=T*Math.cos(S),A=u*(.5+.5*i());m.copy(d).lerp(h,i()),m.getHSL(f),m.setHSL(f.h+(i()-.5)*.05,Math.min(f.s*.85,.9),.16+.08*i());for(let D=0;D<g&&p<Ur;D++){let C=(i()+i()+i()-1.5)*A,N=(i()+i()+i()-1.5)*A*.8,k=(i()+i()+i()-1.5)*A;a[p*3]=w+C,a[p*3+1]=R+N,a[p*3+2]=x+k;let G=i()<.25;c[p]=u*(G?1+.8*i():.4+.5*i());let L=.85+.3*i();l[p*3]=m.r*L,l[p*3+1]=m.g*L,l[p*3+2]=m.b*L,p++}}this.count=p,s.needsUpdate=!0,r.needsUpdate=!0,o.needsUpdate=!0,this.object.geometry.setDrawRange(0,p)}setPixelScale(e,t){this.object.material.uniforms.uPixelScale.value=e,this.object.material.uniforms.uMaxPoint.value=t}setIntensity(e){this.object.material.uniforms.uIntensity.value=e,this.object.visible=e>.005&&this.count>0}get visible(){return this.object.visible}update(e){this.object.rotation.y+=Oy*e}dispose(){this.object.geometry.dispose(),this.object.material.dispose()}},Gy=`
attribute float aSize;
varying vec3 vColor;
uniform float uPixelScale;
uniform float uMaxPoint;

void main() {
	vColor = color;
	vec4 mv = modelViewMatrix * vec4(position, 1.0);
	gl_PointSize = min(aSize * uPixelScale / max(-mv.z, 1.0), uMaxPoint);
	gl_Position = projectionMatrix * mv;
}
`,Vy=`
varying vec3 vColor;
uniform float uIntensity;

void main() {
	vec2 uv = gl_PointCoord - 0.5;
	float d2 = dot(uv, uv);
	float a = exp(-d2 * 10.0) - 0.0821; // \u8F6F\u9AD8\u65AF\uFF0Cr=0.5 \u5904\u7CBE\u786E\u5F52\u96F6\uFF08\u65E0\u65B9\u5F62\u786C\u8FB9\uFF09
	if (a < 0.004) discard;
	gl_FragColor = vec4(vColor * uIntensity * 0.55, a * uIntensity * 0.4);
}
`,bl=10,Sl=3,wl=class{constructor(){this.memberSamples=[];this.count=0;let e=new rt;e.setAttribute("position",new ke(new Float32Array(bl*Sl*3),3)),e.setAttribute("color",new ke(new Float32Array(bl*Sl*3),3)),e.setAttribute("aSize",new ke(new Float32Array(bl*Sl),1)),e.setDrawRange(0,0);let t=new lt({vertexShader:Gy,fragmentShader:Vy,vertexColors:!0,transparent:!0,depthWrite:!1,blending:xn,uniforms:{uPixelScale:{value:1},uMaxPoint:{value:300},uIntensity:{value:0}}});this.points=new di(e,t),this.points.renderOrder=-1,this.points.frustumCulled=!1}rebuild(e,t,i){let s=e.nodes,r=s.length;if(this.memberSamples=[],r<20){this.count=0,this.points.geometry.setDrawRange(0,0);return}let o=Array.from({length:r},(g,p)=>p).sort((g,p)=>(s[p]?.degree??0)-(s[g]?.degree??0)),a=[],l=i*.5;for(let g of o.slice(0,250)){let p=t[g*3]??0,y=t[g*3+1]??0,M=t[g*3+2]??0,S=!0;for(let T of a)if(Math.hypot(p-(t[T*3]??0),y-(t[T*3+1]??0),M-(t[T*3+2]??0))<l){S=!1;break}if(S&&a.push(g),a.length>=bl)break}let c=this.points.geometry.getAttribute("position"),u=this.points.geometry.getAttribute("aSize"),d=c.array,h=u.array,f=i*.33,m=0,v=11;for(let g of a){let p=t[g*3]??0,y=t[g*3+1]??0,M=t[g*3+2]??0,S=[],T=0,w=0,R=0;for(let C=0;C<r;C++){let N=(t[C*3]??0)-p,k=(t[C*3+1]??0)-y,G=(t[C*3+2]??0)-M;N*N+k*k+G*G<f*f&&(S.push(C),T+=t[C*3]??0,w+=t[C*3+1]??0,R+=t[C*3+2]??0)}if(S.length<8)continue;T/=S.length,w/=S.length,R/=S.length;let x=0;for(let C of S)x+=((t[C*3]??0)-T)**2+((t[C*3+1]??0)-w)**2+((t[C*3+2]??0)-R)**2;let A=Math.sqrt(x/S.length),D=S.length>120?S.filter((C,N)=>N%Math.ceil(S.length/120)===0):S;for(let C=0;C<Sl;C++){let N=(yl(v,C,3)-.5)*A,k=(yl(v,C,5)-.5)*A*.7,G=(yl(v,C,7)-.5)*A;d[m*3]=T+N,d[m*3+1]=w+k,d[m*3+2]=R+G,h[m]=A*(1.6+.8*yl(v,C,13)),this.memberSamples.push(D),m++}v++}this.count=m,c.needsUpdate=!0,u.needsUpdate=!0,this.points.geometry.setDrawRange(0,m)}clear(){this.count=0,this.memberSamples=[],this.points.geometry.setDrawRange(0,0)}recolor(e){if(this.count===0)return;let t=this.points.geometry.getAttribute("color"),i=t.array,s={h:0,s:0,l:0},r=new _e;for(let o=0;o<this.count;o++){let a=this.memberSamples[o]??[];r.setRGB(0,0,0);for(let l of a)r.add(e(l));a.length>0&&r.multiplyScalar(1/a.length),r.getHSL(s),r.setHSL(s.h,Math.min(s.s*1.25,1),.4),i[o*3]=r.r,i[o*3+1]=r.g,i[o*3+2]=r.b}t.needsUpdate=!0}setIntensity(e){this.points.material.uniforms.uIntensity.value=e,this.points.visible=e>.005&&this.count>0}get intensity(){return this.points.material.uniforms.uIntensity.value}setPixelScale(e,t){this.points.material.uniforms.uPixelScale.value=e,this.points.material.uniforms.uMaxPoint.value=t}dispose(){this.points.geometry.dispose(),this.points.material.dispose()}};function Xp(n,e){return Math.min(n,e)}var Rs={high:{id:"high",pixelRatioCap:2,bloomAllowed:!0,starScale:1,linkSegments:8,clusterCloudsAllowed:!0,nodeCap:null,linkCap:null,hubLabels:14,neighborLabels:20,hoverThrottleMs:30},low:{id:"low",pixelRatioCap:1,bloomAllowed:!0,starScale:.4,linkSegments:6,clusterCloudsAllowed:!0,nodeCap:null,linkCap:null,hubLabels:8,neighborLabels:12,hoverThrottleMs:80},mobile:{id:"mobile",pixelRatioCap:1.5,bloomAllowed:!1,starScale:.32,linkSegments:4,clusterCloudsAllowed:!1,nodeCap:1500,linkCap:12e3,hubLabels:6,neighborLabels:8,hoverThrottleMs:null}};var Tl={id:"deep-space",background:3,starfield:!0,space:!0,motes:!1,bloomEnabled:!0,lightMode:!1,nodeLightness:null,linkInk:null,linkOpacityScale:1,panelClass:"gx-theme-dark"},qp={id:"daylight",background:16184559,starfield:!1,space:!1,motes:!0,bloomEnabled:!1,lightMode:!0,nodeLightness:.44,linkInk:"#2e2a24",linkOpacityScale:.65,panelClass:"gx-theme-light"};var Wy=.28,Al=class{constructor(e,t){this.scene=new Zs;this.nodePoints=null;this.nodeMaterial=null;this.nodeGeometry=null;this.linkSegments=null;this.linkGeometry=null;this.linkMaterial=null;this.revealLinkMaterial=null;this.selSegments=null;this.selGeometry=null;this.selMaterial=null;this.revealSelMaterial=null;this.ghostSegments=null;this.ghostGeometry=null;this.ghostMaterial=null;this.ghostLinks=[];this.selLinkIdx=[];this.selLinks=[];this.selTier1=[];this.selTier2=[];this.starfieldEnabled=!0;this.twinkleFreq=.5;this.motes=null;this.linkCurvature=0;this.tierLinkSegs=8;this.linkK=1;this.space={nebula:0,fieldStars:0,clusterClouds:0};this.nebula=null;this.clouds=null;this.fieldStars=null;this.fieldStarsDensity=0;this.nebulaTintA="#46d4dc";this.nebulaTintB="#9a7fe0";this.tierCloudsAllowed=!0;this.tierStarScale=1;this.reveal=null;this.revealActiveUniform={value:0};this.revealProgressUniform={value:1};this.revealMaxRadiusUniform={value:1};this.linkCurvatureUniform={value:0};this.data={nodes:[],links:[]};this.positions=new Float32Array(0);this.renderPositions=new Float32Array(0);this.nodeTargetPositions=new Float32Array(0);this.fitWeights=new Float32Array(0);this.sizes=new Float32Array(0);this.dimCurrent=new Float32Array(0);this.dimTarget=new Float32Array(0);this.dimAnimating=!1;this.colorFn=kr;this.tokens=Tl;this.tierBloomAllowed=!0;this.lastW=2;this.lastH=2;this.baseLinkOpacity=.16;this.focusActive=!1;this.projVec=new P;this.ghostSourceVec=new P;this.ghostTargetVec=new P;this.pixelScale=1;this.nodeScale=1;this.sizeMode="degree";this.graphRadiusEstimate=t,this.renderer=new qa({antialias:!1,alpha:!1}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,2)),this.renderer.toneMapping=_n,this.renderer.toneMappingExposure=1.05,this.renderer.info.autoReset=!1,e.appendChild(this.renderer.domElement),this.scene.background=new _e(this.tokens.background),this.camera=new Gt(60,1,.5,5e4);let i=Vh(t*6.5);this.starfield=i.group,this.twinkler=i.twinkler,this.scene.add(this.starfield),this.composer=new ul(this.renderer),this.renderPass=new dl(this.scene,this.camera),this.bloomPass=new As(new Ee(2,2),pl.strength,pl.radius,pl.threshold),this.outputPass=new fl,this.composer.addPass(this.renderPass),this.composer.addPass(this.bloomPass),this.composer.addPass(this.outputPass)}setColorFn(e){this.colorFn=e}setData(e,t){this.resetRevealState(),this.data=e,this.positions=t,this.disposeGraphObjects();let i=e.nodes.length;this.renderPositions=new Float32Array(i*3),this.nodeTargetPositions=new Float32Array(i*3),this.fitWeights=new Float32Array(i);let s=new Float32Array(i);this.sizes=new Float32Array(i),this.dimCurrent=new Float32Array(i).fill(1),this.dimTarget=new Float32Array(i).fill(1);for(let r=0;r<i;r++){let o=e.nodes[r];o&&(s[r]=o.unresolved?1:0,this.fitWeights[r]=o.degree,this.sizes[r]=this.computeSize(o))}this.fitPositions(),this.nodeTargetPositions.set(this.renderPositions),this.nodeGeometry=new rt,this.nodeGeometry.setAttribute("position",new ke(this.nodeTargetPositions,3).setUsage(zc)),this.nodeGeometry.setAttribute("color",new ke(new Float32Array(i*3),3)),this.nodeGeometry.setAttribute("aSize",new ke(this.sizes,1)),this.nodeGeometry.setAttribute("aGhost",new ke(s,1)),this.nodeGeometry.setAttribute("aDim",new ke(this.dimCurrent,1)),this.nodeMaterial=new lt({vertexShader:Tp,fragmentShader:Ep,vertexColors:!0,transparent:!0,depthWrite:!1,uniforms:{uPixelScale:{value:this.pixelScale},uSizeMul:{value:this.nodeScale},uLightMode:{value:this.tokens.lightMode?1:0},uMaxPoint:{value:110*this.renderer.getPixelRatio()},uRevealActive:this.revealActiveUniform,uRevealProgress:this.revealProgressUniform,uRevealMaxRadius:this.revealMaxRadiusUniform}}),this.nodePoints=new di(this.nodeGeometry,this.nodeMaterial),this.nodePoints.renderOrder=1,this.nodePoints.frustumCulled=!1,this.scene.add(this.nodePoints),this.buildLinkLayer(),this.clouds?.clear(),this.recolor(),this.updatePositions(),this.buildSelLayer()}buildLinkLayer(){this.linkSegments&&(this.scene.remove(this.linkSegments),this.linkGeometry?.dispose(),this.linkMaterial?.dispose());let e=this.data.links.length;this.linkK=gl(this.linkCurvature,this.tierLinkSegs),this.linkGeometry=new rt,this.linkGeometry.setAttribute("position",new ke(new Float32Array(e*this.linkK*2*3),3)),this.linkGeometry.setAttribute("color",new ke(new Float32Array(e*this.linkK*2*3),3)),this.linkMaterial=new Xi({vertexColors:!0,transparent:!0,opacity:this.effectiveLinkOpacity(),depthWrite:!1}),this.linkSegments=new Un(this.linkGeometry,this.linkMaterial),this.linkSegments.renderOrder=0,this.linkSegments.frustumCulled=!1,this.scene.add(this.linkSegments)}setGhostLinks(e){this.ghostLinks=e,this.buildGhostLayer()}buildGhostLayer(){this.ghostSegments&&(this.scene.remove(this.ghostSegments),this.ghostGeometry?.dispose(),this.ghostMaterial?.dispose(),this.ghostSegments=null,this.ghostGeometry=null,this.ghostMaterial=null);let e=this.ghostLinks.length;if(e===0)return;this.ghostGeometry=new rt,this.ghostGeometry.setAttribute("position",new ke(new Float32Array(e*2*3),3));let t=new Float32Array(e*2*3),i=this.tokens.lightMode?.35:.8;for(let s=0;s<e;s++){let r=this.ghostLinks[s]?.score??.5,o=i*(.45+.55*r);for(let a=0;a<2;a++)t[(s*2+a)*3]=o,t[(s*2+a)*3+1]=o,t[(s*2+a)*3+2]=o*1.08}this.ghostGeometry.setAttribute("color",new ke(t,3)),this.ghostMaterial=new ir({vertexColors:!0,transparent:!0,opacity:.22,depthWrite:!1,dashSize:2.6,gapSize:3.4}),this.ghostSegments=new Un(this.ghostGeometry,this.ghostMaterial),this.ghostSegments.renderOrder=0,this.ghostSegments.frustumCulled=!1,this.scene.add(this.ghostSegments),this.updateGhostPositions()}updateGhostPositions(){if(!this.ghostGeometry||!this.ghostSegments)return;let e=this.ghostGeometry.getAttribute("position"),t=e.array;for(let i=0;i<this.ghostLinks.length;i++){let s=this.ghostLinks[i];s&&(this.displayPosition(s.source,this.ghostSourceVec),this.displayPosition(s.target,this.ghostTargetVec),t[i*6]=this.ghostSourceVec.x,t[i*6+1]=this.ghostSourceVec.y,t[i*6+2]=this.ghostSourceVec.z,t[i*6+3]=this.ghostTargetVec.x,t[i*6+4]=this.ghostTargetVec.y,t[i*6+5]=this.ghostTargetVec.z)}e.needsUpdate=!0,this.ghostSegments.computeLineDistances()}setLinkCurve(e){this.linkCurvature=e,this.linkCurvatureUniform.value=e,gl(e,this.tierLinkSegs)!==this.linkK&&(this.buildLinkLayer(),this.recolor(),this.buildSelLayer(),this.reveal&&this.activateRevealLinkLayer(this.reveal.target)),this.reveal||this.updatePositions()}computeSize(e){switch(this.sizeMode){case"fileSize":return Math.min(Math.max(2.2*(.7+1.1*Math.cbrt(e.fileSize/4096)),1.6),Oh);case"uniform":return 2.2*1.3;default:return Math.min(2.2*(1+.5*Math.sqrt(e.degree)),Oh)}}setSizeMode(e){if(this.sizeMode=e,!!this.nodeGeometry){for(let t=0;t<this.data.nodes.length;t++){let i=this.data.nodes[t];i&&(this.sizes[t]=this.computeSize(i))}this.nodeGeometry.getAttribute("aSize").needsUpdate=!0}}playReveal(e=2600){let t=this.data.nodes.length;if(t===0||!this.nodeGeometry||!this.linkGeometry)return;this.resetRevealState(),this.updatePositions();let i=new Float32Array(this.renderPositions),s=Mp(i,t);this.reveal={elapsedMs:0,durMs:Math.max(e,1),maxR:s,target:i},this.revealActiveUniform.value=1,this.revealProgressUniform.value=0,this.revealMaxRadiusUniform.value=s,this.activateRevealLinkLayer(i),this.activateRevealSelectionLayer(i),this.ghostMaterial&&(this.ghostMaterial.opacity=0),this.updateGhostPositions(),this.renderer.compile(this.scene,this.camera)}stepReveal(e){let t=this.reveal;if(!t)return;let i=Number.isFinite(e)?Math.max(e,0):0;t.elapsedMs+=i*1e3;let s=Math.min(t.elapsedMs/t.durMs,1);this.revealProgressUniform.value=s,this.syncRevealLinkOpacity(s),this.ghostMaterial&&(this.ghostMaterial.opacity=.22*Math.min(s*1.6,1)),this.updateGhostPositions(),s>=1&&(this.resetRevealState(),this.updatePositions(),this.refreshClusterClouds())}fillRevealAttributes(e,t,i,s){let r=i.length*s*2,o=r*3,a=e.getAttribute("aSourcePosition"),l=e.getAttribute("aTargetPosition"),c=e.getAttribute("aCurveT"),u=a?.array instanceof Float32Array&&a.array.length===o&&l?.array instanceof Float32Array&&l.array.length===o&&c?.array instanceof Float32Array&&c.array.length===r,d=u?a.array:new Float32Array(o),h=u?l.array:new Float32Array(o),f=u?c.array:new Float32Array(r);bp(d,h,f,t,i,s),u?(a.needsUpdate=!0,l.needsUpdate=!0,c.needsUpdate=!0):(e.setAttribute("aSourcePosition",new ke(d,3)),e.setAttribute("aTargetPosition",new ke(h,3)),e.setAttribute("aCurveT",new ke(f,1)))}createRevealLinkMaterial(e){let t=new Xi({vertexColors:!0,transparent:!0,opacity:e,depthWrite:!1});return t.onBeforeCompile=i=>{Ap(i,{uLinkCurvature:this.linkCurvatureUniform,uRevealActive:this.revealActiveUniform,uRevealProgress:this.revealProgressUniform,uRevealMaxRadius:this.revealMaxRadiusUniform})},t.customProgramCacheKey=()=>"galaxy-reveal-basic-v1",t}activateRevealLinkLayer(e){let t=this.linkGeometry,i=this.linkSegments;!t||!i||(this.fillRevealAttributes(t,e,this.data.links,this.linkK),this.linkCurvatureUniform.value=this.linkCurvature,this.revealLinkMaterial??=this.createRevealLinkMaterial(this.effectiveLinkOpacity()),this.revealLinkMaterial.opacity=this.effectiveLinkOpacity()*Math.min(this.revealProgressUniform.value*1.6,1),i.material=this.revealLinkMaterial)}activateRevealSelectionLayer(e){!this.selGeometry||!this.selSegments||this.selLinks.length===0||(this.fillRevealAttributes(this.selGeometry,e,this.selLinks,this.linkK),this.revealSelMaterial??=this.createRevealLinkMaterial(.85),this.revealSelMaterial.opacity=.85*Math.min(this.revealProgressUniform.value*1.6,1),this.selSegments.material=this.revealSelMaterial)}syncRevealLinkOpacity(e){let t=Math.min(Math.max(e,0)*1.6,1);this.revealLinkMaterial&&(this.revealLinkMaterial.opacity=this.effectiveLinkOpacity()*t),this.revealSelMaterial&&(this.revealSelMaterial.opacity=.85*t)}resetRevealState(){this.reveal=null,this.revealActiveUniform.value=0,this.revealProgressUniform.value=1,this.revealMaxRadiusUniform.value=1,this.linkSegments&&this.linkMaterial&&(this.linkSegments.material=this.linkMaterial),this.selSegments&&this.selMaterial&&(this.selSegments.material=this.selMaterial),this.ghostMaterial&&(this.ghostMaterial.opacity=.22)}get revealing(){return this.reveal!==null}recolor(){if(!this.nodeGeometry||!this.linkGeometry)return;let e=this.data.nodes.length,t=this.nodeGeometry.getAttribute("color"),i=t.array,s=new Array(e),r={h:0,s:0,l:0};for(let d=0;d<e;d++){let h=this.data.nodes[d];if(!h)continue;let f=this.colorFn(h).clone();this.tokens.nodeLightness!==null&&(f.getHSL(r),f=f.setHSL(r.h,r.s*.95,this.tokens.nodeLightness)),s[d]=f,i[d*3]=f.r,i[d*3+1]=f.g,i[d*3+2]=f.b}t.needsUpdate=!0;let o=this.linkGeometry.getAttribute("color"),a=o.array,l=this.tokens.linkInk?new _e(this.tokens.linkInk):null,c=new _e("#7a87a8"),u=this.linkK*2;for(let d=0;d<this.data.links.length;d++){let h=this.data.links[d];if(!h)continue;let f=l??Fp(s[h.source]??c,s[h.target]??c);for(let m=0;m<u;m++)a[(d*u+m)*3]=f.r,a[(d*u+m)*3+1]=f.g,a[(d*u+m)*3+2]=f.b}o.needsUpdate=!0,this.clouds?.recolor(d=>{let h=this.data.nodes[d];return h?this.colorFn(h):c})}fitPositions(){Vp(this.positions,this.renderPositions,this.data.nodes.length,this.graphRadiusEstimate*6.2,this.fitWeights)}updatePositions(){if(!this.nodeGeometry||!this.linkGeometry||this.reveal)return;this.fitPositions();let e=this.nodeGeometry.getAttribute("position");this.nodeTargetPositions.set(this.renderPositions),e.needsUpdate=!0;let t=this.linkGeometry.getAttribute("position");Bh(t.array,this.renderPositions,this.data.links,this.linkK,this.linkCurvature),t.needsUpdate=!0,this.updateSelPositions(),this.updateGhostPositions()}setFocus(e){let t=this.data.nodes.length;this.focusActive=e!==null;for(let i=0;i<t;i++)this.dimTarget[i]=e?e(i):1;this.dimAnimating=!0,this.syncLinkOpacity()}setSelectedLinks(e,t){this.selTier1=e,this.selTier2=t,this.buildSelLayer()}buildSelLayer(){this.selLinkIdx=[...this.selTier1,...this.selTier2],this.selLinks=this.selLinkIdx.map(l=>this.data.links[l]),this.selSegments&&(this.scene.remove(this.selSegments),this.selGeometry?.dispose(),this.selMaterial?.dispose(),this.selSegments=null,this.selGeometry=null,this.selMaterial=null);let e=this.selLinkIdx.length;if(e===0)return;let t=this.selTier1.length,s=this.linkK*2,r=new Float32Array(e*s*3),o=new Float32Array(e*s*3),a={h:0,s:0,l:0};for(let l=0;l<e;l++){let c=this.data.links[this.selLinkIdx[l]??-1];if(!c)continue;let u=this.data.nodes[c.source],d=u?this.colorFn(u).clone():new _e("#9aa4b2");d.getHSL(a);let h=l>=t,f=this.tokens.lightMode?h?.34:.42:h?.46:.62,m=h?a.s*.9:Math.min(a.s*1.2,1);d.setHSL(a.h,m,f);let v=h?.55:1;for(let g=0;g<s;g++)o[(l*s+g)*3]=d.r*v,o[(l*s+g)*3+1]=d.g*v,o[(l*s+g)*3+2]=d.b*v}this.selGeometry=new rt,this.selGeometry.setAttribute("position",new ke(r,3)),this.selGeometry.setAttribute("color",new ke(o,3)),this.selMaterial=new Xi({vertexColors:!0,transparent:!0,opacity:.85,depthWrite:!1}),this.selSegments=new Un(this.selGeometry,this.selMaterial),this.selSegments.renderOrder=2,this.selSegments.frustumCulled=!1,this.scene.add(this.selSegments),this.updateSelPositions(),this.reveal&&this.activateRevealSelectionLayer(this.reveal.target)}updateSelPositions(){if(!this.selGeometry||this.selLinks.length===0)return;let e=this.selGeometry.getAttribute("position");Bh(e.array,this.renderPositions,this.selLinks,this.linkK,this.linkCurvature),e.needsUpdate=!0}effectiveLinkOpacity(){let e=this.baseLinkOpacity*this.tokens.linkOpacityScale;return this.focusActive?e*.25:e}syncLinkOpacity(){let e=this.effectiveLinkOpacity();this.linkMaterial&&(this.linkMaterial.opacity=e),this.reveal?this.syncRevealLinkOpacity(this.revealProgressUniform.value):this.revealLinkMaterial&&(this.revealLinkMaterial.opacity=e)}applyTokens(e,t){this.tokens=e,this.scene.background=new _e(e.background),this.starfield.visible=e.starfield&&this.starfieldEnabled,this.syncSpace(),this.renderer.toneMapping=e.lightMode?oi:_n,this.nodeMaterial&&(this.nodeMaterial.uniforms.uLightMode.value=e.lightMode?1:0),this.bloomPass.enabled=e.bloomEnabled&&this.tierBloomAllowed&&t>.001,e.motes&&!this.motes&&this.buildMotes(),this.motes&&(this.motes.visible=e.motes),this.syncLinkOpacity(),this.recolor(),this.buildSelLayer()}get currentTokens(){return this.tokens}setSpace(e){this.space={...e},this.syncSpace()}syncSpace(){let e=this.tokens.space,t=e?this.space.nebula:0;t>.005&&!this.nebula&&(this.nebula=new Ml(this.graphRadiusEstimate*2.6),this.nebula.setQuality(this.tierStarScale),this.nebula.setPixelScale(this.pixelScale,1600*this.renderer.getPixelRatio()),this.nebula.bake(this.nebulaTintA,this.nebulaTintB),this.scene.add(this.nebula.object)),this.nebula?.setIntensity(t);let i=e?this.space.fieldStars:0;Math.abs(i-this.fieldStarsDensity)>.001&&(this.disposeFieldStars(),i>.005&&(this.fieldStars=Gp(this.graphRadiusEstimate*2.4,i,this.tierStarScale),this.scene.add(this.fieldStars)),this.fieldStarsDensity=i);let s=e&&this.tierCloudsAllowed?this.space.clusterClouds:0;s>.005&&!this.clouds&&(this.clouds=new wl,this.clouds.setPixelScale(this.pixelScale,300*this.renderer.getPixelRatio()),this.scene.add(this.clouds.points),this.refreshClusterClouds()),this.clouds?.setIntensity(s)}setNebulaTint(e,t){e===this.nebulaTintA&&t===this.nebulaTintB||(this.nebulaTintA=e,this.nebulaTintB=t,this.nebula?.bake(e,t))}refreshClusterClouds(){if(!this.clouds||this.data.nodes.length===0)return;this.clouds.rebuild(this.data,this.reveal?.target??this.renderPositions,this.graphRadiusEstimate);let e=new _e("#7a87a8");this.clouds.recolor(t=>{let i=this.data.nodes[t];return i?this.colorFn(i):e}),this.clouds.setIntensity(this.tokens.space&&this.tierCloudsAllowed?this.space.clusterClouds:0)}disposeFieldStars(){this.fieldStars&&(this.fieldStars.geometry.dispose(),this.fieldStars.material.dispose(),this.scene.remove(this.fieldStars),this.fieldStars=null)}buildMotes(){let t=new Float32Array(1800),i=this.graphRadiusEstimate*2.2;for(let o=0;o<600;o++)t[o*3]=(Math.random()*2-1)*i,t[o*3+1]=(Math.random()*2-1)*i,t[o*3+2]=(Math.random()*2-1)*i;let s=new rt;s.setAttribute("position",new ke(t,3));let r=new qi({color:new _e("#d8d4cb"),size:1.6,sizeAttenuation:!0,transparent:!0,opacity:.5,depthWrite:!1});this.motes=new di(s,r),this.motes.renderOrder=-1,this.scene.add(this.motes)}render(e,t=e){this.starfield.rotation.y+=ml*e,this.starfield.visible&&this.twinkler.update(e,this.twinkleFreq),this.nebula?.visible&&this.nebula.update(e),this.fieldStars&&(this.fieldStars.rotation.y-=ml*.6*e),this.motes?.visible&&(this.motes.rotation.y-=ml*2*e),this.dimAnimating&&this.stepDim(e),this.reveal&&this.stepReveal(t),this.renderer.info.reset(),this.composer.render()}stepDim(e){let t=Math.min(e/Wy,1),i=!1;for(let s=0;s<this.dimCurrent.length;s++){let r=this.dimCurrent[s]??1,o=this.dimTarget[s]??1,a=r+(o-r)*t;this.dimCurrent[s]=Math.abs(a-o)<.005?o:a,this.dimCurrent[s]!==o&&(i=!0)}this.dimAnimating=i,this.nodeGeometry&&(this.nodeGeometry.getAttribute("aDim").needsUpdate=!0)}get drawCalls(){return this.renderer.info.render.calls}setBloomParams(e){this.bloomPass.strength=e.strength,this.bloomPass.radius=e.radius,this.bloomPass.threshold=e.threshold,this.bloomPass.enabled=this.tokens.bloomEnabled&&this.tierBloomAllowed&&e.strength>.001}getBloomStrength(){return this.bloomPass.enabled?this.bloomPass.strength:0}setBloomStrength(e){this.bloomPass.strength=e,this.bloomPass.enabled=this.tokens.bloomEnabled&&this.tierBloomAllowed&&e>.001}applyTier(e,t){this.tierBloomAllowed=e.bloomAllowed;let i=Xp(window.devicePixelRatio,e.pixelRatioCap);this.renderer.setPixelRatio(i),this.composer.setPixelRatio(i),this.bloomPass.enabled=this.tokens.bloomEnabled&&this.tierBloomAllowed&&t>.001;let s=this.starfield.visible,r=this.starfield.rotation.y;Gh(this.starfield),this.scene.remove(this.starfield);let o=Vh(this.graphRadiusEstimate*6.5,e.starScale);this.starfield=o.group,this.twinkler=o.twinkler,this.starfield.visible=s,this.starfield.rotation.y=r,this.scene.add(this.starfield),this.tierLinkSegs=e.linkSegments,this.linkGeometry&&gl(this.linkCurvature,this.tierLinkSegs)!==this.linkK&&(this.buildLinkLayer(),this.recolor(),this.buildSelLayer(),this.reveal?this.activateRevealLinkLayer(this.reveal.target):this.updatePositions()),this.tierCloudsAllowed=e.clusterCloudsAllowed,this.tierStarScale!==e.starScale&&(this.tierStarScale=e.starScale,this.nebula&&(this.nebula.setQuality(e.starScale),this.nebula.bake(this.nebulaTintA,this.nebulaTintB))),this.fieldStarsDensity=-1,this.syncSpace(),this.resize(this.lastW,this.lastH);let a=this.nodeMaterial?.uniforms.uMaxPoint;a&&(a.value=110*this.renderer.getPixelRatio())}setLinkOpacity(e){this.baseLinkOpacity=e,this.syncLinkOpacity()}setNodeScale(e){this.nodeScale=e;let t=this.nodeMaterial?.uniforms.uSizeMul;t&&(t.value=e)}setStarfieldEnabled(e){this.starfieldEnabled=e,this.starfield.visible=e&&this.tokens.starfield}resize(e,t){if(e<2||t<2)return;this.lastW=e,this.lastH=t,this.camera.aspect=e/t,this.camera.updateProjectionMatrix(),this.renderer.setSize(e,t),this.composer.setSize(e,t),this.bloomPass.resolution.set(e,t);let i=t*this.renderer.getPixelRatio();this.pixelScale=i/(2*Math.tan(this.camera.fov/2*Math.PI/180));let s=this.nodeMaterial?.uniforms.uPixelScale;s&&(s.value=this.pixelScale),this.clouds?.setPixelScale(this.pixelScale,300*this.renderer.getPixelRatio()),this.nebula?.setPixelScale(this.pixelScale,1600*this.renderer.getPixelRatio())}displayPosition(e,t){let i=this.reveal,s=i?.target??this.renderPositions,r=s[e*3]??0,o=s[e*3+1]??0,a=s[e*3+2]??0;if(!i)return t.set(r,o,a);let l=Sp(this.revealProgressUniform.value,Math.hypot(r,o,a),i.maxR);return t.set(r*l,o*l,a*l)}projectNode(e,t,i){return this.displayPosition(e,this.projVec),this.projVec.project(this.camera),{x:(this.projVec.x+1)/2*t,y:(1-this.projVec.y)/2*i,behind:this.projVec.z>1}}pickNearest(e,t,i,s,r){let o=-1,a=r;for(let l=0;l<this.data.nodes.length;l++){let c=this.projectNode(l,i,s);if(c.behind)continue;let u=Math.hypot(c.x-e,c.y-t);u<a&&(a=u,o=l)}return o}nodeRadius(e){return this.sizes[e]??2.2}nodePosition(e,t){return this.displayPosition(e,t)}nodeColorHex(e){let t=this.data.nodes[e];return t?`#${this.colorFn(t).getHexString()}`:"#9aa4b2"}cameraDistanceTo(e){return this.displayPosition(e,this.projVec),this.camera.position.distanceTo(this.projVec)}disposeGraphObjects(){this.nodePoints&&this.scene.remove(this.nodePoints),this.linkSegments&&this.scene.remove(this.linkSegments),this.selSegments&&(this.scene.remove(this.selSegments),this.selGeometry?.dispose(),this.selMaterial?.dispose(),this.selSegments=null,this.selGeometry=null,this.selMaterial=null),this.ghostSegments&&(this.scene.remove(this.ghostSegments),this.ghostGeometry?.dispose(),this.ghostMaterial?.dispose(),this.ghostSegments=null,this.ghostGeometry=null,this.ghostMaterial=null),this.nodeGeometry?.dispose(),this.nodeMaterial?.dispose(),this.linkGeometry?.dispose(),this.linkMaterial?.dispose(),this.revealLinkMaterial?.dispose(),this.revealSelMaterial?.dispose(),this.nodePoints=null,this.linkSegments=null,this.nodeGeometry=null,this.linkGeometry=null,this.nodeMaterial=null,this.linkMaterial=null,this.revealLinkMaterial=null,this.revealSelMaterial=null}dispose(){this.disposeGraphObjects(),Gh(this.starfield),this.scene.remove(this.starfield),this.disposeFieldStars(),this.nebula&&(this.nebula.dispose(),this.scene.remove(this.nebula.object),this.nebula=null),this.clouds&&(this.clouds.dispose(),this.scene.remove(this.clouds.points),this.clouds=null),this.motes&&(this.motes.geometry.dispose(),this.motes.material.dispose(),this.scene.remove(this.motes),this.motes=null),this.bloomPass.dispose(),this.outputPass.dispose(),this.renderPass.dispose(),this.composer.dispose(),this.renderer.dispose();try{this.renderer.forceContextLoss()}catch{}this.renderer.domElement.remove()}};var Yp={type:"change"},Xh={type:"start"},Kp={type:"end"},Cl=new fn,Zp=new ui,Xy=Math.cos(70*Wc.DEG2RAD),Lt=new P,jt=2*Math.PI,it={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},Wh=1e-6,Rl=class extends or{constructor(e,t=null){super(e,t),this.state=it.NONE,this.target=new P,this.cursor=new P,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:Si.ROTATE,MIDDLE:Si.DOLLY,RIGHT:Si.PAN},this.touches={ONE:vn.ROTATE,TWO:vn.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._cursorStyle="auto",this._domElementKeyEvents=null,this._lastPosition=new P,this._lastQuaternion=new ni,this._lastTargetPosition=new P,this._quat=new ni().setFromUnitVectors(e.up,new P(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new ri,this._sphericalDelta=new ri,this._scale=1,this._panOffset=new P,this._rotateStart=new Ee,this._rotateEnd=new Ee,this._rotateDelta=new Ee,this._panStart=new Ee,this._panEnd=new Ee,this._panDelta=new Ee,this._dollyStart=new Ee,this._dollyEnd=new Ee,this._dollyDelta=new Ee,this._dollyDirection=new P,this._mouse=new Ee,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=Yy.bind(this),this._onPointerDown=qy.bind(this),this._onPointerUp=Zy.bind(this),this._onContextMenu=tb.bind(this),this._onMouseWheel=jy.bind(this),this._onKeyDown=Jy.bind(this),this._onTouchStart=Qy.bind(this),this._onTouchMove=eb.bind(this),this._onMouseDown=Ky.bind(this),this._onMouseMove=$y.bind(this),this._interceptControlDown=ib.bind(this),this._interceptControlUp=nb.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}set cursorStyle(e){this._cursorStyle=e,e==="grab"?this.domElement.style.cursor="grab":this.domElement.style.cursor="auto"}get cursorStyle(){return this._cursorStyle}connect(e){super.connect(e),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.getRootNode().removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.style.touchAction=""}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(e){e.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=e}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(Yp),this.update(),this.state=it.NONE}pan(e,t){this._pan(e,t),this.update()}dollyIn(e){this._dollyIn(e),this.update()}dollyOut(e){this._dollyOut(e),this.update()}rotateLeft(e){this._rotateLeft(e),this.update()}rotateUp(e){this._rotateUp(e),this.update()}update(e=null){let t=this.object.position;Lt.copy(t).sub(this.target),Lt.applyQuaternion(this._quat),this._spherical.setFromVector3(Lt),this.autoRotate&&this.state===it.NONE&&this._rotateLeft(this._getAutoRotationAngle(e)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let i=this.minAzimuthAngle,s=this.maxAzimuthAngle;isFinite(i)&&isFinite(s)&&(i<-Math.PI?i+=jt:i>Math.PI&&(i-=jt),s<-Math.PI?s+=jt:s>Math.PI&&(s-=jt),i<=s?this._spherical.theta=Math.max(i,Math.min(s,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(i+s)/2?Math.max(i,this._spherical.theta):Math.min(s,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let o=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=o!=this._spherical.radius}if(Lt.setFromSpherical(this._spherical),Lt.applyQuaternion(this._quatInverse),t.copy(this.target).add(Lt),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let o=null;if(this.object.isPerspectiveCamera){let a=Lt.length();o=this._clampDistance(a*this._scale);let l=a-o;this.object.position.addScaledVector(this._dollyDirection,l),this.object.updateMatrixWorld(),r=!!l}else if(this.object.isOrthographicCamera){let a=new P(this._mouse.x,this._mouse.y,0);a.unproject(this.object);let l=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=l!==this.object.zoom;let c=new P(this._mouse.x,this._mouse.y,0);c.unproject(this.object),this.object.position.sub(c).add(a),this.object.updateMatrixWorld(),o=Lt.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;o!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(o).add(this.object.position):(Cl.origin.copy(this.object.position),Cl.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(Cl.direction))<Xy?this.object.lookAt(this.target):(Zp.setFromNormalAndCoplanarPoint(this.object.up,this.target),Cl.intersectPlane(Zp,this.target))))}else if(this.object.isOrthographicCamera){let o=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),o!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>Wh||8*(1-this._lastQuaternion.dot(this.object.quaternion))>Wh||this._lastTargetPosition.distanceToSquared(this.target)>Wh?(this.dispatchEvent(Yp),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(e){return e!==null?jt/60*this.autoRotateSpeed*e:jt/60/60*this.autoRotateSpeed}_getZoomScale(e){let t=Math.abs(e*.01);return Math.pow(.95,this.zoomSpeed*t)}_rotateLeft(e){this._sphericalDelta.theta-=e}_rotateUp(e){this._sphericalDelta.phi-=e}_panLeft(e,t){Lt.setFromMatrixColumn(t,0),Lt.multiplyScalar(-e),this._panOffset.add(Lt)}_panUp(e,t){this.screenSpacePanning===!0?Lt.setFromMatrixColumn(t,1):(Lt.setFromMatrixColumn(t,0),Lt.crossVectors(this.object.up,Lt)),Lt.multiplyScalar(e),this._panOffset.add(Lt)}_pan(e,t){let i=this.domElement;if(this.object.isPerspectiveCamera){let s=this.object.position;Lt.copy(s).sub(this.target);let r=Lt.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*e*r/i.clientHeight,this.object.matrix),this._panUp(2*t*r/i.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(e*(this.object.right-this.object.left)/this.object.zoom/i.clientWidth,this.object.matrix),this._panUp(t*(this.object.top-this.object.bottom)/this.object.zoom/i.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(e,t){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let i=this.domElement.getBoundingClientRect(),s=e-i.left,r=t-i.top,o=i.width,a=i.height;this._mouse.x=s/o*2-1,this._mouse.y=-(r/a)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(e){return Math.max(this.minDistance,Math.min(this.maxDistance,e))}_handleMouseDownRotate(e){this._rotateStart.set(e.clientX,e.clientY)}_handleMouseDownDolly(e){this._updateZoomParameters(e.clientX,e.clientX),this._dollyStart.set(e.clientX,e.clientY)}_handleMouseDownPan(e){this._panStart.set(e.clientX,e.clientY)}_handleMouseMoveRotate(e){this._rotateEnd.set(e.clientX,e.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(jt*this._rotateDelta.x/t.clientHeight),this._rotateUp(jt*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(e){this._dollyEnd.set(e.clientX,e.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(e){this._panEnd.set(e.clientX,e.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(e){this._updateZoomParameters(e.clientX,e.clientY),e.deltaY<0?this._dollyIn(this._getZoomScale(e.deltaY)):e.deltaY>0&&this._dollyOut(this._getZoomScale(e.deltaY)),this.update()}_handleKeyDown(e){let t=!1;switch(e.code){case this.keys.UP:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(jt*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),t=!0;break;case this.keys.BOTTOM:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(-jt*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),t=!0;break;case this.keys.LEFT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(jt*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),t=!0;break;case this.keys.RIGHT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(-jt*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),t=!0;break}t&&(e.preventDefault(),this.update())}_handleTouchStartRotate(e){if(this._pointers.length===1)this._rotateStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),i=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._rotateStart.set(i,s)}}_handleTouchStartPan(e){if(this._pointers.length===1)this._panStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),i=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._panStart.set(i,s)}}_handleTouchStartDolly(e){let t=this._getSecondPointerPosition(e),i=e.pageX-t.x,s=e.pageY-t.y,r=Math.sqrt(i*i+s*s);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enablePan&&this._handleTouchStartPan(e)}_handleTouchStartDollyRotate(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enableRotate&&this._handleTouchStartRotate(e)}_handleTouchMoveRotate(e){if(this._pointers.length==1)this._rotateEnd.set(e.pageX,e.pageY);else{let i=this._getSecondPointerPosition(e),s=.5*(e.pageX+i.x),r=.5*(e.pageY+i.y);this._rotateEnd.set(s,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(jt*this._rotateDelta.x/t.clientHeight),this._rotateUp(jt*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(e){if(this._pointers.length===1)this._panEnd.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),i=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._panEnd.set(i,s)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(e){let t=this._getSecondPointerPosition(e),i=e.pageX-t.x,s=e.pageY-t.y,r=Math.sqrt(i*i+s*s);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let o=(e.pageX+t.x)*.5,a=(e.pageY+t.y)*.5;this._updateZoomParameters(o,a)}_handleTouchMoveDollyPan(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enablePan&&this._handleTouchMovePan(e)}_handleTouchMoveDollyRotate(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enableRotate&&this._handleTouchMoveRotate(e)}_addPointer(e){this._pointers.push(e.pointerId)}_removePointer(e){delete this._pointerPositions[e.pointerId];for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId){this._pointers.splice(t,1);return}}_isTrackingPointer(e){for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId)return!0;return!1}_trackPointer(e){let t=this._pointerPositions[e.pointerId];t===void 0&&(t=new Ee,this._pointerPositions[e.pointerId]=t),t.set(e.pageX,e.pageY)}_getSecondPointerPosition(e){let t=e.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[t]}_customWheelEvent(e){let t=e.deltaMode,i={clientX:e.clientX,clientY:e.clientY,deltaY:e.deltaY};switch(t){case 1:i.deltaY*=16;break;case 2:i.deltaY*=100;break}return e.ctrlKey&&!this._controlActive&&(i.deltaY*=10),i}};function qy(n){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(n.pointerId),this.domElement.ownerDocument.addEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(n)&&(this._addPointer(n),n.pointerType==="touch"?this._onTouchStart(n):this._onMouseDown(n),this._cursorStyle==="grab"&&(this.domElement.style.cursor="grabbing")))}function Yy(n){this.enabled!==!1&&(n.pointerType==="touch"?this._onTouchMove(n):this._onMouseMove(n))}function Zy(n){switch(this._removePointer(n),this._pointers.length){case 0:this.domElement.releasePointerCapture(n.pointerId),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(Kp),this.state=it.NONE,this._cursorStyle==="grab"&&(this.domElement.style.cursor="grab");break;case 1:let e=this._pointers[0],t=this._pointerPositions[e];this._onTouchStart({pointerId:e,pageX:t.x,pageY:t.y});break}}function Ky(n){let e;switch(n.button){case 0:e=this.mouseButtons.LEFT;break;case 1:e=this.mouseButtons.MIDDLE;break;case 2:e=this.mouseButtons.RIGHT;break;default:e=-1}switch(e){case Si.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(n),this.state=it.DOLLY;break;case Si.ROTATE:if(n.ctrlKey||n.metaKey||n.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(n),this.state=it.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(n),this.state=it.ROTATE}break;case Si.PAN:if(n.ctrlKey||n.metaKey||n.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(n),this.state=it.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(n),this.state=it.PAN}break;default:this.state=it.NONE}this.state!==it.NONE&&this.dispatchEvent(Xh)}function $y(n){switch(this.state){case it.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(n);break;case it.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(n);break;case it.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(n);break}}function jy(n){this.enabled===!1||this.enableZoom===!1||this.state!==it.NONE||(n.preventDefault(),this.dispatchEvent(Xh),this._handleMouseWheel(this._customWheelEvent(n)),this.dispatchEvent(Kp))}function Jy(n){this.enabled!==!1&&this._handleKeyDown(n)}function Qy(n){switch(this._trackPointer(n),this._pointers.length){case 1:switch(this.touches.ONE){case vn.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(n),this.state=it.TOUCH_ROTATE;break;case vn.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(n),this.state=it.TOUCH_PAN;break;default:this.state=it.NONE}break;case 2:switch(this.touches.TWO){case vn.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(n),this.state=it.TOUCH_DOLLY_PAN;break;case vn.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(n),this.state=it.TOUCH_DOLLY_ROTATE;break;default:this.state=it.NONE}break;default:this.state=it.NONE}this.state!==it.NONE&&this.dispatchEvent(Xh)}function eb(n){switch(this._trackPointer(n),this.state){case it.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(n),this.update();break;case it.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(n),this.update();break;case it.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(n),this.update();break;case it.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(n),this.update();break;default:this.state=it.NONE}}function tb(n){this.enabled!==!1&&n.preventDefault()}function ib(n){n.key==="Control"&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function nb(n){n.key==="Control"&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function qh(n,e){if(e===null)return 0;let t=(n-e)/1e3;return Number.isFinite(t)?Math.max(t,0):0}function $p(n,e,t=.1){return Math.min(qh(n,e),t)}function Xn(n){return Number.isFinite(n)?Math.max(n,0):0}function Or(n,e){return Number.isFinite(n)?!Number.isFinite(e)||e<=0?1:Math.min(Math.max(n/e,0),1):n>0?1:0}function jp(n){return n<.5?4*n*n*n:1-Math.pow(-2*n+2,3)/2}var Jp=new P(0,1,0),Qp=.6,sb=1.5,rb=4,ob=new Set(["w","a","s","d","q","e"]),Pl=class{constructor(e,t,i){this.camera=e;this.dom=t;this.hooks=i;this.cruiseEnabled=!0;this.cruiseSpeed=1;this.tourActive=!1;this.framingElevDeg=18;this.tween=null;this.path=null;this.pathPos=new P;this.pathTan=new P;this.pathTan2=new P;this.pathRight=new P;this.pathUp=new P;this.idleMs=0;this.cruiseAnchor=null;this.cruiseT=0;this.orbitAngle=0;this.cruiseDir=1;this.pendingDensityDir=null;this.pressed=new Set;this.shiftHeld=!1;this.tmpOffset=new P;this.tmpSph=new ri;this.tmpDir=new P;this.tmpRight=new P;this.disposeFns=[];this.controls=new Rl(e,t),this.controls.enableDamping=!0,this.controls.dampingFactor=.08,t.tabIndex=0,this.bindPointer(),this.bindKeys()}get target(){return this.controls.target}markInput(){this.idleMs=0,this.cruiseAnchor=null,this.tween=null,this.path=null}get onPath(){return this.path!==null}flyPath(e,t,i={}){let s=[];for(let o of e){if(!Number.isFinite(o.x)||!Number.isFinite(o.y)||!Number.isFinite(o.z))continue;let a=s[s.length-1];a&&a.distanceToSquared(o)<1e-4||s.push(o.clone())}if(s.length<2)return;let r=new er(s,!1,"catmullrom",.5);this.path={elapsedMs:0,durMs:Math.max(1,t),curve:r,lookMode:i.lookMode??"tangent",fixedTarget:(i.target??new P).clone(),lookAhead:i.lookAhead??60,bank:i.bank??0},i.onDone&&(this.path.onDone=i.onDone),this.tween=null,this.cruiseAnchor=null}cancelMotion(){this.path=null,this.tween=null,this.camera.up.set(0,1,0)}bindPointer(){let e=0,t=0,i=!1,s=l=>{this.dom.focus(),this.controls.mouseButtons.LEFT=l.metaKey||l.shiftKey||l.ctrlKey?Si.PAN:Si.ROTATE,e=l.clientX,t=l.clientY,i=!1},r=l=>{i||l.buttons===0||Math.hypot(l.clientX-e,l.clientY-t)>rb&&(i=!0,this.markInput())},o=()=>this.markInput(),a=()=>this.markInput();this.dom.addEventListener("pointerdown",s,{capture:!0}),this.dom.addEventListener("pointermove",r),this.dom.addEventListener("wheel",o,{passive:!0}),this.dom.addEventListener("touchmove",a,{passive:!0}),this.disposeFns.push(()=>{this.dom.removeEventListener("pointerdown",s,{capture:!0}),this.dom.removeEventListener("pointermove",r),this.dom.removeEventListener("wheel",o),this.dom.removeEventListener("touchmove",a)})}bindKeys(){let e=s=>{let r=s.key.toLowerCase();this.shiftHeld=s.shiftKey,ob.has(r)?(this.pressed.add(r),this.markInput(),s.preventDefault(),s.stopPropagation()):r==="f"?(this.hooks.onFlyToSelected(),s.preventDefault()):r==="r"&&(this.hooks.onResetView(),s.preventDefault())},t=s=>{this.shiftHeld=s.shiftKey,this.pressed.delete(s.key.toLowerCase())},i=()=>this.pressed.clear();this.dom.addEventListener("keydown",e),this.dom.addEventListener("keyup",t),this.dom.addEventListener("blur",i),this.disposeFns.push(()=>{this.dom.removeEventListener("keydown",e),this.dom.removeEventListener("keyup",t),this.dom.removeEventListener("blur",i)})}applyFly(e){if(this.pressed.size===0)return!1;let t=this.camera.position.distanceTo(this.controls.target),i=Math.min(Math.max(t*.8,10),600)*(this.shiftHeld?3:1),s=this.camera.getWorldDirection(this.tmpDir);this.tmpRight.crossVectors(s,this.camera.up).normalize();let r=new P;return this.pressed.has("w")&&r.add(s),this.pressed.has("s")&&r.sub(s),this.pressed.has("d")&&r.add(this.tmpRight),this.pressed.has("a")&&r.sub(this.tmpRight),this.pressed.has("e")&&(r.y+=1),this.pressed.has("q")&&(r.y-=1),r.lengthSq()<1e-8?!1:(r.normalize().multiplyScalar(i*e),this.camera.position.add(r),this.controls.target.add(r),this.idleMs=0,!0)}setInitialFraming(e,t){this.camera.position.copy(this.framingPosition(e,t)),this.controls.target.copy(e),this.controls.update()}setFramingElev(e){this.framingElevDeg=e}framingPosition(e,t){let i=this.camera.fov*Math.PI/180,s=Math.max(t,1)/Math.sin(i/2)*sb,r=this.framingElevDeg*Math.PI/180;return new P(Math.cos(r),Math.sin(r),.35).normalize().multiplyScalar(s).add(e)}resetView(e,t,i){this.startTween(this.framingPosition(e,t),e.clone(),1200,i)}beginFocusOrbit(e){this.pendingDensityDir=e,this.cruiseAnchor=null,this.idleMs=Ni.resumeDelayMs+1}flyTo(e,t,i){let s=Math.min(Math.max(t*ji.distancePerRadius,ji.minDistance),ji.maxDistance),r=this.camera.position.clone().sub(e);r.lengthSq()<1e-6&&r.set(0,0,1),this.tmpSph.setFromVector3(r),this.tmpSph.theta+=ji.azimuthOffsetRad,this.tmpSph.radius=s;let o=e.clone().add(new P().setFromSpherical(this.tmpSph)),a=this.camera.position.distanceTo(o),l=Math.min(Math.max(ji.minMs+ji.msPerWorldUnit*a,ji.minMs),ji.maxMs);this.startTween(o,e.clone(),l,i)}startTween(e,t,i,s){this.tween={elapsedMs:0,durMs:i,fromPos:this.camera.position.clone(),toPos:e,fromTarget:this.controls.target.clone(),toTarget:t},s&&(this.tween.onDone=s)}update(e,t,i=t){let s=Xn(t),r=Xn(i),o=s*1e3;if(this.path){let l=this.path;l.elapsedMs+=o;let c=Or(l.elapsedMs,l.durMs),u=jp(c);try{l.curve.getPointAt(u,this.pathPos)}catch{return this.camera.up.set(0,1,0),this.path=null,l.onDone?.(),this.idleMs=0,!1}if(!Number.isFinite(this.pathPos.x)||!Number.isFinite(this.pathPos.y)||!Number.isFinite(this.pathPos.z))return this.camera.up.set(0,1,0),this.path=null,l.onDone?.(),this.idleMs=0,!1;if(this.camera.position.copy(this.pathPos),l.lookMode==="tangent")if(l.curve.getTangentAt(u,this.pathTan),this.controls.target.copy(this.pathPos).addScaledVector(this.pathTan,l.lookAhead),l.bank>0&&c<.999){l.curve.getTangentAt(Math.min(u+.02,1),this.pathTan2),this.pathRight.crossVectors(this.pathTan,Jp).normalize();let d=this.pathTan2.dot(this.pathRight),h=Math.max(Math.min(-d*l.bank*6,Qp),-Qp);this.pathUp.copy(this.pathTan).normalize(),this.camera.up.copy(Jp).applyAxisAngle(this.pathUp,h).normalize()}else this.camera.up.set(0,1,0);else this.controls.target.copy(l.fixedTarget),this.camera.up.set(0,1,0);return this.controls.update(),c>=1&&(this.camera.up.set(0,1,0),this.path=null,l.onDone?.(),this.idleMs=0),!1}if(this.tween){let l=this.tween;l.elapsedMs+=o;let c=Or(l.elapsedMs,l.durMs),u=jp(c);return this.camera.position.lerpVectors(l.fromPos,l.toPos,u),this.controls.target.lerpVectors(l.fromTarget,l.toTarget,u),this.controls.update(),c>=1&&(this.tween=null,l.onDone?.(),this.idleMs=0),!1}let a=this.applyFly(r);if(a||(this.idleMs+=o),!this.pointerHeld&&!this.reading&&!a&&(this.cruiseEnabled||this.tourActive)&&this.idleMs>Ni.resumeDelayMs){let l=Math.min(Math.max((this.idleMs-Ni.resumeDelayMs)/Ni.rampUpMs,0),1);if(!this.cruiseAnchor){if(this.cruiseAnchor=new ri().setFromVector3(this.tmpOffset.copy(this.camera.position).sub(this.controls.target)),this.cruiseT=0,this.orbitAngle=0,this.cruiseDir=1,this.pendingDensityDir&&this.pendingDensityDir.lengthSq()>1e-6){let m=new ri().setFromVector3(this.pendingDensityDir).theta-this.cruiseAnchor.theta;for(;m>Math.PI;)m-=2*Math.PI;for(;m<-Math.PI;)m+=2*Math.PI;this.cruiseDir=m>=0?1:-1}this.pendingDensityDir=null}this.cruiseT+=s*l,this.orbitAngle+=Ni.angularSpeed*this.cruiseSpeed*s*l;let c=this.cruiseT,u=this.cruiseAnchor,d=Ni.elevationDeg*Math.PI/180*Math.sin(2*Math.PI*c/Ni.elevationPeriodS),h=1+Ni.radiusBreath*Math.sin(2*Math.PI*c/Ni.radiusPeriodS);return this.tmpSph.radius=u.radius*h,this.tmpSph.theta=u.theta+this.cruiseDir*this.orbitAngle,this.tmpSph.phi=Math.min(Math.max(u.phi+d,.05),Math.PI-.05),this.camera.position.setFromSpherical(this.tmpSph).add(this.controls.target),this.camera.lookAt(this.controls.target),!0}return this.controls.update(),!1}dispose(){this.tween=null,this.pressed.clear();for(let e of this.disposeFns)e();this.disposeFns=[],this.controls.dispose()}};var ab=4,Ll=class{constructor(e){this.hooks=e;this.running=!1;this.kind="wander";this.speed=1;this.dwellRemainingMs=0;this.beat=0;this.visited=new Set;this.queue=[];this.queueIdx=0;this.tmp=new P}get isRunning(){return this.running}startWander(e){this.hooks.nodeCount()!==0&&(this.kind="wander",this.speed=Math.max(.2,e),this.running=!0,this.visited.clear(),this.beat=0,this.dwellRemainingMs=0,this.hooks.onStateChange?.(!0))}startGuided(e,t){e.length<2||(this.kind="guided",this.speed=Math.max(.2,t),this.running=!0,this.queue=e.slice(),this.queueIdx=0,this.dwellRemainingMs=0,this.hooks.onStateChange?.(!0))}stop(){this.running&&(this.running=!1,this.hooks.clearSelection(),this.hooks.beginIdleOrbit(),this.hooks.onStateChange?.(!1))}abort(){this.running&&(this.running=!1,this.hooks.onStateChange?.(!1))}setSpeed(e){this.speed=Math.max(.2,e)}tick(e){if(!this.running)return;let t=Xn(e)*1e3;if(this.kind==="guided"){this.tickGuided(t);return}this.tickWander(t)}tickWander(e){if(this.hooks.onPath()||(this.dwellRemainingMs=Math.max(this.dwellRemainingMs-e,0),this.dwellRemainingMs>0))return;if(this.beat++,this.beat%ab===0){this.startFlybyLeg();return}let t=this.pickRediscover();t<0||(this.hooks.selectNode(t,!0),this.dwellRemainingMs=Math.max(2600,5e3/this.speed))}tickGuided(e){if(this.dwellRemainingMs=Math.max(this.dwellRemainingMs-e,0),this.dwellRemainingMs>0)return;let t=this.queueIdx<this.queue.length?this.queue[this.queueIdx++]??-1:-1;if(t<0){this.finish();return}this.hooks.selectNode(t,!0),this.dwellRemainingMs=Math.max(2600,5e3/this.speed)}pickRediscover(){let e=this.hooks.nodeCount();if(e===0)return-1;this.visited.size>=e&&this.visited.clear();let t=-1,i=-1,s=Math.min(64,e);for(let r=0;r<s;r++){let o=Math.floor(Math.random()*e);if(this.visited.has(o))continue;let a=(this.hooks.degreeOf(o)+1)*(.5+Math.random());a>i&&(i=a,t=o)}if(t<0)for(let r=0;r<e&&t<0;r++)this.visited.has(r)||(t=r);return t>=0&&this.visited.add(t),t}startFlybyLeg(){let e=this.hooks.graphRadius(),t=[this.randomShell(e*2.2)];for(let i=0;i<3;i++){let s=this.pickRediscover();s<0||(this.hooks.nodePosition(s,this.tmp),t.push(this.tmp.clone().add(this.randomVec(e*.15))))}t.push(this.randomShell(e*2.2)),!(t.length<2)&&this.hooks.flyPath(t,7e3/this.speed,{lookMode:"tangent",lookAhead:e*.3,bank:.6})}finish(){this.running=!1,this.hooks.recenter(),this.hooks.onStateChange?.(!1)}randomShell(e){let t=Math.random()*2-1,i=Math.random()*Math.PI*2,s=Math.sqrt(1-t*t);return new P(s*Math.cos(i)*e,t*e*.5,s*Math.sin(i)*e)}randomVec(e){return new P((Math.random()*2-1)*e,(Math.random()*2-1)*e,(Math.random()*2-1)*e)}};var qn=[{id:"galaxy",name:"\u94F6\u6CB3",nameEn:"Galaxy",starfield:!0,theme:"hubble",frameElevDeg:50,space:{nebula:.35,fieldStars:.25,clusterClouds:.3},bloom:{strength:.35,radius:.35,threshold:.22},physics:{repel:170,linkDistance:55,linkStrength:1.1,centerPull:.05,flatten:.55,coreGravity:.1,spiral:.02},look:{nodeSize:1,linkOpacity:.14,linkCurve:.35,twinkle:.5,sizeBy:"degree"}},{id:"spiral",name:"\u65CB\u81C2",nameEn:"Spiral",starfield:!0,theme:"aurora",frameElevDeg:62,space:{nebula:.4,fieldStars:.35,clusterClouds:.35},bloom:{strength:.5,radius:.45,threshold:.2},physics:{repel:150,linkDistance:62,linkStrength:1.15,centerPull:.06,flatten:.75,coreGravity:.22,spiral:.095},look:{nodeSize:1,linkOpacity:.16,linkCurve:.72,twinkle:.6,sizeBy:"degree"}},{id:"orbits",name:"\u8F68\u9053",nameEn:"Orbits",starfield:!0,theme:"sunset",frameElevDeg:35,space:{nebula:.12,fieldStars:.1,clusterClouds:0},bloom:{strength:.42,radius:.35,threshold:.24},physics:{repel:200,linkDistance:95,linkStrength:.9,centerPull:.09,flatten:.5,coreGravity:.2,spiral:0},look:{nodeSize:1.15,linkOpacity:.11,linkCurve:.75,twinkle:.4,sizeBy:"degree"}},{id:"deepfield",name:"\u6DF1\u7A7A\u573A",nameEn:"Deep Field",starfield:!0,theme:"hubble",frameElevDeg:18,space:{nebula:.55,fieldStars:.65,clusterClouds:.25},bloom:{strength:.28,radius:.4,threshold:.3},physics:{repel:300,linkDistance:110,linkStrength:1.5,centerPull:.02,flatten:0,coreGravity:0,spiral:0},look:{nodeSize:.8,linkOpacity:.08,linkCurve:0,twinkle:.3,sizeBy:"degree"}},{id:"nebula",name:"\u661F\u4E91",nameEn:"Nebula",starfield:!1,theme:"tiktok",frameElevDeg:18,space:{nebula:.8,fieldStars:.45,clusterClouds:.7},bloom:{strength:.6,radius:.32,threshold:.2},physics:{repel:150,linkDistance:70,linkStrength:.9,centerPull:.03,flatten:.15,coreGravity:.03,spiral:0},look:{nodeSize:1.05,linkOpacity:.2,linkCurve:.45,twinkle:.5,sizeBy:"degree"}},{id:"minimal",name:"\u6781\u7B80",nameEn:"Minimal",starfield:!1,theme:"matrix",frameElevDeg:18,space:{nebula:0,fieldStars:0,clusterClouds:0},bloom:{strength:0,radius:.3,threshold:.3},physics:{repel:230,linkDistance:80,linkStrength:1,centerPull:.04,flatten:0,coreGravity:0,spiral:0},look:{nodeSize:.8,linkOpacity:.07,linkCurve:0,twinkle:0,sizeBy:"degree"}},{id:"fireworks",name:"\u70DF\u706B",nameEn:"Fireworks",starfield:!1,theme:"cyber",frameElevDeg:18,space:{nebula:0,fieldStars:0,clusterClouds:0},bloom:{strength:1,radius:.38,threshold:.16},physics:{repel:150,linkDistance:58,linkStrength:1.3,centerPull:.05,flatten:0,coreGravity:0,spiral:0},look:{nodeSize:1.2,linkOpacity:.28,linkCurve:.2,twinkle:1.3,sizeBy:"degree"}},{id:"supernova",name:"\u8D85\u65B0\u661F",nameEn:"Supernova",starfield:!1,theme:"sunset",frameElevDeg:22,space:{nebula:.45,fieldStars:.2,clusterClouds:.4},bloom:{strength:.9,radius:.4,threshold:.18},physics:{repel:260,linkDistance:62,linkStrength:1.1,centerPull:.03,flatten:0,coreGravity:-.08,spiral:0},look:{nodeSize:1.3,linkOpacity:.24,linkCurve:.3,twinkle:1.5,sizeBy:"degree"}}];var Il={"panel.search":"Search","panel.recenter":"Recenter","panel.cruise.on":"Cruise: on","panel.cruise.off":"Cruise: off","panel.genesis":"Genesis","panel.reset":"Reset defaults","panel.selDepth":"Links: {d}","panel.firstRunHint":"Click a note to fly in \xB7 drag to orbit \xB7 scroll to zoom","panel.sec.bloom":"Bloom","panel.sec.physics":"Physics","panel.sec.look":"Appearance & color","panel.sec.space":"Deep-space backdrop","panel.sec.cruise":"Cruise","panel.sec.tour":"Tour","panel.sec.filter":"Filter","panel.sec.tags":"Tags","panel.sec.advanced":"Advanced","filter.all":"Show all","filter.solo":"only","filter.soloTip":"Show only this folder (click again to restore)","filter.rootFolder":"Vault root","filter.byName":"Filter by name","filter.placeholder":"Index  -file:Draft","filter.syntax":'Match path or name. file:name \xB7 path:folder/ \xB7 -term excludes \xB7 "quoted phrase" \xB7 terms are ANDed',"filter.clear":"Clear filter","filter.none":"No notes match this filter","tour.play":"Play","tour.stop":"Stop","slider.tour.speed":"Speed","cmd.tour":"Start / stop tour","search.pickStart":"Guided path \u2014 pick the START note","search.pickEnd":"Guided path \u2014 pick the END note","notice.noPath":"No link path connects those two notes","panel.group.galaxies":"Galaxies","panel.group.effects":"Effects","zone.look":"Appearance","zone.move":"Navigate & motion","preset.label":"Presets","preset.mine":"My presets","preset.save":"Save as preset","preset.sub.galaxy":"Dense core \xB7 faint arms \xB7 starry","preset.sub.spiral":"Clusters coil into arms \xB7 aurora","preset.sub.orbits":"Hubs at core \xB7 neighbors ring \xB7 sunset","preset.sub.deepfield":"Sparse \xB7 dense stars \xB7 deep black","preset.sub.nebula":"Diffuse cloud \xB7 no stars \xB7 neon","preset.sub.minimal":"No bloom \xB7 no stars \xB7 restrained","preset.sub.fireworks":"Bursting bloom \xB7 cyber","preset.sub.supernova":"Explosive \xB7 heavy bloom \xB7 sunset","preset.sub.custom":"Your saved params","sec.setBy":"set by {n}","sec.customized":"customized","sec.preview":"preview: {n}","sec.restore":"\u21BA restore","mine.up":"Move up","mine.down":"Move down","mine.del":"Delete","mine.confirmDel":"Delete?","mine.ok":"Confirm delete","mine.cancel":"Cancel","mine.rename":"Rename","mine.more":"More","mine.name":"Mine {n}","nav.autoOrbit":"Auto-orbit","nav.autoOrbitSub":"Idle camera drifts around the graph","nav.wander":"Wander","nav.wanderSub":"The camera roams your galaxy, drifting past notable and long-unseen notes","nav.connect":"Connect two","nav.connectGo":"Pick two\u2026","nav.connectSub":"Pick a start & end note \u2014 fly the shortest link path between them","nav.replay":"\u21BA Replay intro animation","adv.resetAll":"Reset all","quality.autoSub":"Auto measures your device and keeps the highest quality it can hold at a smooth frame rate \u2014 stepping up or down in real time.","card.links":"Related","card.d1":"1st","card.d2":"2nd","card.depthHint":"lit up on select","help.title":"How to navigate","slider.bloom.strength":"Strength","slider.bloom.radius":"Bloom range","slider.bloom.threshold":"Threshold","slider.phys.repel":"Repulsion","slider.phys.linkDistance":"Link distance","slider.phys.linkStrength":"Link strength","slider.phys.centerPull":"Center pull","slider.phys.flatten":"Flatten","slider.phys.coreGravity":"Core gravity","slider.phys.spiral":"Spiral arms","slider.look.nodeSize":"Node size","slider.look.linkOpacity":"Link opacity","slider.look.linkCurve":"Link curvature","slider.look.twinkle":"Twinkle","slider.space.nebula":"Nebula veil","slider.space.fieldStars":"Drifting stars","slider.space.clusterClouds":"Cluster mist","slider.cruise.speed":"Speed","slider.notch":"Default {v}","value.off":"off","look.theme.placeholder":"Color theme\u2026","look.import":"Import 2D colors","look.shuffle":"Shuffle colors","tag.color.on":"Tag colors: on","tag.color.off":"Tag colors: off","tag.hubs.on":"Tag hubs: on","tag.hubs.off":"Tag hubs: off","tag.hubs.limit":"Tag hub count","tag.reset":"Reset tags","sizeBy.degree":"Size: links","sizeBy.fileSize":"Size: file size","sizeBy.uniform":"Size: uniform","look.starfield.on":"Starfield: on","look.starfield.off":"Starfield: off","preset.deepSpace":"Visual: deep space","preset.adaptive":"Visual: match theme","adv.unresolved.on":"Unresolved: shown","adv.unresolved.off":"Unresolved: hidden","adv.orphan.on":"Orphans: shown","adv.orphan.off":"Orphans: hidden","adv.tag.on":"Tags: shown","adv.tag.off":"Tags: hidden","quality.auto":"Quality: auto","quality.high":"Quality: high","quality.low":"Quality: low","quality.mobile":"Quality: mobile-sim","q.auto":"Auto","q.high":"High","q.low":"Low","q.mobile":"Mobile-sim","hud.settled":"settled","hud.layouting":"layout\u2026","hud.notes":"{n} notes","help.orbit":"Left-drag = orbit \xB7 scroll = zoom","help.pan":"Right-drag / \u2318 or \u21E7 + left-drag = pan","help.ctrlClick":"(macOS treats Ctrl+click as right-click)","help.wasd":"WASD = fly \xB7 Q/E = up/down \xB7 Shift = boost","help.select":"Click a node = select, fly & orbit \xB7 Esc = cancel","help.keys":"F = fly to selection \xB7 R = overview","help.dblclick":"Double-click a slider = reset to default","card.open":"Open note","card.focus":"Focus","card.unresolved":"Unresolved link (note doesn\u2019t exist yet)","card.tag":"Tag","card.tagNotes":"{n} notes","card.root":"Root folder","card.empty":"(empty note)","card.stats":"\u21A9 {in} backlinks \xB7 \u2192 {out} outgoing","search.placeholder":"Search notes, Enter to fly there\u2026","search.unresolved":"unresolved","search.hit":"{path} \xB7 {n} links","cmd.open":"Open Galaxy View","cmd.search":"Search galaxy nodes and fly","notice.openFail":"Failed to open Galaxy View","notice.initTimeout":"Galaxy View init timed out","notice.workerFallback":"Galaxy View: background thread unavailable, using main-thread layout","notice.mobileCap":"Mobile tier: showing the {n} most-linked notes (of {total})","notice.watchdog":"Galaxy View: switched to performance mode (change back under Advanced)","notice.notSettled":"The galaxy is still forming \u2014 try again once it settles","notice.needImport":"Import 2D graph colors first, then you can shuffle","notice.noColorGroups":"No color groups found in the built-in graph (graph.json)","notice.imported":"Imported {n} color groups from the 2D graph","notice.tourStart":"Tour started \u2014 drag or scroll to stop","notice.tourEmpty":"Nothing to tour yet \u2014 the graph is still loading","notice.guidedPick":"Guided tour \u2014 pick a START note, then an END note","notice.tourError":"Tour stopped (error): {msg}","set.language":"Language","set.language.desc":"UI language for Galaxy View (Auto follows Obsidian)","set.language.auto":"Auto","set.language.en":"English","set.language.zh":"\u4E2D\u6587","set.quality":"Rendering quality","set.quality.desc":"Auto starts high and drops if the frame rate can\u2019t keep up","set.preset":"Visual mode","set.preset.desc":"Deep space, or adapt to the active Obsidian theme","set.preset.deepSpace":"Deep space","set.preset.adaptive":"Match theme","set.orphans":"Show orphan notes","set.orphans.desc":"Notes with no links at all","set.unresolved":"Show unresolved links","set.unresolved.desc":"Ghost nodes for links whose note doesn\u2019t exist yet","set.ghostEdges":"Show suggested links (Constellation)","set.ghostEdges.desc":"Dashed edges for pending link suggestions from the Constellation plugin. They turn solid once you accept them there.","set.starfield":"Starfield background","set.starfield.desc":"The deep-space sphere of background stars","set.reset":"Reset all Galaxy View settings","set.reset.desc":"Restore every setting to its default","set.reset.cta":"Reset","set.langChanged":"Language changed \u2014 reopen the Galaxy View for menus to fully update"};var em={"panel.search":"\u641C\u7D22","panel.recenter":"\u56DE\u4E2D\u5FC3","panel.cruise.on":"\u5DE1\u822A\uFF1A\u5F00","panel.cruise.off":"\u5DE1\u822A\uFF1A\u5173","panel.genesis":"\u521B\u4E16\u52A8\u753B","panel.reset":"\u91CD\u7F6E\u9ED8\u8BA4","panel.selDepth":"\u5173\u8054\u6DF1\u5EA6\uFF1A{d}","panel.firstRunHint":"\u70B9\u8282\u70B9\u98DE\u5165 \xB7 \u62D6\u62FD\u73AF\u7ED5 \xB7 \u6EDA\u8F6E\u7F29\u653E","panel.sec.bloom":"\u8F89\u5149","panel.sec.physics":"\u529B\u5B66","panel.sec.look":"\u5916\u89C2\u4E0E\u914D\u8272","panel.sec.space":"\u6DF1\u7A7A\u80CC\u666F","panel.sec.cruise":"\u5DE1\u822A","panel.sec.tour":"\u63A2\u7D22","panel.sec.filter":"\u8FC7\u6EE4","panel.sec.tags":"\u6807\u7B7E","panel.sec.advanced":"\u9AD8\u7EA7","filter.all":"\u5168\u90E8\u663E\u793A","filter.solo":"\u53EA\u770B","filter.soloTip":"\u53EA\u770B\u8FD9\u4E2A\u6587\u4EF6\u5939\uFF08\u518D\u70B9\u8FD8\u539F\uFF09","filter.rootFolder":"\u5E93\u6839\u76EE\u5F55","filter.byName":"\u6309\u540D\u5B57\u8FC7\u6EE4","filter.placeholder":"Index  -file:\u8349\u7A3F","filter.syntax":'\u5339\u914D\u8DEF\u5F84\u6216\u6587\u4EF6\u540D\u3002file:\u6587\u4EF6\u540D \xB7 path:\u6587\u4EF6\u5939/ \xB7 -\u8BCD \u6392\u9664 \xB7 "\u5E26\u7A7A\u683C\u7684\u77ED\u8BED" \xB7 \u591A\u8BCD\u4E4B\u95F4\u662F AND',"filter.clear":"\u6E05\u7A7A\u8FC7\u6EE4","filter.none":"\u6CA1\u6709\u7B14\u8BB0\u5339\u914D\u8FD9\u4E2A\u8FC7\u6EE4","tour.play":"\u5F00\u59CB","tour.stop":"\u505C\u6B62","slider.tour.speed":"\u901F\u5EA6","cmd.tour":"\u5F00\u59CB / \u505C\u6B62\u5DE1\u6E38","search.pickStart":"\u5F15\u5BFC\u8DEF\u5F84\u2014\u2014\u9009\u62E9\u8D77\u70B9\u7B14\u8BB0","search.pickEnd":"\u5F15\u5BFC\u8DEF\u5F84\u2014\u2014\u9009\u62E9\u7EC8\u70B9\u7B14\u8BB0","notice.noPath":"\u8FD9\u4E24\u7BC7\u7B14\u8BB0\u4E4B\u95F4\u6CA1\u6709\u94FE\u63A5\u8DEF\u5F84\u76F8\u8FDE","panel.group.galaxies":"\u661F\u7CFB","panel.group.effects":"\u7279\u6548","zone.look":"\u5916\u89C2","zone.move":"\u5BFC\u822A\u4E0E\u52A8\u6548","preset.label":"\u9884\u8BBE","preset.mine":"\u6211\u7684\u9884\u8BBE","preset.save":"\u5B58\u4E3A\u6211\u7684\u9884\u8BBE","preset.sub.galaxy":"\u81F4\u5BC6\u6838 \xB7 \u9690\u7EA6\u65CB\u81C2 \xB7 \u661F\u6D77","preset.sub.spiral":"\u793E\u7FA4\u5377\u6210\u87BA\u65CB \xB7 \u6781\u5149","preset.sub.orbits":"\u67A2\u7EBD\u4E3A\u6838 \xB7 \u90BB\u5C45\u6210\u73AF \xB7 \u843D\u65E5","preset.sub.deepfield":"\u7A00\u758F\u8FDC\u666F \xB7 \u7E41\u661F\u6DF1\u9ED1","preset.sub.nebula":"\u5F25\u6563\u5149\u4E91 \xB7 \u65E0\u80CC\u666F \xB7 \u9713\u8679","preset.sub.minimal":"\u65E0\u8F89\u5149 \xB7 \u65E0\u80CC\u666F \xB7 \u514B\u5236","preset.sub.fireworks":"\u9AD8\u8F89\u5149\u8FF8\u53D1 \xB7 \u8D5B\u535A","preset.sub.supernova":"\u5411\u5916\u7206\u53D1 \xB7 \u91CD\u8F89\u5149 \xB7 \u843D\u65E5","preset.sub.custom":"\u4F60\u4FDD\u5B58\u7684\u53C2\u6570","sec.setBy":"\u7531\u300E{n}\u300F\u8BBE\u5B9A","sec.customized":"\u5DF2\u81EA\u5B9A\u4E49","sec.preview":"\u9884\u89C8\uFF1A{n}","sec.restore":"\u21BA \u8FD8\u539F","mine.up":"\u4E0A\u79FB","mine.down":"\u4E0B\u79FB","mine.del":"\u5220\u9664","mine.confirmDel":"\u5220\u9664\uFF1F","mine.ok":"\u786E\u8BA4\u5220\u9664","mine.cancel":"\u53D6\u6D88","mine.rename":"\u91CD\u547D\u540D","mine.more":"\u66F4\u591A","mine.name":"\u6211\u7684 {n}","nav.autoOrbit":"\u81EA\u52A8\u73AF\u7ED5","nav.autoOrbitSub":"\u95F2\u7F6E\u65F6\u76F8\u673A\u7ED5\u56FE\u7F13\u6162\u6F02\u79FB","nav.wander":"\u6F2B\u6E38","nav.wanderSub":"\u955C\u5934\u81EA\u52A8\u6F2B\u6E38\u4F60\u7684\u661F\u7CFB\uFF0C\u63A0\u8FC7\u91CD\u8981\u4E0E\u4E45\u672A\u91CD\u6E29\u7684\u7B14\u8BB0","nav.connect":"\u8FDE\u63A5\u4E24\u7BC7","nav.connectGo":"\u9009\u4E24\u7BC7\u2026","nav.connectSub":"\u9009\u8D77\u70B9\u4E0E\u7EC8\u70B9\uFF0C\u6CBF\u6700\u77ED\u94FE\u63A5\u8DEF\u5F84\u98DE\u4E00\u904D","nav.replay":"\u21BA \u91CD\u64AD\u5F00\u573A\u52A8\u753B","adv.resetAll":"\u5168\u90E8\u91CD\u7F6E","quality.autoSub":"\u81EA\u52A8\uFF1D\u6309\u8BBE\u5907\u5B9E\u65F6\u8C03\u5EA6\uFF1A\u5728\u6D41\u7545\u524D\u63D0\u4E0B\u5C3D\u91CF\u7ED9\u6700\u9AD8\u753B\u8D28\uFF0C\u6491\u4E0D\u4F4F\u624D\u964D\u3001\u6709\u4F59\u91CF\u518D\u5347\u3002","card.links":"\u5173\u8054","card.d1":"\u4E00\u5EA6","card.d2":"\u4E8C\u5EA6","card.depthHint":"\u9009\u4E2D\u5373\u70B9\u4EAE","help.title":"\u5982\u4F55\u5BFC\u822A","slider.bloom.strength":"\u5F3A\u5EA6","slider.bloom.radius":"\u8F89\u5149\u8303\u56F4","slider.bloom.threshold":"\u9608\u503C","slider.phys.repel":"\u65A5\u529B","slider.phys.linkDistance":"\u94FE\u63A5\u8DDD\u79BB","slider.phys.linkStrength":"\u94FE\u63A5\u5F3A\u5EA6","slider.phys.centerPull":"\u5411\u5FC3\u529B","slider.phys.flatten":"\u6241\u5E73\u5EA6","slider.phys.coreGravity":"\u6838\u5FC3\u5F15\u529B","slider.phys.spiral":"\u65CB\u81C2","slider.look.nodeSize":"\u8282\u70B9\u5927\u5C0F","slider.look.linkOpacity":"\u94FE\u63A5\u900F\u660E\u5EA6","slider.look.linkCurve":"\u8FDE\u7EBF\u5F2F\u66F2","slider.look.twinkle":"\u661F\u661F\u7728\u773C","slider.space.nebula":"\u661F\u4E91\u5929\u5E55","slider.space.fieldStars":"\u7A7A\u95F4\u6D6E\u661F","slider.space.clusterClouds":"\u96C6\u7FA4\u4E91\u96FE","slider.cruise.speed":"\u901F\u5EA6","slider.notch":"\u9ED8\u8BA4 {v}","value.off":"\u5173","look.theme.placeholder":"\u914D\u8272\u4E3B\u9898\u2026","look.import":"\u5BFC\u5165\u4E8C\u7EF4\u914D\u8272","look.shuffle":"\u914D\u8272\u6D17\u724C","tag.color.on":"\u6807\u7B7E\u7740\u8272\uFF1A\u5F00","tag.color.off":"\u6807\u7B7E\u7740\u8272\uFF1A\u5173","tag.hubs.on":"\u6807\u7B7E\u67A2\u7EBD\uFF1A\u5F00","tag.hubs.off":"\u6807\u7B7E\u67A2\u7EBD\uFF1A\u5173","tag.hubs.limit":"\u6807\u7B7E\u67A2\u7EBD\u6570\u91CF","tag.reset":"\u91CD\u7F6E\u6807\u7B7E","sizeBy.degree":"\u5927\u5C0F\uFF1A\u94FE\u63A5\u6570","sizeBy.fileSize":"\u5927\u5C0F\uFF1A\u6587\u6863\u91CF","sizeBy.uniform":"\u5927\u5C0F\uFF1A\u4E00\u81F4","look.starfield.on":"\u661F\u7A7A\u80CC\u666F\uFF1A\u5F00","look.starfield.off":"\u661F\u7A7A\u80CC\u666F\uFF1A\u5173","preset.deepSpace":"\u89C6\u89C9\uFF1A\u6DF1\u7A7A","preset.adaptive":"\u89C6\u89C9\uFF1A\u968F\u4E3B\u9898","adv.unresolved.on":"\u672A\u89E3\u6790\uFF1A\u663E\u793A","adv.unresolved.off":"\u672A\u89E3\u6790\uFF1A\u9690\u85CF","adv.orphan.on":"\u5B64\u513F\uFF1A\u663E\u793A","adv.orphan.off":"\u5B64\u513F\uFF1A\u9690\u85CF","adv.tag.on":"\u6807\u7B7E\uFF1A\u663E\u793A","adv.tag.off":"\u6807\u7B7E\uFF1A\u9690\u85CF","quality.auto":"\u753B\u8D28\uFF1A\u81EA\u52A8","quality.high":"\u753B\u8D28\uFF1A\u9AD8","quality.low":"\u753B\u8D28\uFF1A\u4F4E","quality.mobile":"\u753B\u8D28\uFF1A\u79FB\u52A8\u6A21\u62DF","q.auto":"\u81EA\u52A8","q.high":"\u9AD8","q.low":"\u4F4E","q.mobile":"\u79FB\u52A8\u6A21\u62DF","hud.settled":"\u5DF2\u6C89\u964D","hud.layouting":"\u5E03\u5C40\u4E2D","hud.notes":"{n} \u7B14\u8BB0","help.orbit":"\u5DE6\u952E\u62D6 = \u73AF\u7ED5 \xB7 \u6EDA\u8F6E = \u7F29\u653E","help.pan":"\u53F3\u952E\u62D6 / \u2318\u6216\u21E7+\u5DE6\u952E\u62D6 = \u5E73\u79FB","help.ctrlClick":"\uFF08macOS \u7684 Ctrl+\u70B9\u51FB\u88AB\u7CFB\u7EDF\u5F53\u53F3\u952E\uFF09","help.wasd":"WASD = \u5E73\u98DE \xB7 Q/E = \u5347\u964D \xB7 Shift = \u52A0\u901F","help.select":"\u70B9\u51FB\u8282\u70B9 = \u9009\u4E2D\u98DE\u884C\u5E76\u73AF\u7ED5 \xB7 ESC = \u53D6\u6D88","help.keys":"F = \u98DE\u5411\u9009\u4E2D \xB7 R = \u56DE\u603B\u89C8","help.dblclick":"\u53CC\u51FB\u6ED1\u6746 = \u56DE\u9ED8\u8BA4\u503C","card.open":"\u6253\u5F00\u7B14\u8BB0","card.focus":"\u805A\u7126","card.unresolved":"\u672A\u89E3\u6790\u94FE\u63A5\uFF08\u7B14\u8BB0\u5C1A\u4E0D\u5B58\u5728\uFF09","card.tag":"\u6807\u7B7E","card.tagNotes":"{n} \u7BC7\u7B14\u8BB0","card.root":"\u6839\u76EE\u5F55","card.empty":"\uFF08\u7A7A\u7B14\u8BB0\uFF09","card.stats":"\u21A9 {in} \u53CD\u94FE \xB7 \u2192 {out} \u51FA\u94FE","search.placeholder":"\u641C\u7D22\u7B14\u8BB0\uFF0C\u56DE\u8F66\u98DE\u8FC7\u53BB\u2026","search.unresolved":"\u672A\u89E3\u6790","search.hit":"{path} \xB7 {n} \u94FE\u63A5","cmd.open":"\u6253\u5F00\u661F\u7CFB\u89C6\u56FE","cmd.search":"\u641C\u7D22\u661F\u7CFB\u8282\u70B9\u5E76\u98DE\u884C","notice.openFail":"\u661F\u7CFB\u89C6\u56FE\u6253\u5F00\u5931\u8D25","notice.initTimeout":"\u661F\u7CFB\u89C6\u56FE\u521D\u59CB\u5316\u8D85\u65F6","notice.workerFallback":"\u661F\u7CFB\u89C6\u56FE\uFF1A\u540E\u53F0\u7EBF\u7A0B\u4E0D\u53EF\u7528\uFF0C\u5DF2\u56DE\u9000\u4E3B\u7EBF\u7A0B\u5E03\u5C40","notice.mobileCap":"\u79FB\u52A8\u6863\uFF1A\u5DF2\u663E\u793A\u94FE\u63A5\u6700\u591A\u7684\u524D {n} \u4E2A\u8282\u70B9\uFF08\u5171 {total}\uFF09","notice.watchdog":"\u661F\u7CFB\u89C6\u56FE\uFF1A\u5DF2\u81EA\u52A8\u5207\u6362\u5230\u6027\u80FD\u6A21\u5F0F\uFF08\u53EF\u5728\u9762\u677F\u300C\u9AD8\u7EA7\u300D\u6539\u56DE\uFF09","notice.notSettled":"\u661F\u7CFB\u8FD8\u5728\u6210\u5F62\u4E2D\uFF0C\u6C89\u964D\u540E\u518D\u8BD5","notice.needImport":"\u5148\u5BFC\u5165\u4E8C\u7EF4\u56FE\u8C31\u914D\u8272\uFF0C\u624D\u80FD\u6D17\u724C","notice.noColorGroups":"\u672A\u627E\u5230\u81EA\u5E26\u56FE\u8C31\u7684\u989C\u8272\u5206\u7EC4\uFF08graph.json\uFF09","notice.imported":"\u5DF2\u5BFC\u5165 {n} \u7EC4 2D \u56FE\u8C31\u914D\u8272","notice.tourStart":"\u5DE1\u6E38\u5F00\u59CB\u2014\u2014\u62D6\u62FD\u6216\u6EDA\u8F6E\u5373\u53EF\u505C\u6B62","notice.tourEmpty":"\u6682\u65F6\u65E0\u6CD5\u5DE1\u6E38\u2014\u2014\u661F\u56FE\u8FD8\u5728\u52A0\u8F7D","notice.guidedPick":"\u5F15\u5BFC\u5DE1\u6E38\u2014\u2014\u8BF7\u5148\u9009\u8D77\u70B9\u7B14\u8BB0\uFF0C\u518D\u9009\u7EC8\u70B9\u7B14\u8BB0","notice.tourError":"\u5DE1\u6E38\u5DF2\u505C\u6B62\uFF08\u5F02\u5E38\uFF09\uFF1A{msg}","set.language":"\u8BED\u8A00","set.language.desc":"Galaxy View \u7684\u754C\u9762\u8BED\u8A00\uFF08\u81EA\u52A8=\u8DDF\u968F Obsidian\uFF09","set.language.auto":"\u81EA\u52A8","set.language.en":"English","set.language.zh":"\u4E2D\u6587","set.quality":"\u6E32\u67D3\u753B\u8D28","set.quality.desc":"\u81EA\u52A8=\u9AD8\u8D77\u6B65\uFF0C\u5E27\u7387\u8DDF\u4E0D\u4E0A\u65F6\u81EA\u52A8\u964D\u6863","set.preset":"\u89C6\u89C9\u6A21\u5F0F","set.preset.desc":"\u6DF1\u7A7A\uFF0C\u6216\u968F Obsidian \u5F53\u524D\u4E3B\u9898","set.preset.deepSpace":"\u6DF1\u7A7A","set.preset.adaptive":"\u968F\u4E3B\u9898","set.orphans":"\u663E\u793A\u5B64\u513F\u7B14\u8BB0","set.orphans.desc":"\u5B8C\u5168\u6CA1\u6709\u94FE\u63A5\u7684\u7B14\u8BB0","set.unresolved":"\u663E\u793A\u672A\u89E3\u6790\u94FE\u63A5","set.unresolved.desc":"\u4E3A\u5C1A\u4E0D\u5B58\u5728\u7684\u94FE\u63A5\u76EE\u6807\u751F\u6210\u5E7D\u7075\u8282\u70B9","set.ghostEdges":"\u663E\u793A\u5EFA\u8BAE\u94FE\u63A5\uFF08Constellation\uFF09","set.ghostEdges.desc":"\u628A Constellation \u63D2\u4EF6\u7684\u5F85\u786E\u8BA4\u94FE\u63A5\u5EFA\u8BAE\u663E\u793A\u4E3A\u865A\u7EBF\u8FB9\uFF1B\u5728\u90A3\u8FB9\u63A5\u53D7\u540E\u81EA\u52A8\u53D8\u4E3A\u5B9E\u7EBF\u3002","set.starfield":"\u661F\u7A7A\u80CC\u666F","set.starfield.desc":"\u6DF1\u7A7A\u7684\u80CC\u666F\u6052\u661F\u7403\u58F3","set.reset":"\u91CD\u7F6E\u5168\u90E8 Galaxy View \u8BBE\u7F6E","set.reset.desc":"\u628A\u6BCF\u4E00\u9879\u8BBE\u7F6E\u6062\u590D\u9ED8\u8BA4","set.reset.cta":"\u91CD\u7F6E","set.langChanged":"\u8BED\u8A00\u5DF2\u5207\u6362\u2014\u2014\u91CD\u65B0\u6253\u5F00\u661F\u7CFB\u89C6\u56FE\uFF0C\u547D\u4EE4\u7B49\u83DC\u5355\u624D\u4F1A\u5B8C\u5168\u66F4\u65B0"};var tm={"panel.search":"Suchen","panel.recenter":"Zentrieren","panel.cruise.on":"Cruise: an","panel.cruise.off":"Cruise: aus","panel.genesis":"Entstehung","panel.reset":"Standard zur\xFCcksetzen","panel.selDepth":"Links: {d}","panel.firstRunHint":"Notiz anklicken zum Hinfliegen \xB7 ziehen zum Umkreisen \xB7 scrollen zum Zoomen","panel.sec.bloom":"Bloom","panel.sec.physics":"Physik","panel.sec.look":"Aussehen & Farbe","panel.sec.space":"Weltraum-Hintergrund","panel.sec.cruise":"Cruise","panel.sec.tour":"Tour","panel.sec.filter":"Filter","panel.sec.tags":"Tags","panel.sec.advanced":"Erweitert","filter.all":"Alle anzeigen","filter.solo":"nur","filter.soloTip":"Nur diesen Ordner anzeigen (nochmal klicken zum Zur\xFCcksetzen)","filter.rootFolder":"Tresor-Wurzel","filter.byName":"Nach Namen filtern","filter.placeholder":"Index  -file:Entwurf","filter.syntax":'Pfad oder Name abgleichen. file:Name \xB7 path:Ordner/ \xB7 -Begriff schlie\xDFt aus \xB7 "Ausdruck in Anf\xFChrungszeichen" \xB7 Begriffe werden UND-verkn\xFCpft',"filter.clear":"Filter l\xF6schen","filter.none":"Keine Notizen entsprechen diesem Filter","tour.play":"Abspielen","tour.stop":"Stopp","slider.tour.speed":"Tempo","cmd.tour":"Tour starten / stoppen","search.pickStart":"Gef\xFChrter Pfad \u2014 Startnotiz w\xE4hlen","search.pickEnd":"Gef\xFChrter Pfad \u2014 Zielnotiz w\xE4hlen","notice.noPath":"Kein Linkpfad verbindet diese beiden Notizen","panel.group.galaxies":"Galaxien","panel.group.effects":"Effekte","zone.look":"Aussehen","zone.move":"Navigation & Bewegung","preset.label":"Voreinstellungen","preset.mine":"Meine Voreinstellungen","preset.save":"Als Voreinstellung speichern","preset.sub.galaxy":"Dichter Kern \xB7 zarte Arme \xB7 sternenklar","preset.sub.spiral":"Cluster winden sich zu Armen \xB7 Aurora","preset.sub.orbits":"Knoten im Kern \xB7 Nachbarn im Ring \xB7 Sonnenuntergang","preset.sub.deepfield":"Sp\xE4rlich \xB7 dichte Sterne \xB7 tiefschwarz","preset.sub.nebula":"Diffuse Wolke \xB7 keine Sterne \xB7 Neon","preset.sub.minimal":"Kein Bloom \xB7 keine Sterne \xB7 zur\xFCckhaltend","preset.sub.fireworks":"Berstender Bloom \xB7 Cyber","preset.sub.supernova":"Explosiv \xB7 starker Bloom \xB7 Sonnenuntergang","preset.sub.custom":"Deine gespeicherten Werte","sec.setBy":"gesetzt von {n}","sec.customized":"angepasst","sec.preview":"Vorschau: {n}","sec.restore":"\u21BA wiederherstellen","mine.up":"Nach oben","mine.down":"Nach unten","mine.del":"L\xF6schen","mine.confirmDel":"L\xF6schen?","mine.ok":"L\xF6schen best\xE4tigen","mine.cancel":"Abbrechen","mine.rename":"Umbenennen","mine.more":"Mehr","mine.name":"Meine {n}","nav.autoOrbit":"Auto-Orbit","nav.autoOrbitSub":"Im Leerlauf treibt die Kamera um den Graphen","nav.wander":"Umherstreifen","nav.wanderSub":"Die Kamera streift durch deine Galaxie, vorbei an markanten und lange nicht gesehenen Notizen","nav.connect":"Zwei verbinden","nav.connectGo":"Zwei w\xE4hlen\u2026","nav.connectSub":"Start- & Zielnotiz w\xE4hlen \u2014 den k\xFCrzesten Linkpfad dazwischen abfliegen","nav.replay":"\u21BA Intro-Animation erneut abspielen","adv.resetAll":"Alles zur\xFCcksetzen","quality.autoSub":"Auto misst dein Ger\xE4t und h\xE4lt die h\xF6chste Qualit\xE4t bei fl\xFCssiger Bildrate \u2014 stuft in Echtzeit hoch oder runter.","card.links":"Verwandt","card.d1":"1.","card.d2":"2.","card.depthHint":"bei Auswahl erhellt","help.title":"Navigation","slider.bloom.strength":"St\xE4rke","slider.bloom.radius":"Bloom-Bereich","slider.bloom.threshold":"Schwelle","slider.phys.repel":"Absto\xDFung","slider.phys.linkDistance":"Link-Distanz","slider.phys.linkStrength":"Link-St\xE4rke","slider.phys.centerPull":"Zentrumszug","slider.phys.flatten":"Abflachen","slider.phys.coreGravity":"Kern-Gravitation","slider.phys.spiral":"Spiralarme","slider.look.nodeSize":"Knotengr\xF6\xDFe","slider.look.linkOpacity":"Link-Deckkraft","slider.look.linkCurve":"Linienkr\xFCmmung","slider.look.twinkle":"Funkeln","slider.space.nebula":"Nebelschleier","slider.space.fieldStars":"Treibende Sterne","slider.space.clusterClouds":"Sternhaufen-Dunst","slider.cruise.speed":"Tempo","slider.notch":"Standard {v}","value.off":"aus","look.theme.placeholder":"Farbschema\u2026","look.import":"2D-Farben importieren","look.shuffle":"Farben mischen","tag.color.on":"Tag-Farben: an","tag.color.off":"Tag-Farben: aus","tag.hubs.on":"Tag-Knoten: an","tag.hubs.off":"Tag-Knoten: aus","tag.hubs.limit":"Anzahl Tag-Knoten","tag.reset":"Tags zur\xFCcksetzen","sizeBy.degree":"Gr\xF6\xDFe: Links","sizeBy.fileSize":"Gr\xF6\xDFe: Dateigr\xF6\xDFe","sizeBy.uniform":"Gr\xF6\xDFe: einheitlich","look.starfield.on":"Sternenfeld: an","look.starfield.off":"Sternenfeld: aus","preset.deepSpace":"Optik: Weltraum","preset.adaptive":"Optik: Theme folgen","adv.unresolved.on":"Nicht aufgel\xF6st: sichtbar","adv.unresolved.off":"Nicht aufgel\xF6st: verborgen","adv.orphan.on":"Waisen: sichtbar","adv.orphan.off":"Waisen: verborgen","adv.tag.on":"Tags: sichtbar","adv.tag.off":"Tags: verborgen","quality.auto":"Qualit\xE4t: auto","quality.high":"Qualit\xE4t: hoch","quality.low":"Qualit\xE4t: niedrig","quality.mobile":"Qualit\xE4t: Mobil-Sim","q.auto":"Auto","q.high":"Hoch","q.low":"Niedrig","q.mobile":"Mobil-Sim","hud.settled":"stabil","hud.layouting":"Layout\u2026","hud.notes":"{n} Notizen","help.orbit":"Linksziehen = umkreisen \xB7 scrollen = zoomen","help.pan":"Rechtsziehen / \u2318 oder \u21E7 + Linksziehen = verschieben","help.ctrlClick":"(macOS wertet Ctrl+Klick als Rechtsklick)","help.wasd":"WASD = fliegen \xB7 Q/E = hoch/runter \xB7 Shift = Boost","help.select":"Knoten anklicken = ausw\xE4hlen, hinfliegen & umkreisen \xB7 Esc = abbrechen","help.keys":"F = zur Auswahl fliegen \xB7 R = \xDCbersicht","help.dblclick":"Doppelklick auf Regler = auf Standard zur\xFCcksetzen","card.open":"Notiz \xF6ffnen","card.focus":"Fokus","card.unresolved":"Nicht aufgel\xF6ster Link (Notiz existiert noch nicht)","card.tag":"Tag","card.tagNotes":"{n} Notizen","card.root":"Stammordner","card.empty":"(leere Notiz)","card.stats":"\u21A9 {in} Backlinks \xB7 \u2192 {out} ausgehend","search.placeholder":"Notizen suchen, Enter zum Hinfliegen\u2026","search.unresolved":"nicht aufgel\xF6st","search.hit":"{path} \xB7 {n} Links","cmd.open":"Galaxy View \xF6ffnen","cmd.search":"Galaxie-Knoten suchen und hinfliegen","notice.openFail":"Galaxy View konnte nicht ge\xF6ffnet werden","notice.initTimeout":"Zeit\xFCberschreitung bei der Galaxy-View-Initialisierung","notice.workerFallback":"Galaxy View: Hintergrund-Thread nicht verf\xFCgbar, Layout l\xE4uft im Haupt-Thread","notice.mobileCap":"Mobil-Stufe: es werden die {n} meistverlinkten Notizen angezeigt (von {total})","notice.watchdog":"Galaxy View: in den Leistungsmodus gewechselt (unter \u201EErweitert\u201C zur\xFCckstellbar)","notice.notSettled":"Die Galaxie formt sich noch \u2014 probiere es erneut, wenn sie stabil ist","notice.needImport":"Zuerst 2D-Graph-Farben importieren, dann kannst du mischen","notice.noColorGroups":"Keine Farbgruppen im mitgelieferten Graphen gefunden (graph.json)","notice.imported":"{n} Farbgruppen aus dem 2D-Graphen importiert","notice.tourStart":"Tour gestartet \u2014 ziehen oder scrollen zum Stoppen","notice.tourEmpty":"Noch nichts zum Touren \u2014 der Graph l\xE4dt noch","notice.guidedPick":"Gef\xFChrte Tour \u2014 erst eine Startnotiz w\xE4hlen, dann eine Zielnotiz","notice.tourError":"Tour gestoppt (Fehler): {msg}","set.language":"Sprache","set.language.desc":"UI-Sprache f\xFCr Galaxy View (Auto folgt Obsidian)","set.language.auto":"Auto","set.language.en":"English","set.language.zh":"\u4E2D\u6587","set.quality":"Renderqualit\xE4t","set.quality.desc":"Auto startet hoch und senkt ab, wenn die Bildrate nicht mith\xE4lt","set.preset":"Visueller Modus","set.preset.desc":"Weltraum oder an das aktive Obsidian-Theme anpassen","set.preset.deepSpace":"Weltraum","set.preset.adaptive":"Theme folgen","set.orphans":"Waisen-Notizen anzeigen","set.orphans.desc":"Notizen ganz ohne Links","set.unresolved":"Nicht aufgel\xF6ste Links anzeigen","set.unresolved.desc":"Geisterknoten f\xFCr Links, deren Notiz noch nicht existiert","set.ghostEdges":"Vorgeschlagene Links anzeigen (Constellation)","set.ghostEdges.desc":"Gestrichelte Kanten f\xFCr ausstehende Linkvorschl\xE4ge des Constellation-Plugins. Nach Annahme werden sie durchgezogen.","set.starfield":"Sternenfeld-Hintergrund","set.starfield.desc":"Die Weltraumkugel aus Hintergrundsternen","set.reset":"Alle Galaxy-View-Einstellungen zur\xFCcksetzen","set.reset.desc":"Jede Einstellung auf ihren Standard zur\xFCcksetzen","set.reset.cta":"Zur\xFCcksetzen","set.langChanged":"Sprache ge\xE4ndert \u2014 Galaxy View neu \xF6ffnen, damit sich die Men\xFCs vollst\xE4ndig aktualisieren"};var im={"panel.search":"Cerca","panel.recenter":"Ricentra","panel.cruise.on":"Crociera: s\xEC","panel.cruise.off":"Crociera: no","panel.genesis":"Genesi","panel.reset":"Ripristina predefiniti","panel.selDepth":"Collegamenti: {d}","panel.firstRunHint":"Clicca una nota per volarci \xB7 trascina per orbitare \xB7 scorri per zoomare","panel.sec.bloom":"Bagliore","panel.sec.physics":"Fisica","panel.sec.look":"Aspetto e colore","panel.sec.space":"Sfondo spazio profondo","panel.sec.cruise":"Crociera","panel.sec.tour":"Tour","panel.sec.filter":"Filtro","panel.sec.tags":"Tag","panel.sec.advanced":"Avanzate","filter.all":"Mostra tutto","filter.solo":"solo","filter.soloTip":"Mostra solo questa cartella (clicca di nuovo per ripristinare)","filter.rootFolder":"Radice del vault","filter.byName":"Filtra per nome","filter.placeholder":"Index  -file:Bozza","filter.syntax":'Cerca nel percorso o nel nome. file:nome \xB7 path:cartella/ \xB7 -termine esclude \xB7 "frase tra virgolette" \xB7 i termini sono in AND',"filter.clear":"Cancella filtro","filter.none":"Nessuna nota corrisponde a questo filtro","tour.play":"Avvia","tour.stop":"Ferma","slider.tour.speed":"Velocit\xE0","cmd.tour":"Avvia / ferma il tour","search.pickStart":"Percorso guidato \u2014 scegli la nota di PARTENZA","search.pickEnd":"Percorso guidato \u2014 scegli la nota di ARRIVO","notice.noPath":"Nessun percorso di collegamento unisce quelle due note","panel.group.galaxies":"Galassie","panel.group.effects":"Effetti","zone.look":"Aspetto","zone.move":"Navigazione e movimento","preset.label":"Preimpostazioni","preset.mine":"Le mie preimpostazioni","preset.save":"Salva come preimpostazione","preset.sub.galaxy":"Nucleo denso \xB7 bracci tenui \xB7 stellato","preset.sub.spiral":"I cluster si avvolgono in bracci \xB7 aurora","preset.sub.orbits":"Hub al centro \xB7 vicini in anello \xB7 tramonto","preset.sub.deepfield":"Rado \xB7 stelle dense \xB7 nero profondo","preset.sub.nebula":"Nube diffusa \xB7 niente stelle \xB7 neon","preset.sub.minimal":"Nessun bagliore \xB7 niente stelle \xB7 sobrio","preset.sub.fireworks":"Bagliore esplosivo \xB7 cyber","preset.sub.supernova":"Esplosivo \xB7 bagliore intenso \xB7 tramonto","preset.sub.custom":"I tuoi parametri salvati","sec.setBy":"impostato da {n}","sec.customized":"personalizzato","sec.preview":"anteprima: {n}","sec.restore":"\u21BA ripristina","mine.up":"Sposta su","mine.down":"Sposta gi\xF9","mine.del":"Elimina","mine.confirmDel":"Eliminare?","mine.ok":"Conferma eliminazione","mine.cancel":"Annulla","mine.rename":"Rinomina","mine.more":"Altro","mine.name":"Mia {n}","nav.autoOrbit":"Orbita automatica","nav.autoOrbitSub":"A riposo la camera fluttua attorno al grafo","nav.wander":"Vagabonda","nav.wanderSub":"La camera esplora la tua galassia, passando accanto a note notevoli e trascurate da tempo","nav.connect":"Collega due","nav.connectGo":"Scegline due\u2026","nav.connectSub":"Scegli una nota di partenza e una di arrivo \u2014 vola sul percorso di collegamento pi\xF9 breve tra loro","nav.replay":"\u21BA Riproduci l\u2019intro","adv.resetAll":"Ripristina tutto","quality.autoSub":"Auto misura il tuo dispositivo e mantiene la qualit\xE0 pi\xF9 alta sostenibile a un frame rate fluido \u2014 salendo o scendendo in tempo reale.","card.links":"Correlate","card.d1":"1\xBA","card.d2":"2\xBA","card.depthHint":"illuminate alla selezione","help.title":"Come navigare","slider.bloom.strength":"Intensit\xE0","slider.bloom.radius":"Raggio bagliore","slider.bloom.threshold":"Soglia","slider.phys.repel":"Repulsione","slider.phys.linkDistance":"Distanza link","slider.phys.linkStrength":"Forza link","slider.phys.centerPull":"Attrazione centrale","slider.phys.flatten":"Appiattimento","slider.phys.coreGravity":"Gravit\xE0 nucleo","slider.phys.spiral":"Bracci a spirale","slider.look.nodeSize":"Dimensione nodi","slider.look.linkOpacity":"Opacit\xE0 link","slider.look.linkCurve":"Curvatura dei link","slider.look.twinkle":"Scintillio","slider.space.nebula":"Velo di nebulosa","slider.space.fieldStars":"Stelle vaganti","slider.space.clusterClouds":"Foschia degli ammassi","slider.cruise.speed":"Velocit\xE0","slider.notch":"Predefinito {v}","value.off":"no","look.theme.placeholder":"Tema colore\u2026","look.import":"Importa colori 2D","look.shuffle":"Mescola colori","tag.color.on":"Colori tag: s\xEC","tag.color.off":"Colori tag: no","tag.hubs.on":"Hub tag: s\xEC","tag.hubs.off":"Hub tag: no","tag.hubs.limit":"Numero di hub tag","tag.reset":"Ripristina tag","sizeBy.degree":"Dimensione: link","sizeBy.fileSize":"Dimensione: file","sizeBy.uniform":"Dimensione: uniforme","look.starfield.on":"Campo stellare: s\xEC","look.starfield.off":"Campo stellare: no","preset.deepSpace":"Visivo: spazio profondo","preset.adaptive":"Visivo: segui tema","adv.unresolved.on":"Non risolti: mostrati","adv.unresolved.off":"Non risolti: nascosti","adv.orphan.on":"Orfani: mostrati","adv.orphan.off":"Orfani: nascosti","adv.tag.on":"Tag: visibili","adv.tag.off":"Tag: nascosti","quality.auto":"Qualit\xE0: auto","quality.high":"Qualit\xE0: alta","quality.low":"Qualit\xE0: bassa","quality.mobile":"Qualit\xE0: sim-mobile","q.auto":"Auto","q.high":"Alta","q.low":"Bassa","q.mobile":"Sim-mobile","hud.settled":"stabile","hud.layouting":"disposizione\u2026","hud.notes":"{n} note","help.orbit":"Trascina con sinistro = orbita \xB7 scorri = zoom","help.pan":"Trascina con destro / \u2318 o \u21E7 + sinistro = sposta","help.ctrlClick":"(su macOS Ctrl+clic vale come clic destro)","help.wasd":"WASD = vola \xB7 Q/E = su/gi\xF9 \xB7 Shift = accelera","help.select":"Clic su un nodo = seleziona, vola e orbita \xB7 Esc = annulla","help.keys":"F = vola alla selezione \xB7 R = panoramica","help.dblclick":"Doppio clic su uno slider = ripristina il predefinito","card.open":"Apri nota","card.focus":"Metti a fuoco","card.unresolved":"Collegamento non risolto (la nota non esiste ancora)","card.tag":"Tag","card.tagNotes":"{n} note","card.root":"Cartella radice","card.empty":"(nota vuota)","card.stats":"\u21A9 {in} backlink \xB7 \u2192 {out} in uscita","search.placeholder":"Cerca note, Invio per volarci\u2026","search.unresolved":"non risolto","search.hit":"{path} \xB7 {n} link","cmd.open":"Apri Galaxy View","cmd.search":"Cerca nodi della galassia e vola","notice.openFail":"Impossibile aprire Galaxy View","notice.initTimeout":"Inizializzazione di Galaxy View scaduta","notice.workerFallback":"Galaxy View: thread in background non disponibile, uso la disposizione sul thread principale","notice.mobileCap":"Livello mobile: mostro le {n} note pi\xF9 collegate (su {total})","notice.watchdog":"Galaxy View: passato alla modalit\xE0 prestazioni (ripristinabile in Avanzate)","notice.notSettled":"La galassia si sta ancora formando \u2014 riprova quando si stabilizza","notice.needImport":"Importa prima i colori del grafo 2D, poi potrai mescolare","notice.noColorGroups":"Nessun gruppo di colori trovato nel grafo integrato (graph.json)","notice.imported":"Importati {n} gruppi di colori dal grafo 2D","notice.tourStart":"Tour avviato \u2014 trascina o scorri per fermarlo","notice.tourEmpty":"Niente da esplorare per ora \u2014 il grafo \xE8 ancora in caricamento","notice.guidedPick":"Tour guidato \u2014 scegli una nota di PARTENZA, poi una di ARRIVO","notice.tourError":"Tour interrotto (errore): {msg}","set.language":"Lingua","set.language.desc":"Lingua dell\u2019interfaccia di Galaxy View (Auto segue Obsidian)","set.language.auto":"Auto","set.language.en":"English","set.language.zh":"\u4E2D\u6587","set.quality":"Qualit\xE0 di rendering","set.quality.desc":"Auto parte da alta e cala se il frame rate non regge","set.preset":"Modalit\xE0 visiva","set.preset.desc":"Spazio profondo, o adatta al tema Obsidian attivo","set.preset.deepSpace":"Spazio profondo","set.preset.adaptive":"Segui tema","set.orphans":"Mostra note orfane","set.orphans.desc":"Note senza alcun collegamento","set.unresolved":"Mostra collegamenti non risolti","set.unresolved.desc":"Nodi fantasma per collegamenti la cui nota non esiste ancora","set.ghostEdges":"Mostra collegamenti suggeriti (Constellation)","set.ghostEdges.desc":"Bordi tratteggiati per i suggerimenti in sospeso del plugin Constellation. Diventano continui una volta accettati.","set.starfield":"Sfondo campo stellare","set.starfield.desc":"La sfera di stelle di sfondo dello spazio profondo","set.reset":"Ripristina tutte le impostazioni di Galaxy View","set.reset.desc":"Riporta ogni impostazione al suo valore predefinito","set.reset.cta":"Ripristina","set.langChanged":"Lingua cambiata \u2014 riapri Galaxy View affinch\xE9 i menu si aggiornino del tutto"};var nm={"panel.search":"Buscar","panel.recenter":"Recentrar","panel.cruise.on":"Crucero: s\xED","panel.cruise.off":"Crucero: no","panel.genesis":"G\xE9nesis","panel.reset":"Restablecer","panel.selDepth":"Enlaces: {d}","panel.firstRunHint":"Clic en una nota para volar \xB7 arrastra para orbitar \xB7 scroll para zoom","panel.sec.bloom":"Resplandor","panel.sec.physics":"F\xEDsica","panel.sec.look":"Aspecto y color","panel.sec.space":"Fondo de espacio profundo","panel.sec.cruise":"Crucero","panel.sec.tour":"Recorrido","panel.sec.filter":"Filtro","panel.sec.tags":"Etiquetas","panel.sec.advanced":"Avanzado","filter.all":"Mostrar todo","filter.solo":"solo","filter.soloTip":"Mostrar solo esta carpeta (haz clic de nuevo para restaurar)","filter.rootFolder":"Ra\xEDz del vault","filter.byName":"Filtrar por nombre","filter.placeholder":"Index  -file:Borrador","filter.syntax":'Busca en la ruta o el nombre. file:nombre \xB7 path:carpeta/ \xB7 -t\xE9rmino excluye \xB7 "frase entre comillas" \xB7 los t\xE9rminos se combinan con Y',"filter.clear":"Borrar filtro","filter.none":"Ninguna nota coincide con este filtro","tour.play":"Iniciar","tour.stop":"Detener","slider.tour.speed":"Velocidad","cmd.tour":"Iniciar / detener recorrido","search.pickStart":"Ruta guiada \u2014 elige la nota de INICIO","search.pickEnd":"Ruta guiada \u2014 elige la nota de FIN","notice.noPath":"Ninguna ruta de enlaces conecta esas dos notas","panel.group.galaxies":"Galaxias","panel.group.effects":"Efectos","zone.look":"Aspecto","zone.move":"Navegaci\xF3n y movimiento","preset.label":"Ajustes","preset.mine":"Mis ajustes","preset.save":"Guardar ajuste","preset.sub.galaxy":"N\xFAcleo denso \xB7 brazos tenues \xB7 estrellado","preset.sub.spiral":"Grupos en espiral \xB7 aurora","preset.sub.orbits":"N\xFAcleos al centro \xB7 vecinos en anillo \xB7 atardecer","preset.sub.deepfield":"Disperso \xB7 estrellas densas \xB7 negro profundo","preset.sub.nebula":"Nube difusa \xB7 sin estrellas \xB7 ne\xF3n","preset.sub.minimal":"Sin resplandor \xB7 sin estrellas \xB7 sobrio","preset.sub.fireworks":"Resplandor estallante \xB7 ciber","preset.sub.supernova":"Explosivo \xB7 resplandor intenso \xB7 atardecer","preset.sub.custom":"Tus par\xE1metros guardados","sec.setBy":"seg\xFAn {n}","sec.customized":"personalizado","sec.preview":"vista previa: {n}","sec.restore":"\u21BA restaurar","mine.up":"Subir","mine.down":"Bajar","mine.del":"Eliminar","mine.confirmDel":"\xBFEliminar?","mine.ok":"Confirmar","mine.cancel":"Cancelar","mine.rename":"Renombrar","mine.more":"M\xE1s","mine.name":"M\xEDo {n}","nav.autoOrbit":"\xD3rbita autom\xE1tica","nav.autoOrbitSub":"En reposo, la c\xE1mara deriva alrededor del grafo","nav.wander":"Deambular","nav.wanderSub":"La c\xE1mara recorre tu galaxia, pasando por notas destacadas y hace tiempo no vistas","nav.connect":"Conectar dos","nav.connectGo":"Elige dos\u2026","nav.connectSub":"Elige nota de inicio y fin \u2014 vuela la ruta de enlaces m\xE1s corta entre ellas","nav.replay":"\u21BA Repetir animaci\xF3n de intro","adv.resetAll":"Restablecer todo","quality.autoSub":"Auto mide tu dispositivo y mantiene la m\xE1xima calidad posible con una tasa de fotogramas fluida, subiendo o bajando en tiempo real.","card.links":"Relacionadas","card.d1":"1.\xBA","card.d2":"2.\xBA","card.depthHint":"se iluminan al seleccionar","help.title":"C\xF3mo navegar","slider.bloom.strength":"Intensidad","slider.bloom.radius":"Alcance","slider.bloom.threshold":"Umbral","slider.phys.repel":"Repulsi\xF3n","slider.phys.linkDistance":"Distancia de enlace","slider.phys.linkStrength":"Fuerza de enlace","slider.phys.centerPull":"Atracci\xF3n central","slider.phys.flatten":"Aplanar","slider.phys.coreGravity":"Gravedad del n\xFAcleo","slider.phys.spiral":"Brazos espirales","slider.look.nodeSize":"Tama\xF1o de nodo","slider.look.linkOpacity":"Opacidad de enlace","slider.look.linkCurve":"Curvatura de enlaces","slider.look.twinkle":"Parpadeo","slider.space.nebula":"Velo de nebulosa","slider.space.fieldStars":"Estrellas a la deriva","slider.space.clusterClouds":"Bruma de c\xFAmulos","slider.cruise.speed":"Velocidad","slider.notch":"Predet. {v}","value.off":"no","look.theme.placeholder":"Tema de color\u2026","look.import":"Importar colores 2D","look.shuffle":"Mezclar colores","tag.color.on":"Colores de etiquetas: s\xED","tag.color.off":"Colores de etiquetas: no","tag.hubs.on":"Centros de etiquetas: s\xED","tag.hubs.off":"Centros de etiquetas: no","tag.hubs.limit":"Cantidad de centros","tag.reset":"Restablecer etiquetas","sizeBy.degree":"Tama\xF1o: enlaces","sizeBy.fileSize":"Tama\xF1o: archivo","sizeBy.uniform":"Tama\xF1o: uniforme","look.starfield.on":"Fondo estelar: s\xED","look.starfield.off":"Fondo estelar: no","preset.deepSpace":"Visual: espacio profundo","preset.adaptive":"Visual: seg\xFAn el tema","adv.unresolved.on":"Sin resolver: visible","adv.unresolved.off":"Sin resolver: oculto","adv.orphan.on":"Hu\xE9rfanas: visibles","adv.orphan.off":"Hu\xE9rfanas: ocultas","adv.tag.on":"Etiquetas: visibles","adv.tag.off":"Etiquetas: ocultas","quality.auto":"Calidad: auto","quality.high":"Calidad: alta","quality.low":"Calidad: baja","quality.mobile":"Calidad: sim. m\xF3vil","q.auto":"Auto","q.high":"Alta","q.low":"Baja","q.mobile":"Sim. m\xF3vil","hud.settled":"estable","hud.layouting":"organizando\u2026","hud.notes":"{n} notas","help.orbit":"Arrastrar izq. = orbitar \xB7 scroll = zoom","help.pan":"Arrastrar der. / \u2318 o \u21E7 + arrastrar izq. = desplazar","help.ctrlClick":"(en macOS, Ctrl+clic equivale a clic derecho)","help.wasd":"WASD = volar \xB7 Q/E = subir/bajar \xB7 Shift = impulso","help.select":"Clic en un nodo = seleccionar, volar y orbitar \xB7 Esc = cancelar","help.keys":"F = volar a la selecci\xF3n \xB7 R = vista general","help.dblclick":"Doble clic en un control = volver al valor predeterminado","card.open":"Abrir nota","card.focus":"Enfocar","card.unresolved":"Enlace sin resolver (la nota a\xFAn no existe)","card.tag":"Etiqueta","card.tagNotes":"{n} notas","card.root":"Carpeta ra\xEDz","card.empty":"(nota vac\xEDa)","card.stats":"\u21A9 {in} retroenlaces \xB7 \u2192 {out} salientes","search.placeholder":"Busca notas, Enter para volar all\xED\u2026","search.unresolved":"sin resolver","search.hit":"{path} \xB7 {n} enlaces","cmd.open":"Abrir Galaxy View","cmd.search":"Buscar nodos de la galaxia y volar","notice.openFail":"No se pudo abrir Galaxy View","notice.initTimeout":"Se agot\xF3 el tiempo de inicio de Galaxy View","notice.workerFallback":"Galaxy View: hilo en segundo plano no disponible, usando disposici\xF3n en el hilo principal","notice.mobileCap":"Nivel m\xF3vil: mostrando las {n} notas m\xE1s enlazadas (de {total})","notice.watchdog":"Galaxy View: se cambi\xF3 al modo de rendimiento (revierte en Avanzado)","notice.notSettled":"La galaxia a\xFAn se est\xE1 formando \u2014 int\xE9ntalo de nuevo cuando se estabilice","notice.needImport":"Importa primero los colores del grafo 2D y luego podr\xE1s mezclar","notice.noColorGroups":"No se encontraron grupos de color en el grafo integrado (graph.json)","notice.imported":"Se importaron {n} grupos de color del grafo 2D","notice.tourStart":"Recorrido iniciado \u2014 arrastra o haz scroll para detenerlo","notice.tourEmpty":"A\xFAn no hay nada que recorrer \u2014 el grafo sigue cargando","notice.guidedPick":"Recorrido guiado \u2014 elige una nota de INICIO y luego una de FIN","notice.tourError":"Recorrido detenido (error): {msg}","set.language":"Idioma","set.language.desc":"Idioma de la interfaz de Galaxy View (Auto sigue a Obsidian)","set.language.auto":"Auto","set.language.en":"English","set.language.zh":"\u4E2D\u6587","set.quality":"Calidad de renderizado","set.quality.desc":"Auto empieza en alta y baja si la tasa de fotogramas no se mantiene","set.preset":"Modo visual","set.preset.desc":"Espacio profundo, o adaptarse al tema activo de Obsidian","set.preset.deepSpace":"Espacio profundo","set.preset.adaptive":"Seg\xFAn el tema","set.orphans":"Mostrar notas hu\xE9rfanas","set.orphans.desc":"Notas sin ning\xFAn enlace","set.unresolved":"Mostrar enlaces sin resolver","set.unresolved.desc":"Nodos fantasma para enlaces cuya nota a\xFAn no existe","set.ghostEdges":"Mostrar enlaces sugeridos (Constellation)","set.ghostEdges.desc":"Aristas discontinuas para sugerencias pendientes del plugin Constellation. Se vuelven s\xF3lidas al aceptarlas.","set.starfield":"Fondo estelar","set.starfield.desc":"La esfera de espacio profundo con estrellas de fondo","set.reset":"Restablecer todos los ajustes de Galaxy View","set.reset.desc":"Restaurar cada ajuste a su valor predeterminado","set.reset.cta":"Restablecer","set.langChanged":"Idioma cambiado \u2014 vuelve a abrir Galaxy View para que los men\xFAs se actualicen del todo"};var sm={"panel.search":"Pesquisar","panel.recenter":"Recentrar","panel.cruise.on":"Cruzeiro: ligado","panel.cruise.off":"Cruzeiro: desligado","panel.genesis":"G\xE9nese","panel.reset":"Repor predefini\xE7\xF5es","panel.selDepth":"Liga\xE7\xF5es: {d}","panel.firstRunHint":"Clique numa nota para voar \xB7 arraste para orbitar \xB7 role para ampliar","panel.sec.bloom":"Brilho","panel.sec.physics":"F\xEDsica","panel.sec.look":"Apar\xEAncia e cor","panel.sec.space":"Fundo de espa\xE7o profundo","panel.sec.cruise":"Cruzeiro","panel.sec.tour":"Percurso","panel.sec.filter":"Filtro","panel.sec.tags":"Etiquetas","panel.sec.advanced":"Avan\xE7ado","filter.all":"Mostrar tudo","filter.solo":"s\xF3","filter.soloTip":"Mostrar apenas esta pasta (clique novamente para restaurar)","filter.rootFolder":"Raiz do cofre","filter.byName":"Filtrar por nome","filter.placeholder":"Index  -file:Rascunho","filter.syntax":'Busca no caminho ou no nome. file:nome \xB7 path:pasta/ \xB7 -termo exclui \xB7 "frase entre aspas" \xB7 os termos s\xE3o combinados com E',"filter.clear":"Limpar filtro","filter.none":"Nenhuma nota corresponde a este filtro","tour.play":"Reproduzir","tour.stop":"Parar","slider.tour.speed":"Velocidade","cmd.tour":"Iniciar / parar percurso","search.pickStart":"Percurso guiado \u2014 escolha a nota INICIAL","search.pickEnd":"Percurso guiado \u2014 escolha a nota FINAL","notice.noPath":"Nenhum caminho de liga\xE7\xF5es une essas duas notas","panel.group.galaxies":"Gal\xE1xias","panel.group.effects":"Efeitos","zone.look":"Apar\xEAncia","zone.move":"Navega\xE7\xE3o e movimento","preset.label":"Predefini\xE7\xF5es","preset.mine":"As minhas predefini\xE7\xF5es","preset.save":"Guardar como predefini\xE7\xE3o","preset.sub.galaxy":"N\xFAcleo denso \xB7 bra\xE7os t\xE9nues \xB7 estrelado","preset.sub.spiral":"Grupos enrolam-se em bra\xE7os \xB7 aurora","preset.sub.orbits":"N\xFAcleos no centro \xB7 vizinhos em anel \xB7 p\xF4r do sol","preset.sub.deepfield":"Esparso \xB7 estrelas densas \xB7 negro profundo","preset.sub.nebula":"Nuvem difusa \xB7 sem estrelas \xB7 n\xE9on","preset.sub.minimal":"Sem brilho \xB7 sem estrelas \xB7 contido","preset.sub.fireworks":"Brilho em explos\xE3o \xB7 ciber","preset.sub.supernova":"Explosivo \xB7 brilho intenso \xB7 p\xF4r do sol","preset.sub.custom":"Os seus par\xE2metros guardados","sec.setBy":"definido por {n}","sec.customized":"personalizado","sec.preview":"pr\xE9-visualizar: {n}","sec.restore":"\u21BA restaurar","mine.up":"Mover para cima","mine.down":"Mover para baixo","mine.del":"Eliminar","mine.confirmDel":"Eliminar?","mine.ok":"Confirmar elimina\xE7\xE3o","mine.cancel":"Cancelar","mine.rename":"Renomear","mine.more":"Mais","mine.name":"Minha {n}","nav.autoOrbit":"\xD3rbita autom\xE1tica","nav.autoOrbitSub":"Em repouso, a c\xE2mara desliza \xE0 volta do grafo","nav.wander":"Vaguear","nav.wanderSub":"A c\xE2mara percorre a sua gal\xE1xia, passando por notas not\xE1veis e h\xE1 muito n\xE3o vistas","nav.connect":"Ligar duas","nav.connectGo":"Escolher duas\u2026","nav.connectSub":"Escolha uma nota inicial e final \u2014 voe pelo caminho de liga\xE7\xF5es mais curto entre elas","nav.replay":"\u21BA Repetir anima\xE7\xE3o de abertura","adv.resetAll":"Repor tudo","quality.autoSub":"O modo autom\xE1tico avalia o seu dispositivo e mant\xE9m a maior qualidade que consegue sustentar a uma taxa de fotogramas fluida \u2014 subindo ou descendo em tempo real.","card.links":"Relacionadas","card.d1":"1.\xBA","card.d2":"2.\xBA","card.depthHint":"real\xE7ado ao selecionar","help.title":"Como navegar","slider.bloom.strength":"Intensidade","slider.bloom.radius":"Alcance do brilho","slider.bloom.threshold":"Limiar","slider.phys.repel":"Repuls\xE3o","slider.phys.linkDistance":"Dist\xE2ncia das liga\xE7\xF5es","slider.phys.linkStrength":"For\xE7a das liga\xE7\xF5es","slider.phys.centerPull":"Atra\xE7\xE3o central","slider.phys.flatten":"Achatar","slider.phys.coreGravity":"Gravidade do n\xFAcleo","slider.phys.spiral":"Bra\xE7os espirais","slider.look.nodeSize":"Tamanho dos n\xF3s","slider.look.linkOpacity":"Opacidade das liga\xE7\xF5es","slider.look.linkCurve":"Curvatura das liga\xE7\xF5es","slider.look.twinkle":"Cintila\xE7\xE3o","slider.space.nebula":"V\xE9u de nebulosa","slider.space.fieldStars":"Estrelas \xE0 deriva","slider.space.clusterClouds":"N\xE9voa dos aglomerados","slider.cruise.speed":"Velocidade","slider.notch":"Predefini\xE7\xE3o {v}","value.off":"desligado","look.theme.placeholder":"Tema de cores\u2026","look.import":"Importar cores 2D","look.shuffle":"Baralhar cores","tag.color.on":"Cores de etiquetas: ligadas","tag.color.off":"Cores de etiquetas: desligadas","tag.hubs.on":"N\xF3s de etiquetas: ligados","tag.hubs.off":"N\xF3s de etiquetas: desligados","tag.hubs.limit":"Quantidade de n\xF3s","tag.reset":"Repor etiquetas","sizeBy.degree":"Tamanho: liga\xE7\xF5es","sizeBy.fileSize":"Tamanho: tamanho do ficheiro","sizeBy.uniform":"Tamanho: uniforme","look.starfield.on":"Campo de estrelas: ligado","look.starfield.off":"Campo de estrelas: desligado","preset.deepSpace":"Visual: espa\xE7o profundo","preset.adaptive":"Visual: seguir tema","adv.unresolved.on":"N\xE3o resolvidas: vis\xEDveis","adv.unresolved.off":"N\xE3o resolvidas: ocultas","adv.orphan.on":"\xD3rf\xE3s: vis\xEDveis","adv.orphan.off":"\xD3rf\xE3s: ocultas","adv.tag.on":"Tags: vis\xEDveis","adv.tag.off":"Tags: ocultas","quality.auto":"Qualidade: autom\xE1tica","quality.high":"Qualidade: alta","quality.low":"Qualidade: baixa","quality.mobile":"Qualidade: sim. m\xF3vel","q.auto":"Autom\xE1tica","q.high":"Alta","q.low":"Baixa","q.mobile":"Sim. m\xF3vel","hud.settled":"est\xE1vel","hud.layouting":"a dispor\u2026","hud.notes":"{n} notas","help.orbit":"Arrastar com o bot\xE3o esquerdo = orbitar \xB7 rolar = ampliar","help.pan":"Arrastar com o bot\xE3o direito / \u2318 ou \u21E7 + arrastar com o esquerdo = deslocar","help.ctrlClick":"(no macOS, Ctrl+clique \xE9 tratado como clique direito)","help.wasd":"WASD = voar \xB7 Q/E = subir/descer \xB7 Shift = acelerar","help.select":"Clique num n\xF3 = selecionar, voar e orbitar \xB7 Esc = cancelar","help.keys":"F = voar para a sele\xE7\xE3o \xB7 R = vista geral","help.dblclick":"Duplo clique num deslizador = repor predefini\xE7\xE3o","card.open":"Abrir nota","card.focus":"Focar","card.unresolved":"Liga\xE7\xE3o n\xE3o resolvida (a nota ainda n\xE3o existe)","card.tag":"Tag","card.tagNotes":"{n} notas","card.root":"Pasta raiz","card.empty":"(nota vazia)","card.stats":"\u21A9 {in} retroliga\xE7\xF5es \xB7 \u2192 {out} de sa\xEDda","search.placeholder":"Pesquise notas, Enter para voar at\xE9 l\xE1\u2026","search.unresolved":"n\xE3o resolvida","search.hit":"{path} \xB7 {n} liga\xE7\xF5es","cmd.open":"Abrir Galaxy View","cmd.search":"Pesquisar n\xF3s da gal\xE1xia e voar","notice.openFail":"Falha ao abrir o Galaxy View","notice.initTimeout":"A inicializa\xE7\xE3o do Galaxy View excedeu o tempo limite","notice.workerFallback":"Galaxy View: thread em segundo plano indispon\xEDvel, a usar disposi\xE7\xE3o na thread principal","notice.mobileCap":"N\xEDvel m\xF3vel: a mostrar as {n} notas mais ligadas (de {total})","notice.watchdog":"Galaxy View: mudou para o modo de desempenho (reverta em Avan\xE7ado)","notice.notSettled":"A gal\xE1xia ainda est\xE1 a formar-se \u2014 tente novamente quando estabilizar","notice.needImport":"Importe primeiro as cores do grafo 2D e depois poder\xE1 baralhar","notice.noColorGroups":"Nenhum grupo de cores encontrado no grafo incorporado (graph.json)","notice.imported":"Importados {n} grupos de cores do grafo 2D","notice.tourStart":"Percurso iniciado \u2014 arraste ou role para parar","notice.tourEmpty":"Ainda nada para percorrer \u2014 o grafo ainda est\xE1 a carregar","notice.guidedPick":"Percurso guiado \u2014 escolha uma nota INICIAL e depois uma nota FINAL","notice.tourError":"Percurso parado (erro): {msg}","set.language":"Idioma","set.language.desc":"Idioma da interface do Galaxy View (Autom\xE1tico segue o Obsidian)","set.language.auto":"Autom\xE1tico","set.language.en":"English","set.language.zh":"\u4E2D\u6587","set.quality":"Qualidade de renderiza\xE7\xE3o","set.quality.desc":"O modo autom\xE1tico come\xE7a em alta e baixa se a taxa de fotogramas n\xE3o acompanhar","set.preset":"Modo visual","set.preset.desc":"Espa\xE7o profundo, ou adaptar-se ao tema ativo do Obsidian","set.preset.deepSpace":"Espa\xE7o profundo","set.preset.adaptive":"Seguir tema","set.orphans":"Mostrar notas \xF3rf\xE3s","set.orphans.desc":"Notas sem quaisquer liga\xE7\xF5es","set.unresolved":"Mostrar liga\xE7\xF5es n\xE3o resolvidas","set.unresolved.desc":"N\xF3s fantasma para liga\xE7\xF5es cuja nota ainda n\xE3o existe","set.ghostEdges":"Mostrar liga\xE7\xF5es sugeridas (Constellation)","set.ghostEdges.desc":"Arestas tracejadas para sugest\xF5es pendentes do plugin Constellation. Tornam-se s\xF3lidas depois de aceites.","set.starfield":"Fundo de campo de estrelas","set.starfield.desc":"A esfera de estrelas de fundo do espa\xE7o profundo","set.reset":"Repor todas as defini\xE7\xF5es do Galaxy View","set.reset.desc":"Restaurar todas as defini\xE7\xF5es para o valor predefinido","set.reset.cta":"Repor","set.langChanged":"Idioma alterado \u2014 reabra o Galaxy View para os menus atualizarem por completo"};var rm=[{code:"en",name:"English"},{code:"zh",name:"\u4E2D\u6587"},{code:"de",name:"Deutsch"},{code:"it",name:"Italiano"},{code:"es",name:"Espa\xF1ol"},{code:"pt",name:"Portugu\xEAs"}],lb={en:Il,zh:em,de:tm,it:im,es:nm,pt:sm},cb=["zh","de","it","es","pt"],om="en",am=Il;function Dl(){return om}function Nl(n){om=n,am=lb[n]}function Fl(n){if(n!=="auto")return n;let e="";try{e=ql()||""}catch{}if(!e)try{e=nu.locale()||""}catch{}e=e.toLowerCase();for(let t of cb)if(e.startsWith(t))return t;return"en"}function ne(n,e){let t=am[n]??Il[n]??String(n);if(e)for(let i of Object.keys(e))t=t.split(`{${i}}`).join(String(e[i]));return t}var Mt=(n,e,t)=>({tag:"circle",attr:{cx:n,cy:e,r:t,fill:"currentColor",stroke:"none"}}),Tt=n=>({tag:"path",attr:{d:n}}),lm={galaxy:[Mt(12,12,1.7),Tt("M12 12 C 17 9 20 13 17 17"),Tt("M12 12 C 7 15 4 11 7 7")],spiral:[Mt(12,12,1.5),Tt("M12 12 C 18.5 10 19 16.5 13 18.5"),Tt("M12 12 C 5.5 14 5 7.5 11 5.5")],orbits:[Mt(12,12,1.7),{tag:"ellipse",attr:{cx:12,cy:12,rx:8,ry:4}},{tag:"ellipse",attr:{cx:12,cy:12,rx:4.6,ry:2.3}},Mt(20,12,1.1)],deepfield:[Mt(6,7,1),Mt(17,6,1.3),Mt(11,12,1),Mt(19,15,1),Mt(7,17,1.2),Mt(14,18,.9)],nebula:[{tag:"path",attr:{d:"M8 13 C 6 9 11 6 14 9 C 18 8 19 14 15 15 C 13 18 8 17 8 13 Z",fill:"currentColor","fill-opacity":.22}}],minimal:[Mt(6,16,1.6),Mt(13,8,1.6),Mt(18,16,1.6),Tt("M6 16 L13 8 L18 16")],fireworks:[Tt("M12 12 L12 5"),Tt("M12 12 L17.5 8"),Tt("M12 12 L19 13.5"),Tt("M12 12 L15 18.5"),Tt("M12 12 L8 18"),Tt("M12 12 L5 13.5"),Tt("M12 12 L7 8"),Mt(12,5,.9),Mt(17.5,8,.9),Mt(19,13.5,.9),Mt(15,18.5,.9),Mt(8,18,.9),Mt(5,13.5,.9),Mt(7,8,.9)],supernova:[Mt(12,12,3),Tt("M12 3 L12 6"),Tt("M12 18 L12 21"),Tt("M3 12 L6 12"),Tt("M18 12 L21 12"),Tt("M6 6 L8 8"),Tt("M16 16 L18 18"),Tt("M18 6 L16 8"),Tt("M8 16 L6 18")],custom:[{tag:"path",attr:{d:"M12 4 L14.2 9.2 L20 9.7 L15.6 13.5 L17 19 L12 16 L7 19 L8.4 13.5 L4 9.7 L9.8 9.2 Z",fill:"currentColor","fill-opacity":.28}}]};function cm(n,e,t){let i=n.createSvg("svg",{attr:{viewBox:"0 0 24 24",width:18,height:18,fill:"none",stroke:"currentColor","stroke-width":1.4,"stroke-linecap":"round","stroke-linejoin":"round"}});i.style.color=t;for(let s of lm[e]??lm.custom??[])i.createSvg(s.tag,{attr:s.attr})}var kl=class{constructor(e,t){this.spec=t;let i=e.createDiv({cls:"gx-slider"}),s=i.createDiv({cls:"gx-slider-head"});s.createSpan({cls:"gx-slider-label",text:t.label}),this.valueEl=s.createSpan({cls:"gx-slider-value"}),this.trackEl=i.createDiv({cls:"gx-slider-track",attr:{role:"slider",tabindex:"0","aria-label":t.label,"aria-valuemin":String(t.min),"aria-valuemax":String(t.max)}}),this.trackEl.createDiv({cls:"gx-slider-rail"}),this.fillEl=this.trackEl.createDiv({cls:"gx-slider-fill"}),this.trackEl.createDiv({cls:"gx-slider-notch",attr:{title:ne("slider.notch",{v:this.fmt(t.defaultValue)})}}),this.thumbEl=this.trackEl.createDiv({cls:"gx-slider-thumb"});let r=i.createDiv({cls:"gx-slider-bounds"});r.createSpan({text:this.fmt(t.min)}),r.createSpan({text:this.fmt(t.max)}),this.bindDrag(),this.bindKeyboard(),this.trackEl.addEventListener("dblclick",()=>this.applyValue(t.defaultValue)),this.refresh()}fmt(e){return this.spec.fmt?this.spec.fmt(e):e.toFixed(2)}posToValue(e){let{min:t,max:i,defaultValue:s,step:r}=this.spec,o=e<=.5?t+(s-t)*(e/.5):s+(i-s)*((e-.5)/.5),a=Math.round(o/r)*r;return Math.min(Math.max(a,t),i)}valueToPos(e){let{min:t,max:i,defaultValue:s}=this.spec;return e<=s?s===t?0:.5*(e-t)/(s-t):i===s?1:.5+.5*(e-s)/(i-s)}applyValue(e){let{min:t,max:i}=this.spec,s=Math.min(Math.max(e,t),i);this.spec.set(Number(s.toFixed(12))),this.refresh(),this.spec.onInput()}stepValue(e){return Number((this.spec.get()+e).toFixed(12))}bindKeyboard(){this.trackEl.addEventListener("keydown",e=>{let t;switch(e.key){case"ArrowLeft":case"ArrowDown":t=this.stepValue(-this.spec.step);break;case"ArrowRight":case"ArrowUp":t=this.stepValue(this.spec.step);break;case"Home":t=this.spec.min;break;case"End":t=this.spec.max;break;default:return}e.preventDefault(),this.applyValue(t)})}bindDrag(){let e=t=>{let i=this.trackEl.getBoundingClientRect(),s=Math.min(Math.max((t.clientX-i.left)/i.width,0),1);this.applyValue(this.posToValue(s))};this.trackEl.addEventListener("pointerdown",t=>{t.preventDefault(),this.trackEl.setPointerCapture(t.pointerId),e(t);let i=r=>e(r),s=r=>{this.trackEl.releasePointerCapture(r.pointerId),this.trackEl.removeEventListener("pointermove",i),this.trackEl.removeEventListener("pointerup",s)};this.trackEl.addEventListener("pointermove",i),this.trackEl.addEventListener("pointerup",s)})}refresh(){let e=this.spec.get(),t=this.valueToPos(e);this.thumbEl.style.left=`${(t*100).toFixed(2)}%`;let i=Math.min(t,.5),s=Math.abs(t-.5);this.fillEl.style.left=`${(i*100).toFixed(2)}%`,this.fillEl.style.width=`${(s*100).toFixed(2)}%`,this.valueEl.setText(this.fmt(e)),this.valueEl.toggleClass("is-default",Math.abs(e-this.spec.defaultValue)<this.spec.step/2),this.trackEl.setAttribute("aria-valuenow",String(e)),this.trackEl.setAttribute("aria-valuetext",this.fmt(e))}};var Ul={look:"look",space:"space",physics:"physics",bloom:"bloom"},hm=[{id:Ul.look,group:"look",key:"panel.sec.look"},{id:Ul.space,group:"space",key:"panel.sec.space"},{id:Ul.physics,group:"physics",key:"panel.sec.physics"},{id:Ul.bloom,group:"bloom",key:"panel.sec.bloom"}];function Ol(n){return Dl()==="zh"?n.name:n.nameEn??n.name}function hb(n){return Ms.find(e=>e.id===n)?.colors[0]??"#9aa6c0"}var Bl=class{constructor(e,t,i){this.settings=t;this.sliders=[];this.cruiseBtn=null;this.unresolvedBtn=null;this.orphanBtn=null;this.tagBtn=null;this.tagHost=null;this.tagOptionsHost=null;this.tagColorBtn=null;this.tagHubsBtn=null;this.tagHubSliderHost=null;this.sizeByBtn=null;this.starfieldBtn=null;this.tourPlayBtn=null;this.presetHost=null;this.secBadges={};this.filterInput=null;this.filterClearBtn=null;this.filterNoneEl=null;this.filterAllBtn=null;this.folderHost=null;this.helpEl=null;this.cb=i,this.root=e.createDiv({cls:"galaxy-panel gx-theme-dark"}),this.root.style.width=`${t.panelWidth}px`,this.buildResizer(i);let r=this.root.createDiv({cls:"galaxy-panel-header"}).createEl("button",{cls:"gx-ico galaxy-panel-collapse",text:"\u2212"}),o=this.root.createDiv({cls:"galaxy-panel-body"});this.body=o,o.id="knowledge-panel-body",r.setAttribute("aria-controls",o.id);let a=v=>{o.toggleClass("is-hidden",!v),r.textContent=v?"\u6536\u8D77":"\u5C55\u5F00",r.setAttribute("aria-expanded",String(v))};a(!Ds.isMobile),r.onclick=()=>a(o.hasClass("is-hidden"));let l=this.settings;this.buildFilterSection(o,i),o.createDiv({cls:"gx-zone-h",text:ne("zone.look")}),this.presetHost=o.createDiv({cls:"gx-preset-host"}),this.buildPresets();let u=o.createDiv({cls:"gx-footer"}).createEl("details",{cls:"gx-section"});l.panelSections.advanced&&u.setAttribute("open","");let d=u.createEl("summary");d.createSpan({cls:"gx-caret",text:"\u25B8"}),d.createSpan({text:ne("panel.sec.advanced")}),u.addEventListener("toggle",()=>i.onSectionToggle("advanced",u.open));let h=u.createDiv({cls:"gx-section-body"}),f=h.createDiv({cls:"gx-seg"}),m=[{v:"auto",k:"q.auto"},{v:"high",k:"q.high"},{v:"low",k:"q.low"},{v:"mobile",k:"q.mobile"}];for(let v of m){let g=f.createEl("button",{text:ne(v.k)});g.toggleClass("is-on",l.qualityOverride===v.v),g.addEventListener("click",()=>{l.qualityOverride=v.v;for(let p of Array.from(f.children))p.removeClass("is-on");g.addClass("is-on"),i.onQuality()})}h.createDiv({cls:"gx-sub",text:ne("quality.autoSub")}),this.advStatsEl=h.createDiv({cls:"gx-adv-stats",text:"\u2026"}),this.refreshMarkers()}buildPresets(){let e=this.presetHost;if(!e)return;e.empty();let t=e.createDiv({cls:"gx-cards"});for(let i of qn)this.makePresetCard(t,i,!1,0)}makePresetCard(e,t,i,s){let r=e.createDiv({cls:"gx-pcard",attr:{role:"button",tabindex:"0"}});r.toggleClass("is-active",t.id===this.settings.activePreset);let o=r.createDiv({cls:"gx-pcard-n"}),a=o.createSpan({cls:"gx-pcard-icon"});try{cm(a,i?"custom":t.id,hb(t.theme))}catch{}let l=o.createSpan({text:Ol(t)});if(i||r.createDiv({cls:"gx-pcard-s",text:ne(`preset.sub.${t.id}`)}),i){let d=r.createDiv({cls:"gx-mine-ops"}).createEl("button",{cls:"gx-more",text:"\u22EF"});d.setAttribute("aria-label",ne("mine.more")),d.addEventListener("click",h=>{h.stopPropagation(),this.openPresetMenu(h,s,r,l,t)})}let c=()=>{this.cb.onStylePreset(t),this.refreshAll()};r.addEventListener("mouseenter",()=>{this.cb.onPresetHover(t),this.showPreviewMarkers(Ol(t))}),r.addEventListener("mouseleave",()=>{this.cb.onPresetHoverEnd(),this.refreshMarkers()}),r.addEventListener("click",c),r.addEventListener("keydown",u=>{(u.key==="Enter"||u.key===" ")&&(u.preventDefault(),c())})}openPresetMenu(e,t,i,s,r){let o=this.settings.customPresets.length-1,a=new Is;a.addItem(l=>l.setTitle(ne("mine.rename")).setIcon("pencil").onClick(()=>this.beginRename(t,i,s,r))),a.addItem(l=>l.setTitle(ne("mine.up")).setIcon("arrow-up").setDisabled(t===0).onClick(()=>this.cb.onMovePreset(t,-1))),a.addItem(l=>l.setTitle(ne("mine.down")).setIcon("arrow-down").setDisabled(t===o).onClick(()=>this.cb.onMovePreset(t,1))),a.addSeparator(),a.addItem(l=>l.setTitle(ne("mine.del")).setIcon("trash").onClick(()=>this.cb.onDeletePreset(t))),a.showAtMouseEvent(e)}beginRename(e,t,i,s){let r=i.parentElement?.createEl("input",{cls:"gx-pcard-rename",value:Ol(s)});if(!r)return;t.addClass("is-renaming"),i.replaceWith(r),r.focus(),r.select();let o=!1,a=l=>{if(o)return;o=!0;let c=r.value.trim();l&&c?this.cb.onRenamePreset(e,c):this.buildPresets()};r.addEventListener("keydown",l=>{l.stopPropagation(),l.key==="Enter"?(l.preventDefault(),a(!0)):l.key==="Escape"&&(l.preventDefault(),a(!1))}),r.addEventListener("click",l=>l.stopPropagation()),r.addEventListener("blur",()=>a(!0))}refreshPresets(){this.buildPresets(),this.refreshMarkers()}tracked(e){e(),this.refreshMarkers()}activePresetObj(){return[...qn,...this.settings.customPresets].find(e=>e.id===this.settings.activePreset)}near(e,t){return Math.abs(e-t)<1e-4}buildFilterSection(e,t){let i=this.settings,s=e.createEl("details",{cls:"gx-section gx-zone-section"});i.panelSections.filter!==!1&&s.setAttribute("open","");let r=s.createEl("summary");r.createSpan({cls:"gx-caret",text:"\u25B8"}),r.createSpan({text:ne("panel.sec.filter")}),r.createSpan({cls:"gx-sec-head-spacer"}),this.filterAllBtn=r.createSpan({cls:"gx-sec-restore",text:ne("filter.all")}),this.filterAllBtn.addEventListener("click",a=>{a.preventDefault(),a.stopPropagation(),i.hiddenFolders=[],t.onHiddenFolders([]),this.refreshFolders()}),s.addEventListener("toggle",()=>t.onSectionToggle("filter",s.open));let o=s.createDiv({cls:"gx-section-body"});this.folderHost=o.createDiv({cls:"gx-folders"}),this.refreshFolders(),this.filterNoneEl=o.createDiv({cls:"gx-filter-none"}),this.filterNoneEl.toggleClass("is-hidden",!0)}buildTagsSection(e,t){let i=this.settings,s=e.createEl("details",{cls:"gx-section gx-zone-section"});(i.panelSections.tags===!0||i.panelSections.tags===void 0&&i.showTags)&&s.setAttribute("open","");let r=s.createEl("summary");r.createSpan({cls:"gx-caret",text:"\u25B8"}),r.createSpan({text:ne("panel.sec.tags")}),s.addEventListener("toggle",()=>t.onSectionToggle("tags",s.open));let o=s.createDiv({cls:"gx-section-body"}),a=o.createDiv({cls:"galaxy-panel-row"});this.tagBtn=a.createEl("button",{text:this.tagLabel()}),this.tagBtn.addEventListener("click",()=>{i.showTags=!i.showTags,i.showTags||(i.tagLens=null),t.onShowTags(i.showTags),this.refreshTags()}),this.tagOptionsHost=o.createDiv({cls:"gx-tag-options"});let l=this.tagOptionsHost.createDiv({cls:"galaxy-panel-row"});this.tagColorBtn=l.createEl("button",{text:this.tagColorLabel()}),this.tagColorBtn.addEventListener("click",()=>{i.colorByTag=!i.colorByTag,t.onTagColorMode(),this.refreshTags()}),this.tagHubsBtn=l.createEl("button",{text:this.tagHubsLabel()}),this.tagHubsBtn.addEventListener("click",()=>{i.showTagHubs=!i.showTagHubs,t.onTagHubs(),this.refreshTags()}),this.tagHubSliderHost=this.tagOptionsHost.createDiv({cls:"gx-tag-hub-slider"}),this.sliders.push(new kl(this.tagHubSliderHost,{label:ne("tag.hubs.limit"),min:5,max:50,step:1,defaultValue:$i.tagHubLimit,get:()=>i.tagHubLimit,set:c=>i.tagHubLimit=c,fmt:c=>String(Math.round(c)),onInput:t.onTagHubLimit})),this.tagOptionsHost.createEl("button",{cls:"gx-textlink",text:ne("tag.reset")}).addEventListener("click",()=>{t.onResetTags(),this.refreshTags()}),this.tagHost=o.createDiv({cls:"gx-tags"}),this.refreshTags()}refreshTags(){this.tagBtn?.setText(this.tagLabel()),this.tagColorBtn?.setText(this.tagColorLabel()),this.tagHubsBtn?.setText(this.tagHubsLabel()),this.tagOptionsHost?.toggleClass("is-hidden",!this.settings.showTags),this.tagHubSliderHost?.toggleClass("is-hidden",!this.settings.showTags||!this.settings.showTagHubs);let e=this.tagHost;if(e&&(e.empty(),e.toggleClass("is-hidden",!this.settings.showTags),!!this.settings.showTags))for(let t of this.cb.getTopTags()){let i=e.createEl("button",{cls:"gx-tag-chip"}),s=this.settings.tagLens===t.id;i.toggleClass("is-active",s),i.setAttribute("aria-pressed",String(s)),i.createSpan({cls:"gx-tag-name",text:t.name}),i.createSpan({cls:"gx-tag-count",text:String(t.count)}),i.addEventListener("click",()=>{this.cb.onTagLens(t.id)})}}setFilterEmpty(e){this.filterNoneEl&&(this.filterNoneEl.setText(e?ne("filter.none"):""),this.filterNoneEl.toggleClass("is-hidden",!e))}refreshFolders(){let e=this.folderHost;if(!e)return;e.empty();let t=new Set(this.settings.hiddenFolders),i=this.cb.getFolders();for(let{folder:s,count:r}of i){let o=e.createDiv({cls:"gx-folder"});o.toggleClass("is-off",t.has(s)),o.createSpan({cls:"gx-folder-dot"}).style.setProperty("--gx-folder-color",this.cb.folderColorHex(s)),o.createSpan({cls:"gx-folder-name",text:s===""?ne("filter.rootFolder"):s}),o.createSpan({cls:"gx-folder-count",text:String(r)});let l=o.createSpan({cls:"gx-folder-solo",text:ne("filter.solo")});l.setAttr("title",ne("filter.soloTip")),l.addEventListener("click",c=>{c.stopPropagation();let u=i.map(h=>h.folder).filter(h=>h!==s),d=u.every(h=>t.has(h))&&!t.has(s);this.applyHidden(d?[]:u)}),o.addEventListener("click",()=>{let c=new Set(t);c.has(s)?c.delete(s):c.add(s),this.applyHidden([...c])})}this.filterAllBtn?.toggleClass("gx-hide",t.size===0)}applyHidden(e){this.settings.hiddenFolders=e,this.cb.onHiddenFolders(e),this.refreshFolders()}sectionClean(e){let t=this.activePresetObj();if(!t)return!1;let i=this.settings;return e==="bloom"?this.near(i.bloom.strength,t.bloom.strength)&&this.near(i.bloom.radius,t.bloom.radius)&&this.near(i.bloom.threshold,t.bloom.threshold):e==="physics"?["repel","linkDistance","linkStrength","centerPull","flatten","coreGravity","spiral"].every(s=>this.near(i.physics[s],t.physics[s])):e==="space"?["nebula","fieldStars","clusterClouds"].every(s=>this.near(i.space[s],t.space[s]))&&i.showStarfield===t.starfield:this.near(i.look.nodeSize,t.look.nodeSize)&&this.near(i.look.linkOpacity,t.look.linkOpacity)&&this.near(i.look.linkCurve,t.look.linkCurve)&&this.near(i.look.twinkle,t.look.twinkle)&&i.look.sizeBy===t.look.sizeBy&&i.colorTheme===t.theme}refreshMarkers(){let e=this.activePresetObj();for(let t of hm){let i=this.secBadges[t.id];if(!i)continue;if(!e){i.badge.setText(""),i.badge.className="gx-sec-badge",i.restore.toggleClass("gx-hide",!0);continue}let s=this.sectionClean(t.group);i.badge.setText(s?ne("sec.setBy",{n:Ol(e)}):ne("sec.customized")),i.badge.className="gx-sec-badge"+(s?"":" is-dirty"),i.restore.toggleClass("gx-hide",s)}}showPreviewMarkers(e){for(let t of hm){let i=this.secBadges[t.id];i&&(i.badge.setText(ne("sec.preview",{n:e})),i.badge.className="gx-sec-badge is-preview",i.restore.toggleClass("gx-hide",!0))}}toggleHelp(e){if(this.helpEl){this.helpEl.remove(),this.helpEl=null;return}let t=e.createDiv({cls:"gx-help-pop"});t.createEl("h4",{text:ne("help.title")});let i=t.createDiv({cls:"gx-help-lines"});for(let s of["help.orbit","help.pan","help.ctrlClick","help.wasd","help.select","help.keys","help.dblclick"])i.createDiv({text:ne(s)});this.helpEl=t}sizeByLabel(){let e=this.settings.look.sizeBy;return e==="degree"?ne("sizeBy.degree"):e==="fileSize"?ne("sizeBy.fileSize"):ne("sizeBy.uniform")}starfieldLabel(){return this.settings.showStarfield?ne("look.starfield.on"):ne("look.starfield.off")}unresolvedLabel(){return this.settings.showUnresolved?ne("adv.unresolved.on"):ne("adv.unresolved.off")}orphanLabel(){return this.settings.showOrphans?ne("adv.orphan.on"):ne("adv.orphan.off")}tagLabel(){return this.settings.showTags?ne("adv.tag.on"):ne("adv.tag.off")}tagColorLabel(){return this.settings.colorByTag?ne("tag.color.on"):ne("tag.color.off")}tagHubsLabel(){return this.settings.showTagHubs?ne("tag.hubs.on"):ne("tag.hubs.off")}refreshAll(){for(let e of this.sliders)e.refresh();this.cruiseBtn?.setText(this.settings.cruise?"\u25CF":"\u25CB"),this.cruiseBtn?.toggleClass("is-on",this.settings.cruise),this.unresolvedBtn?.setText(this.unresolvedLabel()),this.orphanBtn?.setText(this.orphanLabel()),this.tagBtn?.setText(this.tagLabel()),this.refreshTags(),this.sizeByBtn?.setText(this.sizeByLabel()),this.starfieldBtn?.setText(this.starfieldLabel()),this.buildPresets(),this.refreshMarkers()}setTourRunning(e){this.tourPlayBtn?.setText(e?`\u25A0 ${ne("tour.stop")}`:`\u25B6 ${ne("tour.play")}`)}buildResizer(e){let t=this.root.createDiv({cls:"gx-resizer"});t.addEventListener("pointerdown",i=>{i.preventDefault(),t.setPointerCapture(i.pointerId);let s=i.clientX,r=this.root.getBoundingClientRect().width,o=l=>{let c=Math.min(Math.max(r+(l.clientX-s),240),480);this.root.style.width=`${c}px`},a=l=>{t.releasePointerCapture(l.pointerId),t.removeEventListener("pointermove",o),t.removeEventListener("pointerup",a),e.onPanelWidth(this.root.getBoundingClientRect().width)};t.addEventListener("pointermove",o),t.addEventListener("pointerup",a)})}langLabel(e){return e==="zh"?"\u4E2D":e.toUpperCase()}openLangMenu(e,t){let i=new Is;i.addItem(s=>s.setTitle(ne("set.language.auto")).setChecked(this.settings.language==="auto").onClick(()=>t.onLanguage("auto")));for(let s of rm)i.addItem(r=>r.setTitle(s.name).setChecked(this.settings.language===s.code).onClick(()=>t.onLanguage(s.code)));i.showAtMouseEvent(e)}setPanelTheme(e){this.root.removeClass("gx-theme-dark"),this.root.removeClass("gx-theme-light"),this.root.addClass(e)}dispose(){this.root.remove(),this.sliders=[],this.secBadges={}}};var zl=class{constructor(e,t,i,s){this.app=t;this.renderer=i;this.cb=s;this.hubEls=[];this.neighborEls=[];this.hoverIndex=-1;this.cardIndex=-1;this.cardCollapsed=!1;this.cardPos=null;this.data={nodes:[],links:[]};this.graphRadius=200;this.snippetToken=0;this.hubBudget=14;this.neighborBudget=20;this.mobileCard=!1;this.root=e.createDiv({cls:"gx-overlay"}),this.hoverEl=this.root.createDiv({cls:"gx-label gx-label-hover"}),this.hoverEl.hide(),this.card=this.root.createDiv({cls:"gx-card"}),this.card.hide()}setBudgets(e,t,i){this.hubBudget=e,this.neighborBudget=t,this.mobileCard=i,this.setData(this.data,this.graphRadius)}setData(e,t){this.data=e,this.graphRadius=t;for(let i of this.hubEls)i.el.remove();this.hubEls=[...e.nodes.entries()].filter(([,i])=>!i.unresolved).sort((i,s)=>s[1].degree-i[1].degree).slice(0,this.hubBudget).map(([i,s])=>({index:i,el:this.root.createDiv({cls:"gx-label gx-label-hub",text:s.name})})),this.setHover(-1),this.setSelection(-1,new Set)}setHover(e){if(this.hoverIndex=e,e<0){this.hoverEl.hide();return}let t=this.data.nodes[e];t&&(this.hoverEl.setText(t.name),this.hoverEl.show())}refreshBottomInset(){let e=0,t=activeDocument.querySelector(".mobile-navbar");if(t){let i=t.getBoundingClientRect(),s=this.root.getBoundingClientRect();e=Math.max(0,Math.round(s.bottom-i.top))}this.root.setCssProps({"--gx-bottom-inset":`${e}px`})}setSelection(e,t){for(let r of this.neighborEls)r.el.remove();if(this.neighborEls=[],e!==this.cardIndex&&(this.cardPos=null),this.cardIndex=e,e<0){this.card.hide();return}let i=[...t].filter(r=>r!==e).sort((r,o)=>(this.data.nodes[o]?.degree??0)-(this.data.nodes[r]?.degree??0)).slice(0,this.neighborBudget);this.neighborEls=i.map(r=>({index:r,el:this.root.createDiv({cls:"gx-label gx-label-neighbor",text:this.data.nodes[r]?.name??""})}));let s=this.data.nodes[e];s&&(this.mobileCard&&(this.refreshBottomInset(),this.card.style.removeProperty("transform")),this.buildCard(s,e))}buildCard(e,t){this.card.empty(),this.card.show(),this.card.toggleClass("is-collapsed",this.cardCollapsed);let i=this.card.createDiv({cls:"gx-card-head"});i.createDiv({cls:"gx-card-title",text:e.name});let s=i.createEl("button",{cls:"gx-card-collapse",text:this.cardCollapsed?"+":"\u2013"});s.addEventListener("click",M=>{M.stopPropagation(),this.cardCollapsed=!this.cardCollapsed,this.card.toggleClass("is-collapsed",this.cardCollapsed),s.setText(this.cardCollapsed?"+":"\u2013")}),this.mobileCard||this.bindCardDrag(i);let r=this.card.createDiv({cls:"gx-card-body"}),o=r.createDiv({cls:"gx-card-meta"}),a=o.createSpan({cls:"gx-card-dot"});a.style.background=this.renderer.nodeColorHex(t),o.createSpan({text:e.tag?ne("card.tag"):e.unresolved?ne("card.unresolved"):e.id.includes("/")?e.id.slice(0,e.id.lastIndexOf("/")):ne("card.root")});let l=e.unresolved||e.tag?null:this.app.vault.getAbstractFileByPath(e.id),c=l instanceof gi?l:null,u=c&&ws(c)?c:null;if(u){let M=this.app.metadataCache.getFileCache(u),S=M?Wr(M)??[]:[];if(S.length>0){let T=r.createDiv({cls:"gx-card-tags"});for(let w of S.slice(0,5))T.createSpan({cls:"gx-card-tag",text:w})}}let d=r.createDiv({cls:"gx-card-stats"}),h=c&&Number.isFinite(c.stat.mtime)?` \xB7 ${new Date(c.stat.mtime).toLocaleDateString(Dl()==="zh"?"zh-CN":"en",{year:"numeric",month:"short",day:"numeric"})}`:"";if(d.setText(e.tag?ne("card.tagNotes",{n:e.degree}):ne("card.stats",{in:e.inDegree,out:e.outDegree})+h),u){let M=r.createDiv({cls:"gx-card-snippet",text:"\u2026"}),S=++this.snippetToken;this.app.vault.cachedRead(u).then(T=>{S===this.snippetToken&&M.setText(ub(T).slice(0,120)||ne("card.empty"))})}let f=r.createDiv({cls:"gx-card-actions"});!e.unresolved&&!e.tag&&f.createEl("button",{text:ne("card.open")}).addEventListener("click",()=>this.cb.openNote(e.id)),f.createEl("button",{text:ne("card.focus")}).addEventListener("click",()=>this.cb.focusNode(t));let v=r.createDiv({cls:"gx-card-depth"});v.createSpan({cls:"gx-card-depth-label",text:ne("card.links")});let g=v.createDiv({cls:"gx-card-depth-mini"}),p=this.cb.getSelectionDepth(),y=(M,S)=>{let T=g.createEl("button",{text:S});T.toggleClass("is-on",p===M),T.addEventListener("click",()=>this.cb.onSelectionDepth(M))};y(1,ne("card.d1")),y(2,ne("card.d2"))}bindCardDrag(e){e.addEventListener("pointerdown",t=>{if(t.target.closest("button"))return;t.preventDefault(),e.setPointerCapture(t.pointerId);let i=this.root.getBoundingClientRect(),s=this.card.getBoundingClientRect(),r=s.left-i.left,o=s.top-i.top,a=t.clientX,l=t.clientY,c=d=>{this.cardPos={x:r+(d.clientX-a),y:o+(d.clientY-l)},this.card.style.transform=`translate3d(${this.cardPos.x}px, ${this.cardPos.y}px, 0)`},u=d=>{e.releasePointerCapture(d.pointerId),e.removeEventListener("pointermove",c),e.removeEventListener("pointerup",u)};e.addEventListener("pointermove",c),e.addEventListener("pointerup",u)})}update(e,t){let i=this.graphRadius*2.6,s=this.graphRadius*1.2;for(let{index:r,el:o}of this.hubEls){let a=this.renderer.projectNode(r,e,t);if(a.behind||a.x<0||a.x>e||a.y<0||a.y>t){o.setCssProps({opacity:"0"});continue}let l=this.renderer.cameraDistanceTo(r),c=Math.min(Math.max((i-l)/(i-s),0),1);o.style.opacity=c.toFixed(2),o.style.transform=`translate3d(${a.x.toFixed(1)}px, ${(a.y-14).toFixed(1)}px, 0)`}for(let{index:r,el:o}of this.neighborEls){let a=this.renderer.projectNode(r,e,t);o.style.opacity=a.behind?"0":"0.85",a.behind||(o.style.transform=`translate3d(${a.x.toFixed(1)}px, ${(a.y-12).toFixed(1)}px, 0)`)}if(this.hoverIndex>=0){let r=this.renderer.projectNode(this.hoverIndex,e,t);r.behind||(this.hoverEl.style.transform=`translate3d(${r.x.toFixed(1)}px, ${(r.y-18).toFixed(1)}px, 0)`)}if(this.cardIndex>=0&&!this.mobileCard&&!this.cardPos){let r=this.renderer.projectNode(this.cardIndex,e,t);if(!r.behind){let a=r.x+296>e?r.x-296:r.x+16,l=Math.min(Math.max(r.y-40,12),Math.max(t-this.card.clientHeight-12,12));this.card.style.transform=`translate3d(${a.toFixed(1)}px, ${l.toFixed(1)}px, 0)`}}}dispose(){this.root.remove(),this.hubEls=[],this.neighborEls=[]}};function ub(n){return n.replace(/^---\n[\s\S]*?\n---\n?/,"").replace(/!?\[\[([^\]|]+)(\|[^\]]+)?\]\]/g,"$1").replace(/\[([^\]]*)\]\([^)]*\)/g,"$1").replace(/[#*`>~_]|---/g,"").replace(/\s+/g," ").trim()}var Ps=class extends Hr{constructor(t,i,s,r){super(t);this.nodes=i;this.onPick=s;this.setPlaceholder(r??ne("search.placeholder"))}getSuggestions(t){let i=t.trim();if(!i)return[...this.nodes.entries()].filter(([,o])=>!o.unresolved&&!o.tag).sort((o,a)=>a[1].degree-o[1].degree).slice(0,20).map(([o,a])=>({index:o,node:a,score:0}));let s=su(i),r=[];for(let o=0;o<this.nodes.length;o++){let a=this.nodes[o];if(!a)continue;let l=s(a.name)??s(a.id);l&&r.push({index:o,node:a,score:l.score})}return r.sort((o,a)=>a.score-o.score||a.node.degree-o.node.degree).slice(0,50)}renderSuggestion(t,i){i.createDiv({text:t.node.name}),i.createDiv({cls:"gx-search-path",text:ne("search.hit",{path:t.node.unresolved?ne("search.unresolved"):t.node.id,n:t.node.degree})})}onChooseSuggestion(t){this.onPick(t.index)}};var um="_galaxy_bench";function dm(n,e){return new Promise(t=>{let i=[],s=performance.now(),r=s,o=a=>{i.push(a-s),s=a;let l=a-r;if(e?.(l),l<n)window.requestAnimationFrame(o);else{i.shift();let c=[...i].sort((h,f)=>h-f),u=i.reduce((h,f)=>h+f,0),d=c[Math.min(Math.floor(c.length*.95),c.length-1)]??0;t({frames:i.length,avgFps:i.length>0?1e3/(u/i.length):0,p95FrameMs:d,worstFrameMs:c[c.length-1]??0,durationMs:u})}};window.requestAnimationFrame(o)})}function fm(){let n=0,e=0,t=0,i=null;try{i=new PerformanceObserver(s=>{for(let r of s.getEntries())n++,t+=r.duration,r.duration>e&&(e=r.duration)}),i.observe({entryTypes:["longtask"]})}catch{}return{stop:()=>(i?.disconnect(),{count:n,longestMs:e,totalMs:t})}}async function Yh(n,e){let t=n.vault.adapter,i=An(um);await t.exists(i)||await t.mkdir(i);let s=An(`${um}/${e.scenario}-${Date.now()}.json`);return await t.write(s,JSON.stringify(e,null,2)),s}function Zh(n){return new Promise(e=>window.setTimeout(e,n))}var Gl=class{constructor(e){this.onFrame=e;this.owner=null;this.frameId=null;this.previousNow=null;this.generation=0;this.disposed=!1}setOwner(e){this.disposed||this.owner===e&&this.frameId!==null||(this.cancelScheduled(),this.owner=e,this.previousNow=null,this.schedule())}resetClock(){this.previousNow=null}schedule(){let e=this.owner;if(this.disposed||!e||this.frameId!==null)return;let t=++this.generation,i=0;i=e.requestAnimationFrame(s=>{if(this.disposed||this.owner!==e||this.generation!==t||this.frameId!==i)return;this.frameId=null;let r=this.previousNow;this.previousNow=s,this.onFrame(s,r),!this.disposed&&this.owner===e&&this.generation===t&&this.frameId===null&&this.schedule()}),this.frameId=i}cancelScheduled(){this.generation++,this.owner&&this.frameId!==null&&this.owner.cancelAnimationFrame(this.frameId),this.frameId=null}dispose(){this.disposed||(this.disposed=!0,this.cancelScheduled(),this.owner=null,this.previousNow=null)}};var Vl=class{constructor(e,t){this.target=e;this.onPausedChange=t;this.generation=0;this.observer=null;this.doc=null;this.onVisibilityChange=null;this.disposed=!1}bind(e,t){if(this.disposed)return;this.generation++,this.releaseCurrent();let i=this.generation,s=!0,r=()=>!this.disposed&&this.generation===i,o=()=>{r()&&this.onPausedChange(t.hidden||!s)},a=()=>o();this.doc=t,this.onVisibilityChange=a,t.addEventListener("visibilitychange",a);let l=e.IntersectionObserver,c=new l(u=>{!r()||this.observer!==c||(s=u[0]?.isIntersecting??!0,o())});this.observer=c,c.observe(this.target),o()}releaseCurrent(){this.observer?.disconnect(),this.observer=null,this.doc&&this.onVisibilityChange&&this.doc.removeEventListener("visibilitychange",this.onVisibilityChange),this.doc=null,this.onVisibilityChange=null}dispose(){this.disposed||(this.disposed=!0,this.generation++,this.releaseCurrent())}};var db=.8,fb=3200,Ls={self:1,d1:1,d2:.45,rest:.12},Hl=class{constructor(e,t,i,s){this.app=e;this.contentEl=t;this.settings=i;We(this,"store");We(this,"layout",new ll);We(this,"renderer",null);We(this,"director",null);We(this,"overlay",null);We(this,"panel",null);We(this,"tour",null);We(this,"frameLoop",null);We(this,"paused",!1);We(this,"benchMode",!1);We(this,"benchRunning",!1);We(this,"selected",-1);We(this,"topTagList",[]);We(this,"graphRadius",200);We(this,"wasSettled",!1);We(this,"restartLayoutAfterReveal",!1);We(this,"shot",null);We(this,"maskEl",null);We(this,"hudFrames",[]);We(this,"boundWin",null);We(this,"visibilityBinding",null);We(this,"disposeFns",[]);We(this,"saveSoon");We(this,"saveNow");We(this,"filterSoon");We(this,"tagHubsSoon");We(this,"colorFn",kr);We(this,"tier",Rs.high);We(this,"autoLow",!1);We(this,"lowFpsChecks",0);We(this,"highFpsChecks",0);We(this,"lastWatchdogAt",0);We(this,"disposed",!1);We(this,"onContextLost",null);this.store=new tl(e),this.saveNow=s,this.saveSoon=Cn(s,800,!0),this.filterSoon=Cn(r=>this.store.setFilterQuery(r),300,!1),this.tagHubsSoon=Cn(()=>this.store.setTagHubs(this.settings.showTagHubs,this.settings.tagHubLimit),180,!1)}get counts(){return{nodes:this.store.data.nodes.length,links:this.store.data.links.length}}async start(){if(this.store.init(this.settings.showUnresolved,this.settings.showOrphans,this.settings.showTags,this.settings.showTagHubs,this.settings.tagHubLimit,{hiddenFolders:this.settings.hiddenFolders,query:this.settings.filterQuery},()=>this.onDataChanged()),await this.store.ensureCacheReady(),this.disposed)return;this.store.rebuild(!1);let t=this.applyPositionCache()>=db,i=this.contentEl.createDiv({cls:"galaxy-view-canvas"});this.graphRadius=Ja(this.store.data.nodes.length)*1.6;let s=new Al(i,this.graphRadius);this.renderer=s,this.applyColorFn(),s.setData(this.store.data,this.store.positions),s.setGhostLinks(this.settings.showGhostEdges?this.store.ghostLinks:[]),this.initLayout(t?.06:1),this.director=new Pl(s.camera,s.renderer.domElement,{onFlyToSelected:()=>this.flyToSelected(),onResetView:()=>this.recenter()});let r=qn.find(a=>a.id==="galaxy")?.frameElevDeg;if(r!==void 0&&this.director.setFramingElev(r),this.overlay=new zl(this.contentEl,this.app,s,{openNote:a=>void this.app.workspace.openLinkText(a,"",!0),focusNode:a=>this.selectNode(a,!0),getSelectionDepth:()=>this.settings.selectionDepth,onSelectionDepth:a=>{this.settings.selectionDepth=a,this.saveSoon(),this.selected>=0&&this.selectNode(this.selected,!1)}}),this.overlay.setData(this.store.data,this.graphRadius),this.tour=new Ll({nodeCount:()=>this.store.data.nodes.length,degreeOf:a=>this.store.data.nodes[a]?.tag?0:this.store.data.nodes[a]?.degree??0,nodePosition:(a,l)=>s.nodePosition(a,l),graphRadius:()=>this.graphRadius,selectNode:(a,l)=>this.selectNode(a,l),clearSelection:()=>this.clearSelection(),recenter:()=>this.recenter(),flyPath:(a,l,c)=>this.director?.flyPath(a,l,c),beginIdleOrbit:()=>this.director?.beginFocusOrbit(null),onPath:()=>this.director?.onPath??!1,onStateChange:a=>{this.panel?.setTourRunning(a),this.director&&(this.director.tourActive=a)}}),this.applySettings(),this.applyPreset(),this.applyTier(),this.buildPanel(),this.applyTagLens(),this.bindPicking(s.renderer.domElement),this.bindContextLost(s.renderer.domElement),this.bindVisibility(),this.resize(),this.settings.colorGroups.length===0&&this.importColors(!1),t)this.playEstablishing();else{let a=this.computeFraming();this.director.setInitialFraming(a.center,a.radius)}let o=(a,l)=>{if(this.disposed)return;let c=qh(a,l),u=$p(a,l);if(!this.paused){if(!this.renderer?.revealing&&this.layout.step()&&this.renderer?.updatePositions(),this.restartLayoutAfterReveal||this.checkSettled(),!this.benchMode)try{this.tour?.tick(c),this.director?.update(a,c,u)}catch(f){this.tour?.abort(),this.director?.cancelMotion(),new gt(ne("notice.tourError",{msg:f instanceof Error?f.message:String(f)}))}this.stepShot(c),this.renderer?.render(u,c),this.restartLayoutAfterReveal&&!this.renderer?.revealing&&(this.restartLayoutAfterReveal=!1,this.initLayout(.06),this.wasSettled=!1);let{clientWidth:d,clientHeight:h}=this.contentEl;this.overlay?.update(d,h)}this.updateHud(a),this.watchdog(a)};this.frameLoop=new Gl(o),this.frameLoop.setOwner(this.boundWin??this.contentEl.ownerDocument.defaultView??window)}bindContextLost(e){let t=i=>{i.preventDefault(),this.contentEl.createDiv({cls:"gx-mask"}).createEl("button",{cls:"gx-mask-btn",text:"\u6E32\u67D3\u4E0A\u4E0B\u6587\u4E22\u5931\uFF0C\u70B9\u51FB\u91CD\u5EFA"}).addEventListener("click",()=>this.onContextLost?.())};e.addEventListener("webglcontextlost",t),this.disposeFns.push(()=>e.removeEventListener("webglcontextlost",t))}resize(){this.contentEl.ownerDocument.defaultView!==this.boundWin&&this.rebindVisibility();let{clientWidth:e,clientHeight:t}=this.contentEl;this.renderer?.resize(e,t)}applyPositionCache(){let e=this.settings.positionCache,t=this.store.data.nodes;if(t.length===0)return 0;let i=0;return t.forEach((s,r)=>{let o=e[s.id];o&&(this.store.positions[r*3]=o[0],this.store.positions[r*3+1]=o[1],this.store.positions[r*3+2]=o[2],i++)}),i/t.length}checkSettled(){let e=this.layout.isSettled();if(e&&!this.wasSettled){this.renderer?.refreshClusterClouds();let t={},i=this.store.positions;this.store.data.nodes.forEach((s,r)=>{t[s.id]=[Math.round((i[r*3]??0)*10)/10,Math.round((i[r*3+1]??0)*10)/10,Math.round((i[r*3+2]??0)*10)/10]}),this.settings.positionCache=t,this.saveSoon()}this.wasSettled=e}playEstablishing(){let e=this.renderer,t=this.director;!e||!t||(this.maskEl=this.contentEl.createDiv({cls:"gx-mask"}),this.maskEl.createDiv({cls:"gx-mask-text",text:"\u6784\u5EFA\u661F\u56FE\u2026"}),window.setTimeout(()=>{if(!this.maskEl)return;this.maskEl.addClass("is-fading"),window.setTimeout(()=>{this.maskEl?.remove(),this.maskEl=null},650);let i=this.computeFraming(),s=i.radius*.5,r=10*Math.PI/180;e.camera.position.set(i.center.x+s*Math.cos(r),i.center.y+s*Math.sin(r),i.center.z+s*.2),t.target.copy(i.center),t.resetView(i.center,i.radius,()=>t.beginFocusOrbit(null)),this.layout.isSettled()||(this.layout.dispose(),this.restartLayoutAfterReveal=!0),e.playReveal(2600),this.frameLoop?.resetClock(),this.shot={elapsedMs:0,durMs:fb,fromBloom:this.settings.bloom.strength*1.8}},450))}stepShot(e){if(!this.shot||!this.renderer)return;this.shot.elapsedMs+=Xn(e)*1e3;let t=Or(this.shot.elapsedMs,this.shot.durMs),i=this.shot.fromBloom+(this.settings.bloom.strength-this.shot.fromBloom)*t;this.renderer.setBloomStrength(i),t>=1&&(this.shot=null)}applyColorFn(e){let t=this.settings.colorGroups;Ip(this.store.folders.map(s=>s.folder),s=>Dp(s,t));let i=e??(t.length>0?Cs(t):kr);this.colorFn=this.settings.showTags&&this.settings.colorByTag?Rp(i):i,this.renderer?.setColorFn(this.colorFn),this.panel?.refreshFolders()}folderHex(e){if(e==="")return"#9aa4b2";let t={id:`${e}/`,name:e,folderTop:e,degree:0,inDegree:0,outDegree:0,fileSize:0,tags:[],unresolved:!1,tag:!1};return`#${this.colorFn(t).getHexString()}`}onDataChanged(){this.topTagList=Ka(this.store.data,12,this.settings.tagLens),this.renderer&&(this.restartLayoutAfterReveal=!1,this.tour?.abort(),this.selected=-1,this.renderer.setFocus(null),this.renderer.setSelectedLinks([],[]),this.overlay?.setSelection(-1,new Set),this.applyColorFn(),this.renderer.setData(this.store.data,this.store.positions),this.renderer.setGhostLinks(this.settings.showGhostEdges?this.store.ghostLinks:[]),this.overlay?.setData(this.store.data,this.graphRadius),this.applyTagLens(),this.panel?.refreshTags(),this.panel?.setFilterEmpty(this.store.isFiltered()&&this.store.data.nodes.length===0),this.initLayout(.3),this.wasSettled=!1)}initLayout(e){let t=Tr(this.settings.physics);try{this.layout.init(this.store.data,this.store.positions,t,e)}catch{if(this.layout instanceof Dr)throw new Error("layout init failed");this.layout.dispose(),this.layout=new Dr,this.layout.init(this.store.data,this.store.positions,t,e),new gt(ne("notice.workerFallback"))}}pickTier(){if(Ds.isMobile)return Rs.mobile;let e=this.settings.qualityOverride;return e==="high"||e==="low"||e==="mobile"?Rs[e]:this.autoLow?Rs.low:Rs.high}applyTier(){let e=this.tier.id;this.tier=this.pickTier(),this.tier.id==="mobile"&&this.tour?.abort(),this.renderer?.applyTier(this.tier,this.settings.bloom.strength),this.overlay?.setBudgets(this.tier.hubLabels,this.tier.neighborLabels,this.tier.id==="mobile"),this.contentEl.toggleClass("gx-mobile",this.tier.id==="mobile");let t=Qa(this.app.vault.getFiles()).length;this.store.setCaps(this.tier.nodeCap,this.tier.linkCap),this.tier.nodeCap!==null&&t>this.tier.nodeCap&&e!==this.tier.id&&new gt(ne("notice.mobileCap",{n:this.tier.nodeCap,total:t}))}watchdog(e){if(Ds.isMobile||this.settings.qualityOverride!=="auto"||!this.layout.isSettled()||this.benchRunning||this.paused||e-this.lastWatchdogAt<5e3)return;this.lastWatchdogAt=e;let t=this.hudFrames.length;t<=0||(this.autoLow?t>55?(this.highFpsChecks++,this.lowFpsChecks=0,this.highFpsChecks>=4&&(this.autoLow=!1,this.highFpsChecks=0,this.applyTier())):this.highFpsChecks=0:t<30?(this.lowFpsChecks++,this.highFpsChecks=0,this.lowFpsChecks>=3&&(this.autoLow=!0,this.lowFpsChecks=0,this.applyTier(),new gt(ne("notice.watchdog")))):this.lowFpsChecks=0)}applySettings(){let e=this.settings;this.renderer?.setBloomParams(e.bloom),this.renderer?.setNodeScale(e.look.nodeSize),this.renderer?.setLinkOpacity(e.look.linkOpacity),this.renderer?.setLinkCurve(e.look.linkCurve),this.renderer?.setSizeMode(e.look.sizeBy),this.renderer?.setStarfieldEnabled(e.showStarfield),this.syncNebulaTint(),this.renderer?.setSpace(e.space),this.renderer&&(this.renderer.twinkleFreq=e.look.twinkle),this.director&&(this.director.cruiseEnabled=e.cruise,this.director.cruiseSpeed=e.cruiseSpeed)}syncNebulaTint(){let e=this.settings.colorGroups,t=e[0]?.color??"#46d4dc",i=e[1]?.color??e[0]?.color??"#9a7fe0";this.renderer?.setNebulaTint(t,i)}applyStylePreset(e){Object.assign(this.settings.bloom,e.bloom),Object.assign(this.settings.physics,e.physics),Object.assign(this.settings.look,e.look),Object.assign(this.settings.space,e.space),this.settings.showStarfield=e.starfield,this.settings.activePreset=e.id,this.applySettings();let t=Ms.find(i=>i.id===e.theme);t&&this.applyColorTheme(t),this.layout.updateParams(Tr(this.settings.physics)),this.wasSettled=!1,e.frameElevDeg!==void 0&&this.director?.setFramingElev(e.frameElevDeg),this.saveSoon()}previewStylePreset(e){let t=this.renderer;if(!t)return;t.setBloomParams(e.bloom),t.setNodeScale(e.look.nodeSize),t.setLinkOpacity(e.look.linkOpacity),t.setLinkCurve(e.look.linkCurve),t.twinkleFreq=e.look.twinkle,t.setSizeMode(e.look.sizeBy),t.setStarfieldEnabled(e.starfield),t.setSpace(e.space);let i=Ms.find(s=>s.id===e.theme);if(i&&this.settings.colorGroups.length>0){let s=this.settings.colorGroups.map((r,o)=>({...r,color:i.colors[o%i.colors.length]??r.color}));this.applyColorFn(Cs(s)),t.recolor()}}endStylePreview(){let e=this.renderer;if(!e)return;let t=this.settings;e.setBloomParams(t.bloom),e.setNodeScale(t.look.nodeSize),e.setLinkOpacity(t.look.linkOpacity),e.setLinkCurve(t.look.linkCurve),e.twinkleFreq=t.look.twinkle,e.setSizeMode(t.look.sizeBy),e.setStarfieldEnabled(t.showStarfield),e.setSpace(t.space),this.applyColorFn(),e.recolor()}saveCurrentAsPreset(){let e=this.settings.customPresets.length+1,t=`custom-${Date.now().toString(36)}`,i={id:t,name:ne("mine.name",{n:e}),nameEn:ne("mine.name",{n:e}),starfield:this.settings.showStarfield,space:{...this.settings.space},theme:this.settings.colorTheme,bloom:{...this.settings.bloom},physics:{...this.settings.physics},look:{...this.settings.look}};this.settings.customPresets.push(i),this.settings.activePreset=t,this.saveNow(),this.panel?.refreshPresets()}moveCustomPreset(e,t){let i=this.settings.customPresets,s=e+t;if(s<0||s>=i.length)return;let r=i[e];i[e]=i[s],i[s]=r,this.saveNow(),this.panel?.refreshPresets()}deleteCustomPreset(e){let t=this.settings.customPresets.splice(e,1)[0];t&&this.settings.activePreset===t.id&&(this.settings.activePreset=""),this.saveNow(),this.panel?.refreshPresets()}renameCustomPreset(e,t){let i=this.settings.customPresets[e];if(!i)return;let s=t.trim();s&&(i.name=s,i.nameEn=s,this.saveNow(),this.panel?.refreshPresets())}restorePresetSection(e){let t=[...qn,...this.settings.customPresets].find(i=>i.id===this.settings.activePreset);if(t){if(e==="bloom")Object.assign(this.settings.bloom,t.bloom);else if(e==="physics")Object.assign(this.settings.physics,t.physics);else if(e==="space")Object.assign(this.settings.space,t.space),this.settings.showStarfield=t.starfield;else{Object.assign(this.settings.look,t.look);let i=Ms.find(s=>s.id===t.theme);i&&this.applyColorTheme(i)}this.applySettings(),e==="physics"&&(this.layout.updateParams(Tr(this.settings.physics)),this.wasSettled=!1),this.saveSoon(),this.panel?.refreshAll()}}recenter(){this.clearSelection();let e=this.computeFraming();this.director?.resetView(e.center,e.radius,()=>this.director?.beginFocusOrbit(null))}computeFraming(){let e=this.renderer,t=this.store.data.nodes.length;if(!e||t===0)return{center:new P,radius:this.graphRadius};let i=new P,s=new P;for(let a=0;a<t;a++)s.add(e.nodePosition(a,i));s.divideScalar(t);let r=new Float64Array(t);for(let a=0;a<t;a++)r[a]=e.nodePosition(a,i).distanceTo(s);r.sort();let o=Math.min(t-1,Math.floor(t*.95));return{center:s,radius:Math.max(r[o]??this.graphRadius,this.graphRadius*.3)}}applyColorTheme(e){let t=this.settings.colorGroups;if(t.length===0){let i=new Map;for(let s of this.store.data.nodes)s.folderTop&&!s.unresolved&&!s.tag&&i.set(s.folderTop,(i.get(s.folderTop)??0)+1);t=[...i.entries()].sort((s,r)=>r[1]-s[1]).slice(0,9).map(([s])=>({query:`path:${s}`,color:"#9aa4b2"})),this.settings.colorGroups=t}t.forEach((i,s)=>i.color=e.colors[s%e.colors.length]??i.color),this.settings.colorTheme=e.id,this.applyColorFn(Cs(t)),this.renderer?.recolor(),this.syncNebulaTint(),this.saveSoon()}playRevealManually(){if(!this.layout.isSettled()){new gt(ne("notice.notSettled"));return}this.renderer?.playReveal(),this.frameLoop?.resetClock()}shuffleColors(){let e=this.settings.colorGroups;if(e.length<2){new gt(ne("notice.needImport"));return}let t=e.map(i=>i.color);for(let i=t.length-1;i>0;i--){let s=Math.floor(Math.random()*(i+1));[t[i],t[s]]=[t[s],t[i]]}e.forEach((i,s)=>i.color=t[s]??i.color),this.settings.colorTheme="custom",this.applyColorFn(Cs(e)),this.renderer?.recolor(),this.syncNebulaTint(),this.saveSoon()}applyPreset(){if(!this.renderer)return;let e=this.contentEl.ownerDocument.body.hasClass("theme-dark"),t=this.settings.preset==="deep-space"||e?Tl:qp;this.renderer.applyTokens(t,this.settings.bloom.strength),this.panel?.setPanelTheme(t.id==="daylight"?"gx-theme-light":"gx-theme-dark"),this.contentEl.toggleClass("gx-daylight",t.id==="daylight")}onCssChange(){this.settings.preset==="adaptive"&&this.applyPreset()}async importColors(e){let t=await Kd(this.app);if(!t||t.length===0){e&&new gt(ne("notice.noColorGroups"));return}this.settings.colorGroups=t,this.applyColorFn(Cs(t)),this.renderer?.recolor(),this.syncNebulaTint(),this.saveSoon(),e&&new gt(ne("notice.imported",{n:t.length}))}openSearch(){new Ps(this.app,this.store.data.nodes,e=>this.selectNode(e,!0)).open()}selectNode(e,t){let i=this.renderer,s=this.director;if(!i||!s)return;this.selected=e;let{depthOf:r,linkTier1:o,linkTier2:a}=nf(this.store.adjacency,e,this.settings.selectionDepth),l=[];for(let[c,u]of r)u===1&&l.push(c);if(i.setFocus(c=>{let u=r.get(c);return u===void 0?Ls.rest:u===0?Ls.self:u===1?Ls.d1:Ls.d2}),i.setSelectedLinks(o,a),this.overlay?.setSelection(e,new Set(l)),t){let c=i.nodePosition(e,new P),u=new P,d=0,h=new P;for(let m of l)u.add(i.nodePosition(m,h)),d++;let f=d>0?u.divideScalar(d).sub(c):null;s.flyTo(c,i.nodeRadius(e),()=>s.beginFocusOrbit(f))}}cycleSelectionDepth(){this.settings.selectionDepth=this.settings.selectionDepth===1?2:1,this.saveSoon(),this.selected>=0&&this.selectNode(this.selected,!1)}clearSelection(){this.selected=-1,this.overlay?.setSelection(-1,new Set),this.applyTagLens()}applyTagLens(){let e=Yd(this.store.data,this.store.adjacency,this.settings.showTags,this.settings.tagLens);if(this.settings.tagLens!==e.id&&(this.settings.tagLens=e.id,this.saveSoon()),this.panel?.refreshTags(),!(this.selected>=0)){if(!e.focus){this.renderer?.setFocus(null),this.renderer?.setSelectedLinks([],[]);return}this.renderer?.setFocus(t=>e.focus?.nodeIndices.has(t)?Ls.self:Ls.rest),this.renderer?.setSelectedLinks(e.focus.linkIndices,[])}}toggleTagLens(e){this.settings.showTags&&(this.settings.tagLens=qd(this.settings.tagLens,e),this.applyTagLens(),this.saveSoon())}toggleTour(){if(this.tour)try{if(this.tour.isRunning){this.tour.stop();return}this.tour.startWander(this.settings.tour.speed),new gt(this.tour.isRunning?ne("notice.tourStart"):ne("notice.tourEmpty"))}catch(e){this.tour?.abort(),new gt(ne("notice.tourError",{msg:e instanceof Error?e.message:String(e)}))}}startConnectTwo(){let e=this.store.data.nodes;if(e.length<2){new gt(ne("notice.tourEmpty"));return}new gt(ne("notice.guidedPick")),new Ps(this.app,e,t=>{new Ps(this.app,e,i=>{let s=tf(this.store.adjacency,t,i);if(s.length<2){new gt(ne("notice.noPath"));return}this.tour?.startGuided(s,this.settings.tour.speed),this.tour?.isRunning&&new gt(ne("notice.tourStart"))},ne("search.pickEnd")).open()},ne("search.pickStart")).open()}setTourSpeed(){this.tour?.setSpeed(this.settings.tour.speed),this.saveSoon()}flyToSelected(){if(this.selected<0||!this.renderer||!this.director)return;let e=this.renderer.nodePosition(this.selected,new P);this.director.flyTo(e,this.renderer.nodeRadius(this.selected))}bindPicking(e){let t=0,i=0,s=u=>{t=u.clientX,i=u.clientY},r=u=>{if(u.button!==0||u.ctrlKey||u.metaKey||Math.hypot(u.clientX-t,u.clientY-i)>5)return;let d=e.getBoundingClientRect(),h=this.renderer?.pickNearest(u.clientX-d.left,u.clientY-d.top,d.width,d.height,14)??-1;h>=0?this.selectNode(h,!0):this.clearSelection()},o=!1,a=u=>{let d=this.tier.hoverThrottleMs;d===null||o||(o=!0,window.setTimeout(()=>{o=!1;let h=this.renderer;if(!h)return;let f=e.getBoundingClientRect(),m=h.pickNearest(u.clientX-f.left,u.clientY-f.top,f.width,f.height,10);this.overlay?.setHover(m),e.style.cursor=m>=0?"pointer":"default"},d))},l=u=>{u.key==="Escape"&&(this.clearSelection(),u.preventDefault())},c=u=>{if(u.button!==0||this.selected<0)return;let d=this.store.data.nodes[this.selected];d&&!d.unresolved&&!d.tag&&this.app.workspace.openLinkText(d.id,"",!0)};e.addEventListener("pointerdown",s),e.addEventListener("pointerup",r),e.addEventListener("pointermove",a),e.addEventListener("keydown",l),e.addEventListener("dblclick",c),this.disposeFns.push(()=>{e.removeEventListener("pointerdown",s),e.removeEventListener("pointerup",r),e.removeEventListener("pointermove",a),e.removeEventListener("keydown",l),e.removeEventListener("dblclick",c)})}bindVisibility(){this.visibilityBinding=new Vl(this.contentEl,e=>{this.paused!==e&&this.frameLoop?.resetClock(),this.paused=e}),this.rebindVisibility()}rebindVisibility(){let e=this.contentEl.ownerDocument,t=e.defaultView??window;this.boundWin!==t&&(this.hudFrames=[],this.lastWatchdogAt=0,this.lowFpsChecks=0,this.highFpsChecks=0),this.boundWin=t,this.visibilityBinding?.bind(t,e),this.frameLoop?.setOwner(t)}buildPanel(){this.panel=new Bl(this.contentEl,this.settings,{onBloom:()=>{this.renderer?.setBloomParams(this.settings.bloom),this.saveSoon()},onPhysics:()=>{this.layout.updateParams(Tr(this.settings.physics)),this.wasSettled=!1,this.saveSoon()},onLook:()=>{this.renderer?.setNodeScale(this.settings.look.nodeSize),this.renderer?.setLinkOpacity(this.settings.look.linkOpacity),this.renderer?.setLinkCurve(this.settings.look.linkCurve),this.renderer&&(this.renderer.twinkleFreq=this.settings.look.twinkle),this.saveSoon()},onSpace:()=>{this.renderer?.setSpace(this.settings.space),this.saveSoon()},onSizeBy:()=>{this.renderer?.setSizeMode(this.settings.look.sizeBy),this.saveSoon()},onCruise:e=>{this.director&&(this.director.cruiseEnabled=e),this.saveSoon()},onPresetHover:e=>this.previewStylePreset(e),onPresetHoverEnd:()=>this.endStylePreview(),onSavePreset:()=>this.saveCurrentAsPreset(),onMovePreset:(e,t)=>this.moveCustomPreset(e,t),onDeletePreset:e=>this.deleteCustomPreset(e),onRenamePreset:(e,t)=>this.renameCustomPreset(e,t),onRestoreSection:e=>this.restorePresetSection(e),onShowUnresolved:e=>{this.store.setIncludeUnresolved(e),this.saveSoon()},onImportColors:()=>void this.importColors(!0),onShuffleColors:()=>this.shuffleColors(),onColorTheme:e=>this.applyColorTheme(e),onRecenter:()=>this.recenter(),onReveal:()=>this.playRevealManually(),onShowOrphans:e=>{this.store.setIncludeOrphans(e),this.saveSoon()},onShowTags:e=>{e||(this.settings.tagLens=null),this.store.setIncludeTags(e),this.saveSoon()},onTagLens:e=>this.toggleTagLens(e),getTopTags:()=>this.topTagList,onTagColorMode:()=>{this.applyColorFn(),this.renderer?.recolor(),this.saveSoon()},onTagHubs:()=>{this.tagHubsSoon.cancel(),this.store.setTagHubs(this.settings.showTagHubs,this.settings.tagHubLimit),this.saveSoon()},onTagHubLimit:()=>{this.tagHubsSoon(),this.saveSoon()},onResetTags:()=>this.resetTags(),onHiddenFolders:e=>{this.store.setHiddenFolders(e),this.saveSoon()},onFilter:e=>{this.filterSoon(e),this.saveSoon()},onStarfield:e=>{this.renderer?.setStarfieldEnabled(e),this.saveSoon()},onStylePreset:e=>this.applyStylePreset(e),onCruiseSpeed:()=>{this.director&&(this.director.cruiseSpeed=this.settings.cruiseSpeed),this.saveSoon()},onQuality:()=>{this.autoLow=!1,this.lowFpsChecks=0,this.highFpsChecks=0,this.applyTier(),this.saveSoon()},onSearch:()=>this.openSearch(),onTourToggle:()=>this.toggleTour(),onConnectTwo:()=>this.startConnectTwo(),onTourSpeed:()=>this.setTourSpeed(),onSectionToggle:(e,t)=>{this.settings.panelSections[e]=t,this.saveSoon()},getFolders:()=>this.store.folders,folderColorHex:e=>this.folderHex(e),onLanguage:e=>this.setLanguage(e),onPanelWidth:e=>{this.settings.panelWidth=e,this.saveSoon()},onReset:()=>{let e=qn.find(t=>t.id==="galaxy");this.settings.cruise=$i.cruise,this.settings.cruiseSpeed=$i.cruiseSpeed,e&&this.applyStylePreset(e),this.director&&(this.director.cruiseEnabled=this.settings.cruise,this.director.cruiseSpeed=this.settings.cruiseSpeed)},runScenario:e=>void this.runScenario(e)})}resetTags(){this.settings.tagLens=null,this.settings.colorByTag=$i.colorByTag,this.settings.showTagHubs=$i.showTagHubs,this.settings.tagHubLimit=$i.tagHubLimit,this.tagHubsSoon.cancel(),this.applyColorFn(),this.renderer?.recolor(),this.store.setTagHubs(this.settings.showTagHubs,this.settings.tagHubLimit),this.clearSelection(),this.panel?.refreshAll(),this.saveSoon()}rebuildPanel(){this.panel?.dispose(),this.panel=null,this.buildPanel()}setLanguage(e){this.settings.language=e,Nl(Fl(e)),this.saveSoon(),this.rebuildPanel(),this.selected>=0&&this.selectNode(this.selected,!1)}syncFromSettings(){this.applySettings(),this.applyPreset(),this.autoLow=!1,this.lowFpsChecks=0,this.highFpsChecks=0,this.applyTier(),this.store.setIncludeOrphans(this.settings.showOrphans),this.store.setIncludeUnresolved(this.settings.showUnresolved),this.store.setTagHubs(this.settings.showTagHubs,this.settings.tagHubLimit),this.store.setIncludeTags(this.settings.showTags),this.store.setShowGhostEdges(this.settings.showGhostEdges),this.applyColorFn(),this.renderer?.recolor(),this.applyTagLens(),this.panel?.refreshAll()}updateHud(e){for(this.hudFrames.push(e);this.hudFrames.length>0&&e-(this.hudFrames[0]??0)>1e3;)this.hudFrames.shift();if(e%500>250)return;let t=this.counts;this.panel?.statsEl?.setText(ne("hud.notes",{n:t.nodes})),this.panel?.advStatsEl?.setText(`${this.hudFrames.length} fps \xB7 ${this.renderer?.drawCalls??0} calls \xB7 ${t.nodes}n/${t.links}l \xB7 ${this.layout.isSettled()?ne("hud.settled"):ne("hud.layouting")}`)}waitSettle(e=12e4){return new Promise(t=>{let i=performance.now(),s=()=>{this.layout.isSettled()||performance.now()-i>e?t():window.setTimeout(s,100)};s()})}async runScenario(e){if(this.benchRunning||!this.renderer||!this.director)return null;this.benchRunning=!0;try{return e==="S2"?await this.benchColdLayout():await this.benchOrbit(e)}finally{this.benchRunning=!1}}async benchOrbit(e){let t=this.renderer,i=this.director;if(!t||!i)throw new Error("not ready");let s=e==="S3";this.store.getIncludeUnresolved()!==s&&this.store.setIncludeUnresolved(s),new gt(`${e}\uFF1A\u7B49\u5F85\u5E03\u5C40\u6C89\u964D\u2026`),await this.waitSettle(),t.getBloomStrength()<.01&&t.setBloomStrength(.9),await Zh(300),this.benchMode=!0;let r=i.target.clone(),o=new ri().setFromVector3(t.camera.position.clone().sub(r));new gt(`${e}\uFF1A20s \u73AF\u7ED5\u6D4B\u5E27\u7387\u2026`);let a=await dm(2e4,c=>{let u=o.theta+c/2e4*Math.PI*2;t.camera.position.setFromSpherical(new ri(o.radius,o.phi,u)).add(r),t.camera.lookAt(r)});this.benchMode=!1;let l={scenario:e,timestamp:new Date().toISOString(),nodes:this.counts.nodes,links:this.counts.links,bloom:t.getBloomStrength()>0,drawCalls:t.drawCalls,renderer:"aggregate",...a};return await Yh(this.app,l),new gt(`${e} \u5B8C\u6210\uFF1Aavg ${a.avgFps.toFixed(1)} fps \xB7 ${t.drawCalls} calls`),l}async benchColdLayout(){new gt("S2\uFF1A\u51B7\u5E03\u5C40\u5F00\u59CB\uFF08\u9884\u7B97\u5316 tick\uFF0C\u671F\u95F4\u754C\u9762\u5E94\u4FDD\u6301\u53EF\u7528\uFF09\u2026"),this.store.getIncludeUnresolved()&&this.store.setIncludeUnresolved(!1),await Zh(300);let e=fm(),t=performance.now();this.settings.positionCache={},this.store.rebuild(!1),this.initLayout(1),this.wasSettled=!1,await this.waitSettle();let i=performance.now()-t,s=this.layout.ticks,r=e.stop(),o={scenario:"S2",timestamp:new Date().toISOString(),nodes:this.counts.nodes,links:this.counts.links,bloom:(this.renderer?.getBloomStrength()??0)>0,renderer:"aggregate",settleMs:i,ticks:s,avgTickMs:s>0?i/s:-1,longTaskCount:r.count,longestTaskMs:r.longestMs,longTaskTotalMs:r.totalMs};return await Yh(this.app,o),new gt(`S2 \u5B8C\u6210\uFF1A\u6C89\u964D ${(i/1e3).toFixed(1)}s / ${s} ticks\uFF0C\u6700\u957F\u963B\u585E ${r.longestMs.toFixed(0)}ms`),o}dispose(){if(!this.disposed){this.disposed=!0,this.tagHubsSoon.cancel(),this.store.unload(),this.frameLoop?.dispose(),this.frameLoop=null,this.visibilityBinding?.dispose(),this.visibilityBinding=null,this.boundWin=null;for(let e of this.disposeFns)e();this.disposeFns=[],this.maskEl?.remove(),this.maskEl=null,this.restartLayoutAfterReveal=!1,this.overlay?.dispose(),this.overlay=null,this.director?.dispose(),this.director=null,this.layout.dispose(),this.renderer?.dispose(),this.renderer=null,this.panel?.dispose(),this.panel=null}}};async function pb(n){let e=document.getElementById("galaxy"),t=new Map,i=new Map,s=[],r=!1,o=null,a=!0,l=!1,c=!1,u="rescue.galaxy-view.v1."+n.account,d;try{d=JSON.parse(localStorage.getItem(u))}catch{}let h=Zd(d);Object.assign(h,{filterQuery:"",showOrphans:!0,showUnresolved:!1,showTags:!1,tagLens:null}),!d&&matchMedia("(prefers-reduced-motion:reduce)").matches&&(h.cruise=!1);let f=h.cruise,m=Math.min(3,Math.max(.2,h.cruiseSpeed));Object.defineProperty(h,"cruiseSpeed",{enumerable:!0,get:()=>m,set(k){m=k,n.rotationSpeedChanged(k)}}),Object.defineProperty(h,"cruise",{enumerable:!0,get:()=>f,set(k){f=!!k,n.rotationChanged(f),x.director&&(x.director.cruiseEnabled=f,f&&!r&&x.director.beginFocusOrbit(null))}}),Nl(Fl(h.language));let v={on(){return{off(){}}}},g={...v,resolvedLinks:{},unresolvedLinks:{},getFileCache:k=>({tags:["#"+k.node.kind]})},p=k=>(k.docs?.[0]||"").replace(/[\\/]/g,"\uFF0F"),y=()=>JSON.stringify({colorGroups:[...new Set(s.map(k=>p(k.node)))].map((k,G)=>({query:"path:"+k,color:{rgb:[12240342,13812907,11518683,13226968,12826574][G%5]}}))}),S={vault:{...v,getFiles:()=>s,getAbstractFileByPath:k=>t.get(k),configDir:".obsidian",adapter:{exists:async k=>k===".obsidian/graph.json",read:async()=>y()},cachedRead:async k=>n.excerpt(k.node.id)},metadataCache:g,workspace:{openLinkText(k){let G=t.get(k);G&&x.beginReading(k)&&n.openNote(G.node.id)}}};function T(k,G){t.clear(),i.clear(),s=k.map(U=>{let B=p(U)+"/"+encodeURIComponent(U.id)+".md",Y=n.sources.find(le=>le.name===U.docs[0]),j=new gi({node:U,path:B,extension:"md",basename:U.title,stat:{size:U.kind==="\u6587\u6863"&&Y?.bytes||0,mtime:Date.parse(Y?.updated)}});return i.set(U.id,j),t.set(B,j),j});let L=Object.create(null);for(let U of G){let B=i.get(U.src),Y=i.get(U.dst);if(B&&Y){let j=L[B.path]??=Object.create(null);j[Y.path]=(j[Y.path]||0)+1}}g.resolvedLinks=L}class w extends Hl{updateChart(){let{nodes:G,links:L}=this.store.data,U=0;for(let B of L)U+=g.resolvedLinks[G[B.source].id]?.[G[B.target].id]||0;n.updateStats(G.length,U)}buildPanel(){super.buildPanel(),this.panel.body.prepend(n.chart),this.updateChart()}beginReading(G){let L=this.store.data.nodes.findIndex(j=>j.id===G);if(L<0||!this.renderer||!this.director)return!1;this.tour?.isRunning&&this.tour.stop();let U=this.renderer.camera,B=this.director.target;r||(o={position:U.position.clone(),target:B.clone(),up:U.up.clone()}),this.director.markInput(),this.director.reading=r=!0,L!==this.selected&&super.selectNode(L,!1),this.overlay?.setSelection(-1,new Set);let Y=this.renderer.nodePosition(L,B.clone());return U.position.add(Y.clone().sub(B)),B.copy(Y),U.lookAt(Y),!0}endReading(G=!1){if(r){if(r=!1,this.director.reading=!1,this.director.markInput(),G&&o){let L=this.renderer.camera;this.director.target.copy(o.target),L.position.copy(o.position),L.up.copy(o.up),L.lookAt(o.target),this.selected>=0&&super.selectNode(this.selected,!1)}o=null}}selectNode(G,L){let U=this.store.data.nodes[G];if(!U)return;let B=t.get(U.id);this.endReading(),l&&this.director?.markInput(),super.selectNode(G,L&&!l),a&&!this.tour?.isRunning&&n.preview(B?.node.id||"")}clearSelection(){this.endReading(),super.clearSelection(),a&&n.preview("")}onDataChanged(){r&&this.clearSelection(),super.onDataChanged(),this.panel&&this.updateChart()}toggleTour(){this.tour?.isRunning||this.clearSelection(),super.toggleTour()}}function R(){try{localStorage.setItem(u,JSON.stringify(h))}catch{}}T(n.nodes,n.edges);let x=new w(S,e,h,R);e.addEventListener("pointerdown",k=>{k.target.tagName!=="CANVAS"||!x.director||(x.tour?.isRunning&&x.tour.stop(),x.director.pointerHeld=!0,x.director.markInput())},!0);let A=()=>{x.director?.pointerHeld&&(x.director.pointerHeld=!1,x.director.markInput())};window.addEventListener("pointerup",A,!0),window.addEventListener("pointercancel",A,!0),window.addEventListener("blur",A),e.addEventListener("pointerup",k=>{k.target.tagName==="CANVAS"&&(l=!0,setTimeout(()=>{l=!1},0))},!0);let D;function C(){c||(c=!0,D?.disconnect(),a=!1,window.removeEventListener("pointerup",A,!0),window.removeEventListener("pointercancel",A,!0),window.removeEventListener("blur",A),x.dispose(),R())}window.addEventListener("pagehide",C,{once:!0});try{await x.start()}catch(k){throw C(),k}if(c)throw Error("\u56FE\u8C31\u5DF2\u5173\u95ED");n.rotationChanged(f),n.rotationSpeedChanged(m),f&&x.director?.beginFocusOrbit(null),D=new ResizeObserver(()=>{c||x.resize()}),D.observe(e);let N=null;return{searchableNodes(){return x.store.data.nodes.map(k=>t.get(k.id)?.node).filter(Boolean)},closeReader(){x.endReading(!0)},setRotation(k){h.cruise=k,x.panel?.refreshAll(),R()},setRotationSpeed(k){h.cruiseSpeed=k,x.director.cruiseSpeed=k,x.panel?.refreshAll(),x.saveSoon()},setData(k,G,L){let U=JSON.stringify([L.doc,k.map(Y=>Y.id)]);if(U===N)return;let B=N===null;if(N=U,!(B&&k.length===n.nodes.length&&!L.doc)){a=!1;try{x.clearSelection(),T(k,G),x.store.rebuild(!0),x.recenter()}finally{a=!0}}},select(k,G){let L=k?x.store.data.nodes.findIndex(U=>t.get(U.id)?.node.id===k):-1;a=!1;try{L>=0&&(G||L!==x.selected)?x.selectNode(L,G):!k&&(r||x.selected>=0)&&x.clearSelection()}finally{a=!0}return L>=0},fit(){x.clearSelection(),x.recenter()},zoom(k){let G=x.renderer?.camera,L=x.director?.target;G&&L&&(x.director.markInput(),G.position.sub(L).multiplyScalar(1/k).add(L))},destroy:C}}window.mountGalaxy=pb;})();
