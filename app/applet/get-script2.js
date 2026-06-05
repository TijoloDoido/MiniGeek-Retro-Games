import https from 'https';

https.get('https://raw.githubusercontent.com/EmulatorJS/EmulatorJS/main/data/emulator.js', (res) => {
  let body = '';
  res.on('data', chunk => body += chunk);
  res.on('end', () => console.log(body));
});
