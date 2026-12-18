

function calendar(b,origin){
 if(b?.status!=='confirmed'||!Number.isFinite(Date.parse(b.start))||!(Date.parse(b.start)<Date.parse(b.end)))throw Error('invalid');
 const utc=date=>new Date(date).toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
 // A generic calendar entry is safe to display on a shared calendar. Omit participant names, invitation IDs, and topics.
 const link=new URL('/#sessions',origin);
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ExpertBridge//Mentoring//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT',
  'UID:'+crypto.randomUUID()+'@expertbridge','DTSTAMP:'+utc(Date.now()),'DTSTART:'+utc(b.start),'DTEND:'+utc(b.end),
  'SUMMARY:ExpertBridge','URL:'+link.href,'BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:-PT10M','DESCRIPTION:ExpertBridge','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n');
}
function downloadCalendar(b){
 const src=URL.createObjectURL(new Blob([calendar(b,location.origin)],{type:'text/calendar;charset=utf-8'}));
 const a=document.createElement('a');a.href=src;a.download='ExpertBridge.ics';document.body.append(a);
 a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(src),60000);
}

export {calendar,downloadCalendar};
