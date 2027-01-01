// Synthetic text only, no actual patient.
export const DEMO={version:1,alias:"Demo patient",visits:[
{id:"v_demo1",date:"2026-12-15",label:"Synthetic first visit",entries:[
{id:"e_demo1",kind:"concern",title:"Discuss recurring discomfort",detail:"Example concern entered by patient; timing not recorded.",written:"",actual:"",source:"patient",date:"2026-12-14",status:"recorded",priority:true,origin:null},
{id:"e_demo2",kind:"medicine",title:"Example Medicine A (fictional)",detail:"Bring original package to confirm.",written:"Label text not recorded",actual:"Not recorded",source:"prescription",date:"2026-12-15",status:"not-recorded",priority:false,origin:null},
{id:"e_demo3",kind:"question",title:"What information should I bring at my next visit?",detail:"Answer not recorded.",written:"",actual:"",source:"patient",date:"2026-12-15",status:"open",priority:true,origin:null},
{id:"e_demo4",kind:"instruction",title:"Bring original report",detail:"Synthetic recorded instruction for workflow demonstration.",written:"",actual:"",source:"clinician",date:"2026-12-15",status:"planned",priority:false,origin:null}
]},
{id:"v_demo2",date:"2027-01-08",label:"Synthetic follow-up visit",entries:[
{id:"e_demo5",kind:"concern",title:"Discuss recurring discomfort",detail:"Example change entered by patient. Discuss the difference at follow-up.",written:"",actual:"",source:"patient",date:"2027-01-01",status:"recorded",priority:true,origin:null},
{id:"e_demo6",kind:"report",title:"Example laboratory report (fictional)",detail:"Bring original report. No interpretation provided.",written:"DEMO: example value and units not recorded",actual:"",source:"report",date:"2026-12-20",status:"recorded",priority:false,origin:null},
{id:"e_demo7",kind:"medicine",title:"Example Medicine A (fictional)",detail:"Ask clinician to verify prescription.",written:"Not recorded",actual:"Not recorded",source:"unknown",date:"",status:"not-recorded",priority:false,origin:null}
]}]};
