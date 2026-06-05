import https from 'https';
const url = process.argv[2];

const get = (url) => new Promise((resolve) => {
  https.get(url, (res) => {
    if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return resolve(get(res.headers.location));
    }
    let body = '';
    res.on('data', chunk => body += chunk);
    res.on('end', () => resolve(body));
  });
});

get(url).then(b => {
    const i = b.indexOf('FAILSAFE');
    if (i !== -1) {
        console.log(b.substring(Math.max(0, i-200), Math.min(b.length, i+200)));
    } else {
        console.log('Not found');
    }
});
