const result=JSON.parse(sessionStorage.getItem("quizResult")||"null");
if(!result){location.href="index.html";}
else{
  document.getElementById("resultTitle").textContent=`Well done, ${result.student.name.split(" ")[0]}!`;
  document.getElementById("resultSub").textContent=`${result.student.course} • ${result.student.id}`;
  document.getElementById("score").textContent=result.score;
  document.getElementById("correct").textContent=result.correct;
  document.getElementById("wrong").textContent=result.wrong;
  document.getElementById("unanswered").textContent=result.unanswered;
  document.getElementById("violationsResult").textContent=result.violations;
}
function loadBoard(){
 const board=JSON.parse(localStorage.getItem("quizLeaderboard")||"[]");
 const el=document.getElementById("leaderboard");
 if(!board.length){el.innerHTML='<div class="empty">No scores yet. Complete a quiz to appear here.</div>';return;}
 el.innerHTML=`<div class="board-head"><span>Rank</span><span>Student</span><span>Course</span><span>Score</span></div>`+
 board.map((x,i)=>`<div class="board-row"><b>#${i+1}</b><span>${safe(x.student.name)}</span><span>${safe(x.student.course)}</span><strong>${x.score}/${x.total}</strong></div>`).join("");
}
function safe(s){return String(s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]));}
document.getElementById("leaderboardBtn").onclick=()=>document.getElementById("leaderboardSection").scrollIntoView({behavior:"smooth"});
document.getElementById("clearBoard").onclick=()=>{if(confirm("Clear all leaderboard scores from this browser?")){localStorage.removeItem("quizLeaderboard");loadBoard();}};
loadBoard();