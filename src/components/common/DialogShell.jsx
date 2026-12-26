import {useEffect,useRef} from 'react';
import {createPortal} from 'react-dom';

export default function DialogShell({children,onClose,labelledBy}){
  const dialog=useRef(null);
  const closeRef=useRef(onClose);
  closeRef.current=onClose;
  useEffect(()=>{
    const previous=document.activeElement;
    const overflow=document.body.style.overflow;
    document.body.style.overflow='hidden';
    const root=dialog.current;
    const focusable=()=>Array.from(root.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], summary, [tabindex="0"]')).filter(el=>el.getClientRects().length);
    (root.querySelector('[data-autofocus]')||focusable()[0]||root).focus();
    const keydown=e=>{
      if(e.key==='Escape'){e.preventDefault();closeRef.current();return;}
      if(e.key!=='Tab') return;
      const items=focusable();
      if(!items.length){e.preventDefault();root.focus();return;}
      if(e.shiftKey && (document.activeElement===items[0] || !root.contains(document.activeElement))){
        e.preventDefault();items.at(-1).focus();
      }else if(!e.shiftKey && (document.activeElement===items.at(-1) || !root.contains(document.activeElement))){
        e.preventDefault();items[0].focus();
      }
    };
    document.addEventListener('keydown',keydown);
    return ()=>{document.removeEventListener('keydown',keydown);document.body.style.overflow=overflow;if(previous?.isConnected) previous.focus();};
  },[]);
  return createPortal(<div className="editor-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget) onClose();}}>
    <div ref={dialog} className="editor-dialog" role="dialog" aria-modal="true" aria-labelledby={labelledBy} tabIndex={-1}>{children}</div>
  </div>,document.body);
}
