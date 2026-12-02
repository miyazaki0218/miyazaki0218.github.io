const zipInput = document.querySelector('.zip-input');
const searchBtn = document.querySelector('.search-btn');
const message = document.querySelector('.message');
const addressInput = document.querySelector('.address-input');

// メッセージを表示する（isError が true のときは赤字）
function showMessage(text, isError) {
  message.textContent = text;
  message.classList.toggle('is-error', isError);
}

// APIから住所を取得する
async function fetchAddress(zipCode) {
  const response = await fetch(`https://zipcloud.ibsnet.co.jp/api/search?zipcode=${zipCode}`);

  // 通信はできたが、サーバーがエラーを返したとき
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  return response.json();
}

async function showAddress() {
  // 前後の空白とハイフンを取り除く（例：100-0001 → 1000001）
  const zipCode = zipInput.value.trim().replace(/-/g, '');

  // 7桁の数字でなければ、APIを呼ばずにメッセージを出す
  if (!/^\d{7}$/.test(zipCode)) {
    showMessage('郵便番号は7桁の数字で入力してください', true);
    return;
  }

  // 検索中はボタンを押せないようにする（連打対策）
  searchBtn.disabled = true;
  showMessage('検索中…', false);

  try {
    const data = await fetchAddress(zipCode);

    if (data.status !== 200) {
      showMessage(data.message || '検索できませんでした', true);
    } else if (data.results === null) {
      showMessage('住所が見つかりませんでした', true);
    } else {
      const address = data.results[0];
      addressInput.value = `${address.address1}${address.address2}${address.address3}`;
      showMessage('住所を入力しました', false);
    }
  } catch (error) {
    // ネットワークエラーなどで取得できなかったとき
    showMessage('通信に失敗しました。時間をおいてもう一度お試しください', true);
    console.error(error);
  } finally {
    // 成功・失敗どちらでも、最後にボタンを戻す
    searchBtn.disabled = false;
  }
}

searchBtn.addEventListener('click', showAddress);

// 入力欄でEnterを押しても検索できるようにする
zipInput.addEventListener('keydown', function (event) {
  if (event.key === 'Enter') {
    showAddress();
  }
});
