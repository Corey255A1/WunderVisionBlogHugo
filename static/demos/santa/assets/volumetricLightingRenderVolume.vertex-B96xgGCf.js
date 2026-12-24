import{G as e,K as t,W as n,nn as r,q as i}from"./index-LN8V-58_.js";var a=`volumetricLightingRenderVolumeVertexShader`,o=`#include<__decl__sceneVertex>
#include<__decl__meshVertex>
attribute vec3 position;varying vec4 vWorldPos;void main(void) {vec4 worldPos=world*vec4(position,1.0);vWorldPos=worldPos;gl_Position=viewProjection*worldPos;}
`;r.ShadersStore[a]||(r.ShadersStore[a]=o);var s=[i,e,t,n];for(let e of s)r.IncludesShadersStore[e.name]||(r.IncludesShadersStore[e.name]=e.shader);var c={name:a,shader:o};export{c as volumetricLightingRenderVolumeVertexShader};