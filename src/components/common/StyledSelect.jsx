import {Children,isValidElement,useEffect,useLayoutEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {FiCheck,FiChevronDown,FiSearch} from 'react-icons/fi';
import './StyledSelect.css';

export default function StyledSelect({value,onChange,children,disabled=false}){
  const trigger=useRef(null), menu=useRef(null);
  const [open,setOpen]=useState(false),[query,setQuery]=useState(''),[position,setPosition]=useState({});
  const groups=[];
  Children.forEach(children,child=>{
    if(!isValidElement(child)) return;
    if(child.type==='optgroup'){
      groups.push({label:child.props.label,options:Children.toArray(child.props.children).filter(isValidElement).map(x=>x.props)});
    }else if(child.type==='option'){
      if(!groups.length || groups.at(-1).label) groups.push({options:[]});
      groups.at(-1).options.push(child.props);
    }
  });
  const options=groups.flatMap(g=>g.options);
  const current=options.find(o=>String(o.value)===String(value));
  const searchable=options.length>12;
  function close(){setOpen(false);setQuery('');trigger.current?.focus();}
  function choose(v){onChange({target:{value:v}});close();}
  useLayoutEffect(()=>{
    if(!open) return;
    const place=()=>{
      const a=trigger.current?.getBoundingClientRect();
      if(!a) return;
      const width=Math.min(Math.max(a.width,220),window.innerWidth-24);
      const height=Math.min(menu.current?.offsetHeight||280,window.innerHeight-24);
      setPosition({width,left:Math.max(12,Math.min(a.left,window.innerWidth-width-12)),
        top:a.bottom+8+height<=window.innerHeight-12?a.bottom+8:Math.max(12,a.top-height-8)});
    };
    place();window.addEventListener('resize',place);window.addEventListener('scroll',place,true);
    return ()=>{window.removeEventListener('resize',place);window.removeEventListener('scroll',place,true);};
  },[open,query]);
  useEffect(()=>{
    if(!open) return;
    (menu.current.querySelector('input')||menu.current.querySelector('[aria-selected="true"]')||menu.current).focus();
    const pointer=e=>{if(!menu.current?.contains(e.target) && !trigger.current?.contains(e.target)){setOpen(false);setQuery('');}};
    const key=e=>{
      if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();return;}
      if(e.key==='Tab'){e.stopImmediatePropagation();setOpen(false);setQuery('');trigger.current?.focus();return;}
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){
        e.preventDefault();e.stopImmediatePropagation();
        const items=Array.from(menu.current.querySelectorAll('[role="option"]'));
        const index=items.indexOf(document.activeElement);
        items[(index+(e.key==='ArrowDown'?1:-1)+items.length)%items.length]?.focus();
      }
    };
    document.addEventListener('pointerdown',pointer,true);document.addEventListener('keydown',key,true);
    return ()=>{document.removeEventListener('pointerdown',pointer,true);document.removeEventListener('keydown',key,true);};
  },[open]);
  return <div className="styled-select">
    <button ref={trigger} className={'select-trigger '+(open?'is-open':'')} type="button" disabled={disabled}
      aria-haspopup="listbox" aria-expanded={open} onClick={()=>{setPosition({});setOpen(v=>!v);}}>
      <span>{current?.children || 'Choose an option'}</span><FiChevronDown/>
    </button>
    {open && createPortal(<div ref={menu} className="select-menu" tabIndex={-1} style={position}>
      {searchable && <div className="select-search"><FiSearch/><input aria-label="Search options" placeholder="Search…" value={query} onChange={e=>setQuery(e.target.value)}/></div>}
      <div className="select-options" role="listbox">
        {groups.map((g,i)=>{
          const visible=g.options.filter(o=>String(o.children).toLowerCase().includes(query.toLowerCase()));
          return visible.length>0 && <div key={i}>{g.label && <div className="select-group">{g.label}</div>}
            {visible.map(o=><button type="button" role="option" aria-selected={String(o.value)===String(value)} key={o.value}
              className={String(o.value)===String(value)?'selected':''} onClick={()=>choose(o.value)}>
              <span>{o.children}</span>{String(o.value)===String(value) && <FiCheck/>}</button>)}</div>;
        })}
        {!options.some(o=>String(o.children).toLowerCase().includes(query.toLowerCase())) && <div className="select-group">No results</div>}
      </div>
    </div>,document.body)}
  </div>;
}
