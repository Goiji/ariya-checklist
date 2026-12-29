# อริยบุคคล 4 — เช็คลิสต์ตามลำดับขั้น

เว็บ static ล้วน ไม่มีขั้นตอน build ไฟล์ทั้งหมดอยู่ใน `public/`

- `index.html` เนื้อหา · `style.css` ดีไซน์ · `app.js` เช็คลิสต์และภาพเชือกสังโยชน์ (canvas)
- เครื่องหมายและบันทึกเก็บใน localStorage ของผู้ใช้

## ขึ้น Cloudflare

ที่ Cloudflare เลือก Workers & Pages แล้วเชื่อมกับ repo นี้

- Workers: build command เว้นว่าง, deploy command `npx wrangler deploy` (ใช้ `wrangler.jsonc`)
- Pages: build command เว้นว่าง, output directory `public`

## ดูในเครื่อง

`npx wrangler dev`

ฟอนต์ Chonburi และ IBM Plex Sans Thai Looped ใช้สัญญาอนุญาต OFL-1.1
