const EV=[['333','3x3x3 Cube','3x3'],['222','2x2x2 Cube','2x2'],['444','4x4x4 Cube','4x4'],['555','5x5x5 Cube','5x5'],['666','6x6x6 Cube','6x6'],['777','7x7x7 Cube','7x7'],['333bf','3x3x3 Blindfolded','3BLD'],['333fm','3x3x3 Fewest Moves','FMC'],['333oh','3x3x3 One-Handed','OH'],['clock','Clock','Clock'],['minx','Megaminx','Mega'],['pyram','Pyraminx','Pyra'],['skewb','Skewb','Skewb'],['sq1','Square-1','Sq-1'],['444bf','4x4x4 Blindfolded','4BLD'],['555bf','5x5x5 Blindfolded','5BLD'],['333mbf','3x3x3 Multi-Blind','MBLD'],['fto','Face Turning Octahedron','FTO']];
const EN=Object.fromEntries(EV.map(e=>[e[0],e[1]]));
const RD=[['1','1'],['2','2'],['3','3'],['f','Final']],AT=['1','2','3','4','5','E1','E2'];
const PRE=[
[['Scramble ผิด','Wrong scramble'],'The puzzle was scrambled incorrectly.',['4g']],
[['Timer ผิดปกติ','Timer malfunction'],'The timer malfunctioned during the attempt.',['11a3','A6b2']],
[['ถูกรบกวน','Interference'],'The competitor was interfered with during the attempt.',['11a2','11e']],
[['เจ้าหน้าที่ทำผิดขั้นตอน','Official error'],'An official did not follow the correct procedure.',['11a1','11e']],
[['ลูกหลุดหรือบิด','Pop or twist'],'A puzzle defect occurred during the attempt.',['5b']],
[['+2 หรือ DNF','+2 or DNF'],'It was unclear whether the puzzle should be ruled solved, +2 or DNF.',['10e','10f']],
[['Inspection เกินเวลา','Inspection overrun'],'The competitor exceeded the inspection time.',['A4d1','A4d2']],
[['แตะลูกหลังหยุดเวลา','Touched puzzle after stop'],'The competitor touched the puzzle after stopping the timer.',['A6e']],
[['ใบคะแนนหรือลายเซ็น','Score sheet or signature'],'There was a problem with the score sheet.',['A7c']],
[['สิ่งของต้องห้าม','Object not permitted'],'The competitor used an object that is not permitted during the attempt.',['2i2']],
[['โต้แย้งคำตัดสิน','Disputed ruling'],'The competitor disputed the ruling.',['2n'],'note'],
[['ความประพฤติ','Conduct'],'There was a conduct issue at the competition.',['2k'],'wic']];
const ACT=[[['ให้ extra','Extra granted'],'Extra granted.',['11e']],[['ให้ provisional extra','Provisional extra'],'Provisional extra granted.',['11e3']],[['ไม่ให้ extra','No extra'],'No extra granted.'],['+2','+2 penalty.'],['DNF','DNF.'],[['ผลคงเดิม','Result stands'],'Result stands.'],[['ตักเตือน','Warning'],'Warning given.']];
const PROV=ACT[1];let opAuto=false;
/* where a new incident goes by itself: Common, unless one of its topics says otherwise. The most private one wins */
const goal=w=>{const a=PRE.filter(p=>p[3]&&w.includes(p[1])).map(p=>p[3]);return a.includes('wic')?'wic':a[0]||'common'};
const IN=['ลงรายงาน','In the report'],OUT=['ไม่ลงรายงาน','Not in the report'];
const DE=[['common','Common',IN],['note','Noteworthy',IN],['fb',['ขอ feedback','Needs feedback'],['ลงรายงาน ถาม WRC/WIC','In the report, asks WRC/WIC']],['wic',['ส่ง WIC เอง','Send to WIC privately'],OUT],['skip',['เก็บไว้ดูเอง','Keep for myself'],OUT]];
const DN=Object.fromEntries(DE.map(d=>[d[0],d[1]])),OFF=k=>['wic','skip'].includes(k);
/* a number of a Regulation or Guideline: 4g, A6b2, 1c++ or 1c+2 */
const isReg=s=>/^[0-9A-Z]{1,3}[0-9a-z]*(\++|\+\d+)?$/.test(s);
const WCA='https://www.worldcubeassociation.org/',REGURL=WCA+'regulations/#';
/* WIDS: a WCA ID anywhere in a text. isWid: the whole text is one */
const WIDS='\\b\\d{4}[A-Z]{4}\\d{2}\\b',isWid=s=>/^\d{4}[A-Z]{4}\d{2}$/.test(s);
const blank=()=>({id:'',ev:'',rd:'',att:'',name:'',wid:'',grp:'',when:'',what:'',act:'',regs:[],dest:'common',wrc:true,wic:false,ask:'',open:false,topic:'',more:[],pics:[]});
/* subheadings of Common Incidents: these defaults, overridden by saved 'topic' documents */
const TOP=[
['judge',"Judge's mistake",'JM',["Stopwatch didn't work",'Accidentally reveal','Lift up cover when competitor was not ready','Forgot to reset timer'],
['Forgot to start stopwatch','Forgot to call 8 or 12 seconds','Touched the puzzle before ruling the result','Reset timer before recording the result','Recorded the wrong time','Recorded the result in the wrong attempt','Forgot to sign the score sheet','Missed a penalty']],
['a7g','A7g','A7g',['Lift up cover by themself'],
['Started the timer incorrectly','Stopped the timer incorrectly','Went over inspection time','Touched the puzzle after stopping the timer','Reset timer before the result was recorded']],
['timer','Timer Malfunction','TM',['Ran out of battery'],
['Timer did not start','Timer did not stop','Timer stopped during the solve','Timer reset by itself','Timer turned off during the solve','Sensor did not respond','Display did not work']],
['dist','Distraction','D',[],
['Noise from the audience','Noise from other competitors','Announcement during the solve','Camera flash','Someone bumped the table','Puzzle or object fell nearby','Judge distracted the competitor','Lights went out']],
['swap','Cube Swap','CS',[],
['Noticed before the attempt started','Noticed during inspection','Noticed during the solve','Noticed after the solve']]];
const PT={1:'timer',2:'dist',3:'judge'};
/* the subheading that goes with the topics in the text: the one of the first */
const topOf=w=>PT[Object.keys(PT).filter(n=>w.includes(PRE[n][1])).sort((a,b)=>w.indexOf(PRE[a][1])-w.indexOf(PRE[b][1]))[0]]||'';
