import https from 'https';
const url = process.argv[2];

const get = (url) => new Promise((resolve) => {
  https.get(url, (res) => {
    if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return resolve(get(res.headers.location));
    }
    resolve(res.statusCode);
  });
});

get(url).then(b => {
   console.log("Status:", b);
});
