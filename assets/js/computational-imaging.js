(function(){
  'use strict';
  // Google Sites injects a <base href="..." target="_blank"> into embeds.
  // Navigate within this document without resolving its fragment against that URL.
  const rows=Array.from(document.querySelectorAll('.session'));
  const buttons=Array.from(document.querySelectorAll('.filter'));
  const search=document.getElementById('schedule-search');
  const count=document.getElementById('result-count');
  let month='all';
  function update(){
    const terms=search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let visible=0;
    rows.forEach(function(row){
      const match=(month==='all'||row.dataset.month===month)&&terms.every(term=>row.dataset.search.includes(term));
      row.hidden=!match;if(match)visible++;
    });
    buttons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.month===month)));
    document.getElementById('no-results').hidden=visible!==0;
    count.textContent=visible+' of '+rows.length+' scheduled dates';
  }
  buttons.forEach(button=>button.addEventListener('click',function(){month=button.dataset.month;update();}));
  search.addEventListener('input',update);
  document.getElementById('schedule-tools').hidden=false;
})();
