// Routes identify navigation state only; report data remains in its existing store.
const reportIdPattern=/^[A-Za-z0-9_-]{1,100}$/;
export function parseAppRoute(pathname){
 if(pathname==='/'||pathname==='/index.html')return {view:'home'};
 if(pathname==='/check-in'||pathname==='/check-in/')return {view:'quiz'};
 if(pathname==='/my-reports'||pathname==='/my-reports/')return {view:'history'};
 const match=pathname.match(/^\/report\/([A-Za-z0-9_-]{1,100})\/?$/);
 return match?{view:'report',reportId:match[1]}:null;
}
export function appRoutePath(view,report){
 if(view==='home')return '/';
 if(view==='quiz')return '/check-in';
 if(view==='history')return '/my-reports';
 if(view==='report'&&reportIdPattern.test(report?.id||''))return '/report/'+report.id;
 return null;
}
