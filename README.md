# อริยบุคคล 4 — เช็คลิสต์ตามลำดับขั้น

เว็บ static ล้วน ไม่มีขั้นตอน build ไฟล์ทั้งหมดอยู่ใน `public/`

- `index.html` เนื้อหา · `style.css` ดีไซน์ · `app.js` เช็คลิสต์และภาพเชือกสังโยชน์ (canvas)
- เครื่องหมายและบันทึกเก็บใน localStorage ของผู้ใช้

## Cloudflare Pages

เว็บจริง: https://ariya-checklist.pages.dev/ push แล้ว deploy เอง
โฟลเดอร์ที่เสิร์ฟกำหนดใน `wrangler.jsonc` (`public`) ไม่ต้องมี build command

## ดูในเครื่อง

`npx wrangler pages dev`

ฟอนต์ Chonburi และ IBM Plex Sans Thai Looped ใช้สัญญาอนุญาต OFL-1.1
