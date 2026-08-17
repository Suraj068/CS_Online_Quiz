const student = JSON.parse(sessionStorage.getItem("quizStudent") || "null");
if (!student) location.href = "index.html";

let current = 0, answers = Array(QUESTIONS.length).fill(null), violations = 0;
let seconds = 1200, finished = false;

const $ = id => document.getElementById(id);
$("welcome").textContent = `Good luck, ${student.name.split(" ")[0]}!`;
$("studentNameSide").textContent = student.name;
$("studentCourse").textContent = `${student.course} • ${student.id}`;
$("avatar").textContent = student.name.charAt(0).toUpperCase();

function render() {
  const item = QUESTIONS[current];
  $("questionNo").textContent = String(current + 1).padStart(2,"0");
  $("category").textContent = item.category;
  $("question").textContent = item.q;
  $("progressText").textContent = `Question ${current+1} of ${QUESTIONS.length}`;
  $("answeredText").textContent = `${answers.filter(a => a !== null).length} answered`;
  $("progressBar").style.width = `${((current+1)/QUESTIONS.length)*100}%`;
  $("options").innerHTML = item.o.map((opt,i)=>`
    <button class="option ${answers[current]===i ? "selected":""}" data-index="${i}">
      <span class="option-letter">${String.fromCharCode(65+i)}</span><span>${escapeHTML(opt)}</span>
    </button>`).join("");
  document.querySelectorAll(".option").forEach(btn => btn.onclick = () => {
    answers[current] = Number(btn.dataset.index); render();
  });
  $("prevBtn").disabled = current === 0;
  $("nextBtn").textContent = current === QUESTIONS.length-1 ? "Finish Quiz ✓" : "Next →";
  renderNavigator();
}
function renderNavigator(){
  $("navigator").innerHTML = QUESTIONS.map((_,i)=>`<button class="${answers[i]!==null?"done":""} ${i===current?"active":""}" onclick="current=${i};render()">${i+1}</button>`).join("");
}
function escapeHTML(s){return s.replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]));}

$("prevBtn").onclick = ()=>{if(current>0){current--;render();}};
$("nextBtn").onclick = ()=>{if(current<QUESTIONS.length-1){current++;render();}else submitQuiz();};
$("submitBtn").onclick = ()=> {
  if(confirm("Submit your quiz now? You cannot change your answers after submission.")) submitQuiz();
};

function submitQuiz(){
  if(finished)return; finished=true;
  let correct=0;
  answers.forEach((a,i)=>{if(a===QUESTIONS[i].a)correct++;});
  const result={student,score:correct,total:QUESTIONS.length,correct,wrong:answers.filter((a,i)=>a!==null&&a!==QUESTIONS[i].a).length,unanswered:answers.filter(a=>a===null).length,violations,date:new Date().toISOString()};
  sessionStorage.setItem("quizResult",JSON.stringify(result));
  const board=JSON.parse(localStorage.getItem("quizLeaderboard")||"[]");
  board.push(result); board.sort((a,b)=>b.score-a.score || new Date(b.date)-new Date(a.date));
  localStorage.setItem("quizLeaderboard",JSON.stringify(board.slice(0,20)));
  location.href="result.html";
}

function violation(reason){
  if(finished)return;
  violations++;
  $("violations").textContent=`${violations}/3`;
  $("warning").classList.remove("hidden");
  $("warning").textContent=`⚠ ${reason} Violation ${violations}/3 recorded.`;
  setTimeout(()=>$("warning").classList.add("hidden"),4000);
  if(violations>=3){
    alert("Maximum tab/window violations reached. Your quiz will be submitted automatically.");
    submitQuiz();
  }
}
document.addEventListener("visibilitychange",()=>{if(document.hidden) violation("You switched away from the quiz tab.");});
window.addEventListener("blur",()=>violation("The quiz window lost focus."));
document.addEventListener("contextmenu",e=>e.preventDefault());
document.addEventListener("keydown",e=>{
  if((e.ctrlKey&&["r","w","t"].includes(e.key.toLowerCase()))||e.key==="F5"){
    e.preventDefault();
    alert("This browser action is disabled during the quiz.");
  }
});

function tick(){
  if(finished)return;
  seconds--;
  const m=Math.floor(seconds/60), s=seconds%60;
  $("timer").textContent=`${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;
  if(seconds<=0){alert("Time is up. Your quiz will be submitted.");submitQuiz();}
}
setInterval(tick,1000);
render();