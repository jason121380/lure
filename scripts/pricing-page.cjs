// Pre-render plans and structured data so prices are visible even without JavaScript.
const line = 'https://lin.ee/DGhde7E';
const base = 'https://www.lure.com.tw/pricing/';
const brand = key => key.startsWith('meimate-') ? 'meimate' : key;
const page = key => key === 'meimate-store' ? 'beautyos' : key;
const logo = key => `<img src="../assets/${brand(key)}.svg" alt="${brand(key)}">`;
const roles = {
  designer: ['我是設計師', '設計師推薦', '擁有自己的 AI 工作團隊。'],
  store: ['我是店家管理者', '店長推薦', '從門市營運到顧客口碑，一次管理。'],
  ads: ['我要管理廣告', '廣告主推薦', '讓 AI 協助你掌握廣告成效。'],
  enterprise: ['我是連鎖企業'],
  agency: ['我是代理商']
};
const agencyMessage = '您好，我想了解代理商方案，請真人客服與我聯繫。';
function agencyCta(source,style='primary') {
  return `<a class="pill ${style}" href="${line}" data-consult data-product="agency" data-plan="agency" data-plan-label="代理商方案" data-message="${agencyMessage}" data-source="${source}" target="_blank" rel="noopener noreferrer">洽詢真人客服</a>`;
}
function cta(product,plan,label,text,source='pricing',style='outline',trial=false) {
  return `<a class="pill ${style}" href="${line}" data-${trial?'trial':'consult'} data-product="${product}" data-plan="${plan}" data-plan-label="${label}" data-source="${source}" target="_blank" rel="noopener noreferrer">${text}</a>`;
}
const caps = (p,t) => t.limit == null ? '不限' : t.limit + ' ' + p.counter + (t.minimum ? '以上' : '') + (t.provisional ? '（暫定）' : '');
const full = (p,t) => `${t.name} · ${p.unit} ${caps(p,t)}`;
const monthly = (P,t) => P.money(t.monthly) + (t.minimum && t.monthly != null ? ' 起' : '');
const daily = (P,t) => t.monthly == null ? '' : `每天約 ${P.daily(t.monthly).toLocaleString('zh-TW')} 元${t.minimum?'起':''}`;
function benefits(P) {
  const solo = key => caps(P.products[key],P.products[key].plans[0]);
  return {
    designer: [`AI 私訊客服，${solo('lurechat')} Facebook 粉專`,`LINE 顧客管理，${P.products.lurebot.plans[0].provisional ? '暫定 ' : ''}${P.products.lurebot.plans[0].limit} 個群組`, '個人預約與顧客管理', '顧客免費線上預約'],
    store: ['門市預約、開單與收銀','薪資計算與抽成管理','門市營運報表',`Google 評論管理，${solo('lurebiz')}商家`],
    ads: [`管理 ${solo('luredash')}廣告帳戶`,'廣告成效與成本分析','異常追蹤','AI 廣告優化建議']
  };
}
function planCard(P,role) {
  const b=P.bundles[role], [,badge,reason]=roles[role];
  const labels = key => P.products[key] ? key+' Solo' : key==='meimate-b' ? P.meimate.mobile.name : P.meimate.store.name;
  return `<article id="${b.id}" class="offer-card" data-for="${role}" aria-labelledby="${b.id}-name">
          <div class="offer-heading"><span class="pick-label">${badge}</span><span>${b.title}</span></div>
          <h2 id="${b.id}-name">${b.name}</h2>
          <p class="offer-rate"><strong data-monthly="${b.monthly}">${P.money(b.monthly)}</strong>／月</p>
          <p class="offer-saving">${b.savings ? `單訂 ${P.money(b.original)} <b>每月省 ${P.money(b.savings)}</b>` : '與 luredash Solo 同價'}</p>
          <p class="offer-reason">${daily(P,b)}，${reason}</p>
          <div class="offer-logos">${b.products.map(key=>`<a href="../${page(key)}/" aria-label="了解 ${labels(key)}">${logo(key)}<small>${labels(key).split(' ')[1]}</small></a>`).join('')}</div>
          <ul>${benefits(P)[role].map(item=>`<li>${item}</li>`).join('')}</ul>
          <p class="offer-scope">${{designer:'每位設計師計費，含 meimate 手機端',store:'每間門市計費，設計師手機端另計',ads:'廣告預算另計，Solo 功能有限制'}[role]}</p>
          ${cta('bundle',b.id,b.name,role==='designer'?'申請試用':'洽詢方案','recommended-plans',role==='designer'?'primary':'outline',role==='designer')}
        </article>`;
}
function matrix(P) {
  const rows = [['AI 私訊客服','designer'],['LINE 顧客管理','designer'],['個人預約','designer'],['店務管理','store'],['薪資計算','store'],['Google 評論','store'],['廣告分析','ads'],['AI 廣告建議','ads']];
  return `<details class="compare-offers">
        <summary>比較 3 個方案的完整功能</summary>
        <p class="scroll-help">左右滑動比較各方案 <span aria-hidden="true">↔</span></p>
        <div class="price-scroll" tabindex="0" role="region" aria-label="主推方案功能比較">
          <table>
            <thead><tr><th scope="col">功能</th>${Object.values(P.bundles).map(b=>`<th scope="col">${b.name}</th>`).join('')}</tr></thead>
            <tbody>${rows.map(([feature,key])=>`<tr><th scope="row">${feature}</th>${Object.keys(P.bundles).map(id=>id===key?'<td><span aria-label="包含" role="img">✓</span></td>':'<td><span aria-label="未包含" role="img">—</span></td>').join('')}</tr>`).join('\n              ')}</tbody>
          </table>
        </div>
      </details>`;
}
function recommendations(P) {
  const ref = (key,monthly) => `<a href="#${key}">${P.products[key]?.name || P.meimate.mobile.name} ${P.money(monthly)} 起</a>`;
  const solo = key => ref(key,P.products[key].plans[0].monthly);
  const tips = {
    designer:`只想先用一款？${solo('lurechat')}、${solo('lurebot')} 或 ${ref('meimate-plans',P.meimate.mobile.monthly)}`,
    store:`先管理評論？${solo('lurebiz')}。只需要店務？<a href="#meimate-plans">meimate 店家端 ${P.money(P.meimate.store.monthly)}</a>`,
    ads:`管理多個廣告帳戶？<a href="#luredash">比較 luredash 各級月費與團隊人數</a>`,
    enterprise:`lurebiz 多店管理由專人報價，luredash 不限帳戶每月 ${monthly(P,P.products.luredash.plans.at(-1))}。${cta('enterprise','enterprise','企業客製方案','洽詢企業導入','pricing-role','primary')}`,
    agency:`想代理 lure.ai 的產品，提供給你的客戶？${agencyCta('pricing-role')}`
  };
  return `<section id="hero" aria-labelledby="hero-title">
      <h1 id="hero-title"><span>美業 AI <mark class="key">方案與月費</mark></span></h1>
      <p>比較 AI 私訊客服、LINE 群組管理、商家評論與廣告分析的月費，也能單獨選購 meimate 預約系統。</p>
    </section>

    <section id="recommendations" aria-label="依照身分選擇方案">
      <nav class="role-options" aria-label="依照身分選擇">
        ${Object.entries(roles).map(([role,[name]])=>`<a href="?role=${role}#recommendations" data-role-option="${role}" data-product="${P.bundles[role]?'bundle':role}" data-plan="${P.bundles[role]?.id || role}" data-source="pricing-role">${name}</a>`).join('\n        ')}
      </nav>
      <div class="role-guidance" aria-live="polite" aria-atomic="true">
        ${Object.entries(tips).map(([role,tip])=>`<p data-guide="${role}" hidden><strong>${P.bundles[role]?.name || {enterprise:'企業客製方案',agency:'代理商方案'}[role]}</strong>${tip}</p>`).join('\n        ')}
      </div>
      <div class="offer-grid">
        ${Object.keys(P.bundles).map(key=>planCard(P,key)).join('\n        ')}
        <article id="agency-plan" class="offer-card agency-card" data-for="agency" aria-labelledby="agency-plan-name">
          <div class="offer-heading"><span class="pick-label">我是代理商</span><span>合作方案</span></div>
          <h2 id="agency-plan-name">代理商方案</h2>
          <p class="offer-reason">想代理 lure.ai 的 AI 工具與系統，提供給你的客戶？價格與合作條件，由真人客服說明。</p>
          ${agencyCta('agency-card','outline')}
        </article>
      </div>
      <p class="price-note offer-terms">以上為月費，每日費用按 30 天換算。僅開放試用申請與諮詢，既有客戶沿用原訂閱條件。</p>
      ${matrix(P)}
      <nav class="pricing-nav" aria-label="更多方案">
        <a href="#products">單一產品</a><a href="#meimate-plans">meimate</a><a href="#enterprise">企業方案</a><a href="#agency">代理商方案</a><a href="#services">專人服務</a>
      </nav>
    </section>`;
}
const feature = {
  lurechat:'忙著服務客人時，先讓 AI 整理私訊，依價目表和你的語氣擬好回覆。',
  lurebot:'在現有 LINE 私人群組整理顧客提問和待辦，顧客不用另加官方帳號。',
  lurebiz:'集中追蹤各店 Google 評論與負評，讓店長和總部掌握服務品質。',
  luredash:'比較廣告成本，追蹤異常，參考 AI 建議調整投放。廣告預算另計。'
};
function comparison(P,p) {
  const dash=p.name==='luredash';
  const note = {
    lurebot:'開通前請確認可用群組和自動回覆範圍。',
    luredash:'Solo 限個人使用，團隊功能、AI 分析額度與自動報告受限。Enterprise 不限廣告帳戶數，依導入需求報價。',
    lurechat:'依 Facebook 粉專數計費，個人設計師可從 Solo 開始。',
    lurebiz:'依 Google 商家數計費。連鎖總部可洽詢多店管理與導入。'
  };
  return `<section id="${p.name}" class="rate-panel" data-product="${p.name}" aria-labelledby="${p.name}-title">
        <div class="rate-heading">
          <div><h3 id="${p.name}-title">${logo(p.name)} ${p.title}</h3>
          <p>適合${p.audience}。 ${feature[p.name]}</p></div>
          <a class="price-link" href="../${p.name}/">了解產品 →</a>
        </div>
        <table class="rate-table">
          <thead><tr><th scope="col">方案</th><th scope="col">${p.unit}數</th>${dash?'<th class="team-quota" scope="col">團隊成員</th><th class="team-quota" scope="col">LINE 推播群組</th>':''}<th scope="col">每月費用</th><th scope="col">諮詢</th></tr></thead>
          <tbody>
            ${p.plans.map(t=>{
              const seats=t.id==='solo'?'個人使用':t.members==null?'不限':t.members+' 人';
              const groups=t.id==='solo'?'依開通設定':t.groups==null?'不限':t.groups+' 個';
              return `<tr data-plan="${t.id}">
              <th scope="row">${t.name}</th>
              <td><span class="rate-unit">${p.unit} </span>${caps(p,t)}${dash?`<small class="team-mobile">${seats} · 推播${groups}</small>`:''}</td>
              ${dash?`<td class="team-quota">${seats}</td><td class="team-quota">${groups}</td>`:''}
              <td><strong${t.monthly==null?'':` data-monthly="${t.monthly}"`}>${monthly(P,t)}</strong>${t.monthly==null?'':`<small>${daily(P,t)}</small>`}</td>
              <td>${cta(p.name,t.id,p.name+' '+t.name,'洽詢','single-prices')}</td>
            </tr>`
            }).join('\n            ')}
          </tbody>
        </table>
        <p class="price-note">${note[p.name]}</p>
      </section>`;
}
function single(P) {
  const products=Object.values(P.products);
  return `<section id="products" aria-labelledby="products-title">
      <div class="price-heading"><h2 id="products-title">單一產品訂閱</h2><a class="price-link" href="#other-tools">其他工具 →</a></div>
      <p>選擇產品，比較 Solo 到 Enterprise 的使用範圍與月費。<a class="price-link" href="../ai/">先看 4 款 AI 工具的操作示範</a></p>
      <nav class="rate-options" aria-label="比較單一產品">
        ${products.map(p=>`<a href="#${p.name}" data-rate="${p.name}">${logo(p.name)}<span>${P.money(p.plans[0].monthly)} 起</span></a>`).join('\n        ')}
      </nav>
      ${products.map(p=>comparison(P,p)).join('\n      ')}
      <div id="product-terms" class="price-note">開通前，顧問會說明試用期限、使用人數、AI 額度、超額費用、綁約與導入費。<a class="price-link" href="#cancel">取消訂閱方式</a></div>
      <p id="biz-trial" class="price-note">lurebiz 試用預設為 14 天，每月可擬稿 30 次、分析負評 5 次。實際試用額度依開通設定，付費方案另計。</p>
    </section>`;
}
function meimatePlans(P) {
  function card(type,id,input,label,description,links) {
    const rate=P.meimate[type];
    return `<article data-product="${id}" aria-labelledby="${type}-rate">
          <h3 id="${type}-rate">${rate.name}</h3>
          <p>${description}</p>
          <p class="quote"><strong data-monthly="${rate.monthly}">${P.money(rate.monthly)}</strong> ${rate.unit}／月 · ${daily(P,rate)}</p>
          <div class="rate-calc" hidden>
            <label for="${input}-qty">${label}</label>
            <input id="${input}-qty" type="number" min="1" step="1" inputmode="numeric" value="${type==='mobile'?3:1}">
            <output for="${input}-qty"></output>
          </div>
          ${cta(id,'meimate-'+type,rate.name,'洽詢'+rate.name.split(' ')[1],'pricing','primary')}
          <div class="rate-detail">${links}</div>
        </article>`;
  }
  return `<section id="meimate-plans" class="ruled" aria-labelledby="meimate-title">
      <div class="price-heading"><h2 id="meimate-title">meimate 店務及預約系統</h2></div>
      <p>店家端與手機端分開計費。顧客端搭配設計師端免費使用。<a class="price-link" href="../systems/">比較 3 種使用方式</a></p>
      <div class="price-cards meimate-rates">
        ${card('mobile','meimate-b','designer','設計師人數','設計師管理個人預約、顧客資料與服務紀錄，顧客可免費選擇時段。','<a class="price-link" href="../meimate-b/">看設計師端</a><a class="price-link" href="../meimate-c/">看顧客端</a>')}
        ${card('store','meimate-store','store','門市數','店長管理全店預約、打帳單、結帳與薪資抽成，查看各式營運報表。','<a class="price-link" href="../beautyos/">看店家端</a>')}
      </div>
    </section>`;
}

function enterprise(P) {
  const dash=P.products.luredash.plans.at(-1);
  return `<section id="enterprise" class="enterprise" aria-labelledby="enterprise-title">
      <div><h2 id="enterprise-title">企業客製方案</h2>
        <p>大量帳號、多店管理或跨品牌協作，顧問會依門市數、帳號數與客製需求，協助規劃權限和導入流程。</p>
        <p>luredash Enterprise 不限廣告帳戶，每月 ${monthly(P,dash)}。其餘產品由專人報價。</p></div>
      ${cta('enterprise','enterprise','企業客製方案','洽詢企業導入','enterprise','primary')}
    </section>

    <section id="agency" class="enterprise" aria-labelledby="agency-title">
      <div><h2 id="agency-title">代理商方案</h2>
        <p>想代理 lure.ai 的 AI 工具與系統，提供給你的客戶？由真人客服說明合作方式與條件。</p></div>
      ${agencyCta('agency')}
    </section>`;
}
function faq(P) {
  const {designer,store,ads}=P.bundles;
  const questions=[
    ['單訂或選整合方案，每月差多少？', [designer,store].map(b=>`${b.name} 單訂合計 ${P.money(b.original)}，方案月費 ${P.money(b.monthly)}，每月省 ${P.money(b.savings)}。`).join('')+`Marketing Solo 與 luredash Solo 同價，每月 ${P.money(ads.monthly)}。`],
    ['顧客也要付費嗎？Store Pro 包含設計師手機端嗎？',`搭配 meimate 設計師端，顧客端免費使用。手機端每位設計師每月 ${P.money(P.meimate.mobile.monthly)}，店家端每間門市每月 ${P.money(P.meimate.store.monthly)}。Store Pro 的設計師手機端另計。`],
    ['怎麼選擇單一產品的方案？',`設計師可按 Facebook 粉專數選 lurechat，按 LINE 群組數選 lurebot。店長與總部按 Google 商家數選 lurebiz。廣告主、設計師、店長或行銷公司則按廣告帳戶數選 luredash。<a class="price-link" href="#products">比較單一產品</a>`],
    ['訂閱 luredash 包含廣告費嗎？',`廣告平台扣款與代操費另計。Solo 適合個人管理 ${caps(P.products.luredash,P.products.luredash.plans[0])}廣告帳戶，團隊功能、AI 分析額度與自動報告受限。需要專人投放，請<a class="price-link" href="#services">洽詢數位行銷服務</a>。`],
    ['試用會扣款嗎？既有客戶會自動改價嗎？','本頁只提供試用申請和諮詢，不收取信用卡資料，也不會自動扣款。顧問會先確認試用與報價。既有客戶沿用原訂閱條件。'],
    ['門市變多，可以升級嗎？','請告訴顧問目前使用的產品、方案和預計新增的帳號或門市數。確認額度、價差和生效日後，再決定是否升級。'],
    ['想取消或不再續訂，該怎麼辦？',`請向原服務窗口或 <a class="price-link" href="${line}" data-product="subscription" data-plan="cancel" data-consult data-message="您好，我想洽詢取消訂閱，請協助確認通知期限、最後使用日與後續款項。" target="_blank" rel="noopener noreferrer">LINE 顧問</a>提供產品名稱與方案，確認通知期限、最後使用日和後續款項。取消及退款條件依原合約辦理。`,'cancel']
  ];
  return {
    markup:`<section id="faq" class="ruled" aria-labelledby="faq-title">
      <h2 id="faq-title">計費常見問題</h2>
      <div class="answers">
        ${questions.map(([q,a,id],i)=>`<details${i===0?' open':''}${id?' id="'+id+'"':''}>
          <summary>${q}</summary>
          <p>${a}</p>
        </details>`).join('\n        ')}
      </div>
    </section>`,
    data:questions.map(([name,a])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text:a.replace(/<[^>]+>/g,'')}}))
  };
}

