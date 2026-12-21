import {mountClassroom} from './classroom.js';
import './notebook.css';

const frame = window.frameElement;
const box = document.querySelector('#boards');
if (!frame?.dataset.owner) {
  const link=document.createElement('a');
  link.href='/notes?tab=whiteboard';
  link.textContent='Open Aajera Space’s Notebook';
  box.append(link);
} else {
  const owner=frame.dataset.owner;
  const theme=()=>{
    const style=parent.getComputedStyle(frame);
    document.documentElement.dataset.theme=parent.document.documentElement.dataset.theme;
    document.body.style.fontFamily=style.fontFamily;
    for(const [local,token] of Object.entries({paper:'paper',ink:'text',line:'border','line-strong':'border',muted:'muted',card:'canvas',sheet:'paper',soft:'soft',accent:'accent'})){
      document.documentElement.style.setProperty('--'+local,style.getPropertyValue('--'+token));
    }
  };
  theme();
  const observer=new MutationObserver(theme);
  observer.observe(parent.document.documentElement,{attributes:true,attributeFilter:['data-theme','style']});
  let dispose;
  function render(){
    dispose?.();
    const id=location.hash.match(/^#\/boards\/([a-f0-9-]{36})$/)?.[1];
    dispose=mountClassroom(box,{id,courseId:'cloudpath-'+owner,loadEditor:async()=> (await import('./editor.js')).mountEditor});
  }
  render();
  window.addEventListener('hashchange',render);
  window.addEventListener('pagehide',()=>{dispose?.();observer.disconnect()});
  window.addEventListener('pageshow',event=>{if(event.persisted)location.reload()});
  for(const type of ['pointerdown','wheel','keydown','touchstart']){
    window.addEventListener(type,()=>frame.dispatchEvent(new parent.Event('whiteboard-activity',{bubbles:true})),{capture:true,passive:true});
  }
}
