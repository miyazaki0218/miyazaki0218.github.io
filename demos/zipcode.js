const zipInput = document.querySelector('.zip-input');
const searchBtn = document.querySelector('.search-btn');
const message = document.querySelector('.message');
const addressInput = document.querySelector('.address-input');

async function fetchAddress(zipCode) {
   const response = await fetch(`https://zipcloud.ibsnet.co.jp/api/search?zipcode=${zipCode}`);
   const data = await response.json();
   return data;
};

async function showAddress() {
   const zipCode = zipInput.value;
   const data = await fetchAddress(zipCode);

   if(data.results === null) {
      message.innerHTML = `住所が見つかりませんでした`;
   } else {
      const address = data.results[0];
      addressInput.value = `${address.address1}${address.address2}${address.address3}`;
      message.innerHTML = '住所を入力しました';
   }
};

searchBtn.addEventListener('click', showAddress);