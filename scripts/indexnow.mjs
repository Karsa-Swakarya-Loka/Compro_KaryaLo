// Kirim semua URL di sitemap ke IndexNow (Bing, Yandex, Seznam, Naver) setelah deploy.
// Pakai: npm run indexnow   (atau: node scripts/indexnow.mjs https://karyalo.com)
// Kunci verifikasi: public/82e4d3678e11131a61ba193d40577e9e.txt, harus bisa dibuka di https://karyalo.com/82e4d3678e11131a61ba193d40577e9e.txt
const KEY = "82e4d3678e11131a61ba193d40577e9e";
const site = (process.argv[2] ?? "https://karyalo.com").replace(/\/$/, "");
const host = new URL(site).host;
const xml = await (await fetch(`${site}/sitemap.xml`)).text();
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).filter((u) => new URL(u).host === host);
if (!urlList.length) throw new Error(`Sitemap ${site}/sitemap.xml tidak berisi URL untuk ${host}`);
const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host, key: KEY, keyLocation: `${site}/${KEY}.txt`, urlList }),
});
console.log(`IndexNow: ${res.status} ${res.statusText} (${urlList.length} URL)`);