function updateSchema(graph, P, description, questions) {
  const node = type => graph.find(x=>x['@type']===type);
  node('CollectionPage').description=description;
  node('FAQPage').mainEntity=questions;
  const list=node('ItemList');
  const offer = (name,url,t,summary) => {
    const result={'@type':'Offer',name,url,description:summary};
    // Keep the exact price field for fixed monthly rates.
    if (t.monthly!=null && !t.minimum) Object.assign(result,{price:t.monthly,priceCurrency:'TWD'});
    if (t.monthly!=null) result.priceSpecification = {
      '@type':'UnitPriceSpecification',priceCurrency:'TWD',unitCode:'MON',
      [t.minimum?'minPrice':'price']:t.monthly
    };
    return result;
  };
  const items=[
    ...Object.entries(P.bundles).map(([role,b])=>offer(b.name,base+'?role='+role+'#recommendations',b,
      b.title+'。'+benefits(P)[role].join('、')+'。'+(role==='store'?'設計師手機端另計。':''))),
    ...Object.values(P.products).flatMap(p=>p.plans.map(t=>offer(p.name+' '+t.name,base+'#'+p.name,t,
      p.title+'。'+full(p,t)+'，'+monthly(P,t)+'。'))),
    ...Object.values(P.meimate).map(t=>offer(t.name,base+'#meimate-plans',t,t.unit+(t.monthly?'每月 '+P.money(t.monthly):'，免費'))),
    ...Object.entries(P.tools).map(([name,monthly])=>offer(name,base+'#'+name,{monthly,minimum:true},'其他工具月費'))
  ];
  list.name='AI 產品、meimate 與推薦方案';
  list.numberOfItems=items.length;
  list.itemListElement=items.map((item,i)=>({'@type':'ListItem',position:i+1,item}));
}

