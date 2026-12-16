"use strict";
(() => {
  let results = [];
  try { results = JSON.parse(localStorage.getItem("caa-timed-results-v1") || "[]"); } catch {}
  if (!Array.isArray(results)) results = [];
  results = results.filter(r => Number.isFinite(r.attempted) && Number.isFinite(r.correct) && r.attempted >= r.correct && r.correct >= 0);
  const sum = key => results.reduce((s,r)=>s+r[key],0);
  document.getElementById("tests-completed").textContent=results.length;
  document.getElementById("questions-attempted").textContent=sum("attempted");
  document.getElementById("test-accuracy").textContent=sum("attempted") ? Math.round(100*sum("correct")/sum("attempted"))+"%" : "—";
  const recent=document.getElementById("recent-results");
  results.slice(-3).reverse().forEach(r => {
    const p=document.createElement("p");
    p.textContent=(r.bank||"Timed test")+" · "+(r.chapter||"All chapters")+" · "+r.correct+"/"+r.total+" marks";
    recent.append(p);
  });
})();
