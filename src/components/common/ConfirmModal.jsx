import {useEffect} from 'react';
export default function ConfirmModal({title,children,onClose,onConfirm,confirmLabel='Confirm',danger=false}) {
  useEffect(()=>{const fn=e=>{if(e.key==='Escape') onClose();};window.addEventListener('keydown',fn);return ()=>window.removeEventListener('keydown',fn);},[onClose]);
  return <div className="modal-layer" onMouseDown={onClose}><div className="modal-content p-4" role="dialog" aria-modal="true" aria-label={title} onMouseDown={e=>e.stopPropagation()}>
    <h2 className="h5">{title}</h2><div className="my-3">{children}</div>
    <div className="d-flex justify-content-end gap-2"><button className="btn btn-outline-secondary" onClick={onClose}>Cancel</button>
    <button className={'btn '+(danger?'btn-danger':'btn-primary')} onClick={onConfirm}>{confirmLabel}</button></div>
  </div></div>;
}
