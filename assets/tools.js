/* All calculations and review drafts stay in the page. */
(() => {
  'use strict';
  const format = new Intl.NumberFormat('zh-TW', {maximumFractionDigits:2});
  const n = value => (value < 0 ? '−' : '') + (value !== 0 && Math.abs(value) < .005 ? '不到 0.01' : format.format(Math.abs(value)));
  const money = value => (value < 0 ? '−' : '') + (value !== 0 && Math.abs(value) < .005 ? '不到 NT$0.01' : 'NT$' + format.format(Math.abs(value)));
  const percent = value => Math.round(value * 100); // Integer basis points keep whole-person targets exact.
  function multiple(numerator,denominator) {
    const ratio = numerator/denominator;
    const rounded = ratio >= .005 && (numerator*100)%denominator !== 0;
    return (rounded ? '約 ' : '') + n(ratio) + ' 倍';
  }
  const result = (primary, a, b, note) => ({numbers:[primary,a,b],note});
  const error = (field, message) => ({field,message});
  const calculators = {
    'commission-calculator'({chosen,first,other,second}) {
      const a = chosen * percent(first);
      const b = other * percent(second);
      const total = (a+b)/10000;
      const sales = chosen+other;
      return result(money(total),money(a/10000),money(b/10000),sales ?
        `兩類計抽業績合計 ${money(sales)}，整體抽成約 ${n(100*total/sales)}%。合計依未取整的佣金計算。` :
        '沒有計抽業績，本月佣金為零。底薪、獎金等其他項目需另計。');
    },
    'salon-cost'({deposit,build,equipment,stock,cost,months}) {
      const once = deposit+build+equipment+stock;
      const float = cost*months;
      return result(money(once+float), money(once), money(float),
        `每多預留 1 個月，就要多準備 ${money(cost)}。請把尚未付清的設備款也算進現金需求。`);
    },
    'break-even'({fixed,ticket,unit,days}) {
      const contribution = ticket-unit;
      if (contribution <= 0) return error('unit','變動成本達到或超過客單價，每次服務都無法分攤固定成本。');
      const visits = Math.ceil(fixed/contribution);
      return result(n(visits)+' 人次',money(visits*ticket),n(visits/days)+' 人次',
        `每次可分攤 ${money(contribution)}。若每天排相同人次，至少要排 ${n(Math.ceil(visits/days))} 人次。`);
    },
    'no-show-cost'({missed,filled,ticket,saved}) {
      if (filled > missed) return error('filled','候補成功次數不能多於未到店或臨時取消次數。');
      if (saved > ticket) return error('saved','省下的成本超過客單價，請先檢查這項服務的成本結構。');
      const empty = missed-filled;
      return result(money(empty*(ticket-saved)),n(empty)+' 次',money(empty*ticket),empty ?
        `再補上 1 個相同服務的空檔，估計可多 ${money(ticket-saved)} 分攤門市固定開銷。` :
        '這批預約沒有留下空檔，請另核對候補客人的實際消費金額。');
    },
    'roas-calculator'({spend,sales,variable}) {
      const retained = 10000-percent(variable);
      const net = (sales*retained-spend*10000)/10000;
      const target = retained ? Math.ceil(spend*10000/retained) : null;
      return result(multiple(sales,spend),retained ? multiple(10000,retained) : '無法回本',money(net),
        !retained ? '變動成本已用掉全部營收，沒有餘額可支付廣告費。' :
        net > 0 ? '這批營收已足以支付變動成本與廣告費。請再扣除代操費、房租等開銷。' :
        net === 0 ? '剛好抵付變動成本與廣告費，尚無餘額可支付其他開銷。' :
        `以整元計算，同類服務營收至少要達到 ${money(target)} 才能抵付廣告費，目前還差 ${money(target-sales)}。`);
    },
    'ad-budget'({goal,lead,conversion,attendance}) {
      const bookings = Math.ceil(goal*10000/percent(attendance));
      const leads = Math.ceil(bookings*10000/percent(conversion));
      return result(money(lead*leads),n(leads)+' 人',n(bookings)+' 人',
        `每位到店新客的廣告成本約 ${money(lead*leads/goal)}。先核對門市能否再接 ${n(bookings)} 筆預約。`);
    },
    'ai-roi'({count,hour,before,after,cost}) {
      const delta = Math.round(before*100) - Math.round(after*100);
      const hours = delta*count/6000;
      // Convert hundredths of a minute only after applying the hourly rate.
      const value = delta*count*hour/6000;
      const saving = value-cost;
      return result(money(saving),n(hours)+' 小時',money(value),
        delta < 0 ? '人工處理時間變長了。請分開檢視哪些情境需要重新查詢或改寫。' :
        !delta || !hour ? '目前沒有可折算的工時價值。可再比較回覆速度和顧客滿意度。' :
        `按目前每筆節省的時間估計，每月至少需處理 ${n(Math.ceil(cost*6000/(hour*delta)))} 筆對話才能抵付費用。`);
    }
  };

  function parseNumber(raw, {min,max,places}) {
    const text = raw.trim().normalize('NFKC');
    if (!text) return {error:'請填入數字。'};
    if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(text)) return {error:'請輸入非負數字，省略單位。'};
    if ((text.split('.')[1] || '').length > +places) return {error:+places ? '最多填入兩位小數。' : '請填整數。'};
    const value = Number(text.replace(/,/g,''));
    if (!Number.isFinite(value) || value < +min || value > +max) return {error:`請填入 ${n(+min)} 到 ${n(+max)} 之間的數字。`};
    return {value};
  }

  function reply(scenario,tone,channel) {
    const opening = tone === 'warm' ? '您好，謝謝您跟我們分享感受。' : '顧客您好，感謝您撥冗留下意見。';
    const contact = tone === 'warm' ? `方便的話，請${channel}，` : `敬請${channel}，`;
    switch (scenario) {
      case 'wait': return opening + '讓您多花時間等候，我們很抱歉。' + contact + '提供到店日期，讓我們核對當日的預約和現場安排。';
      case 'price': return opening + '我們重視您提到的收費差異。' + contact + '讓我們私下核對當天的報價和實際服務項目，逐一說明費用。';
      case 'result': return opening + '很遺憾這次的服務成果和您的期待有落差。' + contact + '告訴我們希望調整的地方，讓我們一起討論可行的處理方式。';
      case 'stars': return opening + '我們希望了解這次有哪些地方可以做得更好。' + contact + '分享您在意的細節，讓門市進一步了解。';
      case 'thanks': return opening + '很開心這次和設計師的討論讓您感到安心。下次若有新的想法，歡迎帶著喜歡的照片來聊聊！';
    }
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {calculators,parseNumber,reply};
    return;
  }
  const form = document.querySelector('form[data-tool]');
  if (!form) return;
  const get = id => document.getElementById(id);
  const copy = get('copy');
  const status = form.querySelector('.copy-status');
  const meaning = get('meaning');
  const draft = get('draft');
  const output = form.querySelector('.tool-output');
  const numbers = get('numbers');
  function summary() {
    if (draft) return draft.value.trim();
    const rows = Array.from(numbers.querySelectorAll('dl > div'), row => row.firstChild.textContent + ' ' + row.lastChild.textContent);
    return [document.querySelector('h1').textContent + '（' + get('mode').textContent + '）',...rows,meaning.textContent].join('\n');
  }
  copy.addEventListener('click', async () => {
    const text = summary();
    try {
      await navigator.clipboard.writeText(text);
      if (summary() === text) status.textContent = draft ? '已複製回覆草稿。' : '已複製試算結果。';
    } catch {
      if (draft) {
        draft.focus();
        draft.select();
      } else {
        const selection = window.getSelection();
        selection.selectAllChildren(numbers);
      }
      status.textContent = '請手動複製已選取的內容。';
    }
  });
  if (draft) {
    const refresh = () => {
      status.textContent = '';
      copy.disabled = !draft.value.trim();
      get('contact-choice').hidden = get('scenario').value === 'thanks';
    };
    form.addEventListener('input',refresh);
    form.addEventListener('change',refresh);
    form.addEventListener('submit', event => {
      event.preventDefault();
      draft.value = reply(get('scenario').value,get('tone').value,get('channel').value);
      refresh();
      draft.focus();
    });
    refresh();
  } else {
    const inputs = Array.from(form.querySelectorAll('input'));
    const metrics = form.querySelectorAll('dd');
    const calculate = calculators[form.dataset.tool];
    function validate(input, message) {
      const error = get(input.id+'-error');
      error.textContent = message || '';
      error.hidden = !message;
      input.setAttribute('aria-invalid', String(!!message));
    }
    function update() {
      const values = {};
      let valid = true;
      for (const input of inputs) {
        const {value,error} = parseNumber(input.value,input.dataset);
        validate(input,error);
        if (error) valid = false;
        values[input.id] = value;
      }
      const data = valid && calculate(values);
      if (data.field) validate(get(data.field),data.message);
      numbers.hidden = copy.hidden = !data.numbers;
      get('invalid').hidden = !numbers.hidden;
      status.textContent = '';
      get('mode').textContent = inputs.every(input => input.value === input.defaultValue) ? '範例數據' : '自訂數據';
      if (data.numbers) {
        metrics.forEach((metric,i) => { metric.textContent = data.numbers[i]; });
        meaning.textContent = data.note;
      }
    }
    form.addEventListener('input',update);
    // The reset event fires before a native reset applies its values.
    form.addEventListener('reset',event => {
      event.preventDefault();
      inputs.forEach(input => { input.value = input.defaultValue; });
      update();
    });
    form.addEventListener('submit',event => {
      event.preventDefault();
      update();
      (form.querySelector('[aria-invalid="true"]') || output).focus();
    });
    get('clear').addEventListener('click',() => {
      inputs.forEach(input => { input.value = ''; });
      update();
      inputs[0].focus();
    });
    window.addEventListener('pageshow',update);
    update();
  }
})();
