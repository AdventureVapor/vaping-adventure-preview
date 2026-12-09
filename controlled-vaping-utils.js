(function(){
 'use strict';
 function timeBucket(value){
  const match=String(value??'').trim().match(/^(\d{1,2})[:.](\d{2})(?::(\d{2})(?:\.\d+)?)?\s*(AM|PM|Uhr)?$/i);
  if(!match)return -1;
  let hour=Number(match[1]);const minute=Number(match[2]),second=Number(match[3]||0),suffix=(match[4]||'').toUpperCase();
  if(hour>23||minute>59||second>59)return -1;
  if(suffix==='AM'||suffix==='PM'){if(hour<1||hour>12)return -1;hour=hour%12+(suffix==='PM'?12:0);}
  return Math.floor(hour/6);
 }
 window.MVAControlledVapingUtils=Object.freeze({timeBucket});
})();