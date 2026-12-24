import{a as I2,b as O5,c as y5,d as w5}from"./chunk-BBHSDOLE.js";import{a as s1,b as k5,c as P5,d as A2,e as T5,f as B5,g as F5,h as R5,i as n2,j as d2,m as X1,n as _1,o as _5,p as D5,q as E5}from"./chunk-Q4QJNEKT.js";import{a as E2,b as J3,c as g5,d as K1,e as a2,f as j1,g as o2,h as b5}from"./chunk-TG3SGD6I.js";var X5=J3((j0,j5)=>{var T=E5(),K5={};(function(){"use strict";function e(C){return this instanceof e?(this._canvas=C=typeof C=="string"?document.getElementById(C):C,this._ctx=C.getContext("2d"),this._width=C.width,this._height=C.height,this._max=1,void this.clear()):new e(C)}e.prototype={defaultRadius:25,defaultGradient:{.4:"blue",.6:"cyan",.7:"lime",.8:"yellow",1:"red"},data:function(C,H){return this._data=C,this},max:function(C){return this._max=C,this},add:function(C){return this._data.push(C),this},clear:function(){return this._data=[],this},radius:function(C,H){H=H||15;var V=this._circle=document.createElement("canvas"),L=V.getContext("2d"),r=this._r=C+H;return V.width=V.height=2*r,L.shadowOffsetX=L.shadowOffsetY=200,L.shadowBlur=H,L.shadowColor="black",L.beginPath(),L.arc(r-200,r-200,C,0,2*Math.PI,!0),L.closePath(),L.fill(),this},gradient:function(C){var H=document.createElement("canvas"),V=H.getContext("2d"),L=V.createLinearGradient(0,0,0,256);H.width=1,H.height=256;for(var r in C)L.addColorStop(r,C[r]);return V.fillStyle=L,V.fillRect(0,0,1,256),this._grad=V.getImageData(0,0,1,256).data,this},draw:function(C){this._circle||this.radius(this.defaultRadius),this._grad||this.gradient(this.defaultGradient);var H=this._ctx;H.clearRect(0,0,this._width,this._height);for(var V,L=0,r=this._data.length;r>L;L++)V=this._data[L],H.globalAlpha=Math.max(V[2]/this._max,C||.05),H.drawImage(this._circle,V[0]-this._r,V[1]-this._r);var t=H.getImageData(0,0,this._width,this._height);return this._colorize(t.data,this._grad),H.putImageData(t,0,0),this},_colorize:function(C,H){for(var V,L=3,r=C.length;r>L;L+=4)V=4*C[L],V&&(C[L-3]=H[V],C[L-2]=H[V+1],C[L-1]=H[V+2])}},K5.simpleheat=e})(),T.HeatLayer=(T.Layer?T.Layer:T.Class).extend({initialize:function(e,C){this._latlngs=e,T.setOptions(this,C)},setLatLngs:function(e){return this._latlngs=e,this.redraw()},addLatLng:function(e){return this._latlngs.push(e),this.redraw()},setOptions:function(e){return T.setOptions(this,e),this._heat&&this._updateOptions(),this.redraw()},redraw:function(){return!this._heat||this._frame||this._map._animating||(this._frame=T.Util.requestAnimFrame(this._redraw,this)),this},onAdd:function(e){this._map=e,this._canvas||this._initCanvas(),e._panes.overlayPane.appendChild(this._canvas),e.on("moveend",this._reset,this),e.options.zoomAnimation&&T.Browser.any3d&&e.on("zoomanim",this._animateZoom,this),this._reset()},onRemove:function(e){e.getPanes().overlayPane.removeChild(this._canvas),e.off("moveend",this._reset,this),e.options.zoomAnimation&&e.off("zoomanim",this._animateZoom,this)},addTo:function(e){return e.addLayer(this),this},_initCanvas:function(){var e=this._canvas=T.DomUtil.create("canvas","leaflet-heatmap-layer leaflet-layer"),C=T.DomUtil.testProp(["transformOrigin","WebkitTransformOrigin","msTransformOrigin"]);e.style[C]="50% 50%";var H=this._map.getSize();e.width=H.x,e.height=H.y;var V=this._map.options.zoomAnimation&&T.Browser.any3d;T.DomUtil.addClass(e,"leaflet-zoom-"+(V?"animated":"hide")),this._heat=d0(e),this._updateOptions()},_updateOptions:function(){this._heat.radius(this.options.radius||this._heat.defaultRadius,this.options.blur),this.options.gradient&&this._heat.gradient(this.options.gradient),this.options.max&&this._heat.max(this.options.max)},_reset:function(){var e=this._map.containerPointToLayerPoint([0,0]);T.DomUtil.setPosition(this._canvas,e);var C=this._map.getSize();this._heat._width!==C.x&&(this._canvas.width=this._heat._width=C.x),this._heat._height!==C.y&&(this._canvas.height=this._heat._height=C.y),this._redraw()},_redraw:function(){var e,C,H,V,L,r,t,i,M,a=[],o=this._heat._r,A=this._map.getSize(),n=new T.Bounds(T.point([-o,-o]),A.add([o,o])),d=this.options.max===void 0?1:this.options.max,m=this.options.maxZoom===void 0?this._map.getMaxZoom():this.options.maxZoom,u=1/Math.pow(2,Math.max(0,Math.min(m-this._map.getZoom(),12))),x=o/2,h=[],s=this._map._getMapPanePos(),O=s.x%x,N=s.y%x;for(e=0,C=this._latlngs.length;C>e;e++)if(H=this._map.latLngToContainerPoint(this._latlngs[e]),n.contains(H)){L=Math.floor((H.x-O)/x)+2,r=Math.floor((H.y-N)/x)+2;var P=this._latlngs[e].alt!==void 0?this._latlngs[e].alt:this._latlngs[e][2]!==void 0?+this._latlngs[e][2]:1;M=P*u,h[r]=h[r]||[],V=h[r][L],V?(V[0]=(V[0]*V[2]+H.x*M)/(V[2]+M),V[1]=(V[1]*V[2]+H.y*M)/(V[2]+M),V[2]+=M):h[r][L]=[H.x,H.y,M]}for(e=0,C=h.length;C>e;e++)if(h[e])for(t=0,i=h[e].length;i>t;t++)V=h[e][t],V&&a.push([Math.round(V[0]),Math.round(V[1]),Math.min(V[2],d)]);this._heat.data(a).draw(this.options.minOpacity),this._frame=null},_animateZoom:function(e){var C=this._map.getZoomScale(e.zoom),H=this._map._getCenterOffset(e.center)._multiplyBy(-C).subtract(this._map._getMapPanePos());T.DomUtil.setTransform?T.DomUtil.setTransform(this._canvas,H,C):this._canvas.style[T.DomUtil.TRANSFORM]=T.DomUtil.getTranslateString(H)+" scale("+C+")"}}),T.heatLayer=function(e,C){return new T.HeatLayer(e,C)};var d0=K5.simpleheat;j5.exports=T.HeatLayer});function I5(e){if(!e.hass.user.is_admin||!e._playback)return;let C=e._playback,H=document.createElement("dialog");H.className="preferences",H.setAttribute("aria-label","Show on frame"),H.innerHTML=`<header><strong>Show on frame</strong><button aria-label="Close collections">\u2715</button></header>
  <p>Collections control playback. Everyone signed in can browse the full library.</p>
  <label>Collection<select name="collection"><option value="">New collection</option></select></label>
  <label>Name<input name="label" maxlength="64" placeholder="Family"></label>
  <label>Include<select name="mode"><option value="photos">Individual photos</option><option value="folders">Folders and subfolders</option><option value="all">All photos</option></select></label>
  <section><div class="actions"><button class="include">Add results</button><button class="clear">Clear selection</button></div>
  <p class="count"></p><div class="choices"></div><button class="more-items">Load more</button></section>
  <label><input type="checkbox" name="default"> Household default</label>
  <p role="status"></p><div class="actions"><button class="delete">Delete</button><button class="save">Save collection</button></div>`;let V=s=>H.querySelector(s),L=V("[name=collection]"),r=V("[name=mode]"),t=V("[name=label]"),i=V("[name=default]"),M=V(".choices"),a=V("[role=status]");for(let s of C.lists)L.add(new Option(s.name,s.id));let o=new Map;for(let s of e._photos)s.folders?.forEach((O,N)=>o.set(O,s.folder_labels?.slice(0,N+1).join(" \u203A ")||s.folder));let A=[...o].sort((s,O)=>s[1].localeCompare(O[1])),n,d,m=()=>{V(".count").textContent=n[r.value]?.size+" selected \xB7 includes any offline selections"};function u(){let s=r.value==="photos";if(V("section").hidden=r.value==="all",V(".include").hidden=!s,V(".include").textContent="Add all "+e._results.length+" results",M.replaceChildren(),r.value==="all")return;m();let O=s?e._results:A,N=n[r.value];for(let P of O.slice(0,d)){let W=s?I2(P):P[0],y=document.createElement("label"),_=document.createElement("input");if(_.type="checkbox",_.checked=N.has(W),_.onchange=()=>{_.checked?N.add(W):N.delete(W),m()},y.append(_),s){let D=new Image(60,44);D.alt="",D.dataset.id=P.id,D.dataset.version=P.version,y.append(D),e._queue.push(D)}y.append(document.createTextNode(s?[P.description,P.filename,P.taken?.slice(0,10)].filter(Boolean).join(" \xB7 "):P[1])),M.append(y)}e._drain(),V(".more-items").hidden=O.length<=d}function x(){let s=C.lists.find(O=>O.id===L.value);r.value=s?.mode||"photos",t.value=s?.name||"",i.checked=!!s&&C.default===s.id,i.disabled=i.checked,n={photos:new Set,folders:new Set},s&&s.mode!=="all"&&(n[s.mode]=new Set(s.members)),V(".delete").hidden=!s,a.textContent="",d=40,u()}async function h(s){if(!(s==="delete"&&!window.confirm("Delete this collection? Screens using it will pause."))){V(".save").disabled=V(".delete").disabled=!0;try{let O={type:"photo_atlas/collection",action:s,revision:C.revision};L.value&&(O.key=L.value),s==="save"&&Object.assign(O,{name:t.value,mode:r.value,members:[...n[r.value]||[]],make_default:i.checked}),e._playback=await e.hass.callWS(O),H.close(),window.dispatchEvent(new Event("photo-atlas-collections"))}catch(O){a.textContent=O.message||"Could not save. Refresh Photos and retry."}finally{V(".save").disabled=V(".delete").disabled=!1}}}L.onchange=x,r.onchange=()=>{d=40,u()},V(".include").onclick=()=>{for(let s of e._results)n.photos.add(I2(s));u()},V(".clear").onclick=()=>{n[r.value].clear(),u()},V(".more-items").onclick=()=>{d+=40,u()},V(".save").onclick=()=>h("save"),V(".delete").onclick=()=>h("delete"),V("header button").onclick=()=>H.close();for(let s of["input","keydown","click"])H.addEventListener(s,O=>O.stopPropagation());H.onclose=()=>H.remove(),e.shadowRoot.append(H),H.showModal(),x()}var N5=`.frame {
  position: fixed;
  inset: 0;
  overflow: hidden;
  touch-action: none;
  background: #111;
  color: white;
  user-select: none;
  -webkit-user-select: none;
  cursor: default;
}
.frame .slide {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  pointer-events: none;
}
.frame .slide.outgoing {
  transition: opacity 0.7s;
  opacity: 0;
}
.frame .shade {
  position: absolute;
  inset: 0;
  background: linear-gradient(transparent 56%, #0009);
  pointer-events: none;
}
.frame .clock {
  position: absolute;
  left: 4vw;
  bottom: 4vh;
  font-size: clamp(18px, 2vw, 30px);
  text-shadow: 0 2px 9px #0008;
}
.frame .clock strong {
  display: block;
  font:
    500 clamp(52px, 8vw, 136px)/1.1 Georgia,
    serif;
  letter-spacing: -0.04em;
}
.frame .caption {
  position: absolute;
  right: 4vw;
  bottom: 4vh;
  max-width: 44vw;
  text-align: right;
  font-size: clamp(14px, 1.5vw, 24px);
  text-shadow: 0 1px 5px black;
  overflow-wrap: anywhere;
}
.frame .caption small {
  display: block;
  margin-top: 6px;
}
.frame nav {
  position: absolute;
  left: 50%;
  top: max(16px, env(safe-area-inset-top));
  transform: translateX(-50%);
  width: max-content;
  max-width: 94%;
  background: #16161bc9;
  backdrop-filter: blur(18px);
  padding: 6px;
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  border-radius: 18px;
  gap: 4px;
}
.frame button {
  font-size: 15px;
  background: none;
  border: none;
  color: white;
  border-radius: 12px;
  min-width: 44px;
}
.frame button:hover,
.frame button:focus-visible {
  background: #ffffff26;
}
.frame .notice {
  position: absolute;
  top: 42%;
  left: 8%;
  right: 8%;
  text-align: center;
  font-size: 18px;
}
.frame.zoomed :is(.clock, .shade, .caption, nav) {
  display: none;
}
@media (max-width: 650px) {
  .frame .caption {
    left: 4vw;
    max-width: none;
    bottom: 22px;
    text-align: left;
  }
  .frame .clock {
    bottom: 112px;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .frame .slide {
    animation: reveal 0.7s ease-out;
  }
  :host([frame-only]) .viewer {
    animation: reveal 0.22s ease-out;
  }
  @keyframes reveal {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }
}
`;typeof window<"u"&&(window.NodeList&&!NodeList.prototype.forEach&&(NodeList.prototype.forEach=Array.prototype.forEach),typeof window.CustomEvent!="function"&&(window.CustomEvent=function(C,H){H=H||{bubbles:!1,cancelable:!1,detail:null};var V=document.createEvent("CustomEvent");return V.initCustomEvent(C,H.bubbles,H.cancelable,H.detail),V}));var H0=typeof document<"u"&&!!document.documentMode,N2;function V0(){return N2||(N2=document.createElement("div").style)}var U5=["webkit","moz","ms"],p2={};function q2(e){if(p2[e])return p2[e];let C=V0();if(e in C)return p2[e]=e;let H=e[0].toUpperCase()+e.slice(1),V=U5.length;for(;V--;){let L=`${U5[V]}${H}`;if(L in C)return p2[e]=L}}function l2(e,C){return parseFloat(C[q2(e)])||0}function m2(e,C,H=window.getComputedStyle(e)){let V=C==="border"?"Width":"";return{left:l2(`${C}Left${V}`,H),right:l2(`${C}Right${V}`,H),top:l2(`${C}Top${V}`,H),bottom:l2(`${C}Bottom${V}`,H)}}function D1(e,C,H){e.style[q2(C)]=H}function L0(e,C){let H=q2("transform");D1(e,"transition",`${H} ${C.duration}ms ${C.easing}`)}function e0(e,{x:C,y:H,scale:V,isSVG:L},r){if(D1(e,"transform",`scale(${V}) translate(${C}px, ${H}px)`),L&&H0){let t=window.getComputedStyle(e).getPropertyValue("transform");e.setAttribute("transform",t)}}function U2(e){let C=e.parentNode;(!C||C.nodeType!==1)&&(C=document.documentElement);let H=window.getComputedStyle(e),V=window.getComputedStyle(C),L=e.getBoundingClientRect(),r=C.getBoundingClientRect();return{elem:{style:H,width:L.width,height:L.height,top:L.top,bottom:L.bottom,left:L.left,right:L.right,margin:m2(e,"margin",H),border:m2(e,"border",H)},parent:{style:V,width:r.width,height:r.height,top:r.top,bottom:r.bottom,left:r.left,right:r.right,padding:m2(C,"padding",V),border:m2(C,"border",V)}}}var $1={down:"mousedown",move:"mousemove",up:"mouseup mouseleave"};typeof window<"u"&&(typeof window.PointerEvent=="function"?$1={down:"pointerdown",move:"pointermove",up:"pointerup pointerleave pointercancel"}:typeof window.TouchEvent=="function"&&($1={down:"touchstart",move:"touchmove",up:"touchend touchcancel"}));function z2(e,C,H,V){$1[e].split(" ").forEach(L=>{C.addEventListener(L,H,V)})}function W2(e,C,H){$1[e].split(" ").forEach(V=>{C.removeEventListener(V,H)})}function W5(e,C){let H=e.length;for(;H--;)if(e[H].pointerId===C.pointerId)return H;return-1}function Q2(e,C){let H;if(C.touches){H=0;for(let V of C.touches)V.pointerId=H++,Q2(e,V);return}H=W5(e,C),H>-1&&e.splice(H,1),e.push(C)}function r0(e,C){if(C.touches){for(;e.length;)e.pop();return}let H=W5(e,C);H>-1&&e.splice(H,1)}function z5(e){e=e.slice(0);let C=e.pop(),H;for(;H=e.pop();)C={clientX:(H.clientX-C.clientX)/2+C.clientX,clientY:(H.clientY-C.clientY)/2+C.clientY};return C}function G2(e){if(e.length<2)return 0;let C=e[0],H=e[1];return Math.sqrt(Math.pow(Math.abs(H.clientX-C.clientX),2)+Math.pow(Math.abs(H.clientY-C.clientY),2))}function M0(e){let C=e;for(;C&&C.parentNode;){if(C.parentNode===document)return!0;C=C.parentNode instanceof ShadowRoot?C.parentNode.host:C.parentNode}return!1}function t0(e){return(e.getAttribute("class")||"").trim()}function i0(e,C){return e.nodeType===1&&` ${t0(e)} `.indexOf(` ${C} `)>-1}function a0(e,C){for(let H=e;H!=null;H=H.parentNode)if(i0(H,C.excludeClass)||C.exclude.indexOf(H)>-1)return!0;return!1}var o0=/^http:[\w\.\/]+svg$/;function A0(e){return o0.test(e.namespaceURI)&&e.nodeName.toLowerCase()!=="svg"}function n0(e){let C={};for(let H in e)e.hasOwnProperty(H)&&(C[H]=e[H]);return C}var G5={animate:!1,canvas:!1,cursor:"move",disablePan:!1,disableZoom:!1,disableXAxis:!1,disableYAxis:!1,duration:200,easing:"ease-in-out",exclude:[],excludeClass:"panzoom-exclude",handleStartEvent:e=>{e.preventDefault(),e.stopPropagation()},maxScale:4,minScale:.125,overflow:"hidden",panOnlyWhenZoomed:!1,pinchAndPan:!1,relative:!1,setTransform:e0,startX:0,startY:0,startScale:1,step:.3,touchAction:"none"};function Y1(e,C){if(!e)throw new Error("Panzoom requires an element as an argument");if(e.nodeType!==1)throw new Error("Panzoom requires an element with a nodeType of 1");if(!M0(e))throw new Error("Panzoom should be called on elements that have been attached to the DOM");C={...G5,...C};let H=A0(e),V=e.parentNode;V.style.overflow=C.overflow,V.style.userSelect="none",V.style.touchAction=C.touchAction,(C.canvas?V:e).style.cursor=C.cursor,e.style.userSelect="none",e.style.touchAction=C.touchAction,D1(e,"transformOrigin",typeof C.origin=="string"?C.origin:H?"0 0":"50% 50%");function L(){V.style.overflow="",V.style.userSelect="",V.style.touchAction="",V.style.cursor="",e.style.cursor="",e.style.userSelect="",e.style.touchAction="",D1(e,"transformOrigin","")}function r(l={}){for(let c in l)l.hasOwnProperty(c)&&(C[c]=l[c]);(l.hasOwnProperty("cursor")||l.hasOwnProperty("canvas"))&&(V.style.cursor=e.style.cursor="",(C.canvas?V:e).style.cursor=C.cursor),l.hasOwnProperty("overflow")&&(V.style.overflow=l.overflow),l.hasOwnProperty("touchAction")&&(V.style.touchAction=l.touchAction,e.style.touchAction=l.touchAction)}let t=0,i=0,M=1,a=!1;u(C.startScale,{animate:!1,force:!0}),setTimeout(()=>{m(C.startX,C.startY,{animate:!1,force:!0})});function o(l,c,f){if(f.silent)return;let w=new CustomEvent(l,{detail:c});e.dispatchEvent(w)}function A(l,c,f){let w={x:t,y:i,scale:M,isSVG:H,originalEvent:f};return requestAnimationFrame(()=>{typeof c.animate=="boolean"&&(c.animate?L0(e,c):D1(e,"transition","none")),c.setTransform(e,w,c),o(l,w,c),o("panzoomchange",w,c)}),w}function n(l,c,f,w){let v={...C,...w},g={x:t,y:i,opts:v};if(!w?.force&&(v.disablePan||v.panOnlyWhenZoomed&&M===v.startScale))return g;if(l=parseFloat(l),c=parseFloat(c),v.disableXAxis||(g.x=(v.relative?t:0)+l),v.disableYAxis||(g.y=(v.relative?i:0)+c),v.contain){let S=U2(e),$=S.elem.width/M,K=S.elem.height/M,L1=$*f,f1=K*f,A1=(L1-$)/2,p=(f1-K)/2;if(v.contain==="inside"){let b=(-S.elem.margin.left-S.parent.padding.left+A1)/f,G=(S.parent.width-L1-S.parent.padding.left-S.elem.margin.left-S.parent.border.left-S.parent.border.right+A1)/f;g.x=Math.max(Math.min(g.x,G),b);let M1=(-S.elem.margin.top-S.parent.padding.top+p)/f,F=(S.parent.height-f1-S.parent.padding.top-S.elem.margin.top-S.parent.border.top-S.parent.border.bottom+p)/f;g.y=Math.max(Math.min(g.y,F),M1)}else if(v.contain==="outside"){let b=(-(L1-S.parent.width)-S.parent.padding.left-S.parent.border.left-S.parent.border.right+A1)/f,G=(A1-S.parent.padding.left)/f;g.x=Math.max(Math.min(g.x,G),b);let M1=(-(f1-S.parent.height)-S.parent.padding.top-S.parent.border.top-S.parent.border.bottom+p)/f,F=(p-S.parent.padding.top)/f;g.y=Math.max(Math.min(g.y,F),M1)}}return v.roundPixels&&(g.x=Math.round(g.x),g.y=Math.round(g.y)),g}function d(l,c){let f={...C,...c},w={scale:M,opts:f};if(!c?.force&&f.disableZoom)return w;let v=C.minScale,g=C.maxScale;if(f.contain){let S=U2(e),$=S.elem.width/M,K=S.elem.height/M;if($>1&&K>1){let L1=S.parent.width-S.parent.border.left-S.parent.border.right,f1=S.parent.height-S.parent.border.top-S.parent.border.bottom,A1=L1/$,p=f1/K;C.contain==="inside"?g=Math.min(g,A1,p):C.contain==="outside"&&(v=Math.max(v,A1,p))}}return w.scale=Math.min(Math.max(l,v),g),w}function m(l,c,f,w){let v=n(l,c,M,f);return t!==v.x||i!==v.y?(t=v.x,i=v.y,A("panzoompan",v.opts,w)):{x:t,y:i,scale:M,isSVG:H,originalEvent:w}}function u(l,c,f){let w=d(l,c),v=w.opts;if(!c?.force&&v.disableZoom)return;l=w.scale;let g=t,S=i;if(v.focal){let K=v.focal;g=(K.x/l-K.x/M+t*l)/l,S=(K.y/l-K.y/M+i*l)/l}let $=n(g,S,l,{relative:!1,force:!0});return t=$.x,i=$.y,M=l,A("panzoomzoom",v,f)}function x(l,c){let f={...C,animate:!0,...c};return u(M*Math.exp((l?1:-1)*f.step),f)}function h(l){return x(!0,l)}function s(l){return x(!1,l)}function O(l,c,f,w){let v=U2(e),g={width:v.parent.width-v.parent.padding.left-v.parent.padding.right-v.parent.border.left-v.parent.border.right,height:v.parent.height-v.parent.padding.top-v.parent.padding.bottom-v.parent.border.top-v.parent.border.bottom},S=c.clientX-v.parent.left-v.parent.padding.left-v.parent.border.left-v.elem.margin.left,$=c.clientY-v.parent.top-v.parent.padding.top-v.parent.border.top-v.elem.margin.top;H||(S-=v.elem.width/M/2,$-=v.elem.height/M/2);let K={x:S/g.width*(g.width*l),y:$/g.height*(g.height*l)};return u(l,{...f,animate:!1,focal:K},w)}function N(l,c){l.preventDefault();let f={...C,...c,animate:!1},v=(l.deltaY===0&&l.deltaX?l.deltaX:l.deltaY)<0?1:-1,g=d(M*Math.exp(v*f.step/3),f).scale;return O(g,l,f,l)}function P(l){let c={...C,animate:!0,force:!0,...l};M=d(c.startScale,c).scale;let f=n(c.startX,c.startY,M,c);return t=f.x,i=f.y,A("panzoomreset",c)}let W,y,_,D,j,C1,U=[];function X(l){if(a0(l.target,C))return;Q2(U,l),a=!0,C.handleStartEvent(l),W=t,y=i,o("panzoomstart",{x:t,y:i,scale:M,isSVG:H,originalEvent:l},C);let c=z5(U);_=c.clientX,D=c.clientY,j=M,C1=G2(U)}function V1(l){if(!a||W===void 0||y===void 0||_===void 0||D===void 0)return;Q2(U,l);let c=z5(U),f=U.length>1,w=M;if(f){C1===0&&(C1=G2(U));let v=G2(U)-C1;w=d(v*C.step/80+j).scale,O(w,c,{animate:!1},l)}(!f||C.pinchAndPan)&&m(W+(c.clientX-_)/w,y+(c.clientY-D)/w,{animate:!1},l)}function R1(l){U.length===1&&o("panzoomend",{x:t,y:i,scale:M,isSVG:H,originalEvent:l},C),r0(U,l),a&&(a=!1,W=y=_=D=void 0)}let q1=!1;function r1(){q1||(q1=!0,z2("down",C.canvas?V:e,X),z2("move",document,V1,{passive:!0}),z2("up",document,R1,{passive:!0}))}function m1(){q1=!1,W2("down",C.canvas?V:e,X),W2("move",document,V1),W2("up",document,R1)}return C.noBind||r1(),{bind:r1,destroy:m1,eventNames:$1,getPan:()=>({x:t,y:i}),getScale:()=>M,getOptions:()=>n0(C),handleDown:X,handleMove:V1,handleUp:R1,pan:m,reset:P,resetStyle:L,setOptions:r,setStyle:(l,c)=>D1(e,l,c),zoom:u,zoomIn:h,zoomOut:s,zoomToPoint:O,zoomWithWheel:N}}Y1.defaultOptions=G5;function Q5(e){if(document.querySelector("dialog[data-photo-atlas]")||!e.isConnected)return;let C=document.createElement("dialog");C.dataset.photoAtlas="",C.setAttribute("aria-label","Photo Atlas slideshow"),C.style.cssText="position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;padding:0;margin:0;border:none;background:#111";let H=document.createElement("photo-atlas-panel");H.frameOnly=!0,H.setAttribute("frame-only",""),H.hass=e.hass;let V=new AbortController,{signal:L}=V,r=()=>{L.aborted||(V.abort(),C.close(),C.remove(),e.closeFrame=null,window.dispatchEvent(new Event("photo-atlas-closed")))};e.closeFrame=H.closeFrame=r,C.addEventListener("cancel",t=>{t.preventDefault(),r()},{signal:L});for(let t of["popstate","location-changed","pagehide"])window.addEventListener(t,r,{signal:L});document.addEventListener("visibilitychange",()=>{document.hidden&&r()},{signal:L}),C.append(H),document.body.append(C),C.showModal(),H.shadowRoot.querySelector(".frame")?.focus({preventScroll:!0})}function q5(e,{signal:C}){let H=e.shadowRoot,V=document.createElement("section");V.className="frame",V.tabIndex=0,V.innerHTML=["<style>"+N5+'</style><div class="shade"></div>','<div class="clock"><strong></strong><span></span></div>','<div class="caption"><span></span><small></small></div>','<div class="notice" role="status">Opening frame\u2026</div>','<nav aria-label="Slideshow controls"><button data-do="previous" aria-label="Previous photo">\u2190</button>','<button data-do="pause">Pause</button><button data-do="next" aria-label="Next photo">\u2192</button>','<button data-do="detail">View</button><button data-do="album">Photos</button>','<button data-do="exit" aria-label="Exit frame">\u2715</button></nav>'].join(""),H.append(V);let L=p=>V.querySelector(p),r=L("nav"),t=L(".notice"),i=document.createElement("button");i.textContent="Go to photo",i.className="jump",e._viewer.querySelector(".spacer").after(i);let M=[],a=-1,o,A=!1,n,d,m,u,x,h,s,O,N,P,W,y,_=0,D,j=!1,C1=new Map,U=(p,b,G)=>p.addEventListener(b,G,{signal:C}),X=()=>e._settings,V1=()=>!e._viewer.hidden,R1=()=>{let p=new Date,b=K1(e.hass),G=e.hass.locale?.time_zone==="local"?void 0:e.hass.config?.time_zone;L(".clock strong").textContent=p.toLocaleTimeString(b,{...a2(e.hass),timeZone:G}),L(".clock span").textContent=p.toLocaleDateString(b,{weekday:"long",day:"numeric",month:"long",timeZone:G})};R1();let q1=setInterval(R1,1e3);function r1(p=!0){r.hidden=!p,clearTimeout(m),p&&o&&(m=setTimeout(()=>{r.hidden=!0},6e3))}function m1(){clearTimeout(n),!A&&!V1()&&!j&&!C1.size&&M.length>1&&(n=setTimeout(()=>{n=null,g(a+1)},X().slide_seconds*1e3))}function l(){clearTimeout(d),!(!V1()||e._holds.size||C1.size)&&(d=setTimeout(()=>e._closeViewer(),X().gallery_seconds*1e3))}function c(){V.hidden=!1,V.focus({preventScroll:!0}),r1(!1),clearTimeout(d),m1()}function f(){!o||V1()||(clearTimeout(n),clearTimeout(x),x=null,P?.abort(),_++,V.hidden=!0,e._results=[o],e._openPhoto(0,V),l())}function w(){let p=o?.id;e.closeFrame(),b5(p)}function v(){clearTimeout(d),y?.reset({animate:!1}),j=!1,V.classList.remove("zoomed"),m1()}async function g(p,b=0){if(!M.length||V1()||C.aborted)return;let G=++_;P?.abort(),P=new AbortController,clearTimeout(n);let M1=(p+M.length)%M.length,F=M[M1],Q;try{let g1=await o2(e.hass,F,P.signal);if(G!==_||C.aborted)return;Q=URL.createObjectURL(g1);let n1=new Image;if(n1.className="slide",n1.src=Q,n1.alt=F.description||F.filename,await n1.decode(),G!==_||C.aborted||V1())return;n1.style.objectFit=X().landscape_cover&&n1.naturalWidth>=n1.naturalHeight?"cover":"contain";let D2=L(".slide:not(.outgoing)"),Y3=W;if(y?.destroy(),L(".shade").before(n1),D2){D2.className="slide outgoing";let f5=()=>{D2.remove(),URL.revokeObjectURL(Y3)};matchMedia("(prefers-reduced-motion: reduce)").matches?f5():setTimeout(f5,750)}W=Q,Q=null,o=F,a=M1,y=Y1(n1,{noBind:!0,maxScale:4,minScale:1,cursor:"default",contain:"outside"}),t.textContent="",L(".caption span").textContent=X().frame_caption?_1(F,X()):"",L(".caption small").textContent=X().frame_date?j1(F.taken,e.hass):"",L(".clock").hidden=!X().show_clock,r1(!1),m1()}catch{if(G!==_||C.aborted)return;if(b+1<Math.min(M.length,5))return g(M1+1,b+1);t.textContent="Photos unavailable. Retrying shortly.",r1(),n=setTimeout(()=>g(M1+1),15e3)}finally{Q&&URL.revokeObjectURL(Q)}}function S(){clearTimeout(n),M=[],o=null,V.querySelectorAll(".slide").forEach(p=>p.remove()),P?.abort(),_++,y?.destroy(),y=null,W&&URL.revokeObjectURL(W),W=null,L(".caption span").textContent=L(".caption small").textContent="",r1()}let $=!1;async function K(){if($||C.aborted)return;$=!0,clearTimeout(N);let p=3e5;try{let b=await d2(e.hass,()=>!C.aborted);if(C.aborted)return;if(V1()||j||C1.size){p=15e3;return}let G=y5(e.hass),M1=h===b.playback?.revision&&s===G&&O===b.revision&&M.length&&e._settings.shuffle===b.settings.shuffle&&e._settings.slide_seconds===b.settings.slide_seconds;if(e._baseSettings=b.settings,e._settings=X1(b.settings,e.hass),o&&(L(".caption span").textContent=X().frame_caption?_1(o,X()):"",L(".caption small").textContent=X().frame_date?j1(o.taken,e.hass):""),L(".clock").hidden=!X().show_clock,M1){o&&t.textContent.startsWith("Library unavailable")&&(t.textContent="");return}O=b.revision,s=G,h=b.playback?.revision;let F=w5(b.items,b.playback,s);if(!F.length){t.textContent=b.scanning?"Indexing photos\u2026":b.playback?"Playback paused. Collection empty or unavailable. Choose a collection on the dashboard card.":"No photos in the frame folder",S(),p=15e3;return}if(X().shuffle)for(let Q=F.length-1;Q>0;Q--){let g1=Math.floor(Math.random()*(Q+1));[F[Q],F[g1]]=[F[g1],F[Q]]}else F.sort((Q,g1)=>(Q.taken||"~").localeCompare(g1.taken||"~")||Q.filename.localeCompare(g1.filename));M=F,a=F.findIndex(Q=>Q.id===o?.id&&Q.version===o?.version),a<0?(o&&(S(),M=F),await g(0)):m1()}catch{C.aborted||(S(),t.textContent="Library unavailable. Retrying shortly.",p=15e3)}finally{$=!1,C.aborted||(N=setTimeout(K,p))}}function L1(p){if(clearTimeout(x),x=null,r1(),p==="exit")return e.closeFrame();if(p==="album")return w();if(p==="detail")return f();if(p==="next"||p==="previous")return g(a+(p==="next"?1:-1));p==="pause"&&(A=!A,L("[data-do=pause]").textContent=A?"Play":"Pause",m1())}U(r,"click",p=>L1(p.target.closest("button")?.dataset.do)),U(i,"click",w),U(V,"contextmenu",p=>p.preventDefault()),U(V,"pointerdown",p=>{p.button!==0||p.target.closest("nav")||(V.setPointerCapture(p.pointerId),C1.set(p.pointerId,p),clearTimeout(u),clearTimeout(n),clearTimeout(d),C1.size===1?(D=p,j||(u=setTimeout(()=>{D=null,f()},900))):(D=null,clearTimeout(x),x=null,y&&(j=!0,V.classList.add("zoomed"))),y?.handleDown(p))}),U(V,"pointermove",p=>{C1.has(p.pointerId)&&(D&&Math.hypot(p.clientX-D.clientX,p.clientY-D.clientY)>12&&clearTimeout(u),j&&y?.handleMove(p))});function f1(p){if(!C1.delete(p.pointerId))return;if(clearTimeout(u),y?.handleUp(p),V1()){l();return}if(C1.size)return;let b=p.clientX-D?.clientX,G=p.clientY-D?.clientY;if(p.type==="pointerup"&&D){if(!j&&Math.abs(b)>70&&Math.abs(b)>Math.abs(G)){clearTimeout(x),x=null,g(a+(b<0?1:-1));return}if(Math.hypot(b,G)<12){if(x){clearTimeout(x),x=null,j?v():e.closeFrame();return}x=setTimeout(()=>{x=null,j?y?.reset():r1(r.hidden),j&&(d=setTimeout(v,5e3))},300)}}j&&y?.getScale()<=1.001&&(d=setTimeout(v,5e3)),m1()}for(let p of["pointerup","pointercancel","lostpointercapture"])U(V,p,f1);U(V,"keydown",p=>{if(!p.target.closest("button")){if(j&&p.key==="Escape"){p.preventDefault(),v();return}j||(p.key==="ArrowRight"&&L1("next"),p.key==="ArrowLeft"&&L1("previous"),p.key==="Enter"&&(p.preventDefault(),L1("detail")),p.key===" "&&(p.preventDefault(),L1("pause")),p.key==="Tab"&&r1())}}),U(window,"storage",p=>{(!p.key||p.key===O5(e.hass))&&e.closeFrame()});let A1=setInterval(async()=>{if(!($||C.aborted||!h||V1()))try{(await e.hass.callWS({type:"photo_atlas/settings"})).playback?.revision!==h&&K()}catch{K()}},3e4);return V.focus(),K(),{activity:l,resume:c,destroy(){P?.abort(),y?.destroy(),clearInterval(q1),clearInterval(A1);for(let p of[N,n,m,d,u,x])clearTimeout(p);W&&URL.revokeObjectURL(W)}}}var Y=g5(E5(),1),X3=g5(X5(),1);var $5=[Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array],K2=1,J1=8,k=new Uint32Array(96),H2=class e{static from(C){if(!C||C.byteLength===void 0||C.buffer)throw new Error("Data must be an instance of ArrayBuffer or SharedArrayBuffer.");let[H,V]=new Uint8Array(C,0,2);if(H!==219)throw new Error("Data does not appear to be in a KDBush format.");let L=V>>4;if(L!==K2)throw new Error(`Got v${L} data when expected v${K2}.`);let r=$5[V&15];if(!r)throw new Error("Unrecognized array type.");let[t]=new Uint16Array(C,2,1),[i]=new Uint32Array(C,4,1);return new e(i,t,r,void 0,C)}constructor(C,H=64,V=Float64Array,L=ArrayBuffer,r){if(isNaN(C)||C<0)throw new Error(`Unexpected numItems value: ${C}.`);this.numItems=+C,this.nodeSize=Math.min(Math.max(+H,2),65535),this.ArrayType=V,this.IndexArrayType=C<65536?Uint16Array:Uint32Array;let t=$5.indexOf(this.ArrayType),i=C*2*this.ArrayType.BYTES_PER_ELEMENT,M=C*this.IndexArrayType.BYTES_PER_ELEMENT,a=(8-M%8)%8;if(t<0)throw new Error(`Unexpected typed array class: ${V}.`);if(r)this.data=r,this.ids=new this.IndexArrayType(r,J1,C),this.coords=new V(r,J1+M+a,C*2),this._pos=C*2,this._finished=!0;else{let o=this.data=new L(J1+i+M+a);this.ids=new this.IndexArrayType(o,J1,C),this.coords=new V(o,J1+M+a,C*2),this._pos=0,this._finished=!1,new Uint8Array(o,0,2).set([219,(K2<<4)+t]),new Uint16Array(o,2,1)[0]=H,new Uint32Array(o,4,1)[0]=C}}add(C,H){let V=this._pos>>1;return this.ids[V]=V,this.coords[this._pos++]=C,this.coords[this._pos++]=H,V}finish(){let C=this._pos>>1;if(C!==this.numItems)throw new Error(`Added ${C} items when expected ${this.numItems}.`);return X2(this.ids,this.coords,this.nodeSize,0,this.numItems-1,0),this._finished=!0,this}range(C,H,V,L){if(!this._finished)throw new Error("Data not yet indexed - call index.finish().");let{ids:r,coords:t,nodeSize:i}=this;k[0]=0,k[1]=r.length-1,k[2]=0;let M=3,a=[];for(;M>0;){let o=k[--M],A=k[--M],n=k[--M];if(A-n<=i){for(let x=n;x<=A;x++){let h=t[2*x],s=t[2*x+1];h>=C&&h<=V&&s>=H&&s<=L&&a.push(r[x])}continue}let d=n+A>>1,m=t[2*d],u=t[2*d+1];m>=C&&m<=V&&u>=H&&u<=L&&a.push(r[d]),(o===0?C<=m:H<=u)&&(k[M++]=n,k[M++]=d-1,k[M++]=1-o),(o===0?V>=m:L>=u)&&(k[M++]=d+1,k[M++]=A,k[M++]=1-o)}return a}within(C,H,V){let L=[];return this.withinInto(C,H,V,L),L}withinInto(C,H,V,L){if(!this._finished)throw new Error("Data not yet indexed - call index.finish().");let{ids:r,coords:t,nodeSize:i}=this;k[0]=0,k[1]=r.length-1,k[2]=0;let M=3,a=0,o=V*V;for(;M>0;){let A=k[--M],n=k[--M],d=k[--M];if(n-d<=i){for(let h=d;h<=n;h++)Y5(t[2*h],t[2*h+1],C,H)<=o&&(L[a++]=r[h]);continue}let m=d+n>>1,u=t[2*m],x=t[2*m+1];Y5(u,x,C,H)<=o&&(L[a++]=r[m]),(A===0?C-V<=u:H-V<=x)&&(k[M++]=d,k[M++]=m-1,k[M++]=1-A),(A===0?C+V>=u:H+V>=x)&&(k[M++]=m+1,k[M++]=n,k[M++]=1-A)}return a}};function X2(e,C,H,V,L,r){if(L-V<=H)return;let t=V+L>>1;J5(e,C,t,V,L,r),X2(e,C,H,V,t-1,1-r),X2(e,C,H,t+1,L,1-r)}function J5(e,C,H,V,L,r){for(;L>V;){if(L-V>600){let a=L-V+1,o=H-V+1,A=Math.log(a),n=.5*Math.exp(2*A/3),d=.5*Math.sqrt(A*n*(a-n)/a)*(o-a/2<0?-1:1),m=Math.max(V,Math.floor(H-o*n/a+d)),u=Math.min(L,Math.floor(H+(a-o)*n/a+d));J5(e,C,H,m,u,r)}let t=C[2*H+r],i=V,M=L;for(C2(e,C,V,H),C[2*L+r]>t&&C2(e,C,V,L);i<M;){for(C2(e,C,i,M),i++,M--;C[2*i+r]<t;)i++;for(;C[2*M+r]>t;)M--}C[2*V+r]===t?C2(e,C,V,M):(M++,C2(e,C,M,L)),M<=H&&(V=M+1),H<=M&&(L=M-1)}}function C2(e,C,H,V){j2(e,H,V),j2(C,2*H,2*V),j2(C,2*H+1,2*V+1)}function j2(e,C,H){let V=e[C];e[C]=e[H],e[H]=V}function Y5(e,C,H,V){let L=e-H,r=C-V;return L*L+r*r}var p0={minZoom:0,maxZoom:16,minPoints:2,radius:40,extent:512,nodeSize:64,log:!1,generateId:!1,reduce:null,map:e=>e},C3=Math.fround||(e=>(C=>(e[0]=+C,e[0])))(new Float32Array(1)),O1=2,v1=3,$2=4,x1=5,V3=6,E1=class{constructor(C){this.options=Object.assign(Object.create(p0),C),this.trees=new Array(this.options.maxZoom+1),this.stride=this.options.reduce?7:6,this.clusterProps=[]}load(C){let{log:H,minZoom:V,maxZoom:L}=this.options;H&&console.time("total time");let r=`prepare ${C.length} points`;H&&console.time(r),this.points=C;let t=[];for(let M=0;M<C.length;M++){let a=C[M];if(!a.geometry)continue;let[o,A]=a.geometry.coordinates,n=C3(s2(o)),d=C3(x2(A));t.push(n,d,1/0,M,-1,1),this.options.reduce&&t.push(0)}let i=this.trees[L+1]=this._createTree(t);H&&console.timeEnd(r);for(let M=L;M>=V;M--){let a=+Date.now();i=this.trees[M]=this._createTree(this._cluster(i,M)),H&&console.log("z%d: %d clusters in %dms",M,i.numItems,+Date.now()-a)}return H&&console.timeEnd("total time"),this}getClusters(C,H){let V=((C[0]+180)%360+360)%360-180,L=Math.max(-90,Math.min(90,C[1])),r=C[2]===180?180:((C[2]+180)%360+360)%360-180,t=Math.max(-90,Math.min(90,C[3]));if(C[2]-C[0]>=360)V=-180,r=180;else if(V>r){let A=this.getClusters([V,L,180,t],H),n=this.getClusters([-180,L,r,t],H);return A.concat(n)}let i=this.trees[this._limitZoom(H)],M=i.range(s2(V),x2(t),s2(r),x2(L)),a=i.data,o=[];for(let A of M){let n=this.stride*A;o.push(a[n+x1]>1?H3(a,n,this.clusterProps):this.points[a[n+v1]])}return o}getChildren(C){let H=this._getOriginId(C),V=this._getOriginZoom(C),L="No cluster with the specified id.",r=this.trees[V];if(!r)throw new Error(L);let t=r.data;if(H*this.stride>=t.length)throw new Error(L);let i=this.options.radius/(this.options.extent*Math.pow(2,V-1)),M=t[H*this.stride],a=t[H*this.stride+1],o=r.within(M,a,i),A=[];for(let n of o){let d=n*this.stride;t[d+$2]===C&&A.push(t[d+x1]>1?H3(t,d,this.clusterProps):this.points[t[d+v1]])}if(A.length===0)throw new Error(L);return A}getLeaves(C,H,V){H=H||10,V=V||0;let L=[];return this._appendLeaves(L,C,H,V,0),L}getTile(C,H,V){let L=this.trees[this._limitZoom(C)],r=Math.pow(2,C),{extent:t,radius:i}=this.options,M=i/t,a=(V-M)/r,o=(V+1+M)/r,A={features:[]};return this._addTileFeatures(L.range((H-M)/r,a,(H+1+M)/r,o),L.data,H,V,r,A),H===0&&this._addTileFeatures(L.range(1-M/r,a,1,o),L.data,r,V,r,A),H===r-1&&this._addTileFeatures(L.range(0,a,M/r,o),L.data,-1,V,r,A),A.features.length?A:null}getClusterExpansionZoom(C){let H=this._getOriginZoom(C)-1;for(;H<=this.options.maxZoom;){let V=this.getChildren(C);if(H++,V.length!==1)break;C=V[0].properties.cluster_id}return H}_appendLeaves(C,H,V,L,r){let t=this.getChildren(H);for(let i of t){let M=i.properties;if(M&&M.cluster?r+M.point_count<=L?r+=M.point_count:r=this._appendLeaves(C,M.cluster_id,V,L,r):r<L?r++:C.push(i),C.length===V)break}return r}_createTree(C){let H=new H2(C.length/this.stride|0,this.options.nodeSize,Float32Array);for(let V=0;V<C.length;V+=this.stride)H.add(C[V],C[V+1]);return H.finish(),H.data=C,H}_addTileFeatures(C,H,V,L,r,t){for(let i of C){let M=i*this.stride,a=H[M+x1]>1,o,A,n;if(a)o=L3(H,M,this.clusterProps),A=H[M],n=H[M+1];else{let u=this.points[H[M+v1]];o=u.properties;let[x,h]=u.geometry.coordinates;A=s2(x),n=x2(h)}let d={type:1,geometry:[[Math.round(this.options.extent*(A*r-V)),Math.round(this.options.extent*(n*r-L))]],tags:o},m;a||this.options.generateId?m=H[M+v1]:m=this.points[H[M+v1]].id,m!==void 0&&(d.id=m),t.features.push(d)}}_limitZoom(C){return Math.max(this.options.minZoom,Math.min(Math.floor(+C),this.options.maxZoom+1))}_cluster(C,H){let{radius:V,extent:L,reduce:r,minPoints:t}=this.options,i=V/(L*Math.pow(2,H)),M=C.data,a=[],o=this.stride;for(let A=0;A<M.length;A+=o){if(M[A+O1]<=H)continue;M[A+O1]=H;let n=M[A],d=M[A+1],m=C.within(M[A],M[A+1],i),u=M[A+x1],x=u;for(let h of m){let s=h*o;M[s+O1]>H&&(x+=M[s+x1])}if(x>u&&x>=t){let h=n*u,s=d*u,O,N=-1,P=((A/o|0)<<5)+(H+1)+this.points.length;for(let W of m){let y=W*o;if(M[y+O1]<=H)continue;M[y+O1]=H;let _=M[y+x1];h+=M[y]*_,s+=M[y+1]*_,M[y+$2]=P,r&&(O||(O=this._map(M,A,!0),N=this.clusterProps.length,this.clusterProps.push(O)),r(O,this._map(M,y)))}M[A+$2]=P,a.push(h/x,s/x,1/0,P,-1,x),r&&a.push(N)}else{for(let h=0;h<o;h++)a.push(M[A+h]);if(x>1)for(let h of m){let s=h*o;if(!(M[s+O1]<=H)){M[s+O1]=H;for(let O=0;O<o;O++)a.push(M[s+O])}}}}return a}_getOriginId(C){return C-this.points.length>>5}_getOriginZoom(C){return(C-this.points.length)%32}_map(C,H,V){if(C[H+x1]>1){let t=this.clusterProps[C[H+V3]];return V?Object.assign({},t):t}let L=this.points[C[H+v1]].properties,r=this.options.map(L);return V&&r===L?Object.assign({},r):r}};function H3(e,C,H){return{type:"Feature",id:e[C+v1],properties:L3(e,C,H),geometry:{type:"Point",coordinates:[l0(e[C]),m0(e[C+1])]}}}function L3(e,C,H){let V=e[C+x1],L=V>=1e4?`${Math.round(V/1e3)}k`:V>=1e3?`${Math.round(V/100)/10}k`:V,r=e[C+V3],t=r===-1?{}:Object.assign({},H[r]);return Object.assign(t,{cluster:!0,cluster_id:e[C+v1],point_count:V,point_count_abbreviated:L})}function s2(e){return e/360+.5}function x2(e){let C=Math.sin(e*Math.PI/180),H=.5-.25*Math.log((1+C)/(1-C))/Math.PI;return H<0?0:H>1?1:H}function l0(e){return(e-.5)*360}function m0(e){let C=(180-e*360)*Math.PI/180;return 360*Math.atan(Math.exp(C))/Math.PI-90}var B2=typeof self<"u"?self:global,t2=typeof navigator<"u",s0=t2&&typeof HTMLImageElement>"u",c2=!(typeof global>"u"||typeof process>"u"||!process.versions||!process.versions.node),F2=B2.Buffer,v2=B2.BigInt,R2=!!F2,x0=e=>e;function Z2(e,C=x0){if(c2)try{return typeof E2=="function"?Promise.resolve(C(E2(e))):import(e).then(C)}catch{console.warn(`Couldn't load ${e}`)}}var n5=B2.fetch,v0=e=>n5=e;if(!B2.fetch){let e=Z2("http",(V=>V)),C=Z2("https",(V=>V)),H=(V,{headers:L}={})=>new Promise((async(r,t)=>{let{port:i,hostname:M,pathname:a,protocol:o,search:A}=new URL(V),n={method:"GET",hostname:M,path:encodeURI(a)+A,headers:L};i!==""&&(n.port=Number(i));let d=(o==="https:"?await C:await e).request(n,(m=>{if(m.statusCode===301||m.statusCode===302){let u=new URL(m.headers.location,V).toString();return H(u,{headers:L}).then(r).catch(t)}r({status:m.statusCode,arrayBuffer:()=>new Promise((u=>{let x=[];m.on("data",(h=>x.push(h))),m.on("end",(()=>u(Buffer.concat(x))))}))})}));d.on("error",t),d.end()}));v0(H)}function Z(e,C,H){return C in e?Object.defineProperty(e,C,{value:H,enumerable:!0,configurable:!0,writable:!0}):e[C]=H,e}var h2=e=>s3(e)?void 0:e,u0=e=>e!==void 0;function s3(e){return e===void 0||(e instanceof Map?e.size===0:Object.values(e).filter(u0).length===0)}function I(e){let C=new Error(e);throw delete C.stack,C}function w1(e){return(e=(function(C){for(;C.endsWith("\0");)C=C.slice(0,-1);return C})(e).trim())===""?void 0:e}function H5(e){let C=(function(H){let V=0;return H.ifd0.enabled&&(V+=1024),H.exif.enabled&&(V+=2048),H.makerNote&&(V+=2048),H.userComment&&(V+=1024),H.gps.enabled&&(V+=512),H.interop.enabled&&(V+=100),H.ifd1.enabled&&(V+=1024),V+2048})(e);return e.jfif.enabled&&(C+=50),e.xmp.enabled&&(C+=2e4),e.iptc.enabled&&(C+=14e3),e.icc.enabled&&(C+=6e3),C}var V5=e=>String.fromCharCode.apply(null,e),e3=typeof TextDecoder<"u"?new TextDecoder("utf-8"):void 0;function x3(e){return e3?e3.decode(e):R2?Buffer.from(e).toString("utf8"):decodeURIComponent(escape(V5(e)))}var t1=class e{static from(C,H){return C instanceof this&&C.le===H?C:new e(C,void 0,void 0,H)}constructor(C,H=0,V,L){if(typeof L=="boolean"&&(this.le=L),Array.isArray(C)&&(C=new Uint8Array(C)),C===0)this.byteOffset=0,this.byteLength=0;else if(C instanceof ArrayBuffer){V===void 0&&(V=C.byteLength-H);let r=new DataView(C,H,V);this._swapDataView(r)}else if(C instanceof Uint8Array||C instanceof DataView||C instanceof e){V===void 0&&(V=C.byteLength-H),(H+=C.byteOffset)+V>C.byteOffset+C.byteLength&&I("Creating view outside of available memory in ArrayBuffer");let r=new DataView(C.buffer,H,V);this._swapDataView(r)}else if(typeof C=="number"){let r=new DataView(new ArrayBuffer(C));this._swapDataView(r)}else I("Invalid input argument for BufferView: "+C)}_swapArrayBuffer(C){this._swapDataView(new DataView(C))}_swapBuffer(C){this._swapDataView(new DataView(C.buffer,C.byteOffset,C.byteLength))}_swapDataView(C){this.dataView=C,this.buffer=C.buffer,this.byteOffset=C.byteOffset,this.byteLength=C.byteLength}_lengthToEnd(C){return this.byteLength-C}set(C,H,V=e){return C instanceof DataView||C instanceof e?C=new Uint8Array(C.buffer,C.byteOffset,C.byteLength):C instanceof ArrayBuffer&&(C=new Uint8Array(C)),C instanceof Uint8Array||I("BufferView.set(): Invalid data argument."),this.toUint8().set(C,H),new V(this,H,C.byteLength)}subarray(C,H){return H=H||this._lengthToEnd(C),new e(this,C,H)}toUint8(){return new Uint8Array(this.buffer,this.byteOffset,this.byteLength)}getUint8Array(C,H){return new Uint8Array(this.buffer,this.byteOffset+C,H)}getString(C=0,H=this.byteLength){return x3(this.getUint8Array(C,H))}getLatin1String(C=0,H=this.byteLength){let V=this.getUint8Array(C,H);return V5(V)}getUnicodeString(C=0,H=this.byteLength){let V=[];for(let L=0;L<H&&C+L<this.byteLength;L+=2)V.push(this.getUint16(C+L));return V5(V)}getInt8(C){return this.dataView.getInt8(C)}getUint8(C){return this.dataView.getUint8(C)}getInt16(C,H=this.le){return this.dataView.getInt16(C,H)}getInt32(C,H=this.le){return this.dataView.getInt32(C,H)}getUint16(C,H=this.le){return this.dataView.getUint16(C,H)}getUint32(C,H=this.le){return this.dataView.getUint32(C,H)}getFloat32(C,H=this.le){return this.dataView.getFloat32(C,H)}getFloat64(C,H=this.le){return this.dataView.getFloat64(C,H)}getFloat(C,H=this.le){return this.dataView.getFloat32(C,H)}getDouble(C,H=this.le){return this.dataView.getFloat64(C,H)}getUintBytes(C,H,V){switch(H){case 1:return this.getUint8(C,V);case 2:return this.getUint16(C,V);case 4:return this.getUint32(C,V);case 8:return this.getUint64&&this.getUint64(C,V)}}getUint(C,H,V){switch(H){case 8:return this.getUint8(C,V);case 16:return this.getUint16(C,V);case 32:return this.getUint32(C,V);case 64:return this.getUint64&&this.getUint64(C,V)}}toString(C){return this.dataView.toString(C,this.constructor.name)}ensureChunk(){}};function L5(e,C){I(`${e} '${C}' was not loaded, try using full build of exifr.`)}var i2=class extends Map{constructor(C){super(),this.kind=C}get(C,H){return this.has(C)||L5(this.kind,C),H&&(C in H||(function(V,L){I(`Unknown ${V} '${L}'.`)})(this.kind,C),H[C].enabled||L5(this.kind,C)),super.get(C)}keyList(){return Array.from(this.keys())}},i1=new i2("file parser"),E=new i2("segment parser"),o1=new i2("file reader");function c0(e,C){return typeof e=="string"?r3(e,C):t2&&!s0&&e instanceof HTMLImageElement?r3(e.src,C):e instanceof Uint8Array||e instanceof ArrayBuffer||e instanceof DataView?new t1(e):t2&&e instanceof Blob?e5(e,C,"blob",T1):void I("Invalid input argument")}function r3(e,C){return(H=e).startsWith("data:")||H.length>1e4?r5(e,C,"base64"):c2&&e.includes("://")?e5(e,C,"url",P1):c2?r5(e,C,"fs"):t2?e5(e,C,"url",P1):void I("Invalid input argument");var H}async function e5(e,C,H,V){return o1.has(H)?r5(e,C,H):V?(async function(L,r){let t=await r(L);return new t1(t)})(e,V):void I(`Parser ${H} is not loaded`)}async function r5(e,C,H){let V=new(o1.get(H))(e,C);return await V.read(),V}var P1=e=>n5(e).then((C=>C.arrayBuffer())),T1=e=>new Promise(((C,H)=>{let V=new FileReader;V.onloadend=()=>C(V.result||new ArrayBuffer),V.onerror=H,V.readAsArrayBuffer(e)})),M5=class extends Map{get tagKeys(){return this.allKeys||(this.allKeys=Array.from(this.keys())),this.allKeys}get tagValues(){return this.allValues||(this.allValues=Array.from(this.values())),this.allValues}};function R(e,C,H){let V=new M5;for(let[L,r]of H)V.set(L,r);if(Array.isArray(C))for(let L of C)e.set(L,V);else e.set(C,V);return V}function B1(e,C,H){let V,L=e.get(C);for(V of H)L.set(V[0],V[1])}var q=new Map,e1=new Map,S1=new Map,u1=["chunked","firstChunkSize","firstChunkSizeNode","firstChunkSizeBrowser","chunkSize","chunkLimit"],W1=["jfif","xmp","icc","iptc","ihdr"],F1=["tiff",...W1],B=["ifd0","ifd1","exif","gps","interop"],c1=[...F1,...B],Z1=["makerNote","userComment"],G1=["translateKeys","translateValues","reviveValues","multiSegment"],h1=[...G1,"sanitize","mergeOutput","silentErrors"],S2=class{get translate(){return this.translateKeys||this.translateValues||this.reviveValues}},y1=class extends S2{get needed(){return this.enabled||this.deps.size>0}constructor(C,H,V,L){if(super(),Z(this,"enabled",!1),Z(this,"skip",new Set),Z(this,"pick",new Set),Z(this,"deps",new Set),Z(this,"translateKeys",!1),Z(this,"translateValues",!1),Z(this,"reviveValues",!1),this.key=C,this.enabled=H,this.parse=this.enabled,this.applyInheritables(L),this.canBeFiltered=B.includes(C),this.canBeFiltered&&(this.dict=q.get(C)),V!==void 0)if(Array.isArray(V))this.parse=this.enabled=!0,this.canBeFiltered&&V.length>0&&this.translateTagSet(V,this.pick);else if(typeof V=="object"){if(this.enabled=!0,this.parse=V.parse!==!1,this.canBeFiltered){let{pick:r,skip:t}=V;r&&r.length>0&&this.translateTagSet(r,this.pick),t&&t.length>0&&this.translateTagSet(t,this.skip)}this.applyInheritables(V)}else V===!0||V===!1?this.parse=this.enabled=V:I(`Invalid options argument: ${V}`)}applyInheritables(C){let H,V;for(H of G1)V=C[H],V!==void 0&&(this[H]=V)}translateTagSet(C,H){if(this.dict){let V,L,{tagKeys:r,tagValues:t}=this.dict;for(V of C)typeof V=="string"?(L=t.indexOf(V),L===-1&&(L=r.indexOf(Number(V))),L!==-1&&H.add(Number(r[L]))):H.add(V)}else for(let V of C)H.add(V)}finalizeFilters(){!this.enabled&&this.deps.size>0?(this.enabled=!0,f2(this.pick,this.deps)):this.enabled&&this.pick.size>0&&f2(this.pick,this.deps)}},J={jfif:!1,tiff:!0,xmp:!1,icc:!1,iptc:!1,ifd0:!0,ifd1:!1,exif:!0,gps:!0,interop:!1,ihdr:void 0,makerNote:!1,userComment:!1,multiSegment:!1,skip:[],pick:[],translateKeys:!0,translateValues:!0,reviveValues:!0,sanitize:!0,mergeOutput:!0,silentErrors:!0,chunked:!0,firstChunkSize:void 0,firstChunkSizeNode:512,firstChunkSizeBrowser:65536,chunkSize:65536,chunkLimit:5},M3=new Map,p1=class extends S2{static useCached(C){let H=M3.get(C);return H!==void 0||(H=new this(C),M3.set(C,H)),H}constructor(C){super(),C===!0?this.setupFromTrue():C===void 0?this.setupFromUndefined():Array.isArray(C)?this.setupFromArray(C):typeof C=="object"?this.setupFromObject(C):I(`Invalid options argument ${C}`),this.firstChunkSize===void 0&&(this.firstChunkSize=t2?this.firstChunkSizeBrowser:this.firstChunkSizeNode),this.mergeOutput&&(this.ifd1.enabled=!1),this.filterNestedSegmentTags(),this.traverseTiffDependencyTree(),this.checkLoadedPlugins()}setupFromUndefined(){let C;for(C of u1)this[C]=J[C];for(C of h1)this[C]=J[C];for(C of Z1)this[C]=J[C];for(C of c1)this[C]=new y1(C,J[C],void 0,this)}setupFromTrue(){let C;for(C of u1)this[C]=J[C];for(C of h1)this[C]=J[C];for(C of Z1)this[C]=!0;for(C of c1)this[C]=new y1(C,!0,void 0,this)}setupFromArray(C){let H;for(H of u1)this[H]=J[H];for(H of h1)this[H]=J[H];for(H of Z1)this[H]=J[H];for(H of c1)this[H]=new y1(H,!1,void 0,this);this.setupGlobalFilters(C,void 0,B)}setupFromObject(C){let H;for(H of(B.ifd0=B.ifd0||B.image,B.ifd1=B.ifd1||B.thumbnail,Object.assign(this,C),u1))this[H]=Y2(C[H],J[H]);for(H of h1)this[H]=Y2(C[H],J[H]);for(H of Z1)this[H]=Y2(C[H],J[H]);for(H of F1)this[H]=new y1(H,J[H],C[H],this);for(H of B)this[H]=new y1(H,J[H],C[H],this.tiff);this.setupGlobalFilters(C.pick,C.skip,B,c1),C.tiff===!0?this.batchEnableWithBool(B,!0):C.tiff===!1?this.batchEnableWithUserValue(B,C):Array.isArray(C.tiff)?this.setupGlobalFilters(C.tiff,void 0,B):typeof C.tiff=="object"&&this.setupGlobalFilters(C.tiff.pick,C.tiff.skip,B)}batchEnableWithBool(C,H){for(let V of C)this[V].enabled=H}batchEnableWithUserValue(C,H){for(let V of C){let L=H[V];this[V].enabled=L!==!1&&L!==void 0}}setupGlobalFilters(C,H,V,L=V){if(C&&C.length){for(let t of L)this[t].enabled=!1;let r=t3(C,V);for(let[t,i]of r)f2(this[t].pick,i),this[t].enabled=!0}else if(H&&H.length){let r=t3(H,V);for(let[t,i]of r)f2(this[t].skip,i)}}filterNestedSegmentTags(){let{ifd0:C,exif:H,xmp:V,iptc:L,icc:r}=this;this.makerNote?H.deps.add(37500):H.skip.add(37500),this.userComment?H.deps.add(37510):H.skip.add(37510),V.enabled||C.skip.add(700),L.enabled||C.skip.add(33723),r.enabled||C.skip.add(34675)}traverseTiffDependencyTree(){let{ifd0:C,exif:H,gps:V,interop:L}=this;L.needed&&(H.deps.add(40965),C.deps.add(40965)),H.needed&&C.deps.add(34665),V.needed&&C.deps.add(34853),this.tiff.enabled=B.some((r=>this[r].enabled===!0))||this.makerNote||this.userComment;for(let r of B)this[r].finalizeFilters()}get onlyTiff(){return!W1.map((C=>this[C].enabled)).some((C=>C===!0))&&this.tiff.enabled}checkLoadedPlugins(){for(let C of F1)this[C].enabled&&!E.has(C)&&L5("segment parser",C)}};function t3(e,C){let H,V,L,r,t=[];for(L of C){for(r of(H=q.get(L),V=[],H))(e.includes(r[0])||e.includes(r[1]))&&V.push(r[0]);V.length&&t.push([L,V])}return t}function Y2(e,C){return e!==void 0?e:C!==void 0?C:void 0}function f2(e,C){for(let H of C)e.add(H)}Z(p1,"default",J);var a1=class{constructor(C){Z(this,"parsers",{}),Z(this,"output",{}),Z(this,"errors",[]),Z(this,"pushToErrors",(H=>this.errors.push(H))),this.options=p1.useCached(C)}async read(C){this.file=await c0(C,this.options)}setup(){if(this.fileParser)return;let{file:C}=this,H=C.getUint16(0);for(let[V,L]of i1)if(L.canHandle(C,H))return this.fileParser=new L(this.options,this.file,this.parsers),C[V]=!0;this.file.close&&this.file.close(),I("Unknown file format")}async parse(){let{output:C,errors:H}=this;return this.setup(),this.options.silentErrors?(await this.executeParsers().catch(this.pushToErrors),H.push(...this.fileParser.errors)):await this.executeParsers(),this.file.close&&this.file.close(),this.options.silentErrors&&H.length>0&&(C.errors=H),h2(C)}async executeParsers(){let{output:C}=this;await this.fileParser.parse();let H=Object.values(this.parsers).map((async V=>{let L=await V.parse();V.assignToOutput(C,L)}));this.options.silentErrors&&(H=H.map((V=>V.catch(this.pushToErrors)))),await Promise.all(H)}async extractThumbnail(){this.setup();let{options:C,file:H}=this,V=E.get("tiff",C);var L;if(H.tiff?L={start:0,type:"tiff"}:H.jpeg&&(L=await this.fileParser.getOrFindSegment("tiff")),L===void 0)return;let r=await this.fileParser.ensureSegmentChunk(L),t=this.parsers.tiff=new V(r,C,H),i=await t.extractThumbnail();return H.close&&H.close(),i}};async function Q1(e,C){let H=new a1(C);return await H.read(e),H.parse()}var Z0=Object.freeze({__proto__:null,parse:Q1,Exifr:a1,fileParsers:i1,segmentParsers:E,fileReaders:o1,tagKeys:q,tagValues:e1,tagRevivers:S1,createDictionary:R,extendDictionary:B1,fetchUrlAsArrayBuffer:P1,readBlobAsArrayBuffer:T1,chunkedProps:u1,otherSegments:W1,segments:F1,tiffBlocks:B,segmentsAndBlocks:c1,tiffExtractables:Z1,inheritables:G1,allFormatters:h1,Options:p1}),U1=class{constructor(C,H,V){Z(this,"errors",[]),Z(this,"ensureSegmentChunk",(async L=>{let r=L.start,t=L.size||65536;if(this.file.chunked)if(this.file.available(r,t))L.chunk=this.file.subarray(r,t);else try{L.chunk=await this.file.readChunk(r,t)}catch(i){I(`Couldn't read segment: ${JSON.stringify(L)}. ${i.message}`)}else this.file.byteLength>r+t?L.chunk=this.file.subarray(r,t):L.size===void 0?L.chunk=this.file.subarray(r):I("Segment unreachable: "+JSON.stringify(L));return L.chunk})),this.extendOptions&&this.extendOptions(C),this.options=C,this.file=H,this.parsers=V}injectSegment(C,H){this.options[C].enabled&&this.createParser(C,H)}createParser(C,H){let V=new(E.get(C))(H,this.options,this.file);return this.parsers[C]=V}createParsers(C){for(let H of C){let{type:V,chunk:L}=H,r=this.options[V];if(r&&r.enabled){let t=this.parsers[V];t&&t.append||t||this.createParser(V,L)}}}async readSegments(C){let H=C.map(this.ensureSegmentChunk);await Promise.all(H)}},H1=class{static findPosition(C,H){let V=C.getUint16(H+2)+2,L=typeof this.headerLength=="function"?this.headerLength(C,H,V):this.headerLength,r=H+L,t=V-L;return{offset:H,length:V,headerLength:L,start:r,size:t,end:r+t}}static parse(C,H={}){return new this(C,new p1({[this.type]:H}),C).parse()}normalizeInput(C){return C instanceof t1?C:new t1(C)}constructor(C,H={},V){Z(this,"errors",[]),Z(this,"raw",new Map),Z(this,"handleError",(L=>{if(!this.options.silentErrors)throw L;this.errors.push(L.message)})),this.chunk=this.normalizeInput(C),this.file=V,this.type=this.constructor.type,this.globalOptions=this.options=H,this.localOptions=H[this.type],this.canTranslate=this.localOptions&&this.localOptions.translate}translate(){this.canTranslate&&(this.translated=this.translateBlock(this.raw,this.type))}get output(){return this.translated?this.translated:this.raw?Object.fromEntries(this.raw):void 0}translateBlock(C,H){let V=S1.get(H),L=e1.get(H),r=q.get(H),t=this.options[H],i=t.reviveValues&&!!V,M=t.translateValues&&!!L,a=t.translateKeys&&!!r,o={};for(let[A,n]of C)i&&V.has(A)?n=V.get(A)(n):M&&L.has(A)&&(n=this.translateValue(n,L.get(A))),a&&r.has(A)&&(A=r.get(A)||A),o[A]=n;return o}translateValue(C,H){return H[C]||H.DEFAULT||C}assignToOutput(C,H){this.assignObjectToOutput(C,this.constructor.type,H)}assignObjectToOutput(C,H,V){if(this.globalOptions.mergeOutput)return Object.assign(C,V);C[H]?Object.assign(C[H],V):C[H]=V}};Z(H1,"headerLength",4),Z(H1,"type",void 0),Z(H1,"multiSegment",!1),Z(H1,"canHandle",(()=>!1));function h0(e){return e===192||e===194||e===196||e===219||e===221||e===218||e===254}function S0(e){return e>=224&&e<=239}function f0(e,C,H){for(let[V,L]of E)if(L.canHandle(e,C,H))return V}var g2=class extends U1{constructor(...C){super(...C),Z(this,"appSegments",[]),Z(this,"jpegSegments",[]),Z(this,"unknownSegments",[])}static canHandle(C,H){return H===65496}async parse(){await this.findAppSegments(),await this.readSegments(this.appSegments),this.mergeMultiSegments(),this.createParsers(this.mergedAppSegments||this.appSegments)}setupSegmentFinderArgs(C){C===!0?(this.findAll=!0,this.wanted=new Set(E.keyList())):(C=C===void 0?E.keyList().filter((H=>this.options[H].enabled)):C.filter((H=>this.options[H].enabled&&E.has(H))),this.findAll=!1,this.remaining=new Set(C),this.wanted=new Set(C)),this.unfinishedMultiSegment=!1}async findAppSegments(C=0,H){this.setupSegmentFinderArgs(H);let{file:V,findAll:L,wanted:r,remaining:t}=this;if(!L&&this.file.chunked&&(L=Array.from(r).some((i=>{let M=E.get(i),a=this.options[i];return M.multiSegment&&a.multiSegment})),L&&await this.file.readWhole()),C=this.findAppSegmentsInRange(C,V.byteLength),!this.options.onlyTiff&&V.chunked){let i=!1;for(;t.size>0&&!i&&(V.canReadNextChunk||this.unfinishedMultiSegment);){let{nextChunkOffset:M}=V,a=this.appSegments.some((o=>!this.file.available(o.offset||o.start,o.length||o.size)));if(i=C>M&&!a?!await V.readNextChunk(C):!await V.readNextChunk(M),(C=this.findAppSegmentsInRange(C,V.byteLength))===void 0)return}}}findAppSegmentsInRange(C,H){H-=2;let V,L,r,t,i,M,{file:a,findAll:o,wanted:A,remaining:n,options:d}=this;for(;C<H;C++)if(a.getUint8(C)===255){if(V=a.getUint8(C+1),S0(V)){if(L=a.getUint16(C+2),r=f0(a,C,L),r&&A.has(r)&&(t=E.get(r),i=t.findPosition(a,C),M=d[r],i.type=r,this.appSegments.push(i),!o&&(t.multiSegment&&M.multiSegment?(this.unfinishedMultiSegment=i.chunkNumber<i.chunkCount,this.unfinishedMultiSegment||n.delete(r)):n.delete(r),n.size===0)))break;d.recordUnknownSegments&&(i=H1.findPosition(a,C),i.marker=V,this.unknownSegments.push(i)),C+=L+1}else if(h0(V)){if(L=a.getUint16(C+2),V===218&&d.stopAfterSos!==!1)return;d.recordJpegSegments&&this.jpegSegments.push({offset:C,length:L,marker:V}),C+=L+1}}return C}mergeMultiSegments(){if(!this.appSegments.some((H=>H.multiSegment)))return;let C=(function(H,V){let L,r,t,i=new Map;for(let M=0;M<H.length;M++)L=H[M],r=L[V],i.has(r)?t=i.get(r):i.set(r,t=[]),t.push(L);return Array.from(i)})(this.appSegments,"type");this.mergedAppSegments=C.map((([H,V])=>{let L=E.get(H,this.options);return L.handleMultiSegments?{type:H,chunk:L.handleMultiSegments(V)}:V[0]}))}getSegment(C){return this.appSegments.find((H=>H.type===C))}async getOrFindSegment(C){let H=this.getSegment(C);return H===void 0&&(await this.findAppSegments(0,[C]),H=this.getSegment(C)),H}};Z(g2,"type","jpeg"),i1.set("jpeg",g2);var g0=[void 0,1,1,2,4,8,1,1,2,4,8,4,8,4],t5=class extends H1{parseHeader(){var C=this.chunk.getUint16();C===18761?this.le=!0:C===19789&&(this.le=!1),this.chunk.le=this.le,this.headerParsed=!0}parseTags(C,H,V=new Map){let{pick:L,skip:r}=this.options[H];L=new Set(L);let t=L.size>0,i=r.size===0,M=this.chunk.getUint16(C);C+=2;for(let a=0;a<M;a++){let o=this.chunk.getUint16(C);if(t){if(L.has(o)&&(V.set(o,this.parseTag(C,o,H)),L.delete(o),L.size===0))break}else!i&&r.has(o)||V.set(o,this.parseTag(C,o,H));C+=12}return V}parseTag(C,H,V){let{chunk:L}=this,r=L.getUint16(C+2),t=L.getUint32(C+4),i=g0[r];if(i*t<=4?C+=8:C=L.getUint32(C+8),(r<1||r>13)&&I(`Invalid TIFF value type. block: ${V.toUpperCase()}, tag: ${H.toString(16)}, type: ${r}, offset ${C}`),C>L.byteLength&&I(`Invalid TIFF value offset. block: ${V.toUpperCase()}, tag: ${H.toString(16)}, type: ${r}, offset ${C} is outside of chunk size ${L.byteLength}`),r===1)return L.getUint8Array(C,t);if(r===2)return w1(L.getString(C,t));if(r===7)return L.getUint8Array(C,t);if(t===1)return this.parseTagValue(r,C);{let M=new((function(o){switch(o){case 1:return Uint8Array;case 3:return Uint16Array;case 4:return Uint32Array;case 5:return Array;case 6:return Int8Array;case 8:return Int16Array;case 9:return Int32Array;case 10:return Array;case 11:return Float32Array;case 12:return Float64Array;default:return Array}})(r))(t),a=i;for(let o=0;o<t;o++)M[o]=this.parseTagValue(r,C),C+=a;return M}}parseTagValue(C,H){let{chunk:V}=this;switch(C){case 1:return V.getUint8(H);case 3:return V.getUint16(H);case 4:return V.getUint32(H);case 5:return V.getUint32(H)/V.getUint32(H+4);case 6:return V.getInt8(H);case 8:return V.getInt16(H);case 9:return V.getInt32(H);case 10:return V.getInt32(H)/V.getInt32(H+4);case 11:return V.getFloat(H);case 12:return V.getDouble(H);case 13:return V.getUint32(H);default:I(`Invalid tiff type ${C}`)}}},L2=class extends t5{static canHandle(C,H){return C.getUint8(H+1)===225&&C.getUint32(H+4)===1165519206&&C.getUint16(H+8)===0}async parse(){this.parseHeader();let{options:C}=this;return C.ifd0.enabled&&await this.parseIfd0Block(),C.exif.enabled&&await this.safeParse("parseExifBlock"),C.gps.enabled&&await this.safeParse("parseGpsBlock"),C.interop.enabled&&await this.safeParse("parseInteropBlock"),C.ifd1.enabled&&await this.safeParse("parseThumbnailBlock"),this.createOutput()}safeParse(C){let H=this[C]();return H.catch!==void 0&&(H=H.catch(this.handleError)),H}findIfd0Offset(){this.ifd0Offset===void 0&&(this.ifd0Offset=this.chunk.getUint32(4))}findIfd1Offset(){if(this.ifd1Offset===void 0){this.findIfd0Offset();let C=this.chunk.getUint16(this.ifd0Offset),H=this.ifd0Offset+2+12*C;this.ifd1Offset=this.chunk.getUint32(H)}}parseBlock(C,H){let V=new Map;return this[H]=V,this.parseTags(C,H,V),V}async parseIfd0Block(){if(this.ifd0)return;let{file:C}=this;this.findIfd0Offset(),this.ifd0Offset<8&&I("Malformed EXIF data"),!C.chunked&&this.ifd0Offset>C.byteLength&&I(`IFD0 offset points to outside of file.
this.ifd0Offset: ${this.ifd0Offset}, file.byteLength: ${C.byteLength}`),C.tiff&&await C.ensureChunk(this.ifd0Offset,H5(this.options));let H=this.parseBlock(this.ifd0Offset,"ifd0");return H.size!==0?(this.exifOffset=H.get(34665),this.interopOffset=H.get(40965),this.gpsOffset=H.get(34853),this.xmp=H.get(700),this.iptc=H.get(33723),this.icc=H.get(34675),this.options.sanitize&&(H.delete(34665),H.delete(40965),H.delete(34853),H.delete(700),H.delete(33723),H.delete(34675)),H):void 0}async parseExifBlock(){if(this.exif||(this.ifd0||await this.parseIfd0Block(),this.exifOffset===void 0))return;this.file.tiff&&await this.file.ensureChunk(this.exifOffset,H5(this.options));let C=this.parseBlock(this.exifOffset,"exif");return this.interopOffset||(this.interopOffset=C.get(40965)),this.makerNote=C.get(37500),this.userComment=C.get(37510),this.options.sanitize&&(C.delete(40965),C.delete(37500),C.delete(37510)),this.unpack(C,41728),this.unpack(C,41729),C}unpack(C,H){let V=C.get(H);V&&V.length===1&&C.set(H,V[0])}async parseGpsBlock(){if(this.gps||(this.ifd0||await this.parseIfd0Block(),this.gpsOffset===void 0))return;let C=this.parseBlock(this.gpsOffset,"gps");return C&&C.has(2)&&C.has(4)&&(C.set("latitude",i3(...C.get(2),C.get(1))),C.set("longitude",i3(...C.get(4),C.get(3)))),C}async parseInteropBlock(){if(!this.interop&&(this.ifd0||await this.parseIfd0Block(),this.interopOffset!==void 0||this.exif||await this.parseExifBlock(),this.interopOffset!==void 0))return this.parseBlock(this.interopOffset,"interop")}async parseThumbnailBlock(C=!1){if(!this.ifd1&&!this.ifd1Parsed&&(!this.options.mergeOutput||C))return this.findIfd1Offset(),this.ifd1Offset>0&&(this.parseBlock(this.ifd1Offset,"ifd1"),this.ifd1Parsed=!0),this.ifd1}async extractThumbnail(){if(this.headerParsed||this.parseHeader(),this.ifd1Parsed||await this.parseThumbnailBlock(!0),this.ifd1===void 0)return;let C=this.ifd1.get(513),H=this.ifd1.get(514);return this.chunk.getUint8Array(C,H)}get image(){return this.ifd0}get thumbnail(){return this.ifd1}createOutput(){let C,H,V,L={};for(H of B)if(C=this[H],!s3(C))if(V=this.canTranslate?this.translateBlock(C,H):Object.fromEntries(C),this.options.mergeOutput){if(H==="ifd1")continue;Object.assign(L,V)}else L[H]=V;return this.makerNote&&(L.makerNote=this.makerNote),this.userComment&&(L.userComment=this.userComment),L}assignToOutput(C,H){if(this.globalOptions.mergeOutput)Object.assign(C,H);else for(let[V,L]of Object.entries(H))this.assignObjectToOutput(C,V,L)}};function i3(e,C,H,V){var L=e+C/60+H/3600;return V!=="S"&&V!=="W"||(L*=-1),L}Z(L2,"type","tiff"),Z(L2,"headerLength",10),E.set("tiff",L2);var O0=Object.freeze({__proto__:null,default:Z0,Exifr:a1,fileParsers:i1,segmentParsers:E,fileReaders:o1,tagKeys:q,tagValues:e1,tagRevivers:S1,createDictionary:R,extendDictionary:B1,fetchUrlAsArrayBuffer:P1,readBlobAsArrayBuffer:T1,chunkedProps:u1,otherSegments:W1,segments:F1,tiffBlocks:B,segmentsAndBlocks:c1,tiffExtractables:Z1,inheritables:G1,allFormatters:h1,Options:p1,parse:Q1}),d5={ifd0:!1,ifd1:!1,exif:!1,gps:!1,interop:!1,sanitize:!1,reviveValues:!0,translateKeys:!1,translateValues:!1,mergeOutput:!1},p5=Object.assign({},d5,{firstChunkSize:4e4,gps:[1,2,3,4]});async function v3(e){let C=new a1(p5);await C.read(e);let H=await C.parse();if(H&&H.gps){let{latitude:V,longitude:L}=H.gps;return{latitude:V,longitude:L}}}var l5=Object.assign({},d5,{tiff:!1,ifd1:!0,mergeOutput:!1});async function u3(e){let C=new a1(l5);await C.read(e);let H=await C.extractThumbnail();return H&&R2?F2.from(H):H}async function c3(e){let C=await this.thumbnail(e);if(C!==void 0){let H=new Blob([C]);return URL.createObjectURL(H)}}var m5=Object.assign({},d5,{firstChunkSize:4e4,ifd0:[274]});async function s5(e){let C=new a1(m5);await C.read(e);let H=await C.parse();if(H&&H.ifd0)return H.ifd0[274]}var x5=Object.freeze({1:{dimensionSwapped:!1,scaleX:1,scaleY:1,deg:0,rad:0},2:{dimensionSwapped:!1,scaleX:-1,scaleY:1,deg:0,rad:0},3:{dimensionSwapped:!1,scaleX:1,scaleY:1,deg:180,rad:180*Math.PI/180},4:{dimensionSwapped:!1,scaleX:-1,scaleY:1,deg:180,rad:180*Math.PI/180},5:{dimensionSwapped:!0,scaleX:1,scaleY:-1,deg:90,rad:90*Math.PI/180},6:{dimensionSwapped:!0,scaleX:1,scaleY:1,deg:90,rad:90*Math.PI/180},7:{dimensionSwapped:!0,scaleX:1,scaleY:-1,deg:270,rad:270*Math.PI/180},8:{dimensionSwapped:!0,scaleX:1,scaleY:1,deg:270,rad:270*Math.PI/180}}),b1=!0,k1=!0;if(typeof navigator=="object"){let e=navigator.userAgent;if(e.includes("iPad")||e.includes("iPhone")){let C=e.match(/OS (\d+)_(\d+)/);if(C){let[,H,V]=C;b1=Number(H)+.1*Number(V)<13.4,k1=!1}}else if(e.includes("OS X 10")){let[,C]=e.match(/OS X 10[_.](\d+)/);b1=k1=Number(C)<15}if(e.includes("Chrome/")){let[,C]=e.match(/Chrome\/(\d+)/);b1=k1=Number(C)<81}else if(e.includes("Firefox/")){let[,C]=e.match(/Firefox\/(\d+)/);b1=k1=Number(C)<77}}async function Z3(e){let C=await s5(e);return Object.assign({canvas:b1,css:k1},x5[C])}var i5=class extends t1{constructor(...C){super(...C),Z(this,"ranges",new a5),this.byteLength!==0&&this.ranges.add(0,this.byteLength)}_tryExtend(C,H,V){if(C===0&&this.byteLength===0&&V){let L=new DataView(V.buffer||V,V.byteOffset,V.byteLength);this._swapDataView(L)}else{let L=C+H;if(L>this.byteLength){let{dataView:r}=this._extend(L);this._swapDataView(r)}}}_extend(C){let H;H=R2?F2.allocUnsafe(C):new Uint8Array(C);let V=new DataView(H.buffer,H.byteOffset,H.byteLength);return H.set(new Uint8Array(this.buffer,this.byteOffset,this.byteLength),0),{uintView:H,dataView:V}}subarray(C,H,V=!1){return H=H||this._lengthToEnd(C),V&&this._tryExtend(C,H),this.ranges.add(C,H),super.subarray(C,H)}set(C,H,V=!1){V&&this._tryExtend(H,C.byteLength,C);let L=super.set(C,H);return this.ranges.add(H,L.byteLength),L}async ensureChunk(C,H){this.chunked&&(this.ranges.available(C,H)||await this.readChunk(C,H))}available(C,H){return this.ranges.available(C,H)}},a5=class{constructor(){Z(this,"list",[])}get length(){return this.list.length}add(C,H,V=0){let L=C+H,r=this.list.filter((t=>a3(C,t.offset,L)||a3(C,t.end,L)));if(r.length>0){C=Math.min(C,...r.map((i=>i.offset))),L=Math.max(L,...r.map((i=>i.end))),H=L-C;let t=r.shift();t.offset=C,t.length=H,t.end=L,this.list=this.list.filter((i=>!r.includes(i)))}else this.list.push({offset:C,length:H,end:L})}available(C,H){let V=C+H;return this.list.some((L=>L.offset<=C&&V<=L.end))}};function a3(e,C,H){return e<=C&&C<=H}var z1=class extends i5{constructor(C,H){super(0),Z(this,"chunksRead",0),this.input=C,this.options=H}async readWhole(){this.chunked=!1,await this.readChunk(this.nextChunkOffset)}async readChunked(){this.chunked=!0,await this.readChunk(0,this.options.firstChunkSize)}async readNextChunk(C=this.nextChunkOffset){if(this.fullyRead)return this.chunksRead++,!1;let H=this.options.chunkSize,V=await this.readChunk(C,H);return!!V&&V.byteLength===H}async readChunk(C,H){if(this.chunksRead++,(H=this.safeWrapAddress(C,H))!==0)return this._readChunk(C,H)}safeWrapAddress(C,H){return this.size!==void 0&&C+H>this.size?Math.max(0,this.size-C):H}get nextChunkOffset(){if(this.ranges.list.length!==0)return this.ranges.list[0].length}get canReadNextChunk(){return this.chunksRead<this.options.chunkLimit}get fullyRead(){return this.size!==void 0&&this.nextChunkOffset===this.size}read(){return this.options.chunked?this.readChunked():this.readWhole()}close(){}};o1.set("blob",class extends z1{async readWhole(){this.chunked=!1;let e=await T1(this.input);this._swapArrayBuffer(e)}readChunked(){return this.chunked=!0,this.size=this.input.size,super.readChunked()}async _readChunk(e,C){let H=C?e+C:void 0,V=this.input.slice(e,H),L=await T1(V);return this.set(L,e,!0)}});var y0=Object.freeze({__proto__:null,default:O0,Exifr:a1,fileParsers:i1,segmentParsers:E,fileReaders:o1,tagKeys:q,tagValues:e1,tagRevivers:S1,createDictionary:R,extendDictionary:B1,fetchUrlAsArrayBuffer:P1,readBlobAsArrayBuffer:T1,chunkedProps:u1,otherSegments:W1,segments:F1,tiffBlocks:B,segmentsAndBlocks:c1,tiffExtractables:Z1,inheritables:G1,allFormatters:h1,Options:p1,parse:Q1,gpsOnlyOptions:p5,gps:v3,thumbnailOnlyOptions:l5,thumbnail:u3,thumbnailUrl:c3,orientationOnlyOptions:m5,orientation:s5,rotations:x5,get rotateCanvas(){return b1},get rotateCss(){return k1},rotation:Z3});o1.set("url",class extends z1{async readWhole(){this.chunked=!1;let e=await P1(this.input);e instanceof ArrayBuffer?this._swapArrayBuffer(e):e instanceof Uint8Array&&this._swapBuffer(e)}async _readChunk(e,C){let H=C?e+C-1:void 0,V=this.options.httpHeaders||{};(e||H)&&(V.range=`bytes=${[e,H].join("-")}`);let L=await n5(this.input,{headers:V}),r=await L.arrayBuffer(),t=r.byteLength;if(L.status!==416)return t!==C&&(this.size=e+t),this.set(r,e,!0)}});t1.prototype.getUint64=function(e){let C=this.getUint32(e),H=this.getUint32(e+4);return C<1048575?C<<32|H:typeof v2!==void 0?(console.warn("Using BigInt because of type 64uint but JS can only handle 53b numbers."),v2(C)<<v2(32)|v2(H)):void I("Trying to read 64b value but JS can only handle 53b numbers.")};var o5=class extends U1{parseBoxes(C=0){let H=[];for(;C<this.file.byteLength-4;){let V=this.parseBoxHead(C);if(H.push(V),V.length===0)break;C+=V.length}return H}parseSubBoxes(C){C.boxes=this.parseBoxes(C.start)}findBox(C,H){return C.boxes===void 0&&this.parseSubBoxes(C),C.boxes.find((V=>V.kind===H))}parseBoxHead(C){let H=this.file.getUint32(C),V=this.file.getString(C+4,4),L=C+8;return H===1&&(H=this.file.getUint64(C+8),L+=8),{offset:C,length:H,kind:V,start:L}}parseBoxFullHead(C){if(C.version!==void 0)return;let H=this.file.getUint32(C.start);C.version=H>>24,C.start+=4}},O2=class extends o5{static canHandle(C,H){if(H!==0)return!1;let V=C.getUint16(2);if(V>50)return!1;let L=16,r=[];for(;L<V;)r.push(C.getString(L,4)),L+=4;return r.includes(this.type)}async parse(){let C=this.file.getUint32(0),H=this.parseBoxHead(C);for(;H.kind!=="meta";)C+=H.length,await this.file.ensureChunk(C,16),H=this.parseBoxHead(C);await this.file.ensureChunk(H.offset,H.length),this.parseBoxFullHead(H),this.parseSubBoxes(H),this.options.icc.enabled&&await this.findIcc(H),this.options.tiff.enabled&&await this.findExif(H)}async registerSegment(C,H,V){await this.file.ensureChunk(H,V);let L=this.file.subarray(H,V);this.createParser(C,L)}async findIcc(C){let H=this.findBox(C,"iprp");if(H===void 0)return;let V=this.findBox(H,"ipco");if(V===void 0)return;let L=this.findBox(V,"colr");L!==void 0&&await this.registerSegment("icc",L.offset+12,L.length)}async findExif(C){let H=this.findBox(C,"iinf");if(H===void 0)return;let V=this.findBox(C,"iloc");if(V===void 0)return;let L=this.findExifLocIdInIinf(H),r=this.findExtentInIloc(V,L);if(r===void 0)return;let[t,i]=r;await this.file.ensureChunk(t,i);let M=4+this.file.getUint32(t);t+=M,i-=M,await this.registerSegment("tiff",t,i)}findExifLocIdInIinf(C){this.parseBoxFullHead(C);let H,V,L,r,t=C.start,i=this.file.getUint16(t);for(t+=2;i--;){if(H=this.parseBoxHead(t),this.parseBoxFullHead(H),V=H.start,H.version>=2&&(L=H.version===3?4:2,r=this.file.getString(V+L+2,4),r==="Exif"))return this.file.getUintBytes(V,L);t+=H.length}}get8bits(C){let H=this.file.getUint8(C);return[H>>4,15&H]}findExtentInIloc(C,H){this.parseBoxFullHead(C);let V=C.start,[L,r]=this.get8bits(V++),[t,i]=this.get8bits(V++),M=C.version===2?4:2,a=C.version===1||C.version===2?2:0,o=i+L+r,A=C.version===2?4:2,n=this.file.getUintBytes(V,A);for(V+=A;n--;){let d=this.file.getUintBytes(V,M);V+=M+a+2+t;let m=this.file.getUint16(V);if(V+=2,d===H)return m>1&&console.warn(`ILOC box has more than one extent but we're only processing one
Please create an issue at https://github.com/MikeKovarik/exifr with this file`),[this.file.getUintBytes(V+i,L),this.file.getUintBytes(V+i+L,r)];V+=m*o}}},y2=class extends O2{};Z(y2,"type","heic");var w2=class extends O2{};Z(w2,"type","avif"),i1.set("heic",y2),i1.set("avif",w2),R(q,["ifd0","ifd1"],[[256,"ImageWidth"],[257,"ImageHeight"],[258,"BitsPerSample"],[259,"Compression"],[262,"PhotometricInterpretation"],[270,"ImageDescription"],[271,"Make"],[272,"Model"],[273,"StripOffsets"],[274,"Orientation"],[277,"SamplesPerPixel"],[278,"RowsPerStrip"],[279,"StripByteCounts"],[282,"XResolution"],[283,"YResolution"],[284,"PlanarConfiguration"],[296,"ResolutionUnit"],[301,"TransferFunction"],[305,"Software"],[306,"ModifyDate"],[315,"Artist"],[316,"HostComputer"],[317,"Predictor"],[318,"WhitePoint"],[319,"PrimaryChromaticities"],[513,"ThumbnailOffset"],[514,"ThumbnailLength"],[529,"YCbCrCoefficients"],[530,"YCbCrSubSampling"],[531,"YCbCrPositioning"],[532,"ReferenceBlackWhite"],[700,"ApplicationNotes"],[33432,"Copyright"],[33723,"IPTC"],[34665,"ExifIFD"],[34675,"ICC"],[34853,"GpsIFD"],[330,"SubIFD"],[40965,"InteropIFD"],[40091,"XPTitle"],[40092,"XPComment"],[40093,"XPAuthor"],[40094,"XPKeywords"],[40095,"XPSubject"]]),R(q,"exif",[[33434,"ExposureTime"],[33437,"FNumber"],[34850,"ExposureProgram"],[34852,"SpectralSensitivity"],[34855,"ISO"],[34858,"TimeZoneOffset"],[34859,"SelfTimerMode"],[34864,"SensitivityType"],[34865,"StandardOutputSensitivity"],[34866,"RecommendedExposureIndex"],[34867,"ISOSpeed"],[34868,"ISOSpeedLatitudeyyy"],[34869,"ISOSpeedLatitudezzz"],[36864,"ExifVersion"],[36867,"DateTimeOriginal"],[36868,"CreateDate"],[36873,"GooglePlusUploadCode"],[36880,"OffsetTime"],[36881,"OffsetTimeOriginal"],[36882,"OffsetTimeDigitized"],[37121,"ComponentsConfiguration"],[37122,"CompressedBitsPerPixel"],[37377,"ShutterSpeedValue"],[37378,"ApertureValue"],[37379,"BrightnessValue"],[37380,"ExposureCompensation"],[37381,"MaxApertureValue"],[37382,"SubjectDistance"],[37383,"MeteringMode"],[37384,"LightSource"],[37385,"Flash"],[37386,"FocalLength"],[37393,"ImageNumber"],[37394,"SecurityClassification"],[37395,"ImageHistory"],[37396,"SubjectArea"],[37500,"MakerNote"],[37510,"UserComment"],[37520,"SubSecTime"],[37521,"SubSecTimeOriginal"],[37522,"SubSecTimeDigitized"],[37888,"AmbientTemperature"],[37889,"Humidity"],[37890,"Pressure"],[37891,"WaterDepth"],[37892,"Acceleration"],[37893,"CameraElevationAngle"],[40960,"FlashpixVersion"],[40961,"ColorSpace"],[40962,"ExifImageWidth"],[40963,"ExifImageHeight"],[40964,"RelatedSoundFile"],[41483,"FlashEnergy"],[41486,"FocalPlaneXResolution"],[41487,"FocalPlaneYResolution"],[41488,"FocalPlaneResolutionUnit"],[41492,"SubjectLocation"],[41493,"ExposureIndex"],[41495,"SensingMethod"],[41728,"FileSource"],[41729,"SceneType"],[41730,"CFAPattern"],[41985,"CustomRendered"],[41986,"ExposureMode"],[41987,"WhiteBalance"],[41988,"DigitalZoomRatio"],[41989,"FocalLengthIn35mmFormat"],[41990,"SceneCaptureType"],[41991,"GainControl"],[41992,"Contrast"],[41993,"Saturation"],[41994,"Sharpness"],[41996,"SubjectDistanceRange"],[42016,"ImageUniqueID"],[42032,"OwnerName"],[42033,"SerialNumber"],[42034,"LensInfo"],[42035,"LensMake"],[42036,"LensModel"],[42037,"LensSerialNumber"],[42080,"CompositeImage"],[42081,"CompositeImageCount"],[42082,"CompositeImageExposureTimes"],[42240,"Gamma"],[59932,"Padding"],[59933,"OffsetSchema"],[65e3,"OwnerName"],[65001,"SerialNumber"],[65002,"Lens"],[65100,"RawFile"],[65101,"Converter"],[65102,"WhiteBalance"],[65105,"Exposure"],[65106,"Shadows"],[65107,"Brightness"],[65108,"Contrast"],[65109,"Saturation"],[65110,"Sharpness"],[65111,"Smoothness"],[65112,"MoireFilter"],[40965,"InteropIFD"]]),R(q,"gps",[[0,"GPSVersionID"],[1,"GPSLatitudeRef"],[2,"GPSLatitude"],[3,"GPSLongitudeRef"],[4,"GPSLongitude"],[5,"GPSAltitudeRef"],[6,"GPSAltitude"],[7,"GPSTimeStamp"],[8,"GPSSatellites"],[9,"GPSStatus"],[10,"GPSMeasureMode"],[11,"GPSDOP"],[12,"GPSSpeedRef"],[13,"GPSSpeed"],[14,"GPSTrackRef"],[15,"GPSTrack"],[16,"GPSImgDirectionRef"],[17,"GPSImgDirection"],[18,"GPSMapDatum"],[19,"GPSDestLatitudeRef"],[20,"GPSDestLatitude"],[21,"GPSDestLongitudeRef"],[22,"GPSDestLongitude"],[23,"GPSDestBearingRef"],[24,"GPSDestBearing"],[25,"GPSDestDistanceRef"],[26,"GPSDestDistance"],[27,"GPSProcessingMethod"],[28,"GPSAreaInformation"],[29,"GPSDateStamp"],[30,"GPSDifferential"],[31,"GPSHPositioningError"]]),R(e1,["ifd0","ifd1"],[[274,{1:"Horizontal (normal)",2:"Mirror horizontal",3:"Rotate 180",4:"Mirror vertical",5:"Mirror horizontal and rotate 270 CW",6:"Rotate 90 CW",7:"Mirror horizontal and rotate 90 CW",8:"Rotate 270 CW"}],[296,{1:"None",2:"inches",3:"cm"}]]);var e2=R(e1,"exif",[[34850,{0:"Not defined",1:"Manual",2:"Normal program",3:"Aperture priority",4:"Shutter priority",5:"Creative program",6:"Action program",7:"Portrait mode",8:"Landscape mode"}],[37121,{0:"-",1:"Y",2:"Cb",3:"Cr",4:"R",5:"G",6:"B"}],[37383,{0:"Unknown",1:"Average",2:"CenterWeightedAverage",3:"Spot",4:"MultiSpot",5:"Pattern",6:"Partial",255:"Other"}],[37384,{0:"Unknown",1:"Daylight",2:"Fluorescent",3:"Tungsten (incandescent light)",4:"Flash",9:"Fine weather",10:"Cloudy weather",11:"Shade",12:"Daylight fluorescent (D 5700 - 7100K)",13:"Day white fluorescent (N 4600 - 5400K)",14:"Cool white fluorescent (W 3900 - 4500K)",15:"White fluorescent (WW 3200 - 3700K)",17:"Standard light A",18:"Standard light B",19:"Standard light C",20:"D55",21:"D65",22:"D75",23:"D50",24:"ISO studio tungsten",255:"Other"}],[37385,{0:"Flash did not fire",1:"Flash fired",5:"Strobe return light not detected",7:"Strobe return light detected",9:"Flash fired, compulsory flash mode",13:"Flash fired, compulsory flash mode, return light not detected",15:"Flash fired, compulsory flash mode, return light detected",16:"Flash did not fire, compulsory flash mode",24:"Flash did not fire, auto mode",25:"Flash fired, auto mode",29:"Flash fired, auto mode, return light not detected",31:"Flash fired, auto mode, return light detected",32:"No flash function",65:"Flash fired, red-eye reduction mode",69:"Flash fired, red-eye reduction mode, return light not detected",71:"Flash fired, red-eye reduction mode, return light detected",73:"Flash fired, compulsory flash mode, red-eye reduction mode",77:"Flash fired, compulsory flash mode, red-eye reduction mode, return light not detected",79:"Flash fired, compulsory flash mode, red-eye reduction mode, return light detected",89:"Flash fired, auto mode, red-eye reduction mode",93:"Flash fired, auto mode, return light not detected, red-eye reduction mode",95:"Flash fired, auto mode, return light detected, red-eye reduction mode"}],[41495,{1:"Not defined",2:"One-chip color area sensor",3:"Two-chip color area sensor",4:"Three-chip color area sensor",5:"Color sequential area sensor",7:"Trilinear sensor",8:"Color sequential linear sensor"}],[41728,{1:"Film Scanner",2:"Reflection Print Scanner",3:"Digital Camera"}],[41729,{1:"Directly photographed"}],[41985,{0:"Normal",1:"Custom",2:"HDR (no original saved)",3:"HDR (original saved)",4:"Original (for HDR)",6:"Panorama",7:"Portrait HDR",8:"Portrait"}],[41986,{0:"Auto",1:"Manual",2:"Auto bracket"}],[41987,{0:"Auto",1:"Manual"}],[41990,{0:"Standard",1:"Landscape",2:"Portrait",3:"Night",4:"Other"}],[41991,{0:"None",1:"Low gain up",2:"High gain up",3:"Low gain down",4:"High gain down"}],[41996,{0:"Unknown",1:"Macro",2:"Close",3:"Distant"}],[42080,{0:"Unknown",1:"Not a Composite Image",2:"General Composite Image",3:"Composite Image Captured While Shooting"}]]),o3={1:"No absolute unit of measurement",2:"Inch",3:"Centimeter"};e2.set(37392,o3),e2.set(41488,o3);var J2={0:"Normal",1:"Low",2:"High"};function A3(e){return typeof e=="object"&&e.length!==void 0?e[0]:e}function n3(e){let C=Array.from(e).slice(1);return C[1]>15&&(C=C.map((H=>String.fromCharCode(H)))),C[2]!=="0"&&C[2]!==0||C.pop(),C.join(".")}function C5(e){if(typeof e=="string"){var[C,H,V,L,r,t]=e.trim().split(/[-: ]/g).map(Number),i=new Date(C,H-1,V);return Number.isNaN(L)||Number.isNaN(r)||Number.isNaN(t)||(i.setHours(L),i.setMinutes(r),i.setSeconds(t)),Number.isNaN(+i)?e:i}}function V2(e){if(typeof e=="string")return e;let C=[];if(e[1]===0&&e[e.length-1]===0)for(let H=0;H<e.length;H+=2)C.push(d3(e[H+1],e[H]));else for(let H=0;H<e.length;H+=2)C.push(d3(e[H],e[H+1]));return w1(String.fromCodePoint(...C))}function d3(e,C){return e<<8|C}e2.set(41992,J2),e2.set(41993,J2),e2.set(41994,J2),R(S1,["ifd0","ifd1"],[[50827,function(e){return typeof e!="string"?x3(e):e}],[306,C5],[40091,V2],[40092,V2],[40093,V2],[40094,V2],[40095,V2]]),R(S1,"exif",[[40960,n3],[36864,n3],[36867,C5],[36868,C5],[40962,A3],[40963,A3]]),R(S1,"gps",[[0,e=>Array.from(e).join(".")],[7,e=>Array.from(e).join(":")]]);var r2=class extends H1{static canHandle(C,H){return C.getUint8(H+1)===225&&C.getUint32(H+4)===1752462448&&C.getString(H+4,20)==="http://ns.adobe.com/"}static headerLength(C,H){return C.getString(H+4,34)==="http://ns.adobe.com/xmp/extension/"?79:33}static findPosition(C,H){let V=super.findPosition(C,H);return V.multiSegment=V.extended=V.headerLength===79,V.multiSegment?(V.chunkCount=C.getUint8(H+72),V.chunkNumber=C.getUint8(H+76),C.getUint8(H+77)!==0&&V.chunkNumber++):(V.chunkCount=1/0,V.chunkNumber=-1),V}static handleMultiSegments(C){return C.map((H=>H.chunk.getString())).join("")}normalizeInput(C){return typeof C=="string"?C:t1.from(C).getString()}parse(C=this.chunk){if(!this.localOptions.parse)return C;C=(function(r){let t={},i={};for(let M of g3)t[M]=[],i[M]=0;return r.replace(P0,((M,a,o)=>{if(a==="<"){let A=++i[o];return t[o].push(A),`${M}#${A}`}return`${M}#${t[o].pop()}`}))})(C);let H=b2.findAll(C,"rdf","Description");H.length===0&&H.push(new b2("rdf","Description",void 0,C));let V,L={};for(let r of H)for(let t of r.properties)V=k0(t.ns,L),h3(t,V);return(function(r){let t;for(let i in r)t=r[i]=h2(r[i]),t===void 0&&delete r[i];return h2(r)})(L)}assignToOutput(C,H){if(this.localOptions.parse)for(let[V,L]of Object.entries(H))switch(V){case"tiff":this.assignObjectToOutput(C,"ifd0",L);break;case"exif":this.assignObjectToOutput(C,"exif",L);break;case"xmlns":break;default:this.assignObjectToOutput(C,V,L)}else C.xmp=H}};Z(r2,"type","xmp"),Z(r2,"multiSegment",!0),E.set("xmp",r2);var A5=class e{static findAll(C){return S3(C,/([a-zA-Z0-9-]+):([a-zA-Z0-9-]+)=("[^"]*"|'[^']*')/gm).map(e.unpackMatch)}static unpackMatch(C){let H=C[1],V=C[2],L=C[3].slice(1,-1);return L=f3(L),new e(H,V,L)}constructor(C,H,V){this.ns=C,this.name=H,this.value=V}serialize(){return this.value}},b2=class e{static findAll(C,H,V){if(H!==void 0||V!==void 0){H=H||"[\\w\\d-]+",V=V||"[\\w\\d-]+";var L=new RegExp(`<(${H}):(${V})(#\\d+)?((\\s+?[\\w\\d-:]+=("[^"]*"|'[^']*'))*\\s*)(\\/>|>([\\s\\S]*?)<\\/\\1:\\2\\3>)`,"gm")}else L=/<([\w\d-]+):([\w\d-]+)(#\d+)?((\s+?[\w\d-:]+=("[^"]*"|'[^']*'))*\s*)(\/>|>([\s\S]*?)<\/\1:\2\3>)/gm;return S3(C,L).map(e.unpackMatch)}static unpackMatch(C){let H=C[1],V=C[2],L=C[4],r=C[8];return new e(H,V,L,r)}constructor(C,H,V,L){this.ns=C,this.name=H,this.attrString=V,this.innerXml=L,this.attrs=A5.findAll(V),this.children=e.findAll(L),this.value=this.children.length===0?f3(L):void 0,this.properties=[...this.attrs,...this.children]}get isPrimitive(){return this.value!==void 0&&this.attrs.length===0&&this.children.length===0}get isListContainer(){return this.children.length===1&&this.children[0].isList}get isList(){let{ns:C,name:H}=this;return C==="rdf"&&(H==="Seq"||H==="Bag"||H==="Alt")}get isListItem(){return this.ns==="rdf"&&this.name==="li"}serialize(){if(this.properties.length===0&&this.value===void 0)return;if(this.isPrimitive)return this.value;if(this.isListContainer)return this.children[0].serialize();if(this.isList)return b0(this.children.map(w0));if(this.isListItem&&this.children.length===1&&this.attrs.length===0)return this.children[0].serialize();let C={};for(let H of this.properties)h3(H,C);return this.value!==void 0&&(C.value=this.value),h2(C)}};function h3(e,C){let H=e.serialize();H!==void 0&&(C[e.name]=H)}var w0=e=>e.serialize(),b0=e=>e.length===1?e[0]:e,k0=(e,C)=>C[e]?C[e]:C[e]={};function S3(e,C){let H,V=[];if(!e)return V;for(;(H=C.exec(e))!==null;)V.push(H);return V}function f3(e){if((function(V){return V==null||V==="null"||V==="undefined"||V===""||V.trim()===""})(e))return;let C=Number(e);if(!Number.isNaN(C))return C;let H=e.toLowerCase();return H==="true"||H!=="false"&&e.trim()}var g3=["rdf:li","rdf:Seq","rdf:Bag","rdf:Alt","rdf:Description"],P0=new RegExp(`(<|\\/)(${g3.join("|")})`,"g"),J0=Object.freeze({__proto__:null,default:y0,Exifr:a1,fileParsers:i1,segmentParsers:E,fileReaders:o1,tagKeys:q,tagValues:e1,tagRevivers:S1,createDictionary:R,extendDictionary:B1,fetchUrlAsArrayBuffer:P1,readBlobAsArrayBuffer:T1,chunkedProps:u1,otherSegments:W1,segments:F1,tiffBlocks:B,segmentsAndBlocks:c1,tiffExtractables:Z1,inheritables:G1,allFormatters:h1,Options:p1,parse:Q1,gpsOnlyOptions:p5,gps:v3,thumbnailOnlyOptions:l5,thumbnail:u3,thumbnailUrl:c3,orientationOnlyOptions:m5,orientation:s5,rotations:x5,get rotateCanvas(){return b1},get rotateCss(){return k1},rotation:Z3});var p3=Z2("fs",(e=>e.promises));o1.set("fs",class extends z1{async readWhole(){this.chunked=!1,this.fs=await p3;let e=await this.fs.readFile(this.input);this._swapBuffer(e)}async readChunked(){this.chunked=!0,this.fs=await p3,await this.open(),await this.readChunk(0,this.options.firstChunkSize)}async open(){this.fh===void 0&&(this.fh=await this.fs.open(this.input,"r"),this.size=(await this.fh.stat(this.input)).size)}async _readChunk(e,C){this.fh===void 0&&await this.open(),e+C>this.size&&(C=this.size-e);var H=this.subarray(e,C,!0);return await this.fh.read(H.dataView,0,C,e),H}async close(){if(this.fh){let e=this.fh;this.fh=void 0,await e.close()}}});o1.set("base64",class extends z1{constructor(...e){super(...e),this.input=this.input.replace(/^data:([^;]+);base64,/gim,""),this.size=this.input.length/4*3,this.input.endsWith("==")?this.size-=2:this.input.endsWith("=")&&(this.size-=1)}async _readChunk(e,C){let H,V,L=this.input;e===void 0?(e=0,H=0,V=0):(H=4*Math.floor(e/3),V=e-H/4*3),C===void 0&&(C=this.size);let r=e+C,t=H+4*Math.ceil(r/3);L=L.slice(H,t);let i=Math.min(C,this.size-e);if(R2){let M=F2.from(L,"base64").slice(V,V+i);return this.set(M,e,!0)}{let M=this.subarray(e,i,!0),a=atob(L),o=M.toUint8();for(let A=0;A<i;A++)o[A]=a.charCodeAt(V+A);return M}}});var k2=class extends U1{static canHandle(C,H){return H===18761||H===19789}extendOptions(C){let{ifd0:H,xmp:V,iptc:L,icc:r}=C;V.enabled&&H.deps.add(700),L.enabled&&H.deps.add(33723),r.enabled&&H.deps.add(34675),H.finalizeFilters()}async parse(){let{tiff:C,xmp:H,iptc:V,icc:L}=this.options;if(C.enabled||H.enabled||V.enabled||L.enabled){let r=Math.max(H5(this.options),this.options.chunkSize);await this.file.ensureChunk(0,r),this.createParser("tiff",this.file),this.parsers.tiff.parseHeader(),await this.parsers.tiff.parseIfd0Block(),this.adaptTiffPropAsSegment("xmp"),this.adaptTiffPropAsSegment("iptc"),this.adaptTiffPropAsSegment("icc")}}adaptTiffPropAsSegment(C){if(this.parsers.tiff[C]){let H=this.parsers.tiff[C];this.injectSegment(C,H)}}};Z(k2,"type","tiff"),i1.set("tiff",k2);var T0=Z2("zlib"),B0=["ihdr","iccp","text","itxt","exif"],P2=class extends U1{constructor(...C){super(...C),Z(this,"catchError",(H=>this.errors.push(H))),Z(this,"metaChunks",[]),Z(this,"unknownChunks",[])}static canHandle(C,H){return H===35152&&C.getUint32(0)===2303741511&&C.getUint32(4)===218765834}async parse(){let{file:C}=this;await this.findPngChunksInRange(8,C.byteLength),await this.readSegments(this.metaChunks),this.findIhdr(),this.parseTextChunks(),await this.findExif().catch(this.catchError),await this.findXmp().catch(this.catchError),await this.findIcc().catch(this.catchError)}async findPngChunksInRange(C,H){let{file:V}=this;for(;C<H;){let L=V.getUint32(C),r=V.getUint32(C+4),t=V.getString(C+4,4).toLowerCase(),i=L+4+4+4,M={type:t,offset:C,length:i,start:C+4+4,size:L,marker:r};B0.includes(t)?this.metaChunks.push(M):this.unknownChunks.push(M),C+=i}}parseTextChunks(){let C=this.metaChunks.filter((H=>H.type==="text"));for(let H of C){let[V,L]=this.file.getString(H.start,H.size).split("\0");this.injectKeyValToIhdr(V,L)}}injectKeyValToIhdr(C,H){let V=this.parsers.ihdr;V&&V.raw.set(C,H)}findIhdr(){let C=this.metaChunks.find((H=>H.type==="ihdr"));C&&this.options.ihdr.enabled!==!1&&this.createParser("ihdr",C.chunk)}async findExif(){let C=this.metaChunks.find((H=>H.type==="exif"));C&&this.injectSegment("tiff",C.chunk)}async findXmp(){let C=this.metaChunks.filter((H=>H.type==="itxt"));for(let H of C)H.chunk.getString(0,17)==="XML:com.adobe.xmp"&&this.injectSegment("xmp",H.chunk)}async findIcc(){let C=this.metaChunks.find((i=>i.type==="iccp"));if(!C)return;let{chunk:H}=C,V=H.getUint8Array(0,81),L=0;for(;L<80&&V[L]!==0;)L++;let r=L+2,t=H.getString(0,L);if(this.injectKeyValToIhdr("ProfileName",t),c2){let i=await T0,M=H.getUint8Array(r);M=i.inflateSync(M),this.injectSegment("icc",M)}}};Z(P2,"type","png"),i1.set("png",P2),R(q,"interop",[[1,"InteropIndex"],[2,"InteropVersion"],[4096,"RelatedImageFileFormat"],[4097,"RelatedImageWidth"],[4098,"RelatedImageHeight"]]),B1(q,"ifd0",[[11,"ProcessingSoftware"],[254,"SubfileType"],[255,"OldSubfileType"],[263,"Thresholding"],[264,"CellWidth"],[265,"CellLength"],[266,"FillOrder"],[269,"DocumentName"],[280,"MinSampleValue"],[281,"MaxSampleValue"],[285,"PageName"],[286,"XPosition"],[287,"YPosition"],[290,"GrayResponseUnit"],[297,"PageNumber"],[321,"HalftoneHints"],[322,"TileWidth"],[323,"TileLength"],[332,"InkSet"],[337,"TargetPrinter"],[18246,"Rating"],[18249,"RatingPercent"],[33550,"PixelScale"],[34264,"ModelTransform"],[34377,"PhotoshopSettings"],[50706,"DNGVersion"],[50707,"DNGBackwardVersion"],[50708,"UniqueCameraModel"],[50709,"LocalizedCameraModel"],[50736,"DNGLensInfo"],[50739,"ShadowScale"],[50740,"DNGPrivateData"],[33920,"IntergraphMatrix"],[33922,"ModelTiePoint"],[34118,"SEMInfo"],[34735,"GeoTiffDirectory"],[34736,"GeoTiffDoubleParams"],[34737,"GeoTiffAsciiParams"],[50341,"PrintIM"],[50721,"ColorMatrix1"],[50722,"ColorMatrix2"],[50723,"CameraCalibration1"],[50724,"CameraCalibration2"],[50725,"ReductionMatrix1"],[50726,"ReductionMatrix2"],[50727,"AnalogBalance"],[50728,"AsShotNeutral"],[50729,"AsShotWhiteXY"],[50730,"BaselineExposure"],[50731,"BaselineNoise"],[50732,"BaselineSharpness"],[50734,"LinearResponseLimit"],[50735,"CameraSerialNumber"],[50741,"MakerNoteSafety"],[50778,"CalibrationIlluminant1"],[50779,"CalibrationIlluminant2"],[50781,"RawDataUniqueID"],[50827,"OriginalRawFileName"],[50828,"OriginalRawFileData"],[50831,"AsShotICCProfile"],[50832,"AsShotPreProfileMatrix"],[50833,"CurrentICCProfile"],[50834,"CurrentPreProfileMatrix"],[50879,"ColorimetricReference"],[50885,"SRawType"],[50898,"PanasonicTitle"],[50899,"PanasonicTitle2"],[50931,"CameraCalibrationSig"],[50932,"ProfileCalibrationSig"],[50933,"ProfileIFD"],[50934,"AsShotProfileName"],[50936,"ProfileName"],[50937,"ProfileHueSatMapDims"],[50938,"ProfileHueSatMapData1"],[50939,"ProfileHueSatMapData2"],[50940,"ProfileToneCurve"],[50941,"ProfileEmbedPolicy"],[50942,"ProfileCopyright"],[50964,"ForwardMatrix1"],[50965,"ForwardMatrix2"],[50966,"PreviewApplicationName"],[50967,"PreviewApplicationVersion"],[50968,"PreviewSettingsName"],[50969,"PreviewSettingsDigest"],[50970,"PreviewColorSpace"],[50971,"PreviewDateTime"],[50972,"RawImageDigest"],[50973,"OriginalRawFileDigest"],[50981,"ProfileLookTableDims"],[50982,"ProfileLookTableData"],[51043,"TimeCodes"],[51044,"FrameRate"],[51058,"TStop"],[51081,"ReelName"],[51089,"OriginalDefaultFinalSize"],[51090,"OriginalBestQualitySize"],[51091,"OriginalDefaultCropSize"],[51105,"CameraLabel"],[51107,"ProfileHueSatMapEncoding"],[51108,"ProfileLookTableEncoding"],[51109,"BaselineExposureOffset"],[51110,"DefaultBlackRender"],[51111,"NewRawImageDigest"],[51112,"RawToPreviewGain"]]);var l3=[[273,"StripOffsets"],[279,"StripByteCounts"],[288,"FreeOffsets"],[289,"FreeByteCounts"],[291,"GrayResponseCurve"],[292,"T4Options"],[293,"T6Options"],[300,"ColorResponseUnit"],[320,"ColorMap"],[324,"TileOffsets"],[325,"TileByteCounts"],[326,"BadFaxLines"],[327,"CleanFaxData"],[328,"ConsecutiveBadFaxLines"],[330,"SubIFD"],[333,"InkNames"],[334,"NumberofInks"],[336,"DotRange"],[338,"ExtraSamples"],[339,"SampleFormat"],[340,"SMinSampleValue"],[341,"SMaxSampleValue"],[342,"TransferRange"],[343,"ClipPath"],[344,"XClipPathUnits"],[345,"YClipPathUnits"],[346,"Indexed"],[347,"JPEGTables"],[351,"OPIProxy"],[400,"GlobalParametersIFD"],[401,"ProfileType"],[402,"FaxProfile"],[403,"CodingMethods"],[404,"VersionYear"],[405,"ModeNumber"],[433,"Decode"],[434,"DefaultImageColor"],[435,"T82Options"],[437,"JPEGTables"],[512,"JPEGProc"],[515,"JPEGRestartInterval"],[517,"JPEGLosslessPredictors"],[518,"JPEGPointTransforms"],[519,"JPEGQTables"],[520,"JPEGDCTables"],[521,"JPEGACTables"],[559,"StripRowCounts"],[999,"USPTOMiscellaneous"],[18247,"XP_DIP_XML"],[18248,"StitchInfo"],[28672,"SonyRawFileType"],[28688,"SonyToneCurve"],[28721,"VignettingCorrection"],[28722,"VignettingCorrParams"],[28724,"ChromaticAberrationCorrection"],[28725,"ChromaticAberrationCorrParams"],[28726,"DistortionCorrection"],[28727,"DistortionCorrParams"],[29895,"SonyCropTopLeft"],[29896,"SonyCropSize"],[32781,"ImageID"],[32931,"WangTag1"],[32932,"WangAnnotation"],[32933,"WangTag3"],[32934,"WangTag4"],[32953,"ImageReferencePoints"],[32954,"RegionXformTackPoint"],[32955,"WarpQuadrilateral"],[32956,"AffineTransformMat"],[32995,"Matteing"],[32996,"DataType"],[32997,"ImageDepth"],[32998,"TileDepth"],[33300,"ImageFullWidth"],[33301,"ImageFullHeight"],[33302,"TextureFormat"],[33303,"WrapModes"],[33304,"FovCot"],[33305,"MatrixWorldToScreen"],[33306,"MatrixWorldToCamera"],[33405,"Model2"],[33421,"CFARepeatPatternDim"],[33422,"CFAPattern2"],[33423,"BatteryLevel"],[33424,"KodakIFD"],[33445,"MDFileTag"],[33446,"MDScalePixel"],[33447,"MDColorTable"],[33448,"MDLabName"],[33449,"MDSampleInfo"],[33450,"MDPrepDate"],[33451,"MDPrepTime"],[33452,"MDFileUnits"],[33589,"AdventScale"],[33590,"AdventRevision"],[33628,"UIC1Tag"],[33629,"UIC2Tag"],[33630,"UIC3Tag"],[33631,"UIC4Tag"],[33918,"IntergraphPacketData"],[33919,"IntergraphFlagRegisters"],[33921,"INGRReserved"],[34016,"Site"],[34017,"ColorSequence"],[34018,"IT8Header"],[34019,"RasterPadding"],[34020,"BitsPerRunLength"],[34021,"BitsPerExtendedRunLength"],[34022,"ColorTable"],[34023,"ImageColorIndicator"],[34024,"BackgroundColorIndicator"],[34025,"ImageColorValue"],[34026,"BackgroundColorValue"],[34027,"PixelIntensityRange"],[34028,"TransparencyIndicator"],[34029,"ColorCharacterization"],[34030,"HCUsage"],[34031,"TrapIndicator"],[34032,"CMYKEquivalent"],[34152,"AFCP_IPTC"],[34232,"PixelMagicJBIGOptions"],[34263,"JPLCartoIFD"],[34306,"WB_GRGBLevels"],[34310,"LeafData"],[34687,"TIFF_FXExtensions"],[34688,"MultiProfiles"],[34689,"SharedData"],[34690,"T88Options"],[34732,"ImageLayer"],[34750,"JBIGOptions"],[34856,"Opto-ElectricConvFactor"],[34857,"Interlace"],[34908,"FaxRecvParams"],[34909,"FaxSubAddress"],[34910,"FaxRecvTime"],[34929,"FedexEDR"],[34954,"LeafSubIFD"],[37387,"FlashEnergy"],[37388,"SpatialFrequencyResponse"],[37389,"Noise"],[37390,"FocalPlaneXResolution"],[37391,"FocalPlaneYResolution"],[37392,"FocalPlaneResolutionUnit"],[37397,"ExposureIndex"],[37398,"TIFF-EPStandardID"],[37399,"SensingMethod"],[37434,"CIP3DataFile"],[37435,"CIP3Sheet"],[37436,"CIP3Side"],[37439,"StoNits"],[37679,"MSDocumentText"],[37680,"MSPropertySetStorage"],[37681,"MSDocumentTextPosition"],[37724,"ImageSourceData"],[40965,"InteropIFD"],[40976,"SamsungRawPointersOffset"],[40977,"SamsungRawPointersLength"],[41217,"SamsungRawByteOrder"],[41218,"SamsungRawUnknown"],[41484,"SpatialFrequencyResponse"],[41485,"Noise"],[41489,"ImageNumber"],[41490,"SecurityClassification"],[41491,"ImageHistory"],[41494,"TIFF-EPStandardID"],[41995,"DeviceSettingDescription"],[42112,"GDALMetadata"],[42113,"GDALNoData"],[44992,"ExpandSoftware"],[44993,"ExpandLens"],[44994,"ExpandFilm"],[44995,"ExpandFilterLens"],[44996,"ExpandScanner"],[44997,"ExpandFlashLamp"],[46275,"HasselbladRawImage"],[48129,"PixelFormat"],[48130,"Transformation"],[48131,"Uncompressed"],[48132,"ImageType"],[48256,"ImageWidth"],[48257,"ImageHeight"],[48258,"WidthResolution"],[48259,"HeightResolution"],[48320,"ImageOffset"],[48321,"ImageByteCount"],[48322,"AlphaOffset"],[48323,"AlphaByteCount"],[48324,"ImageDataDiscard"],[48325,"AlphaDataDiscard"],[50215,"OceScanjobDesc"],[50216,"OceApplicationSelector"],[50217,"OceIDNumber"],[50218,"OceImageLogic"],[50255,"Annotations"],[50459,"HasselbladExif"],[50547,"OriginalFileName"],[50560,"USPTOOriginalContentType"],[50656,"CR2CFAPattern"],[50710,"CFAPlaneColor"],[50711,"CFALayout"],[50712,"LinearizationTable"],[50713,"BlackLevelRepeatDim"],[50714,"BlackLevel"],[50715,"BlackLevelDeltaH"],[50716,"BlackLevelDeltaV"],[50717,"WhiteLevel"],[50718,"DefaultScale"],[50719,"DefaultCropOrigin"],[50720,"DefaultCropSize"],[50733,"BayerGreenSplit"],[50737,"ChromaBlurRadius"],[50738,"AntiAliasStrength"],[50752,"RawImageSegmentation"],[50780,"BestQualityScale"],[50784,"AliasLayerMetadata"],[50829,"ActiveArea"],[50830,"MaskedAreas"],[50935,"NoiseReductionApplied"],[50974,"SubTileBlockSize"],[50975,"RowInterleaveFactor"],[51008,"OpcodeList1"],[51009,"OpcodeList2"],[51022,"OpcodeList3"],[51041,"NoiseProfile"],[51114,"CacheVersion"],[51125,"DefaultUserCrop"],[51157,"NikonNEFInfo"],[65024,"KdcIFD"]];B1(q,"ifd0",l3),B1(q,"exif",l3),R(e1,"gps",[[23,{M:"Magnetic North",T:"True North"}],[25,{K:"Kilometers",M:"Miles",N:"Nautical Miles"}]]);var M2=class extends H1{static canHandle(C,H){return C.getUint8(H+1)===224&&C.getUint32(H+4)===1246120262&&C.getUint8(H+8)===0}parse(){return this.parseTags(),this.translate(),this.output}parseTags(){this.raw=new Map([[0,this.chunk.getUint16(0)],[2,this.chunk.getUint8(2)],[3,this.chunk.getUint16(3)],[5,this.chunk.getUint16(5)],[7,this.chunk.getUint8(7)],[8,this.chunk.getUint8(8)]])}};Z(M2,"type","jfif"),Z(M2,"headerLength",9),E.set("jfif",M2),R(q,"jfif",[[0,"JFIFVersion"],[2,"ResolutionUnit"],[3,"XResolution"],[5,"YResolution"],[7,"ThumbnailWidth"],[8,"ThumbnailHeight"]]);var T2=class extends H1{parse(){return this.parseTags(),this.translate(),this.output}parseTags(){this.raw=new Map([[0,this.chunk.getUint32(0)],[4,this.chunk.getUint32(4)],[8,this.chunk.getUint8(8)],[9,this.chunk.getUint8(9)],[10,this.chunk.getUint8(10)],[11,this.chunk.getUint8(11)],[12,this.chunk.getUint8(12)],...Array.from(this.raw)])}};Z(T2,"type","ihdr"),E.set("ihdr",T2),R(q,"ihdr",[[0,"ImageWidth"],[4,"ImageHeight"],[8,"BitDepth"],[9,"ColorType"],[10,"Compression"],[11,"Filter"],[12,"Interlace"]]),R(e1,"ihdr",[[9,{0:"Grayscale",2:"RGB",3:"Palette",4:"Grayscale with Alpha",6:"RGB with Alpha",DEFAULT:"Unknown"}],[10,{0:"Deflate/Inflate",DEFAULT:"Unknown"}],[11,{0:"Adaptive",DEFAULT:"Unknown"}],[12,{0:"Noninterlaced",1:"Adam7 Interlace",DEFAULT:"Unknown"}]]);var N1=class extends H1{static canHandle(C,H){return C.getUint8(H+1)===226&&C.getUint32(H+4)===1229144927}static findPosition(C,H){let V=super.findPosition(C,H);return V.chunkNumber=C.getUint8(H+16),V.chunkCount=C.getUint8(H+17),V.multiSegment=V.chunkCount>1,V}static handleMultiSegments(C){return(function(H){let V=(function(L){let r=L[0].constructor,t=0;for(let a of L)t+=a.length;let i=new r(t),M=0;for(let a of L)i.set(a,M),M+=a.length;return i})(H.map((L=>L.chunk.toUint8())));return new t1(V)})(C)}parse(){return this.raw=new Map,this.parseHeader(),this.parseTags(),this.translate(),this.output}parseHeader(){let{raw:C}=this;this.chunk.byteLength<84&&I("ICC header is too short");for(let[H,V]of Object.entries(F0)){H=parseInt(H,10);let L=V(this.chunk,H);L!=="\0\0\0\0"&&C.set(H,L)}}parseTags(){let C,H,V,L,r,{raw:t}=this,i=this.chunk.getUint32(128),M=132,a=this.chunk.byteLength;for(;i--;){if(C=this.chunk.getString(M,4),H=this.chunk.getUint32(M+4),V=this.chunk.getUint32(M+8),L=this.chunk.getString(H,4),H+V>a)return void console.warn("reached the end of the first ICC chunk. Enable options.tiff.multiSegment to read all ICC segments.");r=this.parseTag(L,H,V),r!==void 0&&r!=="\0\0\0\0"&&t.set(C,r),M+=12}}parseTag(C,H,V){switch(C){case"desc":return this.parseDesc(H);case"mluc":return this.parseMluc(H);case"text":return this.parseText(H,V);case"sig ":return this.parseSig(H)}if(!(H+V>this.chunk.byteLength))return this.chunk.getUint8Array(H,V)}parseDesc(C){let H=this.chunk.getUint32(C+8)-1;return w1(this.chunk.getString(C+12,H))}parseText(C,H){return w1(this.chunk.getString(C+8,H-8))}parseSig(C){return w1(this.chunk.getString(C+8,4))}parseMluc(C){let{chunk:H}=this,V=H.getUint32(C+8),L=H.getUint32(C+12),r=C+16,t=[];for(let i=0;i<V;i++){let M=H.getString(r+0,2),a=H.getString(r+2,2),o=H.getUint32(r+4),A=H.getUint32(r+8)+C,n=w1(H.getUnicodeString(A,o));t.push({lang:M,country:a,text:n}),r+=L}return V===1?t[0].text:t}translateValue(C,H){return typeof C=="string"?H[C]||H[C.toLowerCase()]||C:H[C]||C}};Z(N1,"type","icc"),Z(N1,"multiSegment",!0),Z(N1,"headerLength",18);var F0={4:d1,8:function(e,C){return[e.getUint8(C),e.getUint8(C+1)>>4,e.getUint8(C+1)%16].map((H=>H.toString(10))).join(".")},12:d1,16:d1,20:d1,24:function(e,C){let H=e.getUint16(C),V=e.getUint16(C+2)-1,L=e.getUint16(C+4),r=e.getUint16(C+6),t=e.getUint16(C+8),i=e.getUint16(C+10);return new Date(Date.UTC(H,V,L,r,t,i))},36:d1,40:d1,48:d1,52:d1,64:(e,C)=>e.getUint32(C),80:d1};function d1(e,C){return w1(e.getString(C,4))}E.set("icc",N1),R(q,"icc",[[4,"ProfileCMMType"],[8,"ProfileVersion"],[12,"ProfileClass"],[16,"ColorSpaceData"],[20,"ProfileConnectionSpace"],[24,"ProfileDateTime"],[36,"ProfileFileSignature"],[40,"PrimaryPlatform"],[44,"CMMFlags"],[48,"DeviceManufacturer"],[52,"DeviceModel"],[56,"DeviceAttributes"],[64,"RenderingIntent"],[68,"ConnectionSpaceIlluminant"],[80,"ProfileCreator"],[84,"ProfileID"],["Header","ProfileHeader"],["MS00","WCSProfiles"],["bTRC","BlueTRC"],["bXYZ","BlueMatrixColumn"],["bfd","UCRBG"],["bkpt","MediaBlackPoint"],["calt","CalibrationDateTime"],["chad","ChromaticAdaptation"],["chrm","Chromaticity"],["ciis","ColorimetricIntentImageState"],["clot","ColorantTableOut"],["clro","ColorantOrder"],["clrt","ColorantTable"],["cprt","ProfileCopyright"],["crdi","CRDInfo"],["desc","ProfileDescription"],["devs","DeviceSettings"],["dmdd","DeviceModelDesc"],["dmnd","DeviceMfgDesc"],["dscm","ProfileDescriptionML"],["fpce","FocalPlaneColorimetryEstimates"],["gTRC","GreenTRC"],["gXYZ","GreenMatrixColumn"],["gamt","Gamut"],["kTRC","GrayTRC"],["lumi","Luminance"],["meas","Measurement"],["meta","Metadata"],["mmod","MakeAndModel"],["ncl2","NamedColor2"],["ncol","NamedColor"],["ndin","NativeDisplayInfo"],["pre0","Preview0"],["pre1","Preview1"],["pre2","Preview2"],["ps2i","PS2RenderingIntent"],["ps2s","PostScript2CSA"],["psd0","PostScript2CRD0"],["psd1","PostScript2CRD1"],["psd2","PostScript2CRD2"],["psd3","PostScript2CRD3"],["pseq","ProfileSequenceDesc"],["psid","ProfileSequenceIdentifier"],["psvm","PS2CRDVMSize"],["rTRC","RedTRC"],["rXYZ","RedMatrixColumn"],["resp","OutputResponse"],["rhoc","ReflectionHardcopyOrigColorimetry"],["rig0","PerceptualRenderingIntentGamut"],["rig2","SaturationRenderingIntentGamut"],["rpoc","ReflectionPrintOutputColorimetry"],["sape","SceneAppearanceEstimates"],["scoe","SceneColorimetryEstimates"],["scrd","ScreeningDesc"],["scrn","Screening"],["targ","CharTarget"],["tech","Technology"],["vcgt","VideoCardGamma"],["view","ViewingConditions"],["vued","ViewingCondDesc"],["wtpt","MediaWhitePoint"]]);var u2={"4d2p":"Erdt Systems",AAMA:"Aamazing Technologies",ACER:"Acer",ACLT:"Acolyte Color Research",ACTI:"Actix Sytems",ADAR:"Adara Technology",ADBE:"Adobe",ADI:"ADI Systems",AGFA:"Agfa Graphics",ALMD:"Alps Electric",ALPS:"Alps Electric",ALWN:"Alwan Color Expertise",AMTI:"Amiable Technologies",AOC:"AOC International",APAG:"Apago",APPL:"Apple Computer",AST:"AST","AT&T":"AT&T",BAEL:"BARBIERI electronic",BRCO:"Barco NV",BRKP:"Breakpoint",BROT:"Brother",BULL:"Bull",BUS:"Bus Computer Systems","C-IT":"C-Itoh",CAMR:"Intel",CANO:"Canon",CARR:"Carroll Touch",CASI:"Casio",CBUS:"Colorbus PL",CEL:"Crossfield",CELx:"Crossfield",CGS:"CGS Publishing Technologies International",CHM:"Rochester Robotics",CIGL:"Colour Imaging Group, London",CITI:"Citizen",CL00:"Candela",CLIQ:"Color IQ",CMCO:"Chromaco",CMiX:"CHROMiX",COLO:"Colorgraphic Communications",COMP:"Compaq",COMp:"Compeq/Focus Technology",CONR:"Conrac Display Products",CORD:"Cordata Technologies",CPQ:"Compaq",CPRO:"ColorPro",CRN:"Cornerstone",CTX:"CTX International",CVIS:"ColorVision",CWC:"Fujitsu Laboratories",DARI:"Darius Technology",DATA:"Dataproducts",DCP:"Dry Creek Photo",DCRC:"Digital Contents Resource Center, Chung-Ang University",DELL:"Dell Computer",DIC:"Dainippon Ink and Chemicals",DICO:"Diconix",DIGI:"Digital","DL&C":"Digital Light & Color",DPLG:"Doppelganger",DS:"Dainippon Screen",DSOL:"DOOSOL",DUPN:"DuPont",EPSO:"Epson",ESKO:"Esko-Graphics",ETRI:"Electronics and Telecommunications Research Institute",EVER:"Everex Systems",EXAC:"ExactCODE",Eizo:"Eizo",FALC:"Falco Data Products",FF:"Fuji Photo Film",FFEI:"FujiFilm Electronic Imaging",FNRD:"Fnord Software",FORA:"Fora",FORE:"Forefront Technology",FP:"Fujitsu",FPA:"WayTech Development",FUJI:"Fujitsu",FX:"Fuji Xerox",GCC:"GCC Technologies",GGSL:"Global Graphics Software",GMB:"Gretagmacbeth",GMG:"GMG",GOLD:"GoldStar Technology",GOOG:"Google",GPRT:"Giantprint",GTMB:"Gretagmacbeth",GVC:"WayTech Development",GW2K:"Sony",HCI:"HCI",HDM:"Heidelberger Druckmaschinen",HERM:"Hermes",HITA:"Hitachi America",HP:"Hewlett-Packard",HTC:"Hitachi",HiTi:"HiTi Digital",IBM:"IBM",IDNT:"Scitex",IEC:"Hewlett-Packard",IIYA:"Iiyama North America",IKEG:"Ikegami Electronics",IMAG:"Image Systems",IMI:"Ingram Micro",INTC:"Intel",INTL:"N/A (INTL)",INTR:"Intra Electronics",IOCO:"Iocomm International Technology",IPS:"InfoPrint Solutions Company",IRIS:"Scitex",ISL:"Ichikawa Soft Laboratory",ITNL:"N/A (ITNL)",IVM:"IVM",IWAT:"Iwatsu Electric",Idnt:"Scitex",Inca:"Inca Digital Printers",Iris:"Scitex",JPEG:"Joint Photographic Experts Group",JSFT:"Jetsoft Development",JVC:"JVC Information Products",KART:"Scitex",KFC:"KFC Computek Components",KLH:"KLH Computers",KMHD:"Konica Minolta",KNCA:"Konica",KODA:"Kodak",KYOC:"Kyocera",Kart:"Scitex",LCAG:"Leica",LCCD:"Leeds Colour",LDAK:"Left Dakota",LEAD:"Leading Technology",LEXM:"Lexmark International",LINK:"Link Computer",LINO:"Linotronic",LITE:"Lite-On",Leaf:"Leaf",Lino:"Linotronic",MAGC:"Mag Computronic",MAGI:"MAG Innovision",MANN:"Mannesmann",MICN:"Micron Technology",MICR:"Microtek",MICV:"Microvitec",MINO:"Minolta",MITS:"Mitsubishi Electronics America",MITs:"Mitsuba",MNLT:"Minolta",MODG:"Modgraph",MONI:"Monitronix",MONS:"Monaco Systems",MORS:"Morse Technology",MOTI:"Motive Systems",MSFT:"Microsoft",MUTO:"MUTOH INDUSTRIES",Mits:"Mitsubishi Electric",NANA:"NANAO",NEC:"NEC",NEXP:"NexPress Solutions",NISS:"Nissei Sangyo America",NKON:"Nikon",NONE:"none",OCE:"Oce Technologies",OCEC:"OceColor",OKI:"Oki",OKID:"Okidata",OKIP:"Okidata",OLIV:"Olivetti",OLYM:"Olympus",ONYX:"Onyx Graphics",OPTI:"Optiquest",PACK:"Packard Bell",PANA:"Matsushita Electric Industrial",PANT:"Pantone",PBN:"Packard Bell",PFU:"PFU",PHIL:"Philips Consumer Electronics",PNTX:"HOYA",POne:"Phase One A/S",PREM:"Premier Computer Innovations",PRIN:"Princeton Graphic Systems",PRIP:"Princeton Publishing Labs",QLUX:"Hong Kong",QMS:"QMS",QPCD:"QPcard AB",QUAD:"QuadLaser",QUME:"Qume",RADI:"Radius",RDDx:"Integrated Color Solutions",RDG:"Roland DG",REDM:"REDMS Group",RELI:"Relisys",RGMS:"Rolf Gierling Multitools",RICO:"Ricoh",RNLD:"Edmund Ronald",ROYA:"Royal",RPC:"Ricoh Printing Systems",RTL:"Royal Information Electronics",SAMP:"Sampo",SAMS:"Samsung",SANT:"Jaime Santana Pomares",SCIT:"Scitex",SCRN:"Dainippon Screen",SDP:"Scitex",SEC:"Samsung",SEIK:"Seiko Instruments",SEIk:"Seikosha",SGUY:"ScanGuy.com",SHAR:"Sharp Laboratories",SICC:"International Color Consortium",SONY:"Sony",SPCL:"SpectraCal",STAR:"Star",STC:"Sampo Technology",Scit:"Scitex",Sdp:"Scitex",Sony:"Sony",TALO:"Talon Technology",TAND:"Tandy",TATU:"Tatung",TAXA:"TAXAN America",TDS:"Tokyo Denshi Sekei",TECO:"TECO Information Systems",TEGR:"Tegra",TEKT:"Tektronix",TI:"Texas Instruments",TMKR:"TypeMaker",TOSB:"Toshiba",TOSH:"Toshiba",TOTK:"TOTOKU ELECTRIC",TRIU:"Triumph",TSBT:"Toshiba",TTX:"TTX Computer Products",TVM:"TVM Professional Monitor",TW:"TW Casper",ULSX:"Ulead Systems",UNIS:"Unisys",UTZF:"Utz Fehlau & Sohn",VARI:"Varityper",VIEW:"Viewsonic",VISL:"Visual communication",VIVO:"Vivo Mobile Communication",WANG:"Wang",WLBR:"Wilbur Imaging",WTG2:"Ware To Go",WYSE:"WYSE Technology",XERX:"Xerox",XRIT:"X-Rite",ZRAN:"Zoran",Zebr:"Zebra Technologies",appl:"Apple Computer",bICC:"basICColor",berg:"bergdesign",ceyd:"Integrated Color Solutions",clsp:"MacDermid ColorSpan",ds:"Dainippon Screen",dupn:"DuPont",ffei:"FujiFilm Electronic Imaging",flux:"FluxData",iris:"Scitex",kart:"Scitex",lcms:"Little CMS",lino:"Linotronic",none:"none",ob4d:"Erdt Systems",obic:"Medigraph",quby:"Qubyx Sarl",scit:"Scitex",scrn:"Dainippon Screen",sdp:"Scitex",siwi:"SIWI GRAFIKA",yxym:"YxyMaster"},m3={scnr:"Scanner",mntr:"Monitor",prtr:"Printer",link:"Device Link",abst:"Abstract",spac:"Color Space Conversion Profile",nmcl:"Named Color",cenc:"ColorEncodingSpace profile",mid:"MultiplexIdentification profile",mlnk:"MultiplexLink profile",mvis:"MultiplexVisualization profile",nkpf:"Nikon Input Device Profile (NON-STANDARD!)"};R(e1,"icc",[[4,u2],[12,m3],[40,Object.assign({},u2,m3)],[48,u2],[80,u2],[64,{0:"Perceptual",1:"Relative Colorimetric",2:"Saturation",3:"Absolute Colorimetric"}],["tech",{amd:"Active Matrix Display",crt:"Cathode Ray Tube Display",kpcd:"Photo CD",pmd:"Passive Matrix Display",dcam:"Digital Camera",dcpj:"Digital Cinema Projector",dmpc:"Digital Motion Picture Camera",dsub:"Dye Sublimation Printer",epho:"Electrophotographic Printer",esta:"Electrostatic Printer",flex:"Flexography",fprn:"Film Writer",fscn:"Film Scanner",grav:"Gravure",ijet:"Ink Jet Printer",imgs:"Photo Image Setter",mpfr:"Motion Picture Film Recorder",mpfs:"Motion Picture Film Scanner",offs:"Offset Lithography",pjtv:"Projection Television",rpho:"Photographic Paper Printer",rscn:"Reflective Scanner",silk:"Silkscreen",twax:"Thermal Wax Printer",vidc:"Video Camera",vidm:"Video Monitor"}]]);var I1=class extends H1{static canHandle(C,H,V){return C.getUint8(H+1)===237&&C.getString(H+4,9)==="Photoshop"&&this.containsIptc8bim(C,H,V)!==void 0}static headerLength(C,H,V){let L,r=this.containsIptc8bim(C,H,V);if(r!==void 0)return L=C.getUint8(H+r+7),L%2!=0&&(L+=1),L===0&&(L=4),r+8+L}static containsIptc8bim(C,H,V){for(let L=0;L<V;L++)if(this.isIptcSegmentHead(C,H+L))return L}static isIptcSegmentHead(C,H){return C.getUint8(H)===56&&C.getUint32(H)===943868237&&C.getUint16(H+4)===1028}parse(){let{raw:C}=this,H=this.chunk.byteLength-1,V=!1;for(let L=0;L<H;L++)if(this.chunk.getUint8(L)===28&&this.chunk.getUint8(L+1)===2){V=!0;let r=this.chunk.getUint16(L+3),t=this.chunk.getUint8(L+2),i=this.chunk.getLatin1String(L+5,r);C.set(t,this.pluralizeValue(C.get(t),i)),L+=4+r}else if(V)break;return this.translate(),this.output}pluralizeValue(C,H){return C!==void 0?C instanceof Array?(C.push(H),C):[C,H]:H}};Z(I1,"type","iptc"),Z(I1,"translateValues",!1),Z(I1,"reviveValues",!1),E.set("iptc",I1),R(q,"iptc",[[0,"ApplicationRecordVersion"],[3,"ObjectTypeReference"],[4,"ObjectAttributeReference"],[5,"ObjectName"],[7,"EditStatus"],[8,"EditorialUpdate"],[10,"Urgency"],[12,"SubjectReference"],[15,"Category"],[20,"SupplementalCategories"],[22,"FixtureIdentifier"],[25,"Keywords"],[26,"ContentLocationCode"],[27,"ContentLocationName"],[30,"ReleaseDate"],[35,"ReleaseTime"],[37,"ExpirationDate"],[38,"ExpirationTime"],[40,"SpecialInstructions"],[42,"ActionAdvised"],[45,"ReferenceService"],[47,"ReferenceDate"],[50,"ReferenceNumber"],[55,"DateCreated"],[60,"TimeCreated"],[62,"DigitalCreationDate"],[63,"DigitalCreationTime"],[65,"OriginatingProgram"],[70,"ProgramVersion"],[75,"ObjectCycle"],[80,"Byline"],[85,"BylineTitle"],[90,"City"],[92,"Sublocation"],[95,"State"],[100,"CountryCode"],[101,"Country"],[103,"OriginalTransmissionReference"],[105,"Headline"],[110,"Credit"],[115,"Source"],[116,"CopyrightNotice"],[118,"Contact"],[120,"Caption"],[121,"LocalCaption"],[122,"Writer"],[125,"RasterizedCaption"],[130,"ImageType"],[131,"ImageOrientation"],[135,"LanguageIdentifier"],[150,"AudioType"],[151,"AudioSamplingRate"],[152,"AudioSamplingResolution"],[153,"AudioDuration"],[154,"AudioOutcue"],[184,"JobID"],[185,"MasterDocumentID"],[186,"ShortDocumentID"],[187,"UniqueDocumentID"],[188,"OwnerID"],[200,"ObjectPreviewFileFormat"],[201,"ObjectPreviewFileVersion"],[202,"ObjectPreviewData"],[221,"Prefs"],[225,"ClassifyState"],[228,"SimilarityIndex"],[230,"DocumentNotes"],[231,"DocumentHistory"],[232,"ExifCameraInfo"],[255,"CatalogSets"]]),R(e1,"iptc",[[10,{0:"0 (reserved)",1:"1 (most urgent)",2:"2",3:"3",4:"4",5:"5 (normal urgency)",6:"6",7:"7",8:"8 (least urgent)",9:"9 (user-defined priority)"}],[75,{a:"Morning",b:"Both Morning and Evening",p:"Evening"}],[131,{L:"Landscape",P:"Portrait",S:"Square"}]]);var O3=`/* required styles */\r
\r
.leaflet-pane,\r
.leaflet-tile,\r
.leaflet-marker-icon,\r
.leaflet-marker-shadow,\r
.leaflet-tile-container,\r
.leaflet-pane > svg,\r
.leaflet-pane > canvas,\r
.leaflet-zoom-box,\r
.leaflet-image-layer,\r
.leaflet-layer {\r
	position: absolute;\r
	left: 0;\r
	top: 0;\r
	}\r
.leaflet-container {\r
	overflow: hidden;\r
	}\r
.leaflet-tile,\r
.leaflet-marker-icon,\r
.leaflet-marker-shadow {\r
	-webkit-user-select: none;\r
	   -moz-user-select: none;\r
	        user-select: none;\r
	  -webkit-user-drag: none;\r
	}\r
/* Prevents IE11 from highlighting tiles in blue */\r
.leaflet-tile::selection {\r
	background: transparent;\r
}\r
/* Safari renders non-retina tile on retina better with this, but Chrome is worse */\r
.leaflet-safari .leaflet-tile {\r
	image-rendering: -webkit-optimize-contrast;\r
	}\r
/* hack that prevents hw layers "stretching" when loading new tiles */\r
.leaflet-safari .leaflet-tile-container {\r
	width: 1600px;\r
	height: 1600px;\r
	-webkit-transform-origin: 0 0;\r
	}\r
.leaflet-marker-icon,\r
.leaflet-marker-shadow {\r
	display: block;\r
	}\r
/* .leaflet-container svg: reset svg max-width decleration shipped in Joomla! (joomla.org) 3.x */\r
/* .leaflet-container img: map is broken in FF if you have max-width: 100% on tiles */\r
.leaflet-container .leaflet-overlay-pane svg {\r
	max-width: none !important;\r
	max-height: none !important;\r
	}\r
.leaflet-container .leaflet-marker-pane img,\r
.leaflet-container .leaflet-shadow-pane img,\r
.leaflet-container .leaflet-tile-pane img,\r
.leaflet-container img.leaflet-image-layer,\r
.leaflet-container .leaflet-tile {\r
	max-width: none !important;\r
	max-height: none !important;\r
	width: auto;\r
	padding: 0;\r
	}\r
\r
.leaflet-container img.leaflet-tile {\r
	/* See: https://bugs.chromium.org/p/chromium/issues/detail?id=600120 */\r
	mix-blend-mode: plus-lighter;\r
}\r
\r
.leaflet-container.leaflet-touch-zoom {\r
	-ms-touch-action: pan-x pan-y;\r
	touch-action: pan-x pan-y;\r
	}\r
.leaflet-container.leaflet-touch-drag {\r
	-ms-touch-action: pinch-zoom;\r
	/* Fallback for FF which doesn't support pinch-zoom */\r
	touch-action: none;\r
	touch-action: pinch-zoom;\r
}\r
.leaflet-container.leaflet-touch-drag.leaflet-touch-zoom {\r
	-ms-touch-action: none;\r
	touch-action: none;\r
}\r
.leaflet-container {\r
	-webkit-tap-highlight-color: transparent;\r
}\r
.leaflet-container a {\r
	-webkit-tap-highlight-color: rgba(51, 181, 229, 0.4);\r
}\r
.leaflet-tile {\r
	filter: inherit;\r
	visibility: hidden;\r
	}\r
.leaflet-tile-loaded {\r
	visibility: inherit;\r
	}\r
.leaflet-zoom-box {\r
	width: 0;\r
	height: 0;\r
	-moz-box-sizing: border-box;\r
	     box-sizing: border-box;\r
	z-index: 800;\r
	}\r
/* workaround for https://bugzilla.mozilla.org/show_bug.cgi?id=888319 */\r
.leaflet-overlay-pane svg {\r
	-moz-user-select: none;\r
	}\r
\r
.leaflet-pane         { z-index: 400; }\r
\r
.leaflet-tile-pane    { z-index: 200; }\r
.leaflet-overlay-pane { z-index: 400; }\r
.leaflet-shadow-pane  { z-index: 500; }\r
.leaflet-marker-pane  { z-index: 600; }\r
.leaflet-tooltip-pane   { z-index: 650; }\r
.leaflet-popup-pane   { z-index: 700; }\r
\r
.leaflet-map-pane canvas { z-index: 100; }\r
.leaflet-map-pane svg    { z-index: 200; }\r
\r
.leaflet-vml-shape {\r
	width: 1px;\r
	height: 1px;\r
	}\r
.lvml {\r
	behavior: url(#default#VML);\r
	display: inline-block;\r
	position: absolute;\r
	}\r
\r
\r
/* control positioning */\r
\r
.leaflet-control {\r
	position: relative;\r
	z-index: 800;\r
	pointer-events: visiblePainted; /* IE 9-10 doesn't have auto */\r
	pointer-events: auto;\r
	}\r
.leaflet-top,\r
.leaflet-bottom {\r
	position: absolute;\r
	z-index: 1000;\r
	pointer-events: none;\r
	}\r
.leaflet-top {\r
	top: 0;\r
	}\r
.leaflet-right {\r
	right: 0;\r
	}\r
.leaflet-bottom {\r
	bottom: 0;\r
	}\r
.leaflet-left {\r
	left: 0;\r
	}\r
.leaflet-control {\r
	float: left;\r
	clear: both;\r
	}\r
.leaflet-right .leaflet-control {\r
	float: right;\r
	}\r
.leaflet-top .leaflet-control {\r
	margin-top: 10px;\r
	}\r
.leaflet-bottom .leaflet-control {\r
	margin-bottom: 10px;\r
	}\r
.leaflet-left .leaflet-control {\r
	margin-left: 10px;\r
	}\r
.leaflet-right .leaflet-control {\r
	margin-right: 10px;\r
	}\r
\r
\r
/* zoom and fade animations */\r
\r
.leaflet-fade-anim .leaflet-popup {\r
	opacity: 0;\r
	-webkit-transition: opacity 0.2s linear;\r
	   -moz-transition: opacity 0.2s linear;\r
	        transition: opacity 0.2s linear;\r
	}\r
.leaflet-fade-anim .leaflet-map-pane .leaflet-popup {\r
	opacity: 1;\r
	}\r
.leaflet-zoom-animated {\r
	-webkit-transform-origin: 0 0;\r
	    -ms-transform-origin: 0 0;\r
	        transform-origin: 0 0;\r
	}\r
svg.leaflet-zoom-animated {\r
	will-change: transform;\r
}\r
\r
.leaflet-zoom-anim .leaflet-zoom-animated {\r
	-webkit-transition: -webkit-transform 0.25s cubic-bezier(0,0,0.25,1);\r
	   -moz-transition:    -moz-transform 0.25s cubic-bezier(0,0,0.25,1);\r
	        transition:         transform 0.25s cubic-bezier(0,0,0.25,1);\r
	}\r
.leaflet-zoom-anim .leaflet-tile,\r
.leaflet-pan-anim .leaflet-tile {\r
	-webkit-transition: none;\r
	   -moz-transition: none;\r
	        transition: none;\r
	}\r
\r
.leaflet-zoom-anim .leaflet-zoom-hide {\r
	visibility: hidden;\r
	}\r
\r
\r
/* cursors */\r
\r
.leaflet-interactive {\r
	cursor: pointer;\r
	}\r
.leaflet-grab {\r
	cursor: -webkit-grab;\r
	cursor:    -moz-grab;\r
	cursor:         grab;\r
	}\r
.leaflet-crosshair,\r
.leaflet-crosshair .leaflet-interactive {\r
	cursor: crosshair;\r
	}\r
.leaflet-popup-pane,\r
.leaflet-control {\r
	cursor: auto;\r
	}\r
.leaflet-dragging .leaflet-grab,\r
.leaflet-dragging .leaflet-grab .leaflet-interactive,\r
.leaflet-dragging .leaflet-marker-draggable {\r
	cursor: move;\r
	cursor: -webkit-grabbing;\r
	cursor:    -moz-grabbing;\r
	cursor:         grabbing;\r
	}\r
\r
/* marker & overlays interactivity */\r
.leaflet-marker-icon,\r
.leaflet-marker-shadow,\r
.leaflet-image-layer,\r
.leaflet-pane > svg path,\r
.leaflet-tile-container {\r
	pointer-events: none;\r
	}\r
\r
.leaflet-marker-icon.leaflet-interactive,\r
.leaflet-image-layer.leaflet-interactive,\r
.leaflet-pane > svg path.leaflet-interactive,\r
svg.leaflet-image-layer.leaflet-interactive path {\r
	pointer-events: visiblePainted; /* IE 9-10 doesn't have auto */\r
	pointer-events: auto;\r
	}\r
\r
/* visual tweaks */\r
\r
.leaflet-container {\r
	background: #ddd;\r
	outline-offset: 1px;\r
	}\r
.leaflet-container a {\r
	color: #0078A8;\r
	}\r
.leaflet-zoom-box {\r
	border: 2px dotted #38f;\r
	background: rgba(255,255,255,0.5);\r
	}\r
\r
\r
/* general typography */\r
.leaflet-container {\r
	font-family: "Helvetica Neue", Arial, Helvetica, sans-serif;\r
	font-size: 12px;\r
	font-size: 0.75rem;\r
	line-height: 1.5;\r
	}\r
\r
\r
/* general toolbar styles */\r
\r
.leaflet-bar {\r
	box-shadow: 0 1px 5px rgba(0,0,0,0.65);\r
	border-radius: 4px;\r
	}\r
.leaflet-bar a {\r
	background-color: #fff;\r
	border-bottom: 1px solid #ccc;\r
	width: 26px;\r
	height: 26px;\r
	line-height: 26px;\r
	display: block;\r
	text-align: center;\r
	text-decoration: none;\r
	color: black;\r
	}\r
.leaflet-bar a,\r
.leaflet-control-layers-toggle {\r
	background-position: 50% 50%;\r
	background-repeat: no-repeat;\r
	display: block;\r
	}\r
.leaflet-bar a:hover,\r
.leaflet-bar a:focus {\r
	background-color: #f4f4f4;\r
	}\r
.leaflet-bar a:first-child {\r
	border-top-left-radius: 4px;\r
	border-top-right-radius: 4px;\r
	}\r
.leaflet-bar a:last-child {\r
	border-bottom-left-radius: 4px;\r
	border-bottom-right-radius: 4px;\r
	border-bottom: none;\r
	}\r
.leaflet-bar a.leaflet-disabled {\r
	cursor: default;\r
	background-color: #f4f4f4;\r
	color: #bbb;\r
	}\r
\r
.leaflet-touch .leaflet-bar a {\r
	width: 30px;\r
	height: 30px;\r
	line-height: 30px;\r
	}\r
.leaflet-touch .leaflet-bar a:first-child {\r
	border-top-left-radius: 2px;\r
	border-top-right-radius: 2px;\r
	}\r
.leaflet-touch .leaflet-bar a:last-child {\r
	border-bottom-left-radius: 2px;\r
	border-bottom-right-radius: 2px;\r
	}\r
\r
/* zoom control */\r
\r
.leaflet-control-zoom-in,\r
.leaflet-control-zoom-out {\r
	font: bold 18px 'Lucida Console', Monaco, monospace;\r
	text-indent: 1px;\r
	}\r
\r
.leaflet-touch .leaflet-control-zoom-in, .leaflet-touch .leaflet-control-zoom-out  {\r
	font-size: 22px;\r
	}\r
\r
\r
/* layers control */\r
\r
.leaflet-control-layers {\r
	box-shadow: 0 1px 5px rgba(0,0,0,0.4);\r
	background: #fff;\r
	border-radius: 5px;\r
	}\r
.leaflet-control-layers-toggle {\r
	background-image: url(images/layers.png);\r
	width: 36px;\r
	height: 36px;\r
	}\r
.leaflet-retina .leaflet-control-layers-toggle {\r
	background-image: url(images/layers-2x.png);\r
	background-size: 26px 26px;\r
	}\r
.leaflet-touch .leaflet-control-layers-toggle {\r
	width: 44px;\r
	height: 44px;\r
	}\r
.leaflet-control-layers .leaflet-control-layers-list,\r
.leaflet-control-layers-expanded .leaflet-control-layers-toggle {\r
	display: none;\r
	}\r
.leaflet-control-layers-expanded .leaflet-control-layers-list {\r
	display: block;\r
	position: relative;\r
	}\r
.leaflet-control-layers-expanded {\r
	padding: 6px 10px 6px 6px;\r
	color: #333;\r
	background: #fff;\r
	}\r
.leaflet-control-layers-scrollbar {\r
	overflow-y: scroll;\r
	overflow-x: hidden;\r
	padding-right: 5px;\r
	}\r
.leaflet-control-layers-selector {\r
	margin-top: 2px;\r
	position: relative;\r
	top: 1px;\r
	}\r
.leaflet-control-layers label {\r
	display: block;\r
	font-size: 13px;\r
	font-size: 1.08333em;\r
	}\r
.leaflet-control-layers-separator {\r
	height: 0;\r
	border-top: 1px solid #ddd;\r
	margin: 5px -10px 5px -6px;\r
	}\r
\r
/* Default icon URLs */\r
.leaflet-default-icon-path { /* used only in path-guessing heuristic, see L.Icon.Default */\r
	background-image: url(images/marker-icon.png);\r
	}\r
\r
\r
/* attribution and scale controls */\r
\r
.leaflet-container .leaflet-control-attribution {\r
	background: #fff;\r
	background: rgba(255, 255, 255, 0.8);\r
	margin: 0;\r
	}\r
.leaflet-control-attribution,\r
.leaflet-control-scale-line {\r
	padding: 0 5px;\r
	color: #333;\r
	line-height: 1.4;\r
	}\r
.leaflet-control-attribution a {\r
	text-decoration: none;\r
	}\r
.leaflet-control-attribution a:hover,\r
.leaflet-control-attribution a:focus {\r
	text-decoration: underline;\r
	}\r
.leaflet-attribution-flag {\r
	display: inline !important;\r
	vertical-align: baseline !important;\r
	width: 1em;\r
	height: 0.6669em;\r
	}\r
.leaflet-left .leaflet-control-scale {\r
	margin-left: 5px;\r
	}\r
.leaflet-bottom .leaflet-control-scale {\r
	margin-bottom: 5px;\r
	}\r
.leaflet-control-scale-line {\r
	border: 2px solid #777;\r
	border-top: none;\r
	line-height: 1.1;\r
	padding: 2px 5px 1px;\r
	white-space: nowrap;\r
	-moz-box-sizing: border-box;\r
	     box-sizing: border-box;\r
	background: rgba(255, 255, 255, 0.8);\r
	text-shadow: 1px 1px #fff;\r
	}\r
.leaflet-control-scale-line:not(:first-child) {\r
	border-top: 2px solid #777;\r
	border-bottom: none;\r
	margin-top: -2px;\r
	}\r
.leaflet-control-scale-line:not(:first-child):not(:last-child) {\r
	border-bottom: 2px solid #777;\r
	}\r
\r
.leaflet-touch .leaflet-control-attribution,\r
.leaflet-touch .leaflet-control-layers,\r
.leaflet-touch .leaflet-bar {\r
	box-shadow: none;\r
	}\r
.leaflet-touch .leaflet-control-layers,\r
.leaflet-touch .leaflet-bar {\r
	border: 2px solid rgba(0,0,0,0.2);\r
	background-clip: padding-box;\r
	}\r
\r
\r
/* popup */\r
\r
.leaflet-popup {\r
	position: absolute;\r
	text-align: center;\r
	margin-bottom: 20px;\r
	}\r
.leaflet-popup-content-wrapper {\r
	padding: 1px;\r
	text-align: left;\r
	border-radius: 12px;\r
	}\r
.leaflet-popup-content {\r
	margin: 13px 24px 13px 20px;\r
	line-height: 1.3;\r
	font-size: 13px;\r
	font-size: 1.08333em;\r
	min-height: 1px;\r
	}\r
.leaflet-popup-content p {\r
	margin: 17px 0;\r
	margin: 1.3em 0;\r
	}\r
.leaflet-popup-tip-container {\r
	width: 40px;\r
	height: 20px;\r
	position: absolute;\r
	left: 50%;\r
	margin-top: -1px;\r
	margin-left: -20px;\r
	overflow: hidden;\r
	pointer-events: none;\r
	}\r
.leaflet-popup-tip {\r
	width: 17px;\r
	height: 17px;\r
	padding: 1px;\r
\r
	margin: -10px auto 0;\r
	pointer-events: auto;\r
\r
	-webkit-transform: rotate(45deg);\r
	   -moz-transform: rotate(45deg);\r
	    -ms-transform: rotate(45deg);\r
	        transform: rotate(45deg);\r
	}\r
.leaflet-popup-content-wrapper,\r
.leaflet-popup-tip {\r
	background: white;\r
	color: #333;\r
	box-shadow: 0 3px 14px rgba(0,0,0,0.4);\r
	}\r
.leaflet-container a.leaflet-popup-close-button {\r
	position: absolute;\r
	top: 0;\r
	right: 0;\r
	border: none;\r
	text-align: center;\r
	width: 24px;\r
	height: 24px;\r
	font: 16px/24px Tahoma, Verdana, sans-serif;\r
	color: #757575;\r
	text-decoration: none;\r
	background: transparent;\r
	}\r
.leaflet-container a.leaflet-popup-close-button:hover,\r
.leaflet-container a.leaflet-popup-close-button:focus {\r
	color: #585858;\r
	}\r
.leaflet-popup-scrolled {\r
	overflow: auto;\r
	}\r
\r
.leaflet-oldie .leaflet-popup-content-wrapper {\r
	-ms-zoom: 1;\r
	}\r
.leaflet-oldie .leaflet-popup-tip {\r
	width: 24px;\r
	margin: 0 auto;\r
\r
	-ms-filter: "progid:DXImageTransform.Microsoft.Matrix(M11=0.70710678, M12=0.70710678, M21=-0.70710678, M22=0.70710678)";\r
	filter: progid:DXImageTransform.Microsoft.Matrix(M11=0.70710678, M12=0.70710678, M21=-0.70710678, M22=0.70710678);\r
	}\r
\r
.leaflet-oldie .leaflet-control-zoom,\r
.leaflet-oldie .leaflet-control-layers,\r
.leaflet-oldie .leaflet-popup-content-wrapper,\r
.leaflet-oldie .leaflet-popup-tip {\r
	border: 1px solid #999;\r
	}\r
\r
\r
/* div icon */\r
\r
.leaflet-div-icon {\r
	background: #fff;\r
	border: 1px solid #666;\r
	}\r
\r
\r
/* Tooltip */\r
/* Base styles for the element that has a tooltip */\r
.leaflet-tooltip {\r
	position: absolute;\r
	padding: 6px;\r
	background-color: #fff;\r
	border: 1px solid #fff;\r
	border-radius: 3px;\r
	color: #222;\r
	white-space: nowrap;\r
	-webkit-user-select: none;\r
	-moz-user-select: none;\r
	-ms-user-select: none;\r
	user-select: none;\r
	pointer-events: none;\r
	box-shadow: 0 1px 3px rgba(0,0,0,0.4);\r
	}\r
.leaflet-tooltip.leaflet-interactive {\r
	cursor: pointer;\r
	pointer-events: auto;\r
	}\r
.leaflet-tooltip-top:before,\r
.leaflet-tooltip-bottom:before,\r
.leaflet-tooltip-left:before,\r
.leaflet-tooltip-right:before {\r
	position: absolute;\r
	pointer-events: none;\r
	border: 6px solid transparent;\r
	background: transparent;\r
	content: "";\r
	}\r
\r
/* Directions */\r
\r
.leaflet-tooltip-bottom {\r
	margin-top: 6px;\r
}\r
.leaflet-tooltip-top {\r
	margin-top: -6px;\r
}\r
.leaflet-tooltip-bottom:before,\r
.leaflet-tooltip-top:before {\r
	left: 50%;\r
	margin-left: -6px;\r
	}\r
.leaflet-tooltip-top:before {\r
	bottom: 0;\r
	margin-bottom: -12px;\r
	border-top-color: #fff;\r
	}\r
.leaflet-tooltip-bottom:before {\r
	top: 0;\r
	margin-top: -12px;\r
	margin-left: -6px;\r
	border-bottom-color: #fff;\r
	}\r
.leaflet-tooltip-left {\r
	margin-left: -6px;\r
}\r
.leaflet-tooltip-right {\r
	margin-left: 6px;\r
}\r
.leaflet-tooltip-left:before,\r
.leaflet-tooltip-right:before {\r
	top: 50%;\r
	margin-top: -6px;\r
	}\r
.leaflet-tooltip-left:before {\r
	right: 0;\r
	margin-right: -12px;\r
	border-left-color: #fff;\r
	}\r
.leaflet-tooltip-right:before {\r
	left: 0;\r
	margin-left: -12px;\r
	border-right-color: #fff;\r
	}\r
\r
/* Printing */\r
\r
@media print {\r
	/* Prevent printers from removing background-images of controls. */\r
	.leaflet-control {\r
		-webkit-print-color-adjust: exact;\r
		print-color-adjust: exact;\r
		}\r
	}\r
`;var y3=`:host {
  color-scheme: light;
  --cp-bg: #f7f4ef;
  --cp-bg-elevated: #fcfbf8;
  --cp-surface: #ffffff;
  --cp-surface-soft: #f5f5f5;
  --cp-border: #dedede;
  --cp-border-strong: #919191;
  --cp-text: #242424;
  --cp-text-muted: #5c5c5c;
  --cp-text-soft: #6f6f6f;
  --cp-accent: #b11f4b;
  --cp-accent-hover: #9a1a41;
  --cp-accent-soft: rgba(177, 31, 75, 0.08);
  --cp-accent-fg: #ffffff;
  --cp-success: #16a34a;
  --cp-danger: #dc2626;
  --cp-warning: #f59e0b;
  --cp-link: #0078d4;
  --cp-shadow: 0 18px 48px rgba(0, 0, 0, 0.12);
  --cp-overlay: rgba(255, 255, 255, 0.8);
  --cp-panel: rgba(255, 255, 255, 0.86);
  --cp-panel-strong: rgba(255, 255, 255, 0.96);
  --cp-sheen: rgba(255, 255, 255, 0.55);
  --cp-highlight: rgba(177, 31, 75, 0.12);
  --cp-heat-low: #7136c4;
  --cp-photo-dot-border: #ffffff;
  --cp-heat-mid: #28b5d8;
  --cp-heat-warm: #f2d24e;
  --cp-heat-high: #ec773e;
  --cp-focus: var(--cp-text-muted);
  display: block;
  color: var(--cp-text);
  font:
    14px 'Segoe UI',
    Aptos,
    Calibri,
    sans-serif;
  letter-spacing: 0;
}
:host([dark]) {
  color-scheme: dark;
  --cp-bg: #3d3b3a;
  --cp-bg-elevated: #343231;
  --cp-surface: #292929;
  --cp-surface-soft: #2e2e2e;
  --cp-border: #474747;
  --cp-border-strong: #5f5f5f;
  --cp-text: #dedede;
  --cp-text-muted: #919191;
  --cp-text-soft: #b0b0b0;
  --cp-accent: #fd8ea1;
  --cp-accent-hover: #fb7b91;
  --cp-accent-soft: rgba(253, 142, 161, 0.14);
  --cp-accent-fg: #1a1a1a;
  --cp-success: #4ade80;
  --cp-danger: #f87171;
  --cp-warning: #fbbf24;
  --cp-link: #4da6ff;
  --cp-shadow: 0 18px 48px rgba(0, 0, 0, 0.32);
  --cp-overlay: rgba(41, 41, 41, 0.88);
  --cp-panel: rgba(41, 41, 41, 0.72);
  --cp-panel-strong: rgba(41, 41, 41, 0.96);
  --cp-sheen: rgba(255, 255, 255, 0.04);
  --cp-highlight: rgba(253, 142, 161, 0.12);
}
* {
  box-sizing: border-box;
}
[hidden] {
  display: none !important;
}
button,
input,
select {
  font: inherit;
  color: inherit;
}
button,
select,
input {
  border: 1px solid var(--cp-border);
  border-radius: 6px;
  background: var(--cp-surface);
  min-height: 44px;
}
button {
  cursor: pointer;
  padding: 8px 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}
button:hover {
  background: var(--cp-surface-soft);
}
button:disabled {
  opacity: 0.4;
  cursor: default;
}
button:focus-visible,
input:focus-visible,
select:focus-visible,
a:focus-visible {
  outline: 2px solid var(--cp-focus);
  outline-offset: -2px;
}
::selection {
  background: var(--cp-text);
  color: var(--cp-surface);
}
button svg {
  width: 22px;
  height: 22px;
  fill: currentColor;
  flex: none;
}
.icon {
  width: 44px;
  height: 44px;
  padding: 10px;
  flex: none;
}
.app {
  --photos-columns: minmax(0, 1.2fr) minmax(340px, 1fr);
  background: var(--cp-surface);
  height: calc(100dvh - var(--photos-top, var(--header-height, 56px)));
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
header {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 20px;
  border-bottom: 1px solid var(--cp-border);
}
.app > header {
  --album-button: 96px;
  gap: 16px;
  padding: 20px 32px 24px;
  background: var(--cp-bg);
}
.album-title {
  flex: 1;
  min-width: 0;
  font-family: 'Segoe UI', Aptos, Calibri, var(--primary-font-family, Roboto, sans-serif);
}
h1 {
  font-size: 34px;
  font-weight: 600;
  margin: 0 0 8px;
  line-height: 1.15;
  letter-spacing: 0;
}
.count {
  color: var(--cp-text-muted);
  font-size: 16px;
  line-height: 1.3;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}
.app > header button {
  flex: none;
  width: var(--album-button);
  height: var(--album-button);
  padding: 0;
  font-size: 17px;
  font-weight: 500;
  flex-direction: column;
}
.app > header button svg {
  width: 28px;
  height: 28px;
}
.spacer {
  flex: 1;
}
.modes {
  display: flex;
  gap: inherit;
}
.sort {
  display: flex;
}
.sort [data-action='newest'] svg {
  transform: scaleX(-1);
}
.sort button:first-child {
  border-radius: 6px 0 0 6px;
}
.sort button:last-child {
  border-radius: 0 6px 6px 0;
  border-left: 0;
}
:is(.modes, .sort) button[aria-pressed='true'] {
  background: var(--cp-text);
  color: var(--cp-surface);
  border-color: var(--cp-text);
}
.filters {
  position: relative;
  z-index: 600;
  display: flex;
  align-items: end;
  flex-wrap: wrap;
  gap: 12px;
  padding: 12px 20px;
  border-bottom: 1px solid var(--cp-border);
  background: var(--cp-bg-elevated);
}
.filter-options {
  display: contents;
}
label {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 12px;
  color: var(--cp-text-muted);
}
label input,
label select {
  padding: 8px 10px;
  font-size: 14px;
  color: var(--cp-text);
  min-width: 0;
}
.trip {
  flex: 0 1 360px;
  min-width: 200px;
  max-width: 100%;
}
.trip select {
  width: 100%;
  text-overflow: ellipsis;
}
.day {
  flex: 0 1 215px;
  min-width: 170px;
}
.day select {
  width: 100%;
  text-overflow: ellipsis;
}
.day:has(select:disabled) {
  opacity: 0.4;
}
.filter-note {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 20px;
  border-bottom: 1px solid var(--cp-border);
  min-height: 38px;
}
.filter-note button {
  min-height: 30px;
  width: 32px;
  height: 32px;
  padding: 4px;
}
.status {
  margin: 0;
  padding: 9px 20px;
  color: var(--cp-text-muted);
  background: var(--cp-surface-soft);
}
.status[data-error='true'] {
  color: var(--cp-danger);
}
.workspace {
  display: grid;
  grid-template-columns: var(--photos-columns);
  flex: 1;
  min-height: 0;
}
.workspace.grid-only {
  display: block;
}
.map-wrap {
  position: relative;
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  border-right: 1px solid var(--cp-border);
  background: var(--cp-bg);
}
.map-surface {
  position: relative;
  flex: 1;
  min-height: 0;
}
.map {
  position: absolute;
  inset: 0;
  z-index: 0;
}
[data-action='itinerary-toggle'] {
  position: absolute;
  left: 12px;
  bottom: 24px;
  z-index: 500;
  background: var(--cp-panel-strong);
  box-shadow: 0 1px 4px var(--cp-border);
}
[data-action='itinerary-toggle'][aria-expanded='true'] {
  border-color: var(--cp-border-strong);
}
.itinerary {
  position: absolute;
  left: 64px;
  right: 12px;
  bottom: 24px;
  max-width: 520px;
  margin-inline: auto;
  z-index: 500;
  padding: 4px 8px 0;
  border: 1px solid var(--cp-border);
  border-radius: 6px;
  background: var(--cp-panel-strong);
  box-shadow: 0 1px 4px var(--cp-border);
}
.itinerary-controls {
  display: grid;
  grid-template-columns: 44px 44px minmax(0, 1fr) 64px 44px;
  align-items: center;
  gap: 4px;
}
.itinerary-controls button {
  border: 0;
  background: none;
}
.itinerary-time {
  min-width: 0;
  padding: 0 4px;
  font-size: 12px;
  line-height: 16px;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}
.itinerary-speed {
  width: 64px;
  padding: 4px;
  font-size: 12px;
}
.itinerary-lines {
  position: relative;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  color: var(--cp-text-muted);
  cursor: pointer;
  border-radius: 6px;
}
.itinerary-lines input {
  position: absolute;
  inset: 0;
  width: 44px;
  height: 44px;
  margin: 0;
  opacity: 0;
  cursor: pointer;
}
.itinerary-lines svg {
  width: 22px;
  height: 22px;
  fill: currentColor;
  pointer-events: none;
}
.itinerary-lines:has(:checked) {
  color: var(--cp-heat-low);
  background: var(--cp-surface-soft);
}
.itinerary-lines:has(:focus-visible) {
  outline: 2px solid var(--cp-focus);
  outline-offset: -2px;
}
.itinerary-scrubber {
  display: block;
  width: 100%;
  height: 36px;
  min-height: 36px;
  margin: 0;
  padding: 0;
  border: 0;
  accent-color: var(--cp-border-strong);
  background: none;
  cursor: pointer;
}
.map-actions {
  position: absolute;
  z-index: 500;
  top: 12px;
  left: 54px;
  right: 12px;
  display: flex;
  justify-content: center;
  align-items: start;
  gap: 8px;
  pointer-events: none;
}
.map-actions button {
  pointer-events: auto;
  background: var(--cp-panel-strong);
  box-shadow: 0 1px 4px var(--cp-border);
}
.map-choice {
  font-size: 12px;
  white-space: nowrap;
  padding: 0 8px;
  min-width: 82px;
}
.viewer-map-layers .map-choice {
  min-height: 40px;
  border: 0;
  border-radius: 0;
}
.area-search {
  flex-direction: column;
  gap: 2px;
  min-width: 154px;
  min-height: 56px;
}
.area-count {
  color: var(--cp-text-muted);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.leaflet-heatmap-layer {
  opacity: 0.95;
  pointer-events: none;
}
.heat-target {
  display: block;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: none;
}
.heat-target:hover,
.heat-target:focus-visible {
  background: none;
  outline: 2px solid var(--cp-text);
  outline-offset: -4px;
}
.map-error {
  position: absolute;
  z-index: 500;
  bottom: 32px;
  left: 16px;
  right: 16px;
  padding: 12px;
  background: var(--cp-panel-strong);
  display: flex;
  align-items: center;
  gap: 12px;
}
.map-error span {
  flex: 1;
}
.results {
  overflow: auto;
  padding: 16px;
  height: 100%;
  min-height: 0;
  overscroll-behavior: contain;
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(135px, 1fr));
  gap: 16px 12px;
}
.grid-only .grid {
  grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
}
.photo {
  display: block;
  min-width: 0;
  width: 100%;
  text-align: left;
  padding: 0;
  border: 0;
  background: none;
  border-radius: 0;
}
.photo:hover {
  background: none;
}
.photo .image-wrap {
  display: block;
  aspect-ratio: 4 / 3;
  background: var(--cp-surface-soft);
  overflow: hidden;
  border-radius: 4px;
  border: 1px solid var(--cp-border);
}
.photo:hover .image-wrap {
  border-color: var(--cp-text-muted);
}
.photo img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.photo img:not([src]) {
  opacity: 0;
}
.photo img[data-portrait] {
  object-fit: contain;
}
.photo[data-linked] .image-wrap {
  outline: 2px solid var(--cp-heat-low);
  outline-offset: -2px;
}
.photo[data-linked]:focus-visible {
  outline-color: var(--cp-heat-low);
}
.linked-photo-marker {
  background: none;
  border: 0;
}
.linked-photo-target,
.linked-photo-target:hover {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
}
.linked-photo-target::before {
  content: '';
  box-sizing: border-box;
  width: 14px;
  height: 14px;
  border: 2px solid var(--cp-photo-dot-border);
  border-radius: 50%;
  background: var(--cp-heat-low);
}
.photo .caption {
  display: block;
  padding-top: 7px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 500;
}
.photo time {
  display: block;
  color: var(--cp-text-muted);
  font-size: 12px;
  margin-top: 3px;
}
.empty {
  padding: 60px 12px;
  text-align: center;
  color: var(--cp-text-muted);
}
.more {
  display: flex;
  margin: 24px auto 8px;
}
.viewer {
  --cp-gallery-surround: #181818;
  --cp-gallery-text: #ffffff;
  --cp-gallery-date: rgba(255, 255, 255, 0.95);
  --cp-gallery-shadow: rgba(0, 0, 0, 0.7);
  --cp-gallery-control-hover: #343434;
  --cp-focus: #919191;
  --gallery-caption-gap: 16px;
  --gallery-border: calc(5px / 6);
  --gallery-frame-height: min(
    calc((100vw - 24px - 2 * var(--gallery-border)) / 1.5),
    calc(100dvh - 132px - 2 * var(--gallery-border))
  );
  --gallery-frame-width: calc(var(--gallery-frame-height) * 1.5);
  --gallery-frame-left: calc((100vw - var(--gallery-frame-width)) / 2);
  --gallery-close-offset: calc(11px + 22px * 5 / 24 + var(--gallery-border));
  --gallery-close-overhang: min(var(--gallery-close-offset), max(0px, calc(var(--gallery-frame-left) - 2px)));
  position: fixed;
  inset: 0;
  z-index: 10000;
  background: var(--cp-gallery-surround);
  color: var(--cp-gallery-text);
  touch-action: none;
  font-family: var(--primary-font-family, inherit);
  font-weight: 400;
  line-height: 1.2;
  letter-spacing: 0;
}
.viewer header {
  position: absolute;
  top: calc(50px - var(--gallery-caption-gap) - 22px - 22px * 7 / 24);
  left: var(--gallery-frame-left);
  width: calc(var(--gallery-frame-width) + var(--gallery-close-overhang));
  height: 44px;
  padding: 0;
  border: 0;
}
.viewer header button svg {
  transform: translateX(calc(var(--gallery-close-offset) - var(--gallery-close-overhang)));
}
.viewer button.icon {
  border: 0;
  background: none;
  color: inherit;
}
.viewer button.icon:is(:hover, :focus-visible) {
  background: var(--cp-gallery-control-hover);
}
.viewer header .spacer {
  min-width: 0;
}
.viewer .hearts {
  flex: none;
  min-width: 44px;
  padding: 0 6px;
  border: 0;
  background: transparent;
  font-size: 17px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  touch-action: manipulation;
}
.viewer .hearts:hover {
  background: var(--cp-gallery-control-hover);
}
.viewer-day {
  position: relative;
  flex-direction: row;
  align-items: center;
  gap: 4px;
  min-width: 0;
  min-height: 44px;
  color: inherit;
  cursor: pointer;
}
.viewer-day-text {
  min-width: 0;
  overflow-wrap: anywhere;
}
.viewer-day svg {
  width: 16px;
  height: 16px;
  fill: currentColor;
  flex: none;
}
.viewer-day select {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: inherit;
}
.viewer-day:has(select:disabled) {
  opacity: 0.4;
  cursor: default;
}
.viewer-position {
  flex: none;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.stage {
  position: absolute;
  top: calc(50px + var(--gallery-border));
  left: var(--gallery-frame-left);
  width: var(--gallery-frame-width);
  height: var(--gallery-frame-height);
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  box-shadow: 0 0 0 var(--gallery-border) var(--cp-gallery-text);
}
.stage img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  touch-action: none;
}
.viewer-message {
  position: absolute;
  background: var(--cp-panel-strong);
  color: var(--cp-text);
  padding: 16px;
  text-align: center;
}
.viewer-map-panel {
  --cp-surface: #ffffff;
  --cp-text: #242424;
  --cp-border: #dedede;
  --cp-accent: var(--cp-border-strong);
  --cp-accent-fg: #ffffff;
  --cp-surface-soft: #f5f5f5;
  --cp-focus: var(--cp-text-muted);
  --viewer-map-width: min(
    calc(var(--gallery-frame-width) - 24px),
    max(260px, calc(var(--gallery-frame-width) / 3))
  );
  --viewer-map-height: min(
    calc(var(--gallery-frame-height) - 24px),
    max(190px, calc(var(--gallery-frame-height) / 2))
  );
  position: absolute;
  z-index: 20;
  left: calc(var(--gallery-frame-left) + 12px);
  top: calc(50px + var(--gallery-border) + var(--gallery-frame-height) - 12px - var(--viewer-map-height));
  width: var(--viewer-map-width);
  height: var(--viewer-map-height);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--cp-surface);
  color: var(--cp-text);
  border: 1px solid var(--cp-border);
  border-radius: 4px;
  touch-action: none;
}
.viewer-map-panel[data-expanded] {
  left: var(--gallery-frame-left);
  top: calc(50px + var(--gallery-border));
  width: var(--gallery-frame-width);
  height: var(--gallery-frame-height);
}
.viewer-map-toolbar {
  height: 40px;
  flex: 0 0 40px;
  display: flex;
  align-items: center;
  border-bottom: 1px solid var(--cp-border);
}
.viewer-map-layers {
  display: flex;
  margin-right: auto;
}
.viewer .viewer-map-panel button.icon {
  flex-shrink: 0;
  min-width: 40px;
  width: 40px;
  height: 40px;
  padding: 0 8px;
  border-radius: 0;
  background: var(--cp-surface);
  color: var(--cp-text);
}
.viewer .viewer-map-panel button.icon:hover {
  background: var(--cp-surface-soft);
}
.viewer .viewer-map-panel button[aria-pressed='true'] {
  background: var(--cp-text);
  color: var(--cp-surface);
}
.viewer-map-panel button svg {
  width: 20px;
  height: 20px;
}
.viewer-map-canvas {
  flex: 1;
  min-height: 0;
  position: relative;
  background: var(--cp-surface-soft);
  font: 11px/1.3 var(--primary-font-family, inherit);
}
.viewer-map-canvas .leaflet-tile-pane {
  filter: none;
}
.viewer-map-canvas .leaflet-control-zoom a {
  width: 36px;
  height: 36px;
  line-height: 36px;
  color: var(--cp-text);
  background: var(--cp-surface);
}
.viewer-map-canvas .leaflet-control-attribution {
  font-size: 9px !important;
  max-width: 100%;
  white-space: normal;
}
.viewer-photo-pin {
  background: none;
  border: none;
}
.viewer-photo-pin span {
  display: block;
  width: 24px;
  height: 24px;
  border-radius: 50% 50% 50% 0;
  transform: rotate(-45deg);
  background: var(--cp-heat-low);
  border: 3px solid var(--cp-accent-fg);
  box-shadow: 0 1px 4px var(--cp-text);
}
.viewer-photo-pin span::after {
  content: '';
  position: absolute;
  width: 6px;
  height: 6px;
  left: 6px;
  top: 6px;
  border-radius: 50%;
  background: var(--cp-accent-fg);
}
.viewer-map-status {
  position: absolute;
  inset: 40px 0 0;
  z-index: 1001;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px;
  background: var(--cp-surface);
  font-size: 13px;
  text-align: center;
}
.viewer-map-status.tile-error {
  inset: auto 4px 4px;
  flex-direction: row;
  padding: 4px;
  border: 1px solid var(--cp-border);
  border-radius: 4px;
}
.viewer footer {
  position: absolute;
  top: calc(50px + var(--gallery-caption-gap) + var(--gallery-frame-height) + 2 * var(--gallery-border));
  left: var(--gallery-frame-left);
  width: var(--gallery-frame-width);
  padding: 0;
}
.viewer-description {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, max-content) max-content;
  column-gap: 12px;
  row-gap: 4px;
  align-items: baseline;
  justify-content: start;
  text-align: left;
  white-space: nowrap;
  text-shadow: 0 1px 3px var(--cp-gallery-shadow);
}
.viewer-description p {
  grid-column: 1;
  grid-row: 1;
  min-width: 0;
  margin: 0;
  font-size: 14px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.viewer-description time {
  grid-column: 1 / -1;
  grid-row: 2;
  padding-left: 22px;
  color: var(--cp-gallery-date);
  font-size: 12px;
}
.gallery-camera-settings {
  grid-column: 2;
  grid-row: 1;
  max-width: 100%;
  font-size: 12px;
  line-height: 1.2;
  white-space: pre;
  overflow: hidden;
  text-overflow: ellipsis;
  pointer-events: none;
}
.viewer-description:has(> p:not(:empty)) > .gallery-camera-settings::before {
  content: '\\2022';
  display: inline-block;
  margin-right: 12px;
}
.viewer-description[data-located] p {
  padding-left: 22px;
  min-width: 22px;
  min-height: 1.2em;
  visibility: hidden;
}
.viewer .location-caption {
  position: absolute;
  left: 0;
  top: 0;
  display: block;
  min-height: 0;
  padding: 0 0 0 22px;
  border: 0;
  border-radius: 0;
  background: none;
  color: inherit;
  font: inherit;
  font-size: 14px;
  text-shadow: inherit;
  text-align: left;
  touch-action: manipulation;
}
.location-caption::before {
  content: '';
  position: absolute;
  left: -8px;
  top: -10px;
  width: var(--location-hit-width);
  height: var(--location-hit-height);
}
.location-caption svg {
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 16px;
  height: 16px;
}
.location-text {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-decoration: underline;
  text-underline-offset: 3px;
  text-decoration-skip-ink: auto;
}
.leaflet-control-attribution {
  background: var(--cp-panel-strong) !important;
  color: var(--cp-text-muted) !important;
}
.leaflet-control-attribution a {
  color: var(--cp-link) !important;
}
@media (min-width: 741px) {
  .filters {
    display: grid;
    grid-template-columns: var(--photos-columns);
    column-gap: 0;
    padding-inline: 0;
  }
  .trip {
    margin-left: 20px;
  }
  .filter-options {
    display: grid;
    grid-template-columns: minmax(0, 1fr) max-content 44px;
    align-items: end;
    gap: 12px;
    margin: 0 20px 0 12px;
  }
  .trip,
  .day {
    min-width: 0;
  }
}
@media (min-width: 741px) and (max-width: 1100px) {
  .app > header {
    padding: 16px 16px 24px;
  }
}
@media (min-width: 741px) and (max-width: 900px) {
  .app > header {
    --album-button: 72px;
    gap: 10px;
  }
}
@media (max-width: 740px) {
  .map-actions {
    gap: 4px;
    right: 4px;
  }
  .map-actions {
    flex-wrap: wrap;
  }
  .area-search {
    min-width: 0;
    padding-inline: 4px;
  }
  .app > header {
    --album-button: 52px;
    padding: 12px;
    gap: 8px;
  }
  h1 {
    font-size: 22px;
    margin-bottom: 4px;
  }
  .count {
    font-size: 14px;
  }
  .modes button span {
    display: none;
  }
  .filters {
    gap: 8px;
    padding: 10px 12px;
  }
  .trip {
    flex-basis: 100%;
    min-width: 0;
  }
  .day {
    flex: 1;
    min-width: 0;
  }
  .workspace {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: minmax(180px, 42%) minmax(0, 1fr);
  }
  .map-wrap {
    border-right: 0;
    border-bottom: 1px solid var(--cp-border);
  }
  .grid-only .grid,
  .grid {
    grid-template-columns: repeat(auto-fill, minmax(125px, 1fr));
  }
}
@media (max-width: 540px) {
  .app > header {
    flex-wrap: wrap;
  }
  .album-title {
    flex-basis: calc(100% - 60px);
  }
  .app > header [data-action='home'] {
    order: 1;
  }
  .app > header .modes,
  .app > header [data-action='refresh'] {
    order: 2;
  }
  .modes {
    margin-right: auto;
  }
}

/* Keep the sidebar entry usable even when HA allocates a narrow panel. */
:host {
  container-type: inline-size;
}
.app > header {
  --album-button: clamp(44px, 6vw, 72px);
  padding: 16px 22px;
  gap: 10px;
}
.app > header [data-action='menu'] {
  width: 44px;
  height: 44px;
  background: transparent;
  border: 0;
}
.album-title h1 {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.search-row {
  background: var(--cp-bg-elevated);
  padding: 12px 20px 0;
}
.search-row input {
  width: 100%;
  padding: 0 12px;
}
.grid-only .results {
  height: 100%;
}
:host([frame-only]) .viewer-position {
  display: none;
}
:host([frame-only]) .viewer .jump {
  font: inherit;
  color: white;
  border: 0;
  background: transparent;
}
@container (max-width: 760px) {
  .app > header {
    --album-button: 44px;
    flex-wrap: wrap;
    padding: 10px;
    gap: 6px;
  }
  .app > header .album-title {
    flex: 1 1 0;
  }
  .app > header .modes,
  .app > header [data-action='frame'],
  .app > header [data-action='refresh'] {
    order: 2;
  }
  .app > header .modes {
    order: 3;
    flex-basis: 100%;
    justify-content: center;
  }
  .app > header button svg {
    width: 22px;
    height: 22px;
  }
  h1 {
    font-size: 21px;
  }
  .filters {
    display: flex;
    padding: 8px 12px;
    gap: 8px;
  }
  .search-row {
    padding: 8px 12px 0;
  }
  .trip {
    flex: 1 1 100%;
    min-width: 0;
    padding: 0;
  }
  .day {
    min-width: 0;
    flex: 1;
  }
  .workspace {
    grid-template-columns: 1fr;
    grid-template-rows: minmax(130px, 42%) minmax(0, 1fr);
  }
}
@media (max-width: 480px) {
  .viewer-map-toolbar {
    overflow-x: auto;
  }
  .gallery-camera-settings {
    max-width: 44vw;
  }
}
.search-row {
  display: flex;
  gap: 8px;
}
.search-row input {
  min-width: 0;
  flex: 1;
}
.search-row button {
  white-space: nowrap;
}
.preferences {
  box-sizing: border-box;
  width: min(520px, 95vw);
  max-height: 90dvh;
  background: var(--cp-surface);
  color: var(--cp-text);
  padding: 20px;
  border: 1px solid var(--cp-border);
  border-radius: 18px;
  box-shadow: var(--cp-shadow);
}
.preferences::backdrop {
  background: #0008;
}
.preferences header,
.preferences .actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.preferences header strong {
  font-size: 1.25rem;
}
.preferences label {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-block: 8px;
  overflow-wrap: anywhere;
  min-height: 44px;
}
.preferences label :is(select, input:not([type='checkbox'])) {
  flex: 1;
  min-width: 0;
  padding-inline: 8px;
}
.preferences input[type='checkbox'] {
  flex: none;
  width: 20px;
  height: 20px;
  accent-color: var(--cp-accent);
}
.preferences .choices {
  max-height: 32dvh;
  overflow: auto;
  overscroll-behavior: contain;
}
.preferences img {
  object-fit: cover;
  border-radius: 6px;
}
.preferences .save {
  background: var(--cp-accent);
  color: var(--cp-accent-fg);
  margin-left: auto;
}
.preferences .delete {
  color: var(--cp-danger);
}
.preferences [role='status'] {
  color: var(--cp-danger);
}
.preferences summary {
  cursor: pointer;
  padding: 12px 0;
  color: var(--cp-accent);
  font-weight: 600;
}
.preferences details[open] {
  border-top: 1px solid var(--cp-border);
  border-bottom: 1px solid var(--cp-border);
}
.preferences details label {
  margin: 0;
}
.preferences .fields label select {
  max-width: 56%;
}
@container (max-width:450px) {
  .search-row {
    padding-inline: 8px;
    gap: 4px;
  }
  .search-row [data-action='collections'] {
    padding-inline: 6px;
    font-size: 12px;
  }
}
`;function w3(e,C){let H,V,L=(t,i)=>{e.textContent=`\u2665 ${t}`,e.title=i,e.setAttribute("aria-label",i)},r=async t=>{let i=H;if(i)try{let M=await C().callWS({type:"photo_atlas/hearts",photo_id:i,add:t});if(H!==i)return;if(!Number.isSafeInteger(M?.count)||M.count<0)throw new Error("Invalid heart count");V=Math.max(V,M.count),L(V,`Add a heart. ${V} ${V===1?"heart":"hearts"}`)}catch(M){console.warn("Photo heart request failed",M),H===i&&L("!",t?"Heart not confirmed":"Count unavailable. Tap to add a heart")}};return e.setAttribute("aria-live","polite"),e.addEventListener("click",()=>r(!0)),t=>{H=t,V=0,e.hidden=!t,t&&(L("...","Add a heart. Loading count"),r(!1))}}function v5(e,C,H,V,L,r){let t;C.once("unload",()=>t?.());async function i(){t?.();let M=new AbortController,a,o;t=()=>{M.abort(),clearTimeout(n),o?.(),a&&C.hasLayer(a)&&C.getPane("tilePane")?.isConnected&&(a.getMaplibreMap()||(a.onRemove=()=>a.getContainer()?.remove()),C.removeLayer(a))};let A=d=>{M.signal.aborted||(t(),console.warn("Atlas unavailable",d),r())},n=setTimeout(()=>A(new Error("Atlas timed out")),2e4);try{if(!window.WebGL2RenderingContext)throw new Error("WebGL 2 unavailable");let d=await import("./atlas-2UMGNTF3.js");if(M.signal.aborted||(a=await d.englishLayer(M.signal,H,e._settings),M.signal.aborted))return;a.addTo(C),Object.assign(a.getContainer().style,{position:"relative",overflow:"hidden",pointerEvents:"none"});let m=a.getMaplibreMap();Object.assign(m.getCanvas().style,{position:"absolute",left:"0",top:"0"}),m.on("error",u=>{!m.isStyleLoaded()&&!u.sourceId?A(u.error):console.warn("Atlas asset unavailable",u.error)}),m.once("load",()=>{M.signal.aborted||(clearTimeout(n),o=d.detailControls(m,V,a,e),L())})}catch(d){A(d)}}return i(),i}var b3="M19.5,3.09L15,7.59V4H13V11H20V9H16.41L20.91,4.5L19.5,3.09M4,13V15H7.59L3.09,19.5L4.5,20.91L9,16.41V20H11V13H4Z";var k3="M10,21V19H6.41L10.91,14.5L9.5,13.09L5,17.59V14H3V21H10M14.5,10.91L19,6.41V10H21V3H14V5H17.59L13.09,9.5L14.5,10.91Z";var P3="M4,11V13H16L10.5,18.5L11.92,19.92L19.84,12L11.92,4.08L10.5,5.5L16,11H4Z";var T3="M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z";var B3="M12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22C6.47,22 2,17.5 2,12A10,10 0 0,1 12,2M12.5,7V12.25L17,14.92L16.25,16.15L11,13V7H12.5Z";var u5="M12,1C8.14,1 5,4.14 5,8A7,7 0 0,0 12,15C15.86,15 19,11.87 19,8C19,4.14 15.86,1 12,1M12,3.15C14.67,3.15 16.85,5.32 16.85,8C16.85,10.68 14.67,12.85 12,12.85A4.85,4.85 0 0,1 7.15,8A4.85,4.85 0 0,1 12,3.15M11,5V8.69L14.19,10.53L14.94,9.23L12.5,7.82V5M4,16V24H6V21H18V24L22,20L18,16V19H6V16";var _2="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z";var F3="M12,8A4,4 0 0,1 16,12A4,4 0 0,1 12,16A4,4 0 0,1 8,12A4,4 0 0,1 12,8M12,10A2,2 0 0,0 10,12A2,2 0 0,0 12,14A2,2 0 0,0 14,12A2,2 0 0,0 12,10M10,22C9.75,22 9.54,21.82 9.5,21.58L9.13,18.93C8.5,18.68 7.96,18.34 7.44,17.94L4.95,18.95C4.73,19.03 4.46,18.95 4.34,18.73L2.34,15.27C2.21,15.05 2.27,14.78 2.46,14.63L4.57,12.97L4.5,12L4.57,11L2.46,9.37C2.27,9.22 2.21,8.95 2.34,8.73L4.34,5.27C4.46,5.05 4.73,4.96 4.95,5.05L7.44,6.05C7.96,5.66 8.5,5.32 9.13,5.07L9.5,2.42C9.54,2.18 9.75,2 10,2H14C14.25,2 14.46,2.18 14.5,2.42L14.87,5.07C15.5,5.32 16.04,5.66 16.56,6.05L19.05,5.05C19.27,4.96 19.54,5.05 19.66,5.27L21.66,8.73C21.79,8.95 21.73,9.22 21.54,9.37L19.43,11L19.5,12L19.43,13L21.54,14.63C21.73,14.78 21.79,15.05 21.66,15.27L19.66,18.73C19.54,18.95 19.27,19.04 19.05,18.95L16.56,17.95C16.04,18.34 15.5,18.68 14.87,18.93L14.5,21.58C14.46,21.82 14.25,22 14,22H10M11.25,4L10.88,6.61C9.68,6.86 8.62,7.5 7.85,8.39L5.44,7.35L4.69,8.65L6.8,10.2C6.4,11.37 6.4,12.64 6.8,13.8L4.68,15.36L5.43,16.66L7.86,15.62C8.63,16.5 9.68,17.14 10.87,17.38L11.24,20H12.76L13.13,17.39C14.32,17.14 15.37,16.5 16.14,15.62L18.57,16.66L19.32,15.36L17.2,13.81C17.6,12.64 17.6,11.37 17.2,10.2L19.31,8.65L18.56,7.35L16.15,8.39C15.38,7.5 14.32,6.86 13.12,6.62L12.75,4H11.25Z";var c5="M12,8A4,4 0 0,1 16,12A4,4 0 0,1 12,16A4,4 0 0,1 8,12A4,4 0 0,1 12,8M3.05,13H1V11H3.05C3.5,6.83 6.83,3.5 11,3.05V1H13V3.05C17.17,3.5 20.5,6.83 20.95,11H23V13H20.95C20.5,17.17 17.17,20.5 13,20.95V23H11V20.95C6.83,20.5 3.5,17.17 3.05,13M12,5A7,7 0 0,0 5,12A7,7 0 0,0 12,19A7,7 0 0,0 19,12A7,7 0 0,0 12,5Z";var R3="M14.73,20.83L17.58,18L14.73,15.17L16.15,13.76L19,16.57L21.8,13.76L23.22,15.17L20.41,18L23.22,20.83L21.8,22.24L19,19.4L16.15,22.24L14.73,20.83M13,19.88C13.04,20.18 12.94,20.5 12.71,20.71C12.32,21.1 11.69,21.1 11.3,20.71L7.29,16.7C7.06,16.47 6.96,16.16 7,15.87V10.75L2.21,4.62C1.87,4.19 1.95,3.56 2.38,3.22C2.57,3.08 2.78,3 3,3V3H17V3C17.22,3 17.43,3.08 17.62,3.22C18.05,3.56 18.13,4.19 17.79,4.62L13,10.75V19.88M5.04,5L9,10.06V15.58L11,17.58V10.05L14.96,5H5.04Z";var _3="M12,9A3,3 0 0,0 9,12A3,3 0 0,0 12,15A3,3 0 0,0 15,12A3,3 0 0,0 12,9M19,19H15V21H19A2,2 0 0,0 21,19V15H19M19,3H15V5H19V9H21V5A2,2 0 0,0 19,3M5,5H9V3H5A2,2 0 0,0 3,5V9H5M5,15H3V19A2,2 0 0,0 5,21H9V19H5V15Z";var D3="M15.5,14H14.71L14.43,13.73C15.41,12.59 16,11.11 16,9.5A6.5,6.5 0 0,0 9.5,3A6.5,6.5 0 0,0 3,9.5A6.5,6.5 0 0,0 9.5,16C11.11,16 12.59,15.41 13.73,14.43L14,14.71V15.5L19,20.5L20.5,19L15.5,14M9.5,14C7,14 5,12 5,9.5C5,7 7,5 9.5,5C12,5 14,7 14,9.5C14,12 12,14 9.5,14M7,9H12V10H7V9Z";var E3="M15.5,14L20.5,19L19,20.5L14,15.5V14.71L13.73,14.43C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.43,13.73L14.71,14H15.5M9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14M12,10H10V12H9V10H7V9H9V7H10V9H12V10Z";var I3="M12,6.5A2.5,2.5 0 0,1 14.5,9A2.5,2.5 0 0,1 12,11.5A2.5,2.5 0 0,1 9.5,9A2.5,2.5 0 0,1 12,6.5M12,2A7,7 0 0,1 19,9C19,14.25 12,22 12,22C12,22 5,14.25 5,9A7,7 0 0,1 12,2M12,4A5,5 0 0,0 7,9C7,10 7,12 12,18.71C17,12 17,10 17,9A5,5 0 0,0 12,4Z";var N3="M20.5,3L20.34,3.03L15,5.1L9,3L3.36,4.9C3.15,4.97 3,5.15 3,5.38V20.5A0.5,0.5 0 0,0 3.5,21L3.66,20.97L9,18.9L15,21L20.64,19.1C20.85,19.03 21,18.85 21,18.62V3.5A0.5,0.5 0 0,0 20.5,3M10,5.47L14,6.87V18.53L10,17.13V5.47M5,6.46L8,5.45V17.15L5,18.31V6.46M19,17.54L16,18.55V6.86L19,5.7V17.54Z";var U3="M3,6H21V8H3V6M3,11H21V13H3V11M3,16H21V18H3V16Z";var z3="M14,19H18V5H14M6,19H10V5H6V19Z";var W3="M8,5.14V19.14L19,12.14L8,5.14Z";var G3="M2,3H10A2,2 0 0,1 12,1A2,2 0 0,1 14,3H22V5H21V16H15.25L17,22H15L13.25,16H10.75L9,22H7L8.75,16H3V5H2V3M5,5V14H19V5H5M11.85,11.85C11.76,11.94 11.64,12 11.5,12A0.5,0.5 0 0,1 11,11.5V7.5A0.5,0.5 0 0,1 11.5,7C11.64,7 11.76,7.06 11.85,7.15L13.25,8.54C13.57,8.86 13.89,9.18 13.89,9.5C13.89,9.82 13.57,10.14 13.25,10.46L11.85,11.85Z";var Z5="M17.65,6.35C16.2,4.9 14.21,4 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20C15.73,20 18.84,17.45 19.73,14H17.65C16.83,16.33 14.61,18 12,18A6,6 0 0,1 6,12A6,6 0 0,1 12,6C13.66,6 15.14,6.69 16.22,7.78L13,11H20V4L17.65,6.35Z";var Q3="M12,5V1L7,6L12,11V7A6,6 0 0,1 18,13A6,6 0 0,1 12,19A6,6 0 0,1 6,13H4A8,8 0 0,0 12,21A8,8 0 0,0 20,13A8,8 0 0,0 12,5Z";var q3="M2 3V9H4.95L6.95 15H6V21H12V16.41L17.41 11H22V5H16V9.57L10.59 15H9.06L7.06 9H8V3M4 5H6V7H4M18 7H20V9H18M8 17H10V19H8Z";var K3="M3 11H11V3H3M5 5H9V9H5M13 21H21V13H13M15 15H19V19H15M3 21H11V13H3M5 15H9V19H5M13 3V11H21V3M19 9H15V5H19Z";function j3({aperture:e,shutter:C,iso:H,exposureBias:V}){let L=[],r=Number(e),t=Number(C),i=Number(H);if(Number.isFinite(r)&&r>0&&L.push(`f/${Number(r.toPrecision(3))}`),Number.isFinite(t)&&t>0){let o=Math.round(1/t),A=o>=2&&Math.abs(1/o-t)/t<.02?`1/${o}`:String(Number(t.toPrecision(4)));L.push(`${A} s`)}Number.isFinite(i)&&i>0&&L.push(`ISO ${Math.round(i)}`);let M=String(V??"").trim(),a=Number(M);if(M&&Number.isFinite(a)){let o=Number(a.toFixed(1));L.push(`${o>0?"+":""}${o} EV`)}return L.join("   ")}var $3={preferences:F3,frame:G3,menu:U3,home:_2,oldest:u5,newest:u5,next:P3,close:_2,day:T3,map:N3,pin:I3,grid:K3,refresh:Z5,plus:E3,minus:D3,fit:_3,locate:c5,clear:R3,"map-center":c5,"map-expand":k3,"map-collapse":b3,"map-close":_2,"map-retry":Z5};Object.assign($3,{"itinerary-play":W3,"itinerary-pause":z3,"itinerary-replay":Q3,"itinerary-lines":q3,"itinerary-toggle":B3});var l1=e=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${$3[e]}"></path></svg>`,z=(e,C,H="")=>`<button type="button" class="icon" data-action="${e}" title="${C}" aria-label="${C}" ${H}>${l1(e)}</button>`,h5=class extends X3.default{_initCanvas(){super._initCanvas();let C=Uint8ClampedArray.from({length:256},(V,L)=>L<=16?0:L<32?(L-16)/16*168:L<=56?168:L<107?168+(L-56)/51*-61:L),H=this._heat._colorize.bind(this._heat);this._heat._colorize=(V,L)=>{H(V,L);for(let r=3;r<V.length;r+=4)V[r]=C[V[r]]}}onAdd(C){super.onAdd(C),this._canvas.style.transformOrigin="0 0",C.on("resize",this._reset,this),C.on("zoom",this._onZoom,this)}_onZoom(){this._animateZoom({center:this._map.getCenter(),zoom:this._map.getZoom()})}_animateZoom(C){if(!this._drawnTopLeft)return;let H=this._map.getZoomScale(C.zoom,this._drawnZoom),V=this._map._latLngToNewLayerPoint(this._drawnTopLeft,C.zoom,C.center);Y.default.DomUtil.setTransform(this._canvas,V,H)}_reset(){this._map._animatingZoom||this._map.touchZoom?._zooming||super._reset()}_redraw(){let C=this._map?.getSize();if(!C?.x||!C.y||this._map._animatingZoom||this._map.touchZoom?._zooming){this._frame=null;return}Y.default.DomUtil.setPosition(this._canvas,this._map.containerPointToLayerPoint([0,0])),this._drawnTopLeft=this._map.containerPointToLatLng([0,0]),this._drawnZoom=this._map.getZoom(),super._redraw()}onRemove(C){Y.default.Util.cancelAnimFrame(this._frame),this._frame=null,C.off("resize",this._reset,this),C.off("zoom",this._onZoom,this),super.onRemove(C)}},S5=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._photos=[],this._filters={query:"",trip:"",day:"",sort:"newest"},this._trips=[],this._mode="grid",this._cache=new Map,this._queue=[],this._requests=0,this._epoch=0,this._viewerEpoch=0,this._viewerPointers=new Map,this._holds=new Set,this._limit=60,this._itineraryProgress=1,this._itinerarySpeed=1,this._itineraryLines=!1,this._itineraryExpanded=!1}set narrow(C){this.toggleAttribute("narrow",!!C)}set hass(C){let H=this._hass?.themes?.darkMode!==C.themes?.darkMode;this._hass=C,H&&this._settings?.map_colour==="Automatic"&&this.dispatchEvent(new Event("atlas-theme")),this.toggleAttribute("dark",!!C.themes?.darkMode),this.isConnected&&!this._started&&this._start()}get hass(){return this._hass}connectedCallback(){this._root||this._build(),this._hass&&!this._started&&this._start()}disconnectedCallback(){this.frameOnly||this.closeFrame?.(),this._pauseItinerary(!1),this._frameController?.destroy(),this._frameController=null,this._started=!1,this._loading=null,this._holds.clear(),this._fitted=!1,this._epoch++,this._viewerEpoch++,this._events?.abort(),this._abort?.abort(),this._observer?.disconnect(),this._resize?.disconnect(),this._panzoom?.destroy(),this._map?.remove(),this._map=null,this._heat=null,this._itineraryLine=null,this._itineraryEndpoints=null,this._retryAtlas=null,this._closeViewer();for(let C of["_idle","_refreshTimer","_searchTimer"])clearTimeout(this[C]);for(let C of this._cache.values())URL.revokeObjectURL(C);this._cache.clear(),this._queue=[]}_build(){let C=document.createElement("template");C.innerHTML=`<style>${O3}
${y3}</style>
      <main class="app">
        <header>${z("menu","Open sidebar")}<div class="album-title"><h1>My Photos</h1><div class="count"></div></div>
          <div class="modes" role="group" aria-label="Photo view"><button data-mode="map" aria-label="Map" aria-pressed="true">${l1("map")}<span>Map</span></button><button data-mode="grid" aria-label="Photos" aria-pressed="false">${l1("grid")}<span>Photos</span></button></div>${z("frame","Start slideshow")}${z("refresh","Refresh photos")}${z("home","Return to dashboard")}
        </header>
        <div class="search-row"><input name="query" type="search" placeholder="Search captions or countries" aria-label="Search captions or countries"><button data-action="collections" hidden>Show on frame</button>${z("preferences","Display preferences")}</div>
        <div class="filters">
          <label class="trip">Select trip<select name="trip"><option value="">All trips</option></select></label>
          <div class="filter-options">
            <label class="day">View by day<select name="day" disabled><option value="">All days</option></select></label>
            <div class="sort" role="group" aria-label="Sort by capture time">${z("newest","Newest first",'aria-pressed="true"')}${z("oldest","Oldest first",'aria-pressed="false"')}</div>${z("clear","Clear filters")}
          </div>
        </div>
        <div class="filter-note" hidden><span></span>${z("close","Clear map selection")}</div>
        <p class="status" role="status" aria-live="polite">Loading photos...</p>
        <div class="workspace"><section class="map-wrap" aria-label="Photo locations"><div class="map-surface"><div class="map"></div><div class="map-actions"><button class="area-search" data-action="area"><span>Search this area</span><span class="area-count" role="status" aria-live="polite">0 photos in view</span></button>${z("locate","Show all matching locations")}</div>${z("itinerary-toggle","Show itinerary controls",'aria-expanded="false" aria-controls="itinerary-controls" hidden')}<div class="map-error" hidden><span>Map unavailable</span>${z("refresh","Retry map")}</div>
          <div class="itinerary" id="itinerary-controls" role="group" aria-label="Itinerary playback" hidden>
            <div class="itinerary-controls">${z("itinerary-play","Play itinerary")}${z("itinerary-replay","Replay itinerary")}<output class="itinerary-time" aria-live="off"></output><select class="itinerary-speed" aria-label="Playback speed" title="Playback speed"><option value="1" selected>1x</option><option value="2">2x</option><option value="4">4x</option></select><label class="itinerary-lines" title="Show photo connections"><input type="checkbox" aria-label="Show photo connections">${l1("itinerary-lines")}</label></div>
            <input class="itinerary-scrubber" type="range" min="0" max="1000" step="1" value="1000" aria-label="Itinerary time">
          </div></div></section>
          <section class="results" aria-label="Photo results"><div class="grid"></div><p class="empty" hidden>No matching photos</p><button class="more" data-action="more" hidden>Load more</button></section>
        </div>
      </main>
      <section class="viewer" role="dialog" aria-modal="true" aria-label="Photo viewer" hidden>
        <header><button type="button" class="hearts" hidden></button><span class="spacer"></span><label class="viewer-day" hidden><span class="viewer-day-text" aria-hidden="true"></span>${l1("day")}<select aria-label="Trip day"></select></label><span class="viewer-position"></span>${z("close","Back to results")}</header>
        <div class="stage"><img alt="" draggable="false"><div class="viewer-message" role="status" hidden></div></div>
        <section class="viewer-map-panel" role="region" aria-label="Photo location map" hidden>
          <div class="viewer-map-toolbar"><div class="viewer-map-layers"></div>${z("map-center","Centre on photo")}${z("map-expand","Expand map",'aria-expanded="false"')}${z("map-close","Close map")}</div>
          <div class="viewer-map-canvas" aria-label="Map of photo location"></div>
          <div class="viewer-map-status" role="status" hidden><span></span>${z("map-retry","Retry map")}</div>
        </section>
        <footer><div class="viewer-description"><p></p><div class="gallery-camera-settings" hidden></div><time></time><button type="button" class="location-caption" data-action="map" title="Show photo location" aria-label="Show photo location" hidden>${l1("pin")}<span class="location-text"></span></button></div></footer>
      </section>`,this.shadowRoot.append(C.content),this._root=this.shadowRoot.querySelector(".app"),this._resultsNode=this.shadowRoot.querySelector(".results"),this._viewer=this.shadowRoot.querySelector(".viewer"),this._showHearts=w3(this._viewer.querySelector(".hearts"),()=>this._hass),this._image=this._viewer.querySelector("img"),this._viewerMapPanel=this._viewer.querySelector(".viewer-map-panel"),this._statusNode=this.shadowRoot.querySelector(".status"),this._itineraryControls=this.shadowRoot.querySelector(".itinerary")}_start(){this._started=!0;try{this._mode=sessionStorage.getItem("photo-atlas-view")||"grid"}catch{}this._epoch++,this._events=new AbortController,this._abort=new AbortController;let C={signal:this._events.signal},H=()=>{this._baseSettings&&(this._settings=X1(this._baseSettings,this.hass),!this.frameOnly&&this._results&&this._renderResults(!0),this.dispatchEvent(new Event("atlas-theme")))};window.addEventListener("photo-atlas-display",H,C),window.addEventListener("storage",L=>{(!L.key||L.key.startsWith("photo-atlas:display:"))&&H()},C),this._motionQuery=matchMedia("(prefers-reduced-motion: reduce)"),this._motionQuery.addEventListener("change",()=>{this._motionQuery.matches&&(this._pauseItinerary(!1),this._itineraryProgress=1,this._drawMap())},C),this._pendingPhoto=this.frameOnly?null:new URLSearchParams(location.search).get("photo"),this._linkedMedia=this._pendingPhoto;let V=()=>{let L=location.pathname==="/photo-atlas"?new URLSearchParams(location.search).get("photo"):null;L!==this._linkedMedia&&(this._pauseItinerary(!1),this._itineraryProgress=1,this._linkedMedia=this._pendingPhoto=L,this._linkedPhotoId=null,L&&!this._loading&&this._photos.length?this._applyPhotoLink():this._photos.length&&this._renderResults(!0))};if(!this.frameOnly)for(let L of["location-changed","popstate"])window.addEventListener(L,V,C);this.shadowRoot.addEventListener("click",L=>this._click(L),C),this.shadowRoot.addEventListener("input",L=>{if(L.target.matches(".itinerary-scrubber")){let r=Number(L.target.value)/1e3;this._pauseItinerary(!1),this._itineraryProgress=r,this._drawMap();return}if(L.target.matches(".itinerary-speed")){this._itinerarySpeed=Number(L.target.value);return}if(L.target.matches(".itinerary-lines input")){this._itineraryLines=L.target.checked,this._drawItinerary();return}L.target.name&&(this._filters[L.target.name]=L.target.value,this._filters.selected=null,(L.target.name==="trip"||L.target.name==="day"||L.target.name==="query")&&(L.target.name==="trip"&&(this._filters.day=""),this._filters.bounds=null,this._fitted=!1,this._updateTripControls()),clearTimeout(this._searchTimer),this._searchTimer=setTimeout(()=>this._renderResults(),0))},C),this._viewer.querySelector(".viewer-day select").addEventListener("change",L=>this._selectViewerDay(L.target.value),C),this.shadowRoot.addEventListener("keydown",L=>this._key(L),C),this.shadowRoot.addEventListener("pointerdown",L=>{this._holds.add(L.pointerId),this._activity()},{...C,capture:!0}),this._viewerMapPanel.addEventListener("pointerdown",L=>{this._holds.add(L.pointerId),this._activity()},{...C,capture:!0});for(let L of["wheel","keydown"])this._viewerMapPanel.addEventListener(L,()=>this._activity(),{...C,capture:!0});for(let L of["pointerup","pointercancel"])window.addEventListener(L,r=>{this._holds.delete(r.pointerId),this._activity()},C);for(let L of["pointermove","keydown","wheel"])this.shadowRoot.addEventListener(L,()=>this._activity(),C);window.addEventListener("blur",()=>{this._pauseItinerary(),this._holds.clear(),this._activity()},C),document.addEventListener("visibilitychange",()=>{document.hidden?this._pauseItinerary():this._activity()},C),this._viewer.addEventListener("pointerdown",L=>this._viewerDown(L),C),this._viewer.addEventListener("pointermove",L=>this._viewerMove(L),C),this._viewer.addEventListener("pointerup",L=>this._viewerUp(L),C);for(let L of["pointercancel","lostpointercapture"])this._viewer.addEventListener(L,r=>this._viewerUp(r,!0),C);if(window.addEventListener("blur",()=>this._clearViewerGesture(),C),this._observer=new IntersectionObserver(L=>{for(let r of L)r.isIntersecting&&(this._observer.unobserve(r.target),this._queue.push(r.target));this._drain()},{root:this._resultsNode,rootMargin:"160px"}),this._resize=new ResizeObserver(()=>{this._layoutViewport(),this._map?.invalidateSize({animate:!1}),this._viewerMap?.invalidateSize({pan:!0,animate:!1}),this._layoutViewerCaption()}),this._resize.observe(this),this._resize.observe(this.shadowRoot.querySelector(".map")),this._resize.observe(this._viewerMapPanel.querySelector(".viewer-map-canvas")),this._resize.observe(this._viewer.querySelector(".viewer-description p")),this.frameOnly){this._root.hidden=!0,this._frameController=q5(this,C);return}window.addEventListener("resize",()=>this._layoutViewport(),C),this._layoutViewport(),this.shadowRoot.querySelector(".modes").hidden=!0,this.shadowRoot.querySelector('[data-action="home"]').hidden=!history.state?.photoAtlasReturn,this.shadowRoot.querySelector(".map-wrap").hidden=!0,this._reload()}_layoutViewport(){if(!this.isConnected||!this._root)return;let C=`${Math.max(0,this._root.getBoundingClientRect().top)}px`;this.style.getPropertyValue("--photos-top")!==C&&this.style.setProperty("--photos-top",C)}_activity(){this._frameController?.activity()}_home(){history.state?.photoAtlasReturn&&history.back()}_status(C="",H=!1){this._statusNode.textContent=C,this._statusNode.hidden=!C,this._statusNode.dataset.error=String(H)}async _reload(){if(this._loading)return;let C=Symbol();this._loading=C;let H=this._epoch;this.shadowRoot.querySelector('header [data-action="refresh"]').disabled=!0;try{let V=await d2(this._hass,()=>this.isConnected&&H===this._epoch);if(!this.isConnected||H!==this._epoch)return;this._baseSettings=V.settings,this._settings=X1(V.settings,this.hass),this.shadowRoot.querySelector("h1").textContent=this._settings.title,this.shadowRoot.querySelector(".modes").hidden=!this._settings.maps,!this._settings.maps&&this._map&&(this._map.remove(),this._map=this._heat=this._itineraryLine=this._itineraryEndpoints=null,this._closeViewerMap(),this._filters.bounds=null),this._setMode(this._mode),this._photos=V.items,this._playback=V.playback,this.shadowRoot.querySelector("[data-action=collections]").hidden=!V.playback||!this.hass.user?.is_admin;let L=new Map(this._photos.map(M=>[M.id,B5(M)]));this._countries=L;let r=new Set([...L.values()].filter(Boolean)).size,t=this._photos.length;this.shadowRoot.querySelector(".count").textContent=`${r.toLocaleString()} ${r===1?"country":"countries"} \xB7 ${t.toLocaleString()} ${t===1?"photo":"photos"}`;let i=this._trips.find(M=>M.id===this._filters.trip);if(this._trips=F5(this._photos,M=>L.get(M.id),this._settings.trip_days,K1(this._hass)),this._filters.trip&&!this._trips.some(M=>M.id===this._filters.trip)){let M=i&&this._trips.find(a=>[...i.ids].some(o=>a.ids.has(o)));this._filters.trip=M?.id||""}this._updateTripControls(),this._status(V.refresh_failed?"Some folders could not be refreshed. Check the media mounts and retry.":V.scanning?"Indexing photos\u2026 "+V.progress+" checked":V.skipped?`${V.skipped} files could not be indexed`:"",V.refresh_failed),this._renderResults(!0),this._applyPhotoLink(V.scanning),clearTimeout(this._refreshTimer),this._refreshTimer=setTimeout(()=>this._reload(),V.scanning?5e3:3e5)}catch{H===this._epoch&&this.isConnected&&(this._status("Photo Atlas unavailable. Retrying in 15 seconds.",!0),clearTimeout(this._refreshTimer),this._refreshTimer=setTimeout(()=>this._reload(),15e3))}finally{this._loading===C&&(this._loading=null,this.shadowRoot.querySelector('header [data-action="refresh"]').disabled=!1)}}_click(C){let H=C.target.closest("button");if(!H||H.disabled)return;if(this._activity(),H.dataset.mode)return this._setMode(H.dataset.mode);if(H.dataset.photo)return this._openPhoto(this._results.findIndex(L=>L.id===H.dataset.photo),H);let V=H.dataset.action;if(V==="preferences")return D5(this);if(V==="collections")return I5(this);if(V==="frame"){this._pauseItinerary(),Q5(this);return}if(V==="menu"){this.dispatchEvent(new CustomEvent("hass-toggle-menu",{bubbles:!0,composed:!0}));return}if(V==="itinerary-toggle"){this._setItineraryExpanded(!this._itineraryExpanded),this._drawMap();return}if(V==="itinerary-play")return this._itineraryPlaying?this._pauseItinerary():this._playItinerary();if(V==="itinerary-replay")return this._playItinerary(!0);if(H.closest(".viewer")){if(V==="close"&&this._closeViewer(),V==="map"&&this._openViewerMap(),V==="map-close"&&this._closeViewerMap(!0),V==="map-center"&&this._centerViewerMap(),V==="map-expand"){this._clearViewerGesture();let L=this._viewerMapPanel.toggleAttribute("data-expanded");this._viewer.querySelector('header [data-action="close"]').disabled=L,this._viewer.querySelector(".hearts").disabled=L,this._viewer.querySelector(".viewer-day select").disabled=L,H.title=L?"Collapse map":"Expand map",H.setAttribute("aria-label",H.title),H.setAttribute("aria-expanded",String(L)),H.innerHTML=l1(L?"map-collapse":"map-expand"),this._viewerMap?.invalidateSize({pan:!0,animate:!1}),this._viewerMap?.setView(this._viewerMapCoordinates,this._viewerMap.getZoom(),{animate:!1})}V==="map-retry"&&(this._closeViewerMap(),this._openViewerMap());return}if(V==="home")return this._home();if(V==="oldest"||V==="newest")return this._filters.sort===V?void 0:(this._filters.sort=V,this._filters.selected=null,this._updateTripControls(),this._renderResults());if(V==="refresh"){if(H.closest(".map-error"))return this._retryAtlas?.();if(!this._hass.user?.is_admin)return this._reload();this._hass.callWS({type:"photo_atlas/rescan"}).then(()=>this._reload(),()=>this._status("Could not start a rescan. Try again.",!0))}if(V==="clear"){clearTimeout(this._searchTimer);let L=this._results.some(t=>t.id===this._linkedPhotoId);this._pendingPhoto=this._linkedPhotoId=this._linkedMedia=null;let r=new URL(location.href);if(r.searchParams.delete("photo"),history.replaceState(history.state,"",r),L){this._renderResults(!0);return}this._filters={query:"",trip:this._filters.day?this._filters.trip:"",day:"",sort:"newest"};for(let t of this.shadowRoot.querySelectorAll("[name]"))t.value=this._filters[t.name];this._fitted=!1,this._updateTripControls(),this._renderResults()}V==="close"&&(this._filters.bounds=null,this._filters.selected=null,this._renderResults()),V==="area"&&this._map&&(this._pauseItinerary(!1),this._filters.bounds=this._mapBounds(),this._filters.selected=null,this._renderResults()),V==="locate"&&this._fitMap(),V==="more"&&(this._limit+=60,this._renderGrid(!0))}_applyPhotoLink(C=!1){if(!this._pendingPhoto)return;let H=R5(this._photos,this._trips,this._pendingPhoto);if(!H){C||(this._pendingPhoto=null,this._linkedPhotoId=null,this._renderResults(!0),this._status("This photo is not available in Photos.",!0));return}let{photo:V,trip:L,day:r}=H;this._pauseItinerary(!1),this._itineraryProgress=1,this._itineraryExpanded=!1,this._pendingPhoto=null,this._linkedPhotoId=V.id,this._closeViewer(),clearTimeout(this._searchTimer),this._filters={query:"",trip:L,day:r,sort:"oldest"},this.shadowRoot.querySelector("[name=query]").value="",this._fitted=s1(V),this._updateTripControls(),this._renderResults();let t=this._results.findIndex(M=>M.id===V.id);t>=this._limit&&(this._limit=Math.ceil((t+1)/60)*60,this._renderGrid(!0)),this._setMode(s1(V)?"map":"grid"),this._settings.maps&&s1(V)&&this._map?.setView([V.latitude,V.longitude],15,{animate:!1}),this._drawMap();let i=[...this.shadowRoot.querySelectorAll(".photo")].find(M=>M.dataset.photo===V.id);i?.scrollIntoView({block:"center",inline:"nearest"}),i?.focus({preventScroll:!0}),this._activity()}_setMode(C){(!this._settings.maps||!["map","grid"].includes(C))&&(C="grid"),C!=="map"&&this._pauseItinerary(),this._mode=C;try{sessionStorage.setItem("photo-atlas-view",C)}catch{}for(let H of this.shadowRoot.querySelectorAll("[data-mode]"))H.setAttribute("aria-pressed",String(H.dataset.mode===C));this.shadowRoot.querySelector(".workspace").classList.toggle("grid-only",C==="grid"),this.shadowRoot.querySelector(".map-wrap").hidden=C!=="map",C==="map"&&(this._ensureMap(),this._map?.invalidateSize({animate:!1}),!this._fitted&&this._mapPhotos?.length&&(this._fitMap(),this._fitted=!0))}_updateTripControls(){let C=(M,a)=>{let o=document.createElement("option");return o.value=M,o.textContent=a,o},H=new Map;for(let M of this._trips)H.set(M.label,(H.get(M.label)||0)+1);let V=this.shadowRoot.querySelector('[name="trip"]');V.replaceChildren(C("","All trips"),...this._trips.map(M=>{let a=H.get(M.label)>1?` (${M.start.slice(0,10)} to ${M.end.slice(0,10)})`:"";return C(M.id,`${M.label}${a} (${M.ids.size.toLocaleString()} photos)`)})),V.value=this._filters.trip,V.title=V.selectedOptions[0]?.textContent||"";let L=this._trips.find(M=>M.id===this._filters.trip);L?.days.some(M=>M.date===this._filters.day)||(this._filters.day="");let r=this.shadowRoot.querySelector('[name="day"]');r.replaceChildren(C("","All days"),...(L?.days||[]).map(M=>C(M.date,M.label))),r.value=this._filters.day,r.disabled=!L?.days.length,r.title=r.selectedOptions[0]?.textContent||"";let t=this.shadowRoot.querySelector(".sort"),i=this._filters.day?"oldest":this._filters.sort;for(let M of t.querySelectorAll("button"))M.disabled=!!this._filters.day,M.setAttribute("aria-pressed",String(M.dataset.action===i));this._updateViewerDay()}_updateViewerDay(){let C=this._viewer.querySelector(".viewer-day"),H=this._trips.find(t=>t.id===this._filters.trip);if(C.hidden=!H?.days.length||!this._filters.day,C.hidden)return;let V=n2(this._photos,{...this._filters,countries:this._countries,day:"",tripIds:H.ids,selected:null,bounds:null}),L=new Set(V.map(t=>t.taken?.slice(0,10))),r=C.querySelector("select");r.replaceChildren(...H.days.map(t=>{let i=document.createElement("option");return i.value=t.date,i.textContent=t.label,i.disabled=!L.has(t.date),i})),r.value=this._filters.day,r.disabled=this._viewerMapPanel.hasAttribute("data-expanded"),r.setAttribute("aria-description",H.label),C.title=`${H.label}, ${r.selectedOptions[0]?.textContent||""}`,C.querySelector(".viewer-day-text").textContent=C.title}_selectViewerDay(C){this._viewer.hidden||!this._filters.day||this._viewerMapPanel.hasAttribute("data-expanded")||![...this._viewer.querySelector(".viewer-day select").options].find(V=>V.value===C&&!V.disabled)||C===this._filters.day||(clearTimeout(this._searchTimer),this._filters.day=C,this._filters.bounds=null,this._filters.selected=null,this._fitted=!1,this._activity(),this._updateTripControls(),this._renderResults(),this._selection=[...this._results],this._index=0,this._opener=this.shadowRoot.querySelector(".photo"),this._showPhoto())}_renderResults(C=!1){let H=C?this._resultsNode.scrollTop:0,V=this._trips.find(i=>i.id===this._filters.trip),L={...this._filters,tripIds:V?.ids,countries:this._countries};this._results=n2(this._photos,L),C||(this._limit=60);let r=this.shadowRoot.querySelector(".filter-note");r.hidden=!this._filters.bounds&&!this._filters.selected,r.querySelector("span").textContent=this._filters.selected?`${this._results.length} photos at this location`:"Within selected map area",this._renderGrid(),this._resultsNode.scrollTop=H;let t=n2(this._photos,{...L,selected:null,bounds:null}).filter(s1);this._mapPhotos=t,this._syncItinerary(),this._clusters=new E1({radius:56,maxZoom:18}).load(t.map(i=>({type:"Feature",geometry:{type:"Point",coordinates:[i.longitude,i.latitude]},properties:{photoId:i.id}}))),this._drawMap(),this._map&&this._mode==="map"&&!this._fitted&&t.length&&(this._fitMap(),this._fitted=!0)}_syncItinerary(){let C=JSON.stringify([this._filters.trip,this._filters.day]);C!==this._itineraryContext&&(this._itineraryExpanded=!1,this._itineraryLines=!1,this._itinerarySpeed=1,this._itineraryContext=C);let H=P5(this._filters.trip&&this._filters.trip!=="undated"?this._mapPhotos:[]),V=JSON.stringify([this._filters.trip,this._filters.day,this._filters.query,H.entries.map(({photo:r})=>[r.id,r.taken,r.latitude,r.longitude])]);V!==this._itineraryKey&&(this._pauseItinerary(!1),this._itineraryProgress=this._itineraryExpanded?0:1,this._itineraryKey=V,this._itinerary={...H,legs:H.entries.map((r,t)=>t?T5(H.entries[t-1].photo,r.photo):[])});let L=H.duration>0&&H.entries.length>=2;this.shadowRoot.querySelector('[data-action="itinerary-toggle"]').hidden=!L,this._setItineraryExpanded(L&&this._itineraryExpanded)}_setItineraryExpanded(C){let H=!!(C&&this._itinerary?.duration);H&&!this._itineraryExpanded&&(this._pauseItinerary(!1),this._itineraryProgress=0),this._itineraryExpanded=H,this._itineraryExpanded||this._pauseItinerary(!1),this._itineraryControls.hidden=!this._itineraryExpanded;let V=this.shadowRoot.querySelector('[data-action="itinerary-toggle"]');V.setAttribute("aria-expanded",String(this._itineraryExpanded)),V.title=this._itineraryExpanded?"Hide itinerary controls":"Show itinerary controls",V.setAttribute("aria-label",V.title),this._updateItineraryControls()}_updateItineraryControls(){if(!this._itineraryControls||(this._itineraryControls.querySelector(".itinerary-lines input").checked=this._itineraryLines,this._itineraryControls.querySelector(".itinerary-speed").value=String(this._itinerarySpeed),this._itineraryControls.hidden))return;let C=this._itineraryControls.querySelector('[data-action="itinerary-play"]'),H=this._itineraryPlaying?"Pause itinerary":"Play itinerary";C.title!==H&&(C.title=H,C.setAttribute("aria-label",H),C.innerHTML=l1(this._itineraryPlaying?"itinerary-pause":"itinerary-play"));let V=A2(this._itinerary,this._itineraryProgress),L=new Date(V.timestamp).toLocaleString(K1(this._hass),{day:"numeric",month:"short",year:"numeric",...a2(this._hass),timeZone:"UTC"});this._itineraryControls.querySelector(".itinerary-time").textContent=L;let r=this._itineraryControls.querySelector(".itinerary-scrubber");r.value=Math.round(this._itineraryProgress*1e3),r.setAttribute("aria-valuetext",L)}_pauseItinerary(C=!0){cancelAnimationFrame(this._itineraryAnimation),this._itineraryAnimation=null,this._itineraryPlaying=!1,C?this._drawMap():this._updateItineraryControls()}_playItinerary(C=!1){if(this._itineraryControls.hidden||this._mode!=="map"||!this._viewer.hidden||document.hidden||!this.isConnected)return;this._pauseItinerary(!1),(C||this._itineraryProgress>=1)&&(this._itineraryProgress=0,this._fitMap()),this._itineraryPlaying=!0,this._drawMap();let H,V,L=r=>{if(this._itineraryPlaying){if(H!==void 0&&(this._itineraryProgress=Math.min(1,this._itineraryProgress+(r-H)*this._itinerarySpeed/12e3)),H=r,this._itineraryProgress>=1){this._pauseItinerary(!1),this._drawMap();return}(V===void 0||r-V>=32)&&(this._drawItinerary(),V=r),this._itineraryAnimation=requestAnimationFrame(L)}};this._itineraryAnimation=requestAnimationFrame(L)}_drawItinerary(){if(!this._map||!this._heat)return;let C=this._map.getCenter().lng,H=M=>M+360*Math.round((C-M)/360),V=this._itinerary?.duration>0,L=V?A2(this._itinerary,this._itineraryProgress):null,t=(V&&this._itineraryProgress<1?this._itinerary.entries.slice(0,L.count).map(M=>M.photo):this._mapPhotos||[]).map(M=>[M.latitude,H(M.longitude),1]);if(L?.fraction>0){let M=this._itinerary.entries[L.count].photo;t.push([M.latitude,H(M.longitude),L.fraction])}this._heat.setLatLngs(t);let i=[];if(V&&this._itineraryLines)for(let M=1;M<=L.count&&M<this._itinerary.legs.length;M++){let a=this._itinerary.legs[M];if(!a.length||M===L.count&&!L.fraction)continue;let o=M<L.count?a.length-1:(a.length-1)*L.fraction,A=Math.floor(o),n=a.slice(0,A+1);if(A<a.length-1){let m=o-A;n.push(a[A].map((u,x)=>u+(a[A+1][x]-u)*m))}let d=H(a[0][1])-a[0][1];i.push(n.map(([m,u])=>[m,u+d]))}if(this._itineraryLine?.setLatLngs(i),this._itineraryEndpoints){let M=V&&this._itineraryLines?[this._itinerary.entries[0].photo,this._itinerary.entries.at(-1).photo].map(a=>[a.latitude,H(a.longitude)]):[];this._itineraryEndpoints.forEach((a,o)=>{if(!M.length){this._map.removeLayer(a);return}if(a.setLatLng(M[o]),o===1&&L.count<this._itinerary.entries.length){this._map.removeLayer(a);return}if(!this._map.hasLayer(a)){a.addTo(this._map);let A=document.createElementNS("http://www.w3.org/2000/svg","title");A.textContent=o?"Last photo":"First photo",a.getElement().append(A),a.getElement().setAttribute("role","img"),a.getElement().setAttribute("aria-label",A.textContent)}})}this._updateItineraryControls()}_renderGrid(C=!1){let H=this.shadowRoot.querySelector(".grid");C||(this._observer.disconnect(),H.replaceChildren(),this._queue=[]);let V=C?H.childElementCount:0;for(let L of this._results.slice(V,this._limit)){let r=document.createElement("button");r.className="photo",r.dataset.photo=L.id,L.id===this._linkedPhotoId&&r.setAttribute("data-linked",""),r.title=this._settings.grid_caption?_1(L,this._settings):"";let t=document.createElement("span");t.className="image-wrap";let i=document.createElement("img");i.alt=L.description||L.filename,i.dataset.id=L.id,i.dataset.version=L.version,i.decoding="async",i.addEventListener("load",()=>i.toggleAttribute("data-portrait",i.naturalHeight>i.naturalWidth)),t.append(i);let M=document.createElement("span");M.className="caption",M.textContent=r.title;let a=document.createElement("time");a.textContent=j1(L.taken,this._hass)||"Undated",r.append(t,M,a),H.append(r),this._observer.observe(i)}this.shadowRoot.querySelector(".empty").hidden=this._results.length!==0,this.shadowRoot.querySelector(".more").hidden=this._limit>=this._results.length}async _drain(){for(;this._queue.length&&this._requests<4&&this.isConnected;){let C=this._queue.shift();if(!C.isConnected)continue;let H=`${C.dataset.id}/${C.dataset.version}`;if(this._cache.has(H)){C.src=this._cache.get(H);continue}this._requests++;let V=this._epoch;this._hass.fetchWithAuth(`/api/photo_atlas/thumbnail/${H}`,{signal:this._abort.signal}).then(async L=>{if(!L.ok)throw new Error("Thumbnail unavailable");let r=await L.blob();if(V!==this._epoch||!this.isConnected)return;let t=URL.createObjectURL(r);for(this._cache.has(H)&&URL.revokeObjectURL(this._cache.get(H)),this._cache.set(H,t),C.isConnected&&(C.src=t);this._cache.size>120;){let i=this._cache.keys().next().value;URL.revokeObjectURL(this._cache.get(i)),this._cache.delete(i)}}).catch(()=>{C.isConnected&&(C.alt="Preview unavailable")}).finally(()=>{this._requests--,this._drain()})}}_ensureMap(){if(this._map)return;this._map=Y.default.map(this.shadowRoot.querySelector(".map"),{zoomControl:!0,attributionControl:!0,maxZoom:19,zoomSnap:0,worldCopyJump:!0}).setView([25,0],2);let C=getComputedStyle(this);this._heat=new h5([],{radius:22,blur:12,max:12,maxZoom:1,minOpacity:.42,gradient:{.42:C.getPropertyValue("--cp-heat-low").trim(),.65:C.getPropertyValue("--cp-heat-mid").trim(),.85:C.getPropertyValue("--cp-heat-warm").trim(),1:C.getPropertyValue("--cp-heat-high").trim()}}).addTo(this._map),this._markers=Y.default.layerGroup().addTo(this._map),this._itineraryLine=Y.default.polyline([],{color:C.getPropertyValue("--cp-heat-low").trim(),weight:2,opacity:.9,interactive:!1,lineCap:"round",lineJoin:"round"}).addTo(this._map),this._itineraryEndpoints=["--cp-success","--cp-danger"].map((V,L)=>Y.default.circleMarker([0,0],{radius:6,weight:2,color:C.getPropertyValue("--cp-surface").trim(),fillColor:C.getPropertyValue(V).trim(),fillOpacity:1,opacity:1,interactive:!1,className:L?"itinerary-end":"itinerary-start"})),this._map.on("dragstart zoomstart",()=>this._pauseItinerary()),this._map.on("moveend",()=>this._drawMap()),this._drawMap();let H=this.shadowRoot.querySelector(".map-error");this._retryAtlas=v5(this,this._map,()=>this._hass,this.shadowRoot.querySelector(".map-actions"),()=>{H.hidden=!0},()=>{H.hidden=!1}),this._mapPhotos?.length&&this._fitMap()}_fitMap(){if(!this._map||!this._mapPhotos?.length)return;let C=this._map.getSize(),H=this._mapPhotos.map(r=>[r.latitude,r.longitude]);if(this._itinerary?.duration){let r=this._itinerary.entries[0].photo.longitude;for(let t of H)t[1]+=360*Math.round((r-t[1])/360);for(let t of this._itinerary.legs){if(!t.length)continue;let i=360*Math.round((r-t[0][1])/360);H.push(...t.map(([M,a])=>[M,a+i]))}}let V=Y.default.latLngBounds(H),L=!V.getSouthWest().equals(V.getNorthEast(),0);this._map.fitBounds(V,{padding:[C.x/6,C.y/6],maxZoom:L?this._map.getMaxZoom():Math.min(this._map.getMaxZoom(),14+Math.log2(4/3)),animate:!1})}_mapBounds(){let C=this._map.getBounds(),H=L=>((L+180)%360+360)%360-180,V=C.getEast()-C.getWest()>=360?[-180,180]:[H(C.getWest()),H(C.getEast())];return[V[0],C.getSouth(),V[1],C.getNorth()]}_drawMap(){if(!this._map||!this._clusters)return;this._markers.clearLayers();let C=this._mapBounds(),H=this._mapPhotos.reduce((A,n)=>A+Number(k5(n,C)),0),V=this.shadowRoot.querySelector(".area-count"),L=`${H.toLocaleString()} ${H===1?"photo":"photos"} in view`;V.textContent!==L&&(V.textContent=L);let r=this._map.getCenter().lng,t=A=>A+360*Math.round((r-A)/360);this._drawItinerary();let M=this._itinerary?.duration&&this._itineraryProgress<1?new E1({radius:56,maxZoom:18}).load(this._itinerary.entries.slice(0,A2(this._itinerary,this._itineraryProgress).count).map(({photo:A})=>({type:"Feature",geometry:{type:"Point",coordinates:[A.longitude,A.latitude]},properties:{photoId:A.id}}))):this._clusters,a=this._itineraryPlaying?[]:M.getClusters([C[0],Math.max(-85,C[1]),C[2],Math.min(85,C[3])],Math.min(18,Math.round(this._map.getZoom())));for(let A of a){let n=A.properties.cluster,d=n?A.properties.point_count:1,m=`Show ${d} ${d===1?"photo":"photos"} at this location`;Y.default.marker([A.geometry.coordinates[1],t(A.geometry.coordinates[0])],{icon:Y.default.divIcon({html:`<button type="button" class="heat-target" aria-label="${m}"></button>`,className:"photo-marker",iconSize:[44,44],iconAnchor:[22,22]}),keyboard:!1,title:m}).addTo(this._markers).on("click",()=>{this._pauseItinerary(!1);let x=n?M.getLeaves(A.properties.cluster_id,1/0).map(h=>h.properties.photoId):[A.properties.photoId];this._filters.bounds=null,this._filters.selected=new Set(x),this._renderResults()})}let o=this._results?.find(A=>A.id===this._linkedPhotoId&&s1(A));o&&Y.default.marker([o.latitude,t(o.longitude)],{icon:Y.default.divIcon({html:'<button type="button" class="linked-photo-target" aria-label="Open linked photo" title="Open linked photo"></button>',className:"linked-photo-marker",iconSize:[44,44],iconAnchor:[22,22]}),keyboard:!1,zIndexOffset:1e3}).addTo(this._markers).on("click",()=>this._openPhoto(this._results.findIndex(n=>n.id===o.id),[...this.shadowRoot.querySelectorAll(".photo")].find(n=>n.dataset.photo===o.id)))}_openPhoto(C,H){C<0||(this._pauseItinerary(),this._selection=[...this._results],this._index=C,this._opener=H,this._root.inert=!0,this._viewer.hidden=!1,this._updateViewerDay(),this._viewer.querySelector('[data-action="close"]').focus(),this._showPhoto())}_clearViewerTap(){clearTimeout(this._viewerTapTimer),this._viewerTap=null}_clearViewerGesture(){this._clearViewerTap();let C=[...this._viewerPointers.keys()];this._viewerPointers.clear(),this._viewerPinch=null;for(let H of C)this._viewer?.hasPointerCapture(H)&&this._viewer.releasePointerCapture(H)}_insideViewerPhoto(C){let H=this._viewer.querySelector(".stage").getBoundingClientRect();return C.clientX>=H.left-5/6&&C.clientX<=H.right+5/6&&C.clientY>=H.top-5/6&&C.clientY<=H.bottom+5/6}_boundViewerPan(C,H,V){let L=this._viewer.querySelector(".stage"),r=this._image.naturalWidth,t=this._image.naturalHeight,i=Math.min(L.clientWidth/r,L.clientHeight/t),M=Math.max(0,(r*i*C-L.clientWidth)/(2*C)),a=Math.max(0,(t*i*C-L.clientHeight)/(2*C));return{x:Math.max(-M,Math.min(M,H)),y:Math.max(-a,Math.min(a,V))}}_zoomViewerAt(C,H,V=!1){let L=this._viewer.querySelector(".stage").getBoundingClientRect();this._panzoom?.zoom(C,{force:!0,animate:V,focal:{x:(H.clientX-L.left-L.width/2)*C,y:(H.clientY-L.top-L.height/2)*C}})}_viewerSingleTap(C=!0){this._viewerMapPanel.hidden&&((this._panzoom?.getScale()??1)>1.000001?this._panzoom.reset({animate:!0}):this.frameOnly&&!C&&this._closeViewer())}_viewerDown(C){if(!(this.frameOnly&&!this._viewerMapPanel.hidden||this._viewer.hidden||this._viewerMapPanel.hasAttribute("data-expanded")||C.button!==0||C.target.closest("button,a,input,select,.viewer-map-panel"))){if(C.preventDefault(),clearTimeout(this._viewerTapTimer),this._viewerPointers.set(C.pointerId,{event:C,x:C.clientX,y:C.clientY,time:Date.now(),moved:!1,multiple:!1,inPhoto:this._insideViewerPhoto(C),navigation:(this._panzoom?.getScale()??1)<=1.000001}),this._viewerPointers.size>1){this._clearViewerTap();for(let H of this._viewerPointers.values())H.multiple=!0}if(this._viewer.setPointerCapture(C.pointerId),this._viewerPointers.size===2){let[H,V]=[...this._viewerPointers.values()].map(L=>L.event);this._viewerPinch={ids:[H.pointerId,V.pointerId],scale:this._panzoom?.getScale()??1,distance:Math.hypot(V.clientX-H.clientX,V.clientY-H.clientY),clientX:(H.clientX+V.clientX)/2,clientY:(H.clientY+V.clientY)/2}}}}_viewerMove(C){let H=this._viewerPointers.get(C.pointerId);if(!H)return;let V=H.event;if(H.event=C,Math.hypot(C.clientX-H.x,C.clientY-H.y)>=12&&(H.moved=!0,this._clearViewerTap()),C.preventDefault(),!(!this._panzoom||!this._viewerMapPanel.hidden)){if(this._viewerPinch){let[L,r]=this._viewerPinch.ids.map(i=>this._viewerPointers.get(i)?.event);if(!L||!r||!this._viewerPinch.distance)return;let t=Math.hypot(r.clientX-L.clientX,r.clientY-L.clientY);this._zoomViewerAt(Math.max(1,Math.min(4,this._viewerPinch.scale*t/this._viewerPinch.distance)),this._viewerPinch)}else if(this._viewerPointers.size===1&&this._panzoom.getScale()>1.000001){let L=this._panzoom.getScale(),r=this._panzoom.getPan(),t=this._boundViewerPan(L,r.x+(C.clientX-V.clientX)/L,r.y+(C.clientY-V.clientY)/L);this._panzoom.pan(t.x,t.y,{force:!0,animate:!1})}}}_viewerUp(C,H=!1){let V=this._viewerPointers.get(C.pointerId);if(!V)return;let L=C.clientX-V.x,r=C.clientY-V.y,t=!H&&this._viewerPointers.size===1&&!V.multiple,i=!this._viewerMapPanel.hasAttribute("data-expanded")&&t&&V.navigation&&Math.abs(L)>70&&Math.abs(L)>Math.abs(r),M=t&&!V.moved&&Date.now()-V.time<=500&&Math.hypot(L,r)<12;this._viewerPointers.delete(C.pointerId),this._viewerPointers.size<2&&(this._viewerPinch=null);for(let n of this._viewerPointers.values())n.multiple=!0;if(this._viewer.hasPointerCapture(C.pointerId)&&this._viewer.releasePointerCapture(C.pointerId),i){this._clearViewerTap(),this._step(L<0?1:-1);return}if(!M||!this._viewerMapPanel.hidden){this._clearViewerTap();return}let a=Date.now(),o=V.inPhoto||this._insideViewerPhoto(C),A=this._viewerTap;if(A&&a-A.time<=300&&A.type===C.pointerType&&Math.hypot(C.clientX-A.x,C.clientY-A.y)<=40){this._clearViewerTap(),A.inPhoto&&o&&(this._panzoom?.getScale()??1)<=1.000001?this._zoomViewerAt(4,C,!0):this._viewerSingleTap();return}A&&(this._clearViewerTap(),this._viewerSingleTap(),this._viewer.hidden)||(this._viewerTap={x:C.clientX,y:C.clientY,type:C.pointerType,time:a,inPhoto:o},this._viewerTapTimer=setTimeout(()=>{this._viewerTap=null,this._viewerSingleTap(o)},300))}_closeViewer(){let C=this._viewer&&!this._viewer.hidden&&this.isConnected;this._viewerEpoch++,this._clearViewerGesture(),this._closeViewerMap(),this._panzoom?.destroy(),this._panzoom=null,this._clearOriginal(),this._viewer&&(this._viewer.hidden=!0),this._root&&(this._root.inert=!1);let H=this._opener?.isConnected?this._opener:[...this.shadowRoot.querySelectorAll(".photo")].find(V=>V.dataset.photo===this._opener?.dataset.photo);C&&this.frameOnly&&this._frameController?.resume(),C&&H?.focus({preventScroll:!0})}_openViewerMap(){let C=this._selection?.[this._index];if(this._viewer.hidden||!this._settings.maps||!s1(C)||!this._viewerMapPanel.hidden)return;this._clearViewerGesture(),this._viewerMapPanel.hidden=!1,this._viewer.querySelector(".location-caption").setAttribute("aria-expanded","true"),this._viewerMapCoordinates=[C.latitude,C.longitude];let H=this._viewerMap=Y.default.map(this._viewerMapPanel.querySelector(".viewer-map-canvas"),{zoomControl:!0,attributionControl:!0,maxZoom:19,scrollWheelZoom:!0,touchZoom:!0,dragging:!0}).setView(this._viewerMapCoordinates,15);H.on("zoomstart",()=>{this._viewerMap===H&&(this._viewerMapZooming=!0)}),H.on("zoomend",()=>{this._viewerMap===H&&(this._viewerMapZooming=!1,this._viewerMapRecenterPending&&this._centerViewerMap())}),this._viewerMapMarker=Y.default.marker(this._viewerMapCoordinates,{icon:Y.default.divIcon({className:"viewer-photo-pin",html:"<span></span>",iconSize:[24,32],iconAnchor:[12,30]}),title:"Photo location",alt:"Photo location",keyboard:!0}).addTo(H),this._viewerMapMarker.bindTooltip("Photo location",{direction:"top",offset:[0,-28]}),this._viewerMapStatus("Loading map..."),this._viewerMapPanel.querySelector('[data-action="map-center"]').focus({preventScroll:!0}),v5(this,H,()=>this._hass,this._viewerMapPanel.querySelector(".viewer-map-layers"),()=>this._viewerMapStatus(""),()=>this._viewerMapStatus("Atlas unavailable",!0))}_centerViewerMap(){this._viewerMap&&(this._viewerMapRecenterPending=this._viewerMapZooming,this._viewerMapRecenterPending||this._viewerMap.setView(this._viewerMapCoordinates,15,{animate:!1}))}_viewerMapStatus(C,H=!1,V=!1){let L=this._viewerMapPanel.querySelector(".viewer-map-status");L.hidden=!C,L.querySelector("span").textContent=C,L.querySelector("button").hidden=!H,L.classList.toggle("tile-error",V)}_closeViewerMap(C=!1){if(this._viewerMap?.remove(),this._viewerMap=this._viewerMapMarker=this._viewerMapCoordinates=null,this._viewerMapZooming=this._viewerMapRecenterPending=!1,!this._viewerMapPanel)return;this._viewerMapPanel.hidden=!0,this._viewer.querySelector('header [data-action="close"]').disabled=!1,this._viewer.querySelector(".hearts").disabled=!1,this._viewer.querySelector(".viewer-day select").disabled=!1,this._viewerMapPanel.removeAttribute("data-expanded");let H=this._viewerMapPanel.querySelector('[data-action="map-expand"]');H.title="Expand map",H.setAttribute("aria-label",H.title),H.setAttribute("aria-expanded","false"),H.innerHTML=l1("map-expand");let V=this._viewer.querySelector(".location-caption");V.setAttribute("aria-expanded","false"),C&&!V.hidden&&V.focus({preventScroll:!0})}_clearOriginal(){this._photoAbort?.abort(),this._photoAbort=null,this._image?.removeAttribute("src"),this._originalUrl&&URL.revokeObjectURL(this._originalUrl),this._originalUrl=null}_layoutViewerCaption(){if(!this._viewer||this._viewer.hidden)return;let C=this._viewer.querySelector(".location-caption");if(C.hidden)return;let H=this._viewer.querySelector(".viewer-description p").getBoundingClientRect(),V=this._viewer.querySelector("time").getBoundingClientRect();C.style.width=`${H.width}px`,C.style.height=`${H.height}px`,C.style.setProperty("--location-hit-width",`${Math.max(H.width,V.right-H.left)+16}px`),C.style.setProperty("--location-hit-height",`${Math.max(H.height,V.bottom-H.top)+20}px`)}_step(C){let H=this._index+C;H<0||H>=this._selection.length||(this._index=H,this._showPhoto())}async _showPhoto(){let C=++this._viewerEpoch;this._clearViewerGesture();let H=this._selection[this._index];this._showHearts(H.id),this._closeViewerMap(),this._panzoom?.destroy(),this._panzoom=null,this._clearOriginal();let V=this._photoAbort=new AbortController;this._image.style.visibility="hidden",this._image.style.transform="",this._image.alt=H.description||H.filename;let L=this._viewer.querySelector(".viewer-description"),r=this._settings.detail_fields,t=r.includes("Description")?_1(H,this._settings):"",i=r.includes("Map shortcut")&&this._settings.maps&&s1(H);L.querySelector("p").textContent=t,L.toggleAttribute("data-located",i),L.querySelector(".location-text").textContent=t||"Show on map";let M=L.querySelector("time");M.textContent=_5(H,this.hass,r),M.dateTime=H.taken||"",M.hidden=!M.textContent;let a=L.querySelector(".gallery-camera-settings");a.replaceChildren(),a.hidden=!0,this._viewer.querySelector(".viewer-position").textContent=`${this._index+1} / ${this._selection.length}`,this._viewer.querySelector('[data-action="map"]').hidden=!i,this._layoutViewerCaption();let o=this._viewer.querySelector(".viewer-message");o.hidden=!1,o.textContent="Loading photo...";try{let A=await o2(this._hass,H,V.signal);if(C!==this._viewerEpoch||!this.isConnected)return;let n=Q1(A,{pick:["FNumber","ExposureTime","ISO","ExposureCompensation","Make","Model","LensModel","FocalLength"],translateValues:!1}).catch(()=>null);if(this._originalUrl=URL.createObjectURL(A),this._image.src=this._originalUrl,await this._image.decode(),C!==this._viewerEpoch||!this.isConnected)return;o.hidden=!0,this._image.style.visibility="visible",this._panzoom=Y1(this._image,{noBind:!0,maxScale:4,minScale:1,cursor:"default",duration:220,easing:"ease-in-out",setTransform:(x,{scale:h,x:s,y:O})=>{if(C!==this._viewerEpoch||!this.isConnected)return;let N=this._boundViewerPan(h,s,O);x.style.transform=`scale(${h}) translate(${N.x}px, ${N.y}px)`}});let d=await n;if(C!==this._viewerEpoch||!this.isConnected)return;let m=j3({aperture:d?.FNumber,shutter:d?.ExposureTime,iso:d?.ISO,exposureBias:d?.ExposureCompensation??""}),u=[r.includes("Camera settings")&&m,r.includes("Camera make")&&d?.Make,r.includes("Camera model")&&d?.Model,r.includes("Lens")&&d?.LensModel,r.includes("Focal length")&&Number(d?.FocalLength)>0&&d.FocalLength+" mm",r.includes("Filename")&&H.filename!==t&&H.filename].filter(Boolean).join(" \xB7 ");if(u.startsWith("f/")){let x=document.createElement("i");x.textContent="f",a.replaceChildren(x,u.slice(1))}else a.textContent=u;a.hidden=!u,this._layoutViewerCaption()}catch{if(C!==this._viewerEpoch)return;o.textContent="Photo unavailable";let A=document.createElement("button");A.textContent="Retry",A.onclick=()=>this._showPhoto(),o.append(document.createElement("br"),A)}}_key(C){if(this._viewer.hidden||C.target.closest(".viewer-day select")&&C.key!=="Tab")return;C.key==="Escape"&&(C.preventDefault(),this._viewerMapPanel.hidden?this._closeViewer():this._closeViewerMap(!0));let H=!!C.target.closest(".viewer-map-panel");if(!H&&C.key==="ArrowRight"&&(C.preventDefault(),this._step(1)),!H&&C.key==="ArrowLeft"&&(C.preventDefault(),this._step(-1)),C.key==="Tab"){let V=[...this._viewer.querySelectorAll('button:not(:disabled), select:not(:disabled), a[href], [tabindex="0"]')].filter(r=>r.getClientRects().length),L=V.indexOf(this.shadowRoot.activeElement);C.shiftKey&&L<=0?(C.preventDefault(),V.at(-1).focus()):!C.shiftKey&&L===V.length-1&&(C.preventDefault(),V[0].focus())}}};customElements.get("photo-atlas-panel")||customElements.define("photo-atlas-panel",S5);export{Q5 as startFrame};
