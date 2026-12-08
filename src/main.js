import {
 attachProjectHost
} from './core/ProjectHost.js';
import {
 attachReleaseAPI
} from './core/EditorAPI.js';
import {attachCityManagement}
 from './interaction/CityManagement.js';
import {attachConstruction}
 from './interaction/ConstructionEditor.js';
import './styles/main.css';
import defaultConfig from '../scenarios/default-city.json';
const config=defaultConfig;
const previewMode=new URLSearchParams(location.search).get('preview')==='1';
document.documentElement.classList.toggle('engine-preview',previewMode);
document.querySelector('#seed').textContent=`SEED ${config.seed}`;
import {CityEngine} from './core/CityEngine.js';
const panel=document.querySelector('#selection');
try {
const engine=new CityEngine(document.querySelector('#viewport'),config,b=>{panel.replaceChildren();panel.hidden=!b;if(!b)return;const label=document.createElement('span');label.className='eyebrow';label.textContent=b.district;const title=document.createElement('h2');title.textContent=b.type.charAt(0).toUpperCase()+b.type.slice(1);const detail=document.createElement('p');detail.textContent=`${b.id} · ${Math.round(b.dimensions.height)} m tall`;const dimensions=document.createElement('p');dimensions.textContent=`${Math.round(b.dimensions.width)} × ${Math.round(b.dimensions.depth)} m footprint`;panel.append(label,title,detail,dimensions);});
if(new URLSearchParams(location.search).has('diagnostics')) import('./diagnostics/PerformanceCheck.js').then(({attachPerformanceCheck})=>attachPerformanceCheck(engine));

const modeButton=document.querySelector('#day-night');

let nightMode=
 new URLSearchParams(location.search)
  .get('mode')!=='day';

function applyDayNight(){

 engine.view.setDayNight(nightMode);
 engine.activity.setNight(nightMode);

 document.documentElement.dataset.mode=
  nightMode?'night':'day';

 modeButton.setAttribute(
  'aria-pressed',String(nightMode)
 );

 modeButton.replaceChildren(
  document.createTextNode(nightMode?'☀ ':'☾ ')
 );

 const label=document.createElement('span');

 label.textContent=nightMode?'Day':'Night';

 modeButton.append(label);
}

modeButton.onclick=()=>{
 nightMode=!nightMode;
 applyDayNight();
};

applyDayNight();


const activityControl=
 document.querySelector('#activity');

activityControl.onchange=()=>{
 engine.activity.setLevel(activityControl.value);
 engine.invalidate();
};

const qualityControl=
 document.querySelector('#quality');

qualityControl.onchange=()=>{
 engine.view.renderer.setPixelRatio(
  Math.min(
   window.devicePixelRatio||1,
   Number(qualityControl.value)
  )
 );
 engine.invalidate();
};

activityControl.onchange();

qualityControl.onchange();

attachConstruction(engine);

attachCityManagement(engine);
attachReleaseAPI(engine);
attachProjectHost(engine);
document.querySelector('#building-count').textContent=`${engine.state.buildings.length} buildings`;
document.querySelector('#district-count').textContent=`${new Set([...engine.state.buildings,...engine.state.parks].map(o=>o.district)).size} districts`;
const top=document.querySelector('#top');document.querySelector('#reset').onclick=()=>{engine.camera.reset();top.setAttribute('aria-pressed','false');};top.onclick=()=>{engine.camera.toggleTop();top.setAttribute('aria-pressed',String(engine.camera.top));};
const fullscreen=document.querySelector('#fullscreen');fullscreen.hidden=!document.fullscreenEnabled;fullscreen.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{fullscreen.textContent='Fullscreen unavailable';}};
window.addEventListener('pagehide',event=>{if(!event.persisted)engine.dispose();});
window.addEventListener('pageshow',event=>{if(event.persisted)engine.invalidate();});
} catch(error){document.querySelector('#error').hidden=false;document.querySelector('#error').textContent=`Unable to start the city: ${error.message}`;console.error(error);}
