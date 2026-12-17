const featureOrder=featured.map(f=>f.name);
products.sort((a,b)=>{
  const priority=p=>featureOrder.includes(p[1])?featureOrder.indexOf(p[1]):featureOrder.length;
  return priority(a)-priority(b);
});
const categories=['全部 '+products.length,'私訊與群組','廣告與商家','影音製作','回報與簽約'];
$('.list').innerHTML=products.map(([,name,description,url])=>{
  const internal=landingPages.has(name) || url.startsWith("#");
  const href=url.startsWith('#') ? '../marketing/'+url : internal ? introPage(name) : 'https://'+url;
  const attrs=internal ? '' : ' target="_blank" rel="noopener"';
  return '<a href="'+href+'"'+attrs+' aria-label="'+(internal?'了解 ':'開啟 ')+name+' '+description+'"><div><b>'+name+'</b><span>'+description+'</span></div><i>'+arrow+'</i></a>';
}).join('');
$('.filters').innerHTML=categories.map(n=>'<button>'+n+'</button>').join('');
function filter(i){all('.filters button').forEach((b,k)=>b.setAttribute('aria-pressed',i===k));let delay=0;$('select').innerHTML='<option value="">請幫我推薦工具</option>';all('.list a').forEach((a,k)=>{a.hidden=!!i&&products[k][0]!==i;if(!a.hidden){a.style.setProperty('--lag',Math.min(delay++*.035,.18)+'s');$('select').add(new Option(products[k][1]))}})}
all('.filters button').forEach((b,i)=>b.onclick=()=>filter(i));filter(0);
$('#inquiry').onclick=()=>{
  const name=$('.catalog select').value;
  inquire(systemPages[name]?'systems':'tools',name?[name]:[]);
};
