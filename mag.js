(function(){var d=document.getElementById('mag-date');if(!d)return;try{d.textContent=new Date().toLocaleDateString('en-AU',{weekday:'long',day:'numeric',month:'long',year:'numeric'});}catch(e){}})();
