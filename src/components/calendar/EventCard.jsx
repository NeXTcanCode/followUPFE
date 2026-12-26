import {dateLabel} from '../../utils';
import ConflictBadge from './ConflictBadge';
export default function EventCard({event,children}){
  return <article className="event-row"><div className={'event-dot '+event.type}/><div className="flex-grow-1"><strong>{event.title}</strong>
  <div className="small text-muted">{dateLabel(event.startTime)} · {event.type}</div></div>
  <ConflictBadge priority={event.priority}/>{children}</article>;
}