module.exports = function pricingPage(html,P) {
  const description=`比較美業 AI 工具和 meimate 預約系統的單訂與組合月費。lurechat 每月 ${P.money(P.products.lurechat.plans[0].monthly)} 起，Designer Pro ${P.money(P.bundles.designer.monthly)}，Store Pro ${P.money(P.bundles.store.monthly)}。開放試用申請與諮詢。`;
  const questions=faq(P);
  const main=html.indexOf('<section id="hero"');
  const other=html.indexOf('<section id="other-tools"');
  let preserved=html.slice(other,html.indexOf('<section id="faq"')).trim();
  if(main<0 || other<0 || !preserved.includes('id="social"'))throw Error('Missing pricing content');
  preserved=preserved.replace(/<section id="enterprise"[\s\S]*?<\/section>\s*/,'').replace(/<section id="agency"[\s\S]*?<\/section>\s*/,'')
    .replace('<section id="services"',enterprise(P)+'\n\n    <section id="services"')
    .replace('id="services-title">專人服務','id="services-title">真人數位行銷服務');
  html=html.slice(0,main)+[recommendations(P),single(P),meimatePlans(P),preserved,questions.markup].join('\n\n    ')+'\n  '+html.slice(html.indexOf('</main>'));
  return html.replace(/^[ \t]+$/gm,'')
    .replace(/(<meta (?:name|property)="(?:og:|twitter:)?description" content=")[^"]*/g,(_,head)=>head+description)
    .replace(/(<script type="application\/ld\+json">)([\s\S]*?)<\/script>/,(_,tag,json)=>{
      const schema=JSON.parse(json);
      updateSchema(schema['@graph'],P,description,questions.data);
      return tag+'\n'+JSON.stringify(schema,null,2)+'\n</script>';
    });
};
