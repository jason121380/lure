// Built by scripts/i18n.cjs from assets/revenue.js. Do not edit: change assets/revenue.js or i18n/en/assets/revenue.js.json.
const fields=[['Messages',0,500,100,1,' messages'],['Visit rate',0,100,20,1,'%'],['Average ticket',100,10000,2000,100,' TWD']];
fields.forEach(([name,min,max,value,step])=>$('#inputs').insertAdjacentHTML('beforeend',
  `<label>${name}<output aria-hidden="true"></output><input type="range" aria-label="${name}" min="${min}" max="${max}" value="${value}" step="${step}"></label>`));
const inputs=all('#inputs input');
function update(){
  const [messages,rate,price]=inputs.map((input,i)=>{
    const value=Number(input.value);
    const label=value.toLocaleString('zh-TW')+fields[i][5];
    input.previousElementSibling.value=label;
    input.setAttribute('aria-valuetext',label);
    return value;
  });
  const visits=messages*rate/100;
  $('.money').textContent='NT$'+Math.round(visits*price).toLocaleString('zh-TW');
  $('#extra').textContent='Estimated visits per month: '+visits.toLocaleString('zh-TW',{maximumFractionDigits:2})+' clients';
  $('#formula').textContent=inputs.map(input=>input.previousElementSibling.value).join(' × ');
}
$('#inputs').oninput=update;
update();
