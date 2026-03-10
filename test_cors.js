// Node script to test CORS
const https = require('https');

https.get('https://cdn.islamic.network/quran/audio/128/ar.alafasy/1.mp3', (res) => {
  console.log(res.headers);
});
