const common=['Asia/Kolkata','UTC','America/New_York','America/Los_Angeles','Europe/London','Europe/Paris','Asia/Dubai','Asia/Singapore','Asia/Tokyo','Australia/Sydney'];
let supported=[];
try{if(typeof Intl.supportedValuesOf==='function') supported=Intl.supportedValuesOf('timeZone');}catch{}
const labels=new Map();
export function timezoneOptions(current){
  let detected;
  try{detected=Intl.DateTimeFormat().resolvedOptions().timeZone;}catch{}
  const preferred=[...new Set([current,detected,...common].filter(Boolean))];
  const others=supported.filter(z=>!preferred.includes(z));
  return {preferred,others};
}
export function timezoneLabel(zone){
  if(labels.has(zone)) return labels.get(zone);
  let label=zone;
  try{
    const offset=new Intl.DateTimeFormat('en',{timeZone:zone,timeZoneName:'shortOffset'}).formatToParts(new Date()).find(p=>p.type==='timeZoneName')?.value;
    label=zone.replaceAll('_',' ')+' · '+offset;
  }catch{}
  labels.set(zone,label);
  return label;
}
