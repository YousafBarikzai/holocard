import sharp from 'sharp';
const svg = (pad) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7cf5ff"/><stop offset=".5" stop-color="#b48cff"/><stop offset="1" stop-color="#ffd27a"/></linearGradient><radialGradient id="b" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#1b1b2a"/><stop offset="1" stop-color="#07070A"/></radialGradient></defs><rect width="512" height="512" fill="url(#b)"/><g transform="translate(256 256) scale(${pad}) translate(-256 -256)"><rect x="146" y="86" width="220" height="340" rx="30" fill="none" stroke="url(#g)" stroke-width="16"/><path d="M200 330 256 170l56 160" fill="none" stroke="url(#g)" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/><path d="M222 290h68" stroke="url(#g)" stroke-width="14" stroke-linecap="round"/></g></svg>`);
await sharp(svg(1)).resize(192).png().toFile('public/icons/icon-192.png');
await sharp(svg(1)).resize(512).png().toFile('public/icons/icon-512.png');
await sharp(svg(0.72)).resize(512).png().toFile('public/icons/maskable-512.png');
console.log('icons ok');
