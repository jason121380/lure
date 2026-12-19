// node scripts/tools.cjs [--check] • Rebuild the public calculators from their field definitions and guides.
const fs = require('node:fs');
const path = require('node:path');
const {calculators} = require('../assets/tools.js');
const root = path.join(__dirname, '..');
const site = 'https://www.lure.com.tw';
const url = slug => site + '/tools/' + (slug ? slug + '/' : '');
const directory = {
  slug:'', name:'免費美業經營工具', key:'經營工具',
  title:'免費美業工具｜薪資抽成、開店成本與廣告試算｜lure.ai',
  description:'美髮沙龍與美容工作室的 8 款免費工具。從開店資金、薪資抽成、預約損失到廣告預算，輸入數字即可試算，也能擬好 Google 商家評論回覆。'
};
const tools = [
  {
    slug:'commission-calculator', name:'美髮薪資抽成計算機', key:'薪資抽成',
    title:'美髮薪資抽成計算機｜指定客與非指定客分開算｜lure.ai',
    description:'美髮設計師或店長可分開填寫指定客、非指定客的計抽業績和抽成比例，試算兩筆佣金與合計。附材料費處理及底薪加抽成範例。',
    icon:'M4 7h11M4 17h6M19 7h1M14 17h6M15 4v6M10 14v6',
    teaser:'指定客和非指定客用不同抽成比例，這個月能領多少佣金？',
    hint:'依店內約定填入扣除折讓等項目後的計抽業績，同一筆只歸一類。',
    fields:[
      ['chosen','指定客計抽業績','元',80000], ['first','指定抽成','%',40],
      ['other','非指定客計抽業績','元',40000], ['second','非指定抽成','%',35]
    ],
    metrics:['本月佣金合計','指定客佣金','非指定客佣金'],
    formula:'兩類計抽業績各乘抽成比例，再把兩筆佣金相加。',
    example:'指定客業績 8 萬元，抽四成得 32,000 元。非指定客業績 4 萬元，抽三成五得 14,000 元。兩筆合計 46,000 元。若另有 5,000 元固定底薪，底薪加佣金為 51,000 元。',
    advice:'材料費在抽成前或抽成後扣，會差多少？以 1 萬元業績、四成抽成及 1,000 元材料費為例，先扣再抽可得 3,600 元，先抽再扣則是 3,000 元。請先確認雙方約定的計算順序。',
    limit:'這裡試算單一比例的佣金。若採累進級距，請拆開各段業績分次計算。保底、加班費、勞健保及稅額須另行核對。',
    question:'每位設計師的抽成規則都不一樣？',
    next:['beautyos','了解 meimate 店家端的薪資級距與抽成設定'], sibling:'break-even',
    message:'想了解如何用 meimate 管理設計師的抽成與薪資。'
  },
  {
    slug:'salon-cost', name:'美髮開店成本計算機', key:'開店成本',
    title:'美髮開店成本計算機｜裝潢、押金與週轉金｜lure.ai',
    description:'開美髮店要準備多少錢？分開估算押金、裝潢、設備、首批耗材與每月支出，算出開業前要準備的現金，並比較不同週轉月數。',
    icon:'M3 10h18L19 4H5zM5 10v10h14V10M9 20v-6h6v6',
    teaser:'簽約、裝潢到第一位客人上門，帳上要準備多少現金？',
    hint:'用已取得的報價替換範例。每月支出從開業第一個月算起。',
    fields:[
      ['deposit','可退還的押金','元',60000], ['build','裝潢及水電工程','元',360000],
      ['equipment','設備與家具','元',160000], ['stock','首批耗材及其他開辦費','元',40000],
      ['cost','每月現金支出','元',95000], ['months','預留週轉期','個月',3,0,120]
    ],
    metrics:['開業所需現金','一次備妥（含押金）','週轉金'],
    formula:'押金、裝潢、設備和開辦費合計，再加上每月現金支出乘以預留月數。',
    example:'押金 6 萬元、裝潢 36 萬元、設備 16 萬元、其他費用 4 萬元，開店前先備 62 萬元。每月支出 9.5 萬元，預留 3 個月共需 90.5 萬元。延長到 6 個月就要 119 萬元。',
    advice:'簽約前請房東和工班一起確認洗髮台的給排水、熱水與用電。把追加工程和驗收尾款列入付款時程，檢查付完尾款後，手上的錢能否撐到第一批客人回訪。',
    limit:'假設週轉期內沒有營收補貼。可退押金也會占用現金。分期設備請把頭款放在設備欄，月付款併入每月支出，避免重複計算。',
    question:'開店前，先安排第一筆預約',
    next:['systems','比較 meimate 的個人與門市管理功能'], sibling:'break-even',
    message:'想找適合新開幕門市的預約與店務系統。'
  },
  {
    slug:'break-even', name:'美業損益平衡計算機', key:'損益平衡',
    title:'美業損益平衡計算機｜沙龍每月要接幾位客人？｜lure.ai',
    description:'把房租、人事等固定成本和每次服務的耗材、抽成分開，依客單價試算每月損益兩平人次、所需營收與每日接客目標。',
    icon:'M3 4v16h18M5 16l14-9M5 8l14 7M13 11v9',
    teaser:'扣掉材料與抽成，每天要接幾位客人才夠付房租和底薪？',
    hint:'用同一間店同一月份的資料。固定薪資和按次抽成請分開填。',
    fields:[
      ['fixed','每月固定成本','元',120000], ['ticket','平均客單價','元',1800,1],
      ['unit','每人次變動成本','元',800], ['days','每月營業天數','天',24,1,31]
    ],
    metrics:['每月最低服務人次','達標人次對應營收','每天平均需服務'],
    formula:'每月固定成本除以每人次貢獻（客單價減變動成本），無條件進位到整人次。',
    example:'客單價 1,800 元，耗材與抽成合計 800 元，每位客人可分攤 1,000 元固定成本。每月固定成本 12 萬元，需要服務 120 人次、營收 21.6 萬元。營業 24 天，平均一天要接 5 人次。',
    advice:'把每日目標乘以平均服務工時，對照班表的可接客時間。如果一位設計師每天排得下 4 位，目標卻是 5 位，先調整服務組合或成本，再評估是否加開時段。',
    limit:'各項服務的耗材與抽成差異大時，請用整月總營收和總變動成本分別除以總服務人次，避免把冷門高價項目算得太重。',
    question:'想知道哪些服務撐起每月營收？',
    next:['beautyos','查看 meimate 的門市營運報表'], sibling:'salon-cost',
    message:'想了解如何用 meimate 追蹤門市業績與服務人次。'
  },
  {
    slug:'no-show-cost', name:'預約放鳥損失計算機', key:'預約放鳥',
    title:'預約放鳥損失計算機｜美容美髮空檔成本試算｜lure.ai',
    description:'扣除候補成功的時段，依客單價和省下的變動成本，試算未到店造成的營收缺口與少賺的金額。附候補名單與預約提醒建議。',
    icon:'M4 6h16v15H4zM8 3v6M16 3v6M4 11h16M10 14l4 4M14 14l-4 4',
    teaser:'扣除已安排候補的時段，客人沒來讓門市少了多少收入？',
    hint:'以相同長度、價位相近的預約為一組。候補成功只算實際到店的時段。',
    fields:[
      ['missed','未到店或臨時取消','次',8], ['filled','其中候補成功','次',3],
      ['ticket','平均客單價','元',1600,1], ['saved','每次省下的耗材與抽成','元',600]
    ],
    metrics:['未補上時段的貢獻缺口','實際空檔','少收的營業額'],
    formula:'空檔數等於未到店或臨時取消次數減掉成功候補次數。每個空檔少了客單價，也省下部分變動成本。',
    example:'這個月有 8 位客人臨時取消，3 個時段由候補補上。其餘 5 個空檔原可帶來 8,000 元營收，扣除省下的 3,000 元耗材與抽成，少了 5,000 元可用來支付固定開銷。',
    advice:'先在預約前一天提醒，附上改期方式。整理同意候補的客人可接受的日期、時段和服務，空出 90 分鐘時，只聯絡能在這段時間完成服務的人。',
    limit:'若有保留訂金，可從缺口扣掉實際留存的金額。已調好的染劑或照付的底薪不能列為省下的支出。若服務改期，這裡只衡量原時段的影響。',
    question:'如何掌握下一個可預約的時段？',
    next:['meimate-b','查看 meimate 手機端的預約與行程管理'], sibling:'break-even',
    message:'想了解如何用 meimate 安排顧客預約與管理空檔。'
  },
  {
    slug:'roas-calculator', name:'廣告 ROAS 計算機', key:'ROAS',
    title:'廣告 ROAS 計算機｜廣告投報率與回本門檻｜lure.ai',
    description:'用廣告費、廣告帶來的營收及服務變動成本，計算 ROAS、廣告回本門檻與扣除廣告費後的貢獻，判斷這批新客能否分攤門市開銷。',
    icon:'M3 19h18M6 16v-4M12 16V9M18 16V5M4 9l7-6h-4',
    teaser:'廣告每花一元，帶回多少營收？扣掉材料和抽成後夠回本嗎？',
    hint:'填入同一批廣告帶來的實收營收，扣掉退款，排除自然來客的消費。',
    fields:[
      ['spend','廣告費','元',15000,1], ['sales','廣告帶來的營收','元',60000],
      ['variable','變動成本占營收','%',60]
    ],
    metrics:['廣告 ROAS','廣告回本所需 ROAS','扣除變動成本與廣告費後'],
    formula:'ROAS 等於廣告營收除以廣告費。回本門檻等於 1 除以扣掉變動成本後的營收占比。',
    example:'廣告花 15,000 元，帶來 60,000 元營收，ROAS 為 4 倍（400%）。若材料與抽成占六成，剩下四成可支付廣告費，回本要 2.5 倍。本例扣掉這些成本和廣告費後還有 9,000 元。',
    advice:'平台可能各自認列同一筆訂單。用預約編號核對實際到店的消費，並統一歸因期間。若想計入回購，另做一份追蹤同一批新客 90 天的試算。',
    limit:'超過門檻代表已抵付本次廣告費，仍須支付房租、固定人事和代操等費用。若有固定代操費，請另從貢獻中扣除。',
    question:'想知道哪一組廣告值得繼續投？',
    next:['luredash','了解 luredash 如何分析 Meta 廣告成效'], sibling:'ad-budget',
    message:'想了解如何用 luredash 分析 Meta 廣告與 ROAS。'
  },
  {
    slug:'ad-budget', name:'美業廣告預算計算機', key:'廣告預算',
    title:'美業廣告預算計算機｜從到店目標推算投放費用｜lure.ai',
    description:'預計多接幾位新客？用每次詢問成本、詢問轉預約率與到店率，倒推需要的預約、有效詢問和廣告預算。附沙龍投放情境。',
    icon:'M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5M12 12L21 3M17 3h4v4',
    teaser:'想增加 20 位到店新客，先算需要幾筆詢問和多少廣告費。',
    hint:'請用過去同一活動的比例。詢問只計不重複、有意了解服務的新客。',
    fields:[
      ['goal','目標到店新客','人',20,1,10000], ['lead','每次有效詢問成本','元',80,1,100000],
      ['conversion','詢問後預約率','%',25,1], ['attendance','預約後到店率','%',80,1]
    ],
    metrics:['估計廣告預算','需取得有效詢問','需取得預約'],
    formula:'目標到店人數除以到店率，得出預約需求。再除以預約率，得到所需詢問量。兩步都進位到整人，最後乘以詢問成本。',
    example:'目標多 20 位到店新客。若 8 成預約者到店，就需 25 人預約。每 4 人詢問有 1 人預約，需要 100 人詢問。一次詢問花 80 元，先抓 8,000 元廣告費。',
    advice:'把這筆預算除以目標新客數，對照每次服務扣掉材料和抽成後的金額。若新客成本已超出首購能負擔的金額，就先從回覆速度或預約提醒著手。',
    limit:'比例限 1% 到 100%。沒有歷史數據時，可用幾組假設看預算區間，再用小額測試更新數值。試算僅含媒體費，結果無法保證來客數。',
    question:'準備把預算分配到不同平台？',
    next:['services/ads','了解美業廣告代操與投放規劃'], sibling:'roas-calculator',
    message:'想討論門市的到店目標與廣告投放預算。'
  },
  {
    slug:'ai-roi', name:'AI 客服成本效益試算', key:'AI 客服',
    title:'AI 客服成本效益試算｜每月節省工時與導入回報｜lure.ai',
    description:'比較導入 AI 客服前後，每月處理私訊所需工時。用人工覆核時間、每小時成本與工具費用，估算節省工時的價值和每月淨效益。',
    icon:'M3 4h18v13H9l-6 4zM8 9h8M8 13h5',
    teaser:'把人工覆核和接手的時間也算進去，AI 每月能省幾小時？',
    hint:'只算同一批對話。導入後仍需人工回覆的時間請平均分攤至每筆。',
    fields:[
      ['count','每月對話量','筆',500], ['hour','每小時人力成本','元',240],
      ['before','導入前每筆耗時','分鐘',3], ['after','導入後每筆耗時','分鐘',1.5],
      ['cost','每月工具及維護費','元',2000]
    ],
    metrics:['每月估計淨效益','每月節省工時','節省工時的價值'],
    formula:'每月對話量乘以每筆節省的分鐘數，除以 60 換成小時。再乘上每小時人力成本，扣掉每月工具及維護費。',
    example:'假設每月處理 500 筆對話，每筆由 3 分鐘縮短到 1.5 分鐘，可省 12.5 小時。每小時以 240 元估算，時間價值為 3,000 元。若每月總費用為 2,000 元，淨效益約 1,000 元。',
    advice:'找一週的問價、改期與客訴各幾筆，記錄從看訊息、查資料到送出回覆的實際工時。若特例常需重寫，先把常見價格與預約規則整理清楚再測。',
    limit:'表內金額都是假設值，請填入實際報價。節省工時只有在減少加班或把時間投入其他服務時，才可能轉成現金效益。負值表示目前投入較大。',
    question:'想先試試真實的問價情境？',
    next:['lurechat','試看 lurechat 如何協助回覆顧客私訊'], sibling:'review-reply',
    message:'想了解 lurechat 如何協助門市回覆私訊。'
  },
  {
    slug:'review-reply', name:'Google 評論回覆產生器', key:'評論回覆',
    title:'Google 評論回覆產生器｜美業負評與好評範例｜lure.ai',
    description:'依等候、收費、服務落差或好評選擇情境和語氣，組合可編輯的 Google 商家評論回覆範本。免登入，確認內容後可複製草稿。',
    icon:'M12 3l3 6 6 1-4.5 4.5 1 6L12 18l-5.5 2.5 1-6L3 10l6-1z',
    teaser:'遇到超時、費用落差或顧客稱讚，擬好一段可修改的公開回覆。',
    hint:'用固定範本組合草稿。請勿輸入姓名、電話或訂單編號，這裡不會自動發布。',
    formula:'先回應對方提到的細節，再說明門市能做的事。需要確認消費紀錄時，請顧客改用私訊聯絡。',
    example:'若顧客提到預約後仍等很久，可寫「謝謝您告訴我們當天等候的情況。讓您多花時間等候，很抱歉。方便的話，請私訊門市提供到店日期，讓我們核對當天排程。」',
    advice:'接手的店長可先對照當日班表、前一位客人的結束時間與現場通知紀錄。確認原因後再私下說明具體做法。若已改為事前通知延誤，可以在公開回覆補上這項改變。',
    limit:'發布前請核對承諾、聯絡方式和語氣。不要在公開回覆引用消費明細、健康狀況或監視器內容，也不要以補償交換刪除評論。',
    question:'還有哪些門市的負評沒回覆？',
    next:['lurebiz','查看 lurebiz 的多店 Google 商家評論管理'], sibling:'ai-roi',
    message:'想了解如何用 lurebiz 管理不同門市的 Google 評論。'
  }
];

