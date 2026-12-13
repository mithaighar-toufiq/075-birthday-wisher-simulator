
"use strict";
var KEY="tousi075",contacts=[],log=[],editId=null;
try{var s=JSON.parse(localStorage.getItem(KEY)||"{}");
  if(Array.isArray(s.contacts))contacts=s.contacts;
  if(Array.isArray(s.log))log=s.log;
  if(s.template)$("templateText").value=s.template;}catch(e){}
function $(id){return document.getElementById(id);}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function save(){try{localStorage.setItem(KEY,JSON.stringify({contacts:contacts,log:log,template:$("templateText").value}));}catch(e){}}
if(!$("templateText").value)$("templateText").value=$("templateSel").value;
$("templateSel").addEventListener("change",function(){
  if(this.value!=="custom"){$("templateText").value=this.value;save();render();}
});
$("templateText").addEventListener("input",function(){save();render();});
function parseDob(v){var p=v.split("-");return{y:+p[0],m:+p[1]-1,d:+p[2]};}
// Next occurrence; Feb 29 birthdays are celebrated Feb 28 in non-leap years.
function nextBirthday(dob,now){
  var b=parseDob(dob);
  function occ(year){
    var d=b.d;
    if(b.m===1&&d===29&&!((year%4===0&&year%100!==0)||year%400===0))d=28;
    return new Date(year,b.m,d);
  }
  var today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  var next=occ(now.getFullYear());
  if(next<today)next=occ(now.getFullYear()+1);
  return{date:next,days:Math.round((next-today)/86400000),turning:next.getFullYear()-b.y};
}
function messageFor(c){
  var nb=nextBirthday(c.dob,new Date());
  return $("templateText").value.replace(/\{name\}/g,c.name).replace(/\{age\}/g,String(nb.turning));
}
$("addBtn").onclick=function(){
  var name=$("name").value.trim(),dob=$("dob").value;
  if(name.length<2){$("error").textContent="Enter a name (at least 2 characters).";return;}
  if(!dob){$("error").textContent="Pick a date of birth.";return;}
  var d=new Date(dob+"T00:00:00");
  if(isNaN(d)){$("error").textContent="That date is not valid.";return;}
  if(d>new Date()){$("error").textContent="Date of birth cannot be in the future.";return;}
  if(d.getFullYear()<1900){$("error").textContent="Year looks wrong — check the date of birth.";return;}
  $("error").textContent="";
  var rec={id:editId||Date.now()+Math.random(),name:name,dob:dob,relation:$("relation").value};
  if(editId){contacts=contacts.map(function(c){return c.id===editId?rec:c;});editId=null;
    $("addBtn").textContent="Add contact";$("formTitle").textContent="Add contact";$("cancelEdit").hidden=true;}
  else contacts.push(rec);
  $("name").value="";save();render();
};
$("cancelEdit").onclick=function(){editId=null;$("addBtn").textContent="Add contact";$("formTitle").textContent="Add contact";$("cancelEdit").hidden=true;};
$("sampleBtn").onclick=function(){
  var now=new Date();
  function dobIn(days,yearsAgo){var d=new Date(now);d.setDate(d.getDate()+days);d.setFullYear(d.getFullYear()-yearsAgo);
    function p(n){return String(n).padStart(2,"0");}
    return d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate());}
  contacts.push(
    {id:Date.now()+1,name:"Sample Sana",dob:dobIn(0,24),relation:"Friend"},
    {id:Date.now()+2,name:"Sample Imran",dob:dobIn(3,31),relation:"Family"},
    {id:Date.now()+3,name:"Sample Priya",dob:dobIn(21,28),relation:"Colleague"});
  save();render();
};
function simulateSend(c){
  log.unshift({at:new Date().toLocaleString("en-IN"),name:c.name,message:messageFor(c)});
  save();render();
}
$("wishTodayBtn").onclick=function(){
  var todays=contacts.filter(function(c){return nextBirthday(c.dob,new Date()).days===0;});
  if(!todays.length){$("error").textContent="No birthdays today — nothing to simulate.";return;}
  $("error").textContent="";
  todays.forEach(function(c){log.unshift({at:new Date().toLocaleString("en-IN"),name:c.name,message:messageFor(c)});});
  save();render();
};
$("clearLog").onclick=function(){log=[];save();render();};
function render(){
  var now=new Date();
  var rows=contacts.map(function(c){return{c:c,nb:nextBirthday(c.dob,now)};})
    .sort(function(a,b){return a.nb.days-b.nb.days;});
  $("list").innerHTML=rows.length?rows.map(function(r){
    var badge=r.nb.days===0?'<span class="badge">TODAY</span>'
      :r.nb.days<=7?'<span class="badge soon">in '+r.nb.days+" day"+(r.nb.days===1?"":"s")+"</span>"
      :'<span class="badge soon" style="background:#a06a42">in '+r.nb.days+" days</span>";
    return '<div class="contact'+(r.nb.days===0?" today":"")+'"><strong>'+esc(r.c.name)+"</strong> ("+esc(r.c.relation)+") "+badge+
      "<br>Turns "+r.nb.turning+" on "+r.nb.date.toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"})+
      '<div class="preview">'+esc(messageFor(r.c))+"</div>"+
      '<p><button class="small" data-wish="'+r.c.id+'">Simulate send</button>'+
      '<button class="small alt" data-edit="'+r.c.id+'">Edit</button>'+
      '<button class="small alt" data-del="'+r.c.id+'">Delete</button></p></div>';
  }).join(""):'<p class="empty">No contacts yet. Add one, or load the samples.</p>';
  Array.prototype.forEach.call(document.querySelectorAll("[data-wish]"),function(b){b.onclick=function(){
    var c=contacts.filter(function(x){return String(x.id)===b.getAttribute("data-wish");})[0];if(c)simulateSend(c);};});
  Array.prototype.forEach.call(document.querySelectorAll("[data-del]"),function(b){b.onclick=function(){
    contacts=contacts.filter(function(x){return String(x.id)!==b.getAttribute("data-del");});save();render();};});
  Array.prototype.forEach.call(document.querySelectorAll("[data-edit]"),function(b){b.onclick=function(){
    var c=contacts.filter(function(x){return String(x.id)===b.getAttribute("data-edit");})[0];if(!c)return;
    editId=c.id;$("name").value=c.name;$("dob").value=c.dob;$("relation").value=c.relation;
    $("addBtn").textContent="Save changes";$("formTitle").textContent="Edit contact";$("cancelEdit").hidden=false;};});
  $("log").innerHTML=log.length?log.map(function(l){
    return '<div class="logitem"><strong>SIMULATED</strong> · '+esc(l.at)+" · to "+esc(l.name)+"<br>"+esc(l.message)+
      "<br><small>Not actually sent — copy this text into your own messaging app.</small></div>";
  }).join(""):'<p class="empty">Nothing simulated yet.</p>';
}
render();
