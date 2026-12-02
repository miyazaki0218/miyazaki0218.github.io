const countSelect = document.querySelector('.count-select');
const loadBtn = document.querySelector('.load-btn');
const message = document.querySelector('.message');
const postList = document.querySelector('.posts');

// メッセージを表示する（isError が true のときは赤字）
function showMessage(text, isError) {
  message.textContent = text;
  message.classList.toggle('is-error', isError);
}

// タイトルに入っている &#8211; などの文字を、普通の文字に戻す
// （DOMParserは中のscriptを実行しないので、安全に文字だけ取り出せる）
function decodeHtml(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return doc.body.textContent;
}

// 日付を「2026.12.01」の形にする
function formatDate(dateString) {
  const date = new Date(dateString);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}.${m}.${d}`;
}

// APIから記事を取得する
async function fetchPosts(count) {
  const response = await fetch(`https://ja.wordpress.org/wp-json/wp/v2/posts?per_page=${count}&_fields=date,link,title`);

  // 通信はできたが、サーバーがエラーを返したとき
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  return response.json();
}

// 記事1件分の <li> を作る
// innerHTMLを使わず、createElementとtextContentで組み立てる（XSS対策）
function createPostItem(post) {
  const li = document.createElement('li');
  const a = document.createElement('a');
  const time = document.createElement('time');

  a.href = post.link;
  a.target = '_blank';
  a.rel = 'noopener';

  time.dateTime = post.date;
  time.textContent = formatDate(post.date);

  a.append(time, decodeHtml(post.title.rendered));
  li.append(a);
  return li;
}

async function showPosts() {
  const count = countSelect.value;

  // 読み込み中はボタンを押せないようにする（連打対策）
  loadBtn.disabled = true;
  showMessage('読み込み中…', false);

  try {
    const posts = await fetchPosts(count);

    if (posts.length === 0) {
      postList.replaceChildren();
      showMessage('記事がありませんでした', false);
      return;
    }

    postList.replaceChildren(...posts.map(createPostItem));
    showMessage(`${posts.length}件の記事を読み込みました`, false);
  } catch (error) {
    // ネットワークエラーなどで取得できなかったとき
    showMessage('記事を読み込めませんでした。時間をおいてもう一度お試しください', true);
    console.error(error);
  } finally {
    // 成功・失敗どちらでも、最後にボタンを戻す
    loadBtn.disabled = false;
  }
}

loadBtn.addEventListener('click', showPosts);
