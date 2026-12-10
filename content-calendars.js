(()=>{const input=document.querySelector('#calendar-filter'),count=document.querySelector('#calendar-count'),coord=document.querySelector('#cell-coordinate'),full=document.querySelector('#cell-text');
function filter(){const active=document.querySelector('.calendar-sheet:not([hidden])');if(!active)return;const q=input.value.trim().toLowerCase();let n=0;
for(const row of active.querySelectorAll('tbody tr')){row.hidden=!row.textContent.toLowerCase().includes(q);if(!row.hidden)n++;}
count.textContent=n+' '+(n===1?'row':'rows');}
function updateTab(){input.value='';coord.textContent='Cell';full.textContent='Select any cell to read the full text.';document.querySelector('.is-current')?.classList.remove('is-current');filter();}
document.querySelectorAll('.calendar-tabs button').forEach(tab=>tab.addEventListener('focus',()=>queueMicrotask(updateTab)));
document.querySelectorAll('.calendar-tabs button').forEach(tab=>tab.addEventListener('click',updateTab));
input.addEventListener('input',filter);
document.querySelector('main').addEventListener('click',ev=>{const button=ev.target.closest('[data-cell]');if(!button)return;document.querySelector('.is-current')?.classList.remove('is-current');button.classList.add('is-current');coord.textContent=button.dataset.coordinate;full.textContent=button.textContent;});
document.querySelectorAll('.calendar-tools,.cell-bar').forEach(el=>el.hidden=false);filter();
})();