// Reuse the publisher identity already checked against the rest of the site.
const audit = fs.readFileSync(path.join(root,'audit/index.html'),'utf8');
const shared = JSON.parse(audit.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph']
  .filter(n => ['Organization','WebSite'].includes(n['@type']));
function trail(tool) {
  const entries = [['首頁', site + '/'], [directory.name, url('')]];
  if (tool.slug) entries.push([tool.name, url(tool.slug)]);
  return entries.map(([name,item],i) => ({'@type':'ListItem',position:i+1,name,item}));
}
function metadata(tool, image) {
  const address = url(tool.slug);
  const id = part => ({'@id':address + '#' + part});
  const publisher = {'@id':site + '/#organization'};
  const common = {name:tool.name, url:address, description:tool.description, image, inLanguage:'zh-Hant', publisher};
  const app = {
    '@type':'WebApplication', ...id('app'), ...common, applicationCategory:'BusinessApplication',
    operatingSystem:'Web', isAccessibleForFree:true, offers:{'@type':'Offer',price:'0',priceCurrency:'TWD'}
  };
  const list = {'@type':'ItemList', ...id('list'), itemListElement:tools.map(({slug,name},i) =>
    ({'@type':'ListItem',position:i+1,name,url:url(slug)}))};
  return JSON.stringify({'@context':'https://schema.org','@graph':[
    ...shared,
    {'@type':tool.slug ? 'WebPage' : 'CollectionPage', ...id('webpage'), ...common,
      isPartOf:{'@id':site + '/#website'},mainEntity:id(tool.slug ? 'app' : 'list'),breadcrumb:id('breadcrumbs')},
    tool.slug ? app : list,
    {'@type':'BreadcrumbList', ...id('breadcrumbs'),itemListElement:trail(tool)}
  ]},null,2);
}
function field([id, label, unit, value, min=0, max]) {
  const decimal = unit === '%' || unit === '分鐘';
  max ??= ({'%':100,'分鐘':1440,'元':100000000}[unit] || 100000);
  return `<div class="tool-field">
          <label for="${id}">${label}</label>
          <div><input id="${id}" type="text" inputmode="${decimal ? 'decimal' : 'numeric'}" maxlength="20" value="${value}" data-min="${min}" data-max="${max}" data-places="${decimal ? 2 : 0}" aria-describedby="${id}-unit ${id}-error" required>
            <span id="${id}-unit">${unit}</span></div>
          <small id="${id}-error" hidden></small>
        </div>`;
}
function calculator(tool) {
  // Match the first render, so a deferred script never moves the guide down the page.
  const sample = calculators[tool.slug](Object.fromEntries(tool.fields.map(([id,,,value]) => [id,value])));
  return `<form class="tool-panel" data-tool="${tool.slug}" autocomplete="off" novalidate>
      <div class="tool-controls">
        <div class="tool-row"><h2>填入數據</h2><button type="reset">還原範例</button></div>
        <p>${tool.hint}</p>
        <div class="tool-fields">
        ${tool.fields.map(field).join('\n        ')}
        </div>
        <div class="actions"><button class="pill" type="submit">查看試算結果 ↓</button><button type="button" id="clear">清空</button></div>
        <small>金額以新台幣計，輸入的數字只在這台裝置試算。</small>
      </div>
      <div class="tool-output" tabindex="-1" aria-labelledby="result-title" role="region">
        <div class="tool-row"><h2 id="result-title">試算結果</h2><span id="mode">範例數據</span></div>
        <div role="status" aria-atomic="true">
          <p id="invalid" hidden>請先修正欄位，再查看試算結果。</p>
          <div id="numbers">
            <dl>${tool.metrics.map((metric,i) => `<div><dt>${metric}</dt><dd>${sample.numbers[i]}</dd></div>`).join('\n              ')}</dl>
            <p id="meaning">${sample.note}</p>
          </div>
        </div>
        <button type="button" class="pill outline" id="copy">複製結果</button>
        <p class="copy-status" role="status"></p>
      </div>
    </form>`;
}
function review(tool) {
  return `<form class="tool-panel" data-tool="review-reply" autocomplete="off">
      <div class="tool-controls">
        <h2>選擇情境</h2><p>${tool.hint}</p>
        <label for="scenario">顧客提到的事</label>
        <select id="scenario">
          <option value="wait">等候時間太長</option>
          <option value="price">實際收費與預期不同</option>
          <option value="result">服務成果不如預期</option>
          <option value="stars">低星評分，沒有文字</option>
          <option value="thanks">肯定設計師的溝通</option>
        </select>
        <label for="tone">回覆語氣</label>
        <select id="tone"><option value="warm">親切</option><option value="formal">正式</option></select>
        <div id="contact-choice">
          <label for="channel">後續聯絡方式</label>
          <select id="channel"><option>私訊門市</option><option>致電門市</option><option>透過官方 LINE 聯絡我們</option></select>
        </div>
        <button class="pill" type="submit">產生回覆草稿</button>
        <small>重新產生會取代原草稿，請先複製需要保留的內容。</small>
      </div>
      <div class="tool-output">
        <h2><label for="draft">公開回覆草稿</label></h2>
        <textarea id="draft" rows="7" maxlength="1200" placeholder="請選好情境，再按「產生回覆草稿」。"></textarea>
        <p id="meaning">請先核對實際狀況，再編輯成門市平常的語氣。</p>
        <button type="button" class="pill outline" id="copy" disabled>複製回覆</button>
        <p class="copy-status" role="status"></p>
      </div>
    </form>`;
}
function guide(tool) {
  const numeric = !!tool.fields;
  const sibling = tools.find(other => other.slug === tool.sibling);
  return `<noscript>請開啟 JavaScript 使用工具，也可直接參考下方範例。</noscript>
    ${numeric ? calculator(tool) : review(tool)}
    <section class="tool-guide ruled">
      <div><h2>${numeric ? '怎麼算？' : '怎麼回覆？'}</h2><p>${tool.formula}</p></div>
      <div>
        <h3>${numeric ? '用範例數據算一次' : '等候過久的回覆範例'}</h3><p>${tool.example}</p>
        <h3>${numeric ? '拿到結果後' : '收到私訊後'}</h3><p>${tool.advice}</p>
        <h3>${numeric ? '試算時要留意的事' : '發布前再看一次'}</h3><p>${tool.limit}</p>
      </div>
    </section>
    <section class="tool-next ruled" id="consult-tools">
      <h2>${tool.question}</h2>
      <a class="tool-more" href="/${tool.next[0]}/">${tool.next[1]} ↗</a>
      <div class="actions">
        <a class="pill" href="https://lin.ee/DGhde7E" data-consult data-message="您好，我${tool.message}" target="_blank" rel="noopener noreferrer">用 LINE 詢問</a>
        <a class="pill outline" href="/tools/${sibling.slug}/">${sibling.name} →</a>
      </div>
    </section>`;
}
function collection() {
  return `<section class="tool-grid" aria-label="8 款免費工具">
      ${tools.map(tool => `<a href="/tools/${tool.slug}/">
        <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${tool.icon}"/></svg>
        <h2>${tool.name}</h2><p>${tool.teaser}</p>
      </a>`).join('\n      ')}
    </section>
    <section class="tool-next ruled">
      <h2>客人從私訊到店，卡在哪一步？</h2>
      <p>已有一整個月的廣告資料，可以一起檢視詢問、預約和到店人數。</p>
      <div class="actions"><a class="pill" href="/audit/">免費美業健檢 →</a><a class="pill outline" href="/blog/">看美業知識庫</a></div>
    </section>`;
}
function render(tool) {
  const {name,key,title,slug,description} = tool;
  const image = site + '/assets/og/tools' + (slug ? '-' + slug : '') + '.png';
  const crumbs = trail(tool).map((entry,i,items) => i === items.length - 1 ?
    `<span aria-current="page">${entry.name}</span>` : `<a href="${entry.item.slice(site.length)}">${entry.name}</a>`).join('<i aria-hidden="true">/</i>');
  return `<!doctype html>
<html lang="zh-Hant">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <meta name="robots" content="index,follow,max-image-preview:large">
  <link rel="canonical" href="${url(slug)}">
  <link rel="alternate" hreflang="zh-Hant" href="${url(slug)}">
  <link rel="alternate" hreflang="x-default" href="${url(slug)}">
  <meta property="og:locale" content="zh_TW">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="lure.ai">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:url" content="${url(slug)}">
  <meta property="og:image" content="${image}">
  <meta property="og:image:alt" content="${title}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${title}">
  <meta name="twitter:description" content="${description}">
  <meta name="twitter:image" content="${image}">
  <meta name="twitter:image:alt" content="${title}">
  <link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48">
  <link rel="icon" href="/lure-192.png" type="image/png" sizes="192x192">
  <link rel="apple-touch-icon" href="/lure-touch.png" sizes="180x180">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="preload" href="/assets/type/tc-700-1.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/assets/type/fonts.css">
  <link rel="stylesheet" href="/assets/components.css">
  <link rel="stylesheet" href="/assets/consult.css">
  <link rel="stylesheet" href="/assets/engagement.css">
  <link rel="stylesheet" href="/assets/tools.css">
  <script type="application/ld+json">
${metadata(tool,image)}
  </script>
  <script defer src="/assets/components.js"></script>${slug ? '\n  <script defer src="/assets/tools.js"></script>' : ''}
  <script defer src="/assets/subscriptions.js"></script>
  <script defer src="/assets/consult.js"></script>
  <script defer src="/assets/engagement.js"></script>
</head>
<body id="top">
  <a class="skip" href="#content">跳至主要內容</a>
  <header class="site-header">
    <a href="/" class="brand" aria-label="回到 lure.ai 首頁"><img class="logo" width="1280" height="360" src="/lure-ai.svg" alt="lure.ai"></a>
    <nav id="nav" aria-label="主要導覽">
      <a href="/tools/" aria-current="${slug ? 'location' : 'page'}">免費工具</a>
      <a href="/ai/">AI 員工</a><a href="/systems/">店務系統</a><a href="/marketing/">數位行銷</a><a href="/blog/">知識庫</a>
    </nav>
    <div class="bar-actions">
      <a class="line-link" href="/pricing/">價格</a>
      <a class="pill outline" href="https://lin.ee/DGhde7E" target="_blank" rel="noopener noreferrer">LINE 諮詢</a>
      <button id="menu" aria-controls="nav" aria-expanded="false" aria-label="開啟選單"><span></span><span></span></button>
    </div>
    <div id="progress" aria-hidden="true"></div>
  </header>
  <!-- Generated by scripts/tools.cjs -->
  <main id="content">
    <section id="hero">
      <nav class="tool-crumbs" aria-label="麵包屑">${crumbs}</nav>
      <div class="headline">
        <h1>${name.replace(key,`<mark class="key">${key}</mark>`)}</h1>
        <p>${slug ? tool.teaser : '8 款免費工具，從試算開店資金、核對抽成到回覆 Google 評論。免登入，選一個問題就能開始。'}</p>
      </div>
    </section>
    ${slug ? guide(tool) : collection()}
  </main>
  <footer class="site-footer">
    <div class="footer-main">
      <div><a class="brand" href="/"><img class="logo" width="1280" height="360" src="/lure-ai.svg" alt="lure.ai"></a><p>吸引力 AI 數位科技</p><address><a href="tel:+886225223061">02-2522-3061</a></address></div>
      <div><b>美業工具</b><a href="/tools/">免費工具</a><a href="/audit/">美業健檢</a><a href="/blog/">知識庫</a></div>
      <div><b>產品與服務</b><a href="/ai/">AI 員工</a><a href="/systems/">店務及預約系統</a><a href="/marketing/">數位行銷</a></div>
      <div><b>開始使用</b><a href="/pricing/">方案與價格</a><a href="/cases/">合作案例</a><a href="https://lin.ee/DGhde7E" target="_blank" rel="noopener noreferrer">用 LINE 諮詢</a></div>
    </div>
    <div class="footer-end"><span>© 2027 LURE AI MARTECH</span><a href="/sitemap/">網站導覽</a><a href="/security/#privacy">隱私權政策</a><a href="/security/#terms">服務條款</a><a href="/security/">資料安全</a><a href="/security/#refunds">取消及退款政策</a><a href="/security/#contact">聯絡我們</a><a href="#top">回到頂部 ↑</a></div>
  </footer>
</body>
</html>
`;
}

if (require.main === module) {
  for (const tool of [directory,...tools]) {
    const file = path.join(root,'tools',tool.slug,'index.html');
    const html = render(tool);
    if (fs.existsSync(file) && html === fs.readFileSync(file,'utf8')) continue;
    if (process.argv.includes('--check')) {
      console.error('Run node scripts/tools.cjs to refresh', file);
      process.exitCode = 1;
    } else {
      fs.mkdirSync(path.dirname(file), {recursive:true});
      fs.writeFileSync(file,html);
    }
  }
}
module.exports = {tools,render,directory};
