const countSelect = document.querySelector('.count-select');
const loadBtn = document.querySelector('.load-btn');
const message = document.querySelector('.message');
const postList = document.querySelector('.posts');

async function fetchPosts(count) {
   const response = await fetch(`https://ja.wordpress.org/wp-json/wp/v2/posts?per_page=${count}&_fields=date,link,title`);
   const data = await response.json();
   return data;
}

async function showPosts() {
   const count = countSelect.value;
   const posts = await fetchPosts(count);

   const items = posts.map(p => `<li><a href="${p.link}">${p.title.rendered}</a></li>`);
   postList.innerHTML = items.join('');
   message.innerHTML = '記事を読み込みました。';
};

loadBtn.addEventListener('click', showPosts);