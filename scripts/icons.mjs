import sharp from 'sharp';
const svg = (k) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#0E4F4B"/><g transform="translate(256 256) scale(${k}) translate(-256 -256)"><rect x="96" y="150" width="320" height="212" rx="14" fill="#F6F6F3"/><rect x="132" y="190" width="44" height="44" fill="#0E4F4B"/><path d="M132 288h190M132 322h110" stroke="#15191C" stroke-width="13"/></g></svg>`);
await sharp(svg(1)).resize(192).png().toFile('public/icons/icon-192.png');
await sharp(svg(1)).resize(512).png().toFile('public/icons/icon-512.png');
await sharp(svg(0.78)).resize(512).png().toFile('public/icons/maskable-512.png');
