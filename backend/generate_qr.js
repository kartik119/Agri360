const QRCode = require('qrcode');
const path = require('path');

const url = 'https://5452b17aee2a7408-106-222-203-2.serveousercontent.com';
const outputPath = path.join(__dirname, 'qrcode_secure.png');

QRCode.toFile(outputPath, url, {
  color: {
    dark: '#2d7a3e',  // Agri green
    light: '#ffffff'
  },
  width: 300
}, function (err) {
  if (err) throw err;
  console.log('✅ Secure QR Code generated successfully at ' + outputPath);
});
