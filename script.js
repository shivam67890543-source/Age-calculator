const $ = id => document.getElementById(id);

function calculateAge(birth, now){
  if(birth > now) return null;
  let years = now.getFullYear() - birth.getFullYear();
  let months = now.getMonth() - birth.getMonth();
  let days = now.getDate() - birth.getDate();

  if(days < 0){
    const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
    days += prevMonth.getDate();
    months -= 1;
  }
  if(months < 0){ months += 12; years -= 1; }

  const msDiff = now - birth;
  const totalDays = Math.floor(msDiff / (1000*60*60*24));
  const totalHours = Math.floor(msDiff / (1000*60*60));
  const totalSeconds = Math.floor(msDiff / 1000);

  return {years, months, days, totalDays, totalHours, totalSeconds};
}

function getNextBirthday(birth){
  const now = new Date();
  let next = new Date(now.getFullYear(), birth.getMonth(), birth.getDate());
  if(next < now){ next.setFullYear(next.getFullYear()+1); }
  return next;
}

function updateCountdown(nextBirthday){
  const countdownEl = $("countdown");
  function tick(){
    const now = new Date();
    const diff = nextBirthday - now;
    if(diff <= 0){ countdownEl.textContent = "🎉 Happy Birthday! 🎉"; return; }
    const days = Math.floor(diff/(1000*60*60*24));
    const hours = Math.floor((diff/(1000*60*60))%24);
    const mins = Math.floor((diff/(1000*60))%60);
    const secs = Math.floor((diff/1000)%60);
    countdownEl.textContent = `${days}d ${hours}h ${mins}m ${secs}s`;
  }
  tick();
  setInterval(tick,1000);
}

const dob = $("dob"), time = $("time"), calc = $("calc"), clear = $("clear");
const yearsEl = $("years"), monthsEl = $("months"), daysEl = $("days");
const totalDaysEl = $("totalDays"), totalHoursEl = $("totalHours"), totalSecondsEl = $("totalSeconds");
const summary = $("summary"), note = $("note"), copyBtn = $("copyBtn"), exportBtn = $("exportBtn"), includeTime = $("includeTime");

function showResult(res, bDate){
  if(!res){
    summary.textContent = "Invalid: birth date is in the future";
    note.textContent = "";
    yearsEl.textContent = monthsEl.textContent = daysEl.textContent = totalDaysEl.textContent = totalHoursEl.textContent = totalSecondsEl.textContent = "—";
    return;
  }
  yearsEl.textContent = res.years;
  monthsEl.textContent = res.months;
  daysEl.textContent = res.days;
  totalDaysEl.textContent = res.totalDays.toLocaleString();
  totalHoursEl.textContent = res.totalHours.toLocaleString();
  totalSecondsEl.textContent = res.totalSeconds.toLocaleString();
  summary.textContent = `${res.years} years, ${res.months} months, ${res.days} days`;
  note.textContent = `Born: ${bDate.toLocaleString()} — Calculated on: ${new Date().toLocaleString()}`;

  const nextBday = getNextBirthday(bDate);
  updateCountdown(nextBday);
}

calc.addEventListener("click", ()=>{
  if(!dob.value){ alert("Please enter a valid date of birth"); return; }
  const dobDate = new Date(dob.value + (includeTime.checked && time.value ? ("T"+time.value) : "T00:00:00"));
  const now = new Date();
  const res = calculateAge(dobDate, now);
  showResult(res, dobDate);
});

clear.addEventListener("click", ()=>{
  dob.value=""; time.value=""; includeTime.checked=false;
  summary.textContent="No calculation yet";
  note.textContent="Tip: Enter a valid birth date and click Calculate.";
  yearsEl.textContent=monthsEl.textContent=daysEl.textContent=totalDaysEl.textContent=totalHoursEl.textContent=totalSecondsEl.textContent="—";
  $("countdown").textContent="—";
});

copyBtn.addEventListener("click", ()=>{
  const text = `${summary.textContent} (${note.textContent})`;
  navigator.clipboard.writeText(text).then(()=>{ alert("Copied result to clipboard"); }).catch(()=>{ alert("Could not copy"); });
});

exportBtn.addEventListener("click", ()=>{
  const lines = [];
  lines.push("AgeMaster — Export");
  lines.push("-------------------");
  lines.push("Result: " + summary.textContent);
  lines.push(note.textContent);
  lines.push("Years: " + yearsEl.textContent);
  lines.push("Months: " + monthsEl.textContent);
  lines.push("Days: " + daysEl.textContent);
  lines.push("Total days: " + totalDaysEl.textContent);
  lines.push("Total hours: " + totalHoursEl.textContent);
  lines.push("Total seconds: " + totalSecondsEl.textContent);

  const blob = new Blob([lines.join("\\n")], {type:"text/plain"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "agemaster-result.txt";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
});

// initialize placeholders
clear.click();
