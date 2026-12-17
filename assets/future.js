// Local illustrations only. No audio capture, account access or message delivery.
(() => {
  const demos = {
    voice: [
      {
        sample: '「幫我整理今天的廣告成效，找出每則私訊成本最高的 3 個廣告。」',
        steps: [
          ['語音指令模擬', '看 AI 怎麼理解指令、整理數據，再排出成本最高的廣告。', '模擬語音指令'],
          ['01　理解指令', '範圍是今天投放的廣告。依每則私訊成本由高到低排序，取前 3 名。', '看數據整理'],
          ['02　計算每則私訊成本', '以法式美甲為例，今天花費 NT$ 960，收到 8 則私訊，每則成本為 NT$ 120。', '查看前 3 名'],
          ['03　今日私訊成本排行', '1　法式美甲　NT$ 120／則\n2　單色凝膠　NT$ 96／則\n3　手部保養　NT$ 78／則', '重新示範']
        ]
      },
      {
        sample: '「幫我記錄予晴今天的染髮服務，6 週後提醒她回來補染。」',
        steps: [
          ['語音指令模擬', '看看一句話如何變成一筆服務紀錄和一則回訪提醒。', '模擬語音指令'],
          ['01　理解指令', '顧客是予晴，今天的服務是染髮。需要記錄服務，再安排回訪提醒。', '看時間安排'],
          ['02　安排回訪日期', '以 3 月 1 日為服務日，往後推算 6 週，提醒日期為 4 月 12 日。', '查看模擬結果'],
          ['03　服務紀錄與提醒', '3 月 1 日　予晴・染髮\n4 月 12 日　補染提醒，待確認聯繫授權。', '重新示範']
        ]
      }
    ],
    retention: [
      {
        sample: '予晴通常每 6 週補染一次。上次到店是 5 週前，還沒有預約下一次。',
        steps: [
          ['建議本週聯繫', '預計下週需要補染，提前詢問她偏好的週六下午是否方便。', '產生回訪草稿'],
          ['給予晴的回訪草稿', '「予晴好！上回染的霧棕色還喜歡嗎？下週六下午有補染空檔，需要幫你留時間嗎？」', '查看發送條件'],
          ['確認授權與平台規範', '需有顧客的聯繫同意，並符合平台發送規範。這裡只模擬後續成效。', '看回訪成效'],
          ['模擬成效・已到店', '預約 1 筆，實際到店 1 次。依補染結帳紀錄，回訪營收為 NT$ 1,600。', '重新示範']
        ]
      },
      {
        sample: '阿哲平常每 4 週修剪一次，距上次到店已有 8 週，超過平常的回訪週期。',
        steps: [
          ['可能流失・建議今天聯繫', '先關心他在家整理髮型的狀況，再詢問是否需要修剪。', '產生回訪草稿'],
          ['給阿哲的回訪草稿', '「阿哲好，最近兩側的頭髮還好整理嗎？如果想修短一點，這週三下班後有空檔喔。」', '查看發送條件'],
          ['確認授權與平台規範', '需有顧客的聯繫同意，並符合平台發送規範。這裡只模擬後續成效。', '看回訪成效'],
          ['模擬成效・待到店', '預約 1 筆，尚未到店。回訪營收暫計 NT$ 0，結帳後再計入。', '重新示範']
        ]
      }
    ]
  };
  for (const card of document.querySelectorAll('#future [data-concept]')) {
    const scenarios = demos[card.dataset.concept];
    const options = card.querySelector('.os-options');
    const action = card.querySelector('.pill');
    let scenario = 0, step = 0;
    function render() {
      const {sample, steps} = scenarios[scenario];
      const [title, copy, next] = steps[step];
      card.querySelector('.os-sample p').textContent = sample;
      card.querySelector('.os-outcome strong').textContent = title;
      card.querySelector('.os-outcome p').textContent = copy;
      action.textContent = next;
      card.toggleAttribute('data-overdue', card.dataset.concept === 'retention' && scenario === 1);
      action.dataset.step = step;
    }
    options.querySelectorAll('button').forEach((option, i) => {
      option.addEventListener('click', () => {
        options.children[scenario].setAttribute('aria-pressed', 'false');
        option.setAttribute('aria-pressed', 'true');
        scenario = i;
        step = 0;
        render();
      });
    });
    action.addEventListener('click', () => {
      step = (step + 1) % scenarios[scenario].steps.length;
      render();
    });
    render();
    options.hidden = action.hidden = false;
  }
})();
