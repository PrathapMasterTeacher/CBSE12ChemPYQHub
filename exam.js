"use strict";
const formattingTags = new Set(["sub", "sup", "br", "p", "div", "span", "b", "strong", "i", "em", "small", "ul", "ol", "li", "table", "thead", "tbody", "tr", "td", "th"]);
const svgTags = new Set(["svg", "g", "path", "text", "line", "polyline", "polygon", "circle", "ellipse", "rect"]);
const svgAttributes = new Set(["viewBox", "width", "height", "d", "fill", "stroke", "stroke-width", "points", "x", "y", "x1", "y1", "x2", "y2", "cx", "cy", "r", "rx", "ry", "font-size", "text-anchor", "transform", "role", "aria-label"]);

function copyQuestionNode(source, target) {
  if (source.nodeType === 3) {
    target.append(document.createTextNode(source.textContent));
    return;
  }
  if (source.nodeType !== 1) return;
  const tag = source.localName;
  if (["script", "style", "iframe", "object", "foreignObject"].includes(tag)) return;
  let copy;
  if (source.namespaceURI === "http://www.w3.org/2000/svg" && svgTags.has(tag)) {
    copy = document.createElementNS(source.namespaceURI, tag);
    for (const { name, value } of source.attributes) {
      if (svgAttributes.has(name) && !/url\s*\(/i.test(value)) copy.setAttribute(name, value);
    }
  } else if (tag === "img") {
    const src = source.getAttribute("src") || "";
    if (!/^data:image\/(?:png|jpe?g|gif|webp);base64,[A-Za-z0-9+/=\s]+$/i.test(src)) return;
    copy = document.createElement("img");
    copy.alt = source.getAttribute("alt") || "Question illustration";
    copy.src = src;
    copy.loading = "lazy";
  } else if (formattingTags.has(tag)) {
    copy = document.createElement(tag);
  }
  for (const child of source.childNodes) copyQuestionNode(child, copy || target);
  if (copy) target.append(copy);
}

function setChemistryText(node, text) {
  const template = document.createElement("template");
  template.innerHTML = text;
  node.replaceChildren();
  for (const child of template.content.childNodes) copyQuestionNode(child, node);
}

const $=id=>document.getElementById(id);
const files={"practice-bank":"Practice MCQ bank","mcq-test-1-bank":"Chapter test series","board-2026":"2026 Board objective PYQs"};
let pool=[], questions=[], choices=[], flagged=new Set(), at=0, timer=null, deadline=0, started=0, completed=false, request=0;
function el(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e}
function updateAvailable(){const n=pool.filter(q=>!$("exam-chapter").value||q.chapter===$("exam-chapter").value).length;$("available").textContent=n+" eligible objective questions available";$("count").querySelectorAll("option").forEach(o=>o.disabled=+o.value>n);if(+$("count").value>n){const viable=[...$("count").options].filter(o=>!o.disabled);$("count").value=viable.length?viable[0].value:""}$("start").disabled=!$("count").value||n<1}
async function loadBank(){const current=++request;const name=$("bank").value;$("start").disabled=true;$("available").textContent="Loading questions…";try{const res=await fetch("./"+name+".json");if(!res.ok)throw Error("Bank unavailable");const data=await res.json();if(current!==request)return;pool=data.filter(q=>Number.isInteger(q.answerIndex)&&q.answerIndex>=0&&q.answerIndex<q.options.length&&q.options.length>=2);$("exam-chapter").replaceChildren(new Option("All chapters",""),...[...new Set(pool.map(q=>q.chapter))].sort().map(c=>new Option(c,c)));updateAvailable()}catch(e){if(current===request){pool=[];$("available").textContent="Question bank could not load. Please refresh and try again.";}}}
function render(){const q=questions[at];$("q-number").textContent="Question "+(at+1)+" of "+questions.length;$("q-chapter").textContent=q.chapter;setChemistryText($("q-text"),q.question);
$("exam-options").replaceChildren(...q.options.map((o,i)=>{const b=el("button");b.type="button";setChemistryText(b,String.fromCharCode(65+i)+". "+o);b.setAttribute("aria-pressed",String(choices[at]===i));b.addEventListener("click",()=>{choices[at]=i;render()});return b}));
$("prev").disabled=at===0;$("next").disabled=at===questions.length-1;$("flag").setAttribute("aria-pressed",String(flagged.has(at)));$("flag").textContent=flagged.has(at)?"Unmark review":"Mark for review";
$("answered").textContent=choices.filter(Number.isInteger).length+" / "+questions.length+" answered";
$("palette").replaceChildren(...questions.map((q,i)=>{const b=el("button",String(i+1));b.type="button";b.classList.toggle("answered",Number.isInteger(choices[i]));b.classList.toggle("flagged",flagged.has(i));b.classList.toggle("current",i===at);b.setAttribute("aria-label","Question "+(i+1)+(Number.isInteger(choices[i])?", answered":"")+(flagged.has(i)?", marked for review":""));b.addEventListener("click",()=>{at=i;render()});return b}))}
function tick(){const left=Math.max(0,Math.ceil((deadline-Date.now())/1000));$("timer").textContent=Math.floor(left/60)+":"+String(left%60).padStart(2,"0");if(!left)finish(true)}
function correct(q,a){return Number.isInteger(a)&&(a===q.answerIndex||a===q.alternateAnswerIndex)}
function finish(auto){if(completed)return;completed=true;clearInterval(timer);const total=questions.length,attempted=choices.filter(Number.isInteger).length,right=questions.filter((q,i)=>correct(q,choices[i])).length,wrong=attempted-right;
$("test").hidden=true;$("result").hidden=false;$("scores").replaceChildren(...[["Score",right+"/"+total],["Attempted",attempted],["Correct",right],["Incorrect",wrong],["Skipped",total-attempted],["Accuracy",attempted?Math.round(right/attempted*100)+"%":"—"]].map(([label,value])=>{const div=el("div",label);div.append(el("strong",String(value)));return div}));
let stored=true;try{let existing=JSON.parse(localStorage.getItem("caa-timed-results-v1")||"[]");if(!Array.isArray(existing))existing=[];existing.push({bank:files[$("bank").value],chapter:$("exam-chapter").value||"All chapters",total,attempted,correct:right,seconds:Math.round((Date.now()-started)/1000),date:new Date().toISOString()});localStorage.setItem("caa-timed-results-v1",JSON.stringify(existing))}catch{stored=false}
$("result-note").textContent=(auto?"Time expired. Test submitted automatically. ":"Test submitted. ")+(stored?"Result saved on this device.":"Result could not be saved on this device.");
$("review").replaceChildren(...questions.map((q,i)=>{const d=el("article",undefined,"review-item");d.append(el("strong","Question "+(i+1)+" · "+(correct(q,choices[i])?"Correct":Number.isInteger(choices[i])?"Incorrect":"Skipped")));const prompt=el("p");setChemistryText(prompt,q.question);const selected=el("p");setChemistryText(selected,Number.isInteger(choices[i])?"Your answer: "+String.fromCharCode(65+choices[i])+". "+q.options[choices[i]]:"Your answer: Not answered");const ans=el("p");setChemistryText(ans,"Correct answer: "+String.fromCharCode(65+q.answerIndex)+". "+q.options[q.answerIndex]+(Number.isInteger(q.alternateAnswerIndex)&&q.options[q.alternateAnswerIndex]?" (also accepts "+String.fromCharCode(65+q.alternateAnswerIndex)+". "+q.options[q.alternateAnswerIndex]+")":""));const explanation=el("div",undefined,"feedback");setChemistryText(explanation,q.solution||"No explanation available.");d.append(prompt,selected,ans,explanation);return d}));window.scrollTo(0,0)}
$("bank").addEventListener("change",loadBank);$("exam-chapter").addEventListener("change",updateAvailable);
$("exam-form").addEventListener("submit",event=>{event.preventDefault();const source=pool.filter(q=>!$("exam-chapter").value||q.chapter===$("exam-chapter").value);const n=+$("count").value, duration=+$("minutes").value;if(!Number.isInteger(n)||n<1||n>source.length||!Number.isInteger(duration)||duration<1||duration>180)return;for(let i=source.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[source[i],source[j]]=[source[j],source[i]];}questions=source.slice(0,n);choices=Array(n).fill(null);flagged=new Set();at=0;completed=false;started=Date.now();deadline=started+duration*60000;$("setup").hidden=true;$("test").hidden=false;render();tick();timer=setInterval(tick,250)});
$("prev").addEventListener("click",()=>{if(at>0){at--;render()}});$("next").addEventListener("click",()=>{if(at<questions.length-1){at++;render()}});$("clear").addEventListener("click",()=>{choices[at]=null;render()});$("flag").addEventListener("click",()=>{flagged.has(at)?flagged.delete(at):flagged.add(at);render()});$("submit-test").addEventListener("click",()=>{if(confirm("Submit your test and reveal the answers?"))finish(false)});$("restart").addEventListener("click",()=>{$("result").hidden=true;$("setup").hidden=false;updateAvailable()});window.addEventListener("beforeunload",e=>{if(timer&&!completed){e.preventDefault();e.returnValue=""}});loadBank();
