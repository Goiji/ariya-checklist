/* อริยบุคคล 4: ภาพเชือกสังโยชน์ + เช็คลิสต์ */
(() => {
  'use strict';
  const $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const $ = q => document.querySelector(q);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = t => t * t * (3 - 2 * t);

  /* ---------- เช็คลิสต์: จำไว้ในเบราว์เซอร์ ---------- */
  const KEY = 'ariya-checklist-v1';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* เก็บไม่ได้ก็ยังใช้งานได้ */ }
  const ticks = saved.ticks || {};
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify({ ticks })); } catch { /* โหมดส่วนตัว */ } };

  const boxes = $$('.item input');
  function count() {
    $$('.stage').forEach((st, i) => {
      const all = $$('.item input', st), n = all.filter(b => b.checked).length;
      $(`[data-count="${i}"]`).textContent = `${n}/${all.length}`;
      $(`[data-node="${i}"]`).style.setProperty('--p', n / all.length);
    });
    $('#total').textContent = `${boxes.filter(b => b.checked).length} / ${boxes.length} ข้อ`;
  }
  function fill() {
    boxes.forEach(b => { b.checked = !!ticks[b.id]; });
    count();
  }
  boxes.forEach(b => b.addEventListener('change', () => { if (b.checked) ticks[b.id] = 1; else delete ticks[b.id]; count(); store(); }));

  // ล้างทั้งหมด: กดสองครั้งเพื่อยืนยัน
  const reset = $('#reset');
  let armed = 0;
  const disarm = () => { clearTimeout(armed); armed = 0; reset.textContent = 'ล้างทั้งหมด'; };
  reset.addEventListener('click', () => {
    if (!armed) { reset.textContent = 'กดอีกครั้งเพื่อยืนยันการล้าง'; armed = setTimeout(disarm, 4000); return; }
    disarm();
    Object.keys(ticks).forEach(k => delete ticks[k]);
    store(); fill();
  });
  fill();

  const label = $('#share-label');
  $('#share').addEventListener('click', async () => {
    const url = location.origin + location.pathname;
    if (navigator.share) {
      try { await navigator.share({ title: document.title, url }); return; }
      catch (e) { if (e.name === 'AbortError') return; }
    }
    try {
      await navigator.clipboard.writeText(url);
      label.textContent = 'คัดลอกลิงก์แล้ว!';
      setTimeout(() => { label.textContent = 'แชร์ลิงก์'; }, 2000);
    } catch { label.textContent = url; }
  });

  /* ---------- แถบลำดับขั้น ---------- */
  const dock = $('.dock');
  new IntersectionObserver(([e]) => { dock.hidden = e.isIntersecting; }, { threshold: .15 }).observe($('.hero'));
  const here = new IntersectionObserver(es => es.forEach(e => {
    const a = $(`[data-node="${e.target.dataset.stage}"]`);
    a.classList.toggle('on', e.isIntersecting);
    if (e.isIntersecting) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current');
  }), { rootMargin: '-50% 0px -50% 0px' });
  $$('.stage').forEach(s => here.observe(s));

  /* ---------- คำอธิบายปฏิจจสมุปบาท ----------
     [คำ, ความหมายสั้น, คำอธิบาย, ตัวอย่างต่อเนื่องเรื่องเดียวกันทั้ง 12 องค์] */
  const TERMS = [
    ['อวิชชา', 'ความไม่รู้ตามจริง', 'ไม่รู้แจ้งในอริยสัจ 4 จึงเห็นสิ่งที่ไม่เที่ยงว่าเที่ยง และเห็นสิ่งที่ไม่ใช่ตัวตนว่าเป็นตัวเรา', 'ลืมไปว่าคำพูดและความรู้สึกเป็นสิ่งที่เกิดแล้วก็ดับ'],
    ['สังขาร', 'เจตนาที่ปรุงแต่ง', 'แรงปรุงแต่งที่ผลักให้คิด พูด และทำ ทั้งทางดีและไม่ดี ในที่นี้ไม่ได้หมายถึงร่างกาย', 'ใจตั้งท่าจะปกป้องตัวเองตามความเคยชิน'],
    ['วิญญาณ', 'การรับรู้', 'ความรู้แจ้งอารมณ์ทางตา หู จมูก ลิ้น กาย และใจ ไม่ใช่ผีหรือดวงวิญญาณที่ล่องลอย', 'เกิดการรับรู้ตัวหนังสือบนหน้าจอ'],
    ['นามรูป', 'ใจกับกาย', 'นามคือส่วนของใจ เช่น ความรู้สึก ความจำ เจตนา รูปคือส่วนของร่างกายและวัตถุ สองอย่างนี้อาศัยกันทำงาน', 'กายที่นั่งอ่าน กับใจที่จำและใส่ใจ ทำงานไปด้วยกัน'],
    ['สฬายตนะ', 'ประตูรับรู้ทั้งหก', 'ตา หู จมูก ลิ้น กาย ใจ เป็นช่องทางที่โลกเข้ามาถึงเรา อ่านว่า สะ-ลา-ยะ-ตะ-นะ', 'ตาและใจพร้อมรับข้อความนั้น'],
    ['ผัสสะ', 'การกระทบ', 'จุดที่สามสิ่งมาพบกัน คือประตูรับรู้ สิ่งที่ถูกรับรู้ และการรับรู้ เช่น ตา รูป และการเห็น', 'ตา ข้อความ และการเห็น มาบรรจบกัน'],
    ['เวทนา', 'ความรู้สึก', 'รู้สึกสุข ทุกข์ หรือเฉย ๆ ที่ตามมาจากการกระทบ ไม่ได้แปลว่าสงสารอย่างในภาษาพูด', 'อ่านแล้วรู้สึกแสบใจขึ้นมา'],
    ['ตัณหา', 'ความทะยานอยาก', 'อยากได้ อยากเป็น หรืออยากให้พ้นไป เกิดต่อจากความรู้สึกเมื่อไม่รู้เท่าทัน', 'อยากโต้กลับ อยากให้ข้อความนั้นหายไป'],
    ['อุปาทาน', 'ความยึดมั่น', 'ความอยากที่แรงขึ้นจนจับไว้ไม่ปล่อย ทั้งยึดในสิ่งที่ชอบ ความเห็น ข้อปฏิบัติ และความเป็นตัวตน', 'ยึดแน่นว่า “เขาว่าฉัน” และ “ฉันต้องเป็นฝ่ายถูก”'],
    ['ภพ', 'ภาวะความเป็น', 'ความมีความเป็นที่ก่อตัวจากความยึดมั่น เป็นพื้นให้เกิดต่อไป ในพระสูตรแบ่งเป็นกามภพ รูปภพ และอรูปภพ', 'ใจเข้าไปอยู่ในบทบาทของ “คนที่ถูกทำร้าย”'],
    ['ชาติ', 'การเกิด', 'การเกิดขึ้นของชีวิต คือขันธ์ 5 และประตูรับรู้ปรากฏขึ้น ไม่ได้หมายถึงประเทศชาติ', 'เปรียบเหมือน “ตัวฉันผู้เจ็บปวด” เกิดขึ้นมาเต็มตัว'],
    ['ชรามรณะ', 'ความแก่และความตาย', 'สิ่งที่เกิดแล้วย่อมเสื่อมและดับ พร้อมความโศก ความคร่ำครวญ และความคับแค้นใจที่ตามมา', 'เปรียบเหมือนภาพตัวฉันนั้นค่อย ๆ พังลง ทิ้งไว้แต่ความหม่นหมอง']
  ];
  /* คำอธิบายเช็คลิสต์ 21 ข้อ: [ความหมายสั้น, คำอธิบาย, นึกภาพ, ลองสังเกตตัวเอง] */
  const ITEMS = {
    's1-1': ['เลิกเห็นว่ากายใจนี้คือตัวฉัน', 'ปกติเรามัดรวมร่างกาย ความรู้สึก ความจำ ความคิด และการรับรู้ไว้ด้วยกัน แล้วเรียกว่า “ฉัน” ผู้ที่ละข้อนี้ได้เห็นชัดว่ามีแต่สิ่งที่เกิดขึ้นและเปลี่ยนไป ไม่มีเจ้าของถาวรอยู่ข้างใน ส่วนความรู้สึกว่า “ฉันเป็น” อย่างละเอียดยังเหลือ และไปหมดที่ขั้นอรหันต์', 'รถคันหนึ่งมีล้อ เพลา และตัวถัง พอแยกออกทีละชิ้น ก็ไม่พบชิ้นไหนที่เป็น “รถ”', 'เวลาโกรธ เราเห็นว่า “ความโกรธเกิดขึ้น” หรือเห็นว่า “ฉันโกรธ”'],
    's1-2': ['หมดความลังเลในเส้นทาง', 'ไม่ใช่การห้ามถามหรือบังคับให้เชื่อ แต่สิ้นสงสัยเพราะได้เห็นความจริงด้วยตนเองแล้ว จึงมั่นใจในพระพุทธ พระธรรม พระสงฆ์ และในกรรมกับผลของกรรม', 'คนหนึ่งยืนลังเลอยู่ที่ทางแยก อีกคนมองเห็นปลายทางกับตาแล้ว จึงเดินต่อได้โดยไม่ต้องถามใคร', 'เมื่อปฏิบัติแล้วยังไม่เห็นผล ใจเริ่มสงสัยเส้นทาง หรือกลับไปดูเหตุที่เราทำ'],
    's1-3': ['ไม่ฝากความพ้นทุกข์ไว้กับพิธี', 'ยังรักษาศีลและร่วมพิธีได้ตามปกติ แต่รู้ว่ารูปแบบภายนอกอย่างเดียวไม่ทำให้พ้นทุกข์ สิ่งที่พาไปคือการเจริญมรรค ทั้งศีล สมาธิ และปัญญา', 'ป้ายบอกทางมีประโยชน์เมื่อเราเดินตาม แต่ถ้ายืนกอดป้ายไว้ ก็ไม่มีวันถึงที่หมาย', 'เราทำสิ่งนี้เพื่อขัดเกลาใจ หรือหวังให้พิธีทำงานแทนเรา'],
    's1-4': ['ศรัทธาและศีลที่ไม่สั่นคลอน', 'องค์คุณ 4 อย่างของโสดาบัน สามอย่างแรกคือความเลื่อมใสที่มั่นคงในพระพุทธ พระธรรม พระสงฆ์ อย่างที่สี่คือศีลที่รักษาจากใจ ไม่ใช่เพราะกลัวใครเห็น', 'เสาหินที่ฝังรากลึกในดิน ลมจะพัดมาจากทิศไหนก็ไม่ไหว', 'ในวันที่ลำบาก หรือในที่ที่ไม่มีใครเห็น เรายังรักษาศีลได้เท่าเดิมไหม'],
    's1-5': ['เห็นความจริงเอง ไม่ใช่แค่จำได้', 'ทุกข์เป็นสิ่งที่ควรรู้ให้ทัน เหตุของทุกข์ควรละ ความดับทุกข์ควรทำให้แจ้ง และหนทางควรลงมือเดิน ดวงตาเห็นธรรมคือการเห็นชัดว่า สิ่งใดเกิดขึ้น สิ่งนั้นย่อมดับไป', 'การอ่านฉลากยาจนจำได้ทุกคำ ต่างจากการกินยาแล้วรู้ด้วยตัวเองว่าอาการทุเลาลงจริง', 'เวลาทุกข์ใจ เรามองเห็นไหมว่ากำลังอยากให้อะไรเป็นอย่างอื่น'],
    's1-6': ['เข้ากระแสแล้ว ไม่ไหลย้อนกลับ', 'โสดาบันแปลว่าผู้ถึงกระแส ยังเศร้าได้ ยังพลาดเรื่องเล็กน้อยได้ แต่ไม่ตกไปสู่อบายอีก และจะถึงที่สุดแห่งทุกข์แน่นอน', 'เรือที่เข้าสู่แม่น้ำสายใหญ่ จะช้าหรือเร็วก็ถึงทะเล เพราะกระแสน้ำไม่ไหลย้อน', 'ความมั่นใจของเรามาจากการเห็นความจริง หรือมาจากช่วงนี้รู้สึกดี'],
    's2-1': ['ฐานเดิมยังอยู่ครบ', 'สกทาคามีไม่ได้เริ่มใหม่ แต่ต่อยอดจากโสดาบัน สังโยชน์ 3 ข้อแรกที่ละไปแล้วไม่กลับมาอีก งานของขั้นนี้คือทำให้ราคะ โทสะ และโมหะเบาลง', 'บ้านชั้นสองตั้งอยู่ได้ เพราะชั้นแรกแข็งแรงและไม่ทรุด', 'ในวันที่เหนื่อยหรือท้อ ศรัทธาและศีลของเรายังมั่นคงเท่าเดิมไหม'],
    's2-2': ['ความกำหนัดยังมี แต่แรงดึงน้อยลง', 'ยังรู้สึกชอบและยังถูกดึงดูดได้ แต่เกิดไม่บ่อย ไม่รุนแรง และไม่ครอบงำใจอย่างเคย คำสำคัญคือ “เบาบาง” ยังไม่ใช่ “หมด”', 'กองไฟที่เคยลุกท่วม เหลือเพียงถ่านอุ่น ๆ ยังติดขึ้นมาได้ถ้ามีเชื้อ แต่ไม่เผาทั้งบ้าน', 'เมื่อเจอสิ่งที่ชอบมาก ใจถูกดึงไปแรงแค่ไหน และนานเท่าไร'],
    's2-3': ['ขุ่นใจน้อยลง และหายเร็วขึ้น', 'ปฏิฆะคือแรงกระทบในใจเมื่อเจอสิ่งที่ไม่ชอบ ตั้งแต่หงุดหงิดเล็กน้อยไปจนถึงโกรธ ขั้นนี้ยังเกิดได้ แต่บางลงมากและไม่ฝังเป็นความแค้น', 'รอยขีดบนหินอยู่นาน รอยบนดินลบเลือนเร็วกว่า ส่วนรอยขีดบนน้ำแทบไม่ทันได้เห็น', 'เรื่องที่ทำให้หงุดหงิดเมื่อเช้า ตอนนี้ยังค้างอยู่ในใจไหม'],
    's2-4': ['ความสงบเริ่มน่าอยู่กว่าความสนุก', 'วิเวกคือความสงัดจากสิ่งรบกวน ทั้งทางกายและทางใจ ไม่ได้หมายถึงเกลียดโลกหรือหนีผู้คน แต่ใจพอใจกับความเรียบง่ายได้เอง', 'เด็กที่โตขึ้นแล้ววางของเล่นลงเอง ไม่มีใครต้องแย่งไปจากมือ', 'เมื่ออยู่เงียบ ๆ โดยไม่หยิบโทรศัพท์ เรารู้สึกพอ หรือรู้สึกว่าขาดอะไรไป'],
    's3-1': ['ไม่มีแรงดึงจากกามเหลืออยู่', 'ต่างจากการข่มใจหรือการหลีกเลี่ยง ตายังเห็นรูป หูยังได้ยินเสียงตามปกติ แต่ความกำหนัดในสิ่งเหล่านั้นไม่เกิดขึ้นอีก เพราะถูกถอนถึงราก', 'ต้นตาลที่ถูกตัดยอดแล้ว ไม่มีทางงอกขึ้นมาใหม่', 'ความนิ่งเมื่อเจอสิ่งยั่วใจ มาจากการข่มไว้ หรือเพราะไม่มีแรงดึงอยู่จริง'],
    's3-2': ['ถูกกระทบ แต่ใจไม่กระแทกกลับ', 'ยังรู้ว่าอะไรถูกอะไรผิด และยังตักเตือนผู้อื่นได้ แต่ไม่มีความขัดเคืองปนอยู่เลย แม้เป็นความรำคาญที่ละเอียดมาก', 'โยนคบไฟลงแม่น้ำใหญ่ ไฟก็ดับไปเอง เพราะน้ำไม่มีอะไรให้ไหม้', 'เมื่อถูกตำหนิแรง ๆ มีแรงสะเทือนในใจไหม แม้เพียงนิดเดียว'],
    's3-3': ['เชือกห้าเส้นล่างขาดหมด', 'สังโยชน์ 5 ข้อนี้เรียกว่าสังโยชน์เบื้องต่ำ เพราะผูกใจไว้กับกามภพ สามข้อแรกขาดตั้งแต่ขั้นโสดาบัน สองข้อหลังคือกามราคะและปฏิฆะมาขาดที่ขั้นนี้', 'เรือที่ผูกไว้กับท่าด้วยเชือกห้าเส้น เมื่อเส้นสุดท้ายขาด เรือก็ไม่กลับเข้าท่าเดิมอีก', 'ในห้าข้อนี้ ข้อไหนยังดึงใจเราบ่อยที่สุด'],
    's3-4': ['ความสงบเป็นบ้านของใจ', 'เมื่อไม่มีกามและความขัดเคืองคอยรบกวน ใจจึงตั้งมั่นได้ง่ายและลึก ในพระสูตรกล่าวว่าอนาคามีเป็นผู้บริบูรณ์ในสมาธิ', 'สระน้ำลึกในวันที่ไม่มีลม ผิวน้ำนิ่งและใสจนมองเห็นก้นสระ', 'เมื่อไม่มีอะไรมากระตุ้น ใจเราสงบอยู่ได้ หรือคอยหาอะไรมาเติม'],
    's3-5': ['ไม่มีคู่ เพราะใจไม่ต้องการแล้ว', 'ไม่ใช่กฎที่ต้องฝืนทำ แต่เป็นผลตามธรรมชาติเมื่อกามราคะหมดไป อนาคามีอาจยังเป็นฆราวาส อยู่บ้านและทำงานได้ เพียงแต่ไม่ใช้ชีวิตคู่', 'ช่างหม้อชื่อฆฏิการะในพระสูตร เป็นอนาคามีที่อยู่บ้านเลี้ยงดูพ่อแม่ตาบอด และถือพรหมจรรย์', 'เมื่อคิดถึงการเว้นจากเรื่องนี้ ใจรู้สึกเบา หรือรู้สึกว่าต้องอดทน'],
    's4-1': ['ไม่ติดใจแม้ความสุขจากสมาธิ', 'รูปฌานคือสมาธิลึกที่ยังอาศัยรูปเป็นอารมณ์ สุขประณีตกว่ากามมาก จึงติดได้ง่าย ผู้ที่ละข้อนี้เข้าฌานได้แต่ไม่ยึดความสุขนั้นไว้', 'คนเดินทางที่ออกจากเมืองวุ่นวายมาแล้ว แต่ไปติดใจศาลาพักริมทางที่เย็นสบาย จนไม่ยอมเดินต่อ', 'เมื่อความสงบดี ๆ หายไป เราเสียดาย หรืออยากให้กลับมาไหม'],
    's4-2': ['ไม่ติดใจแม้ความว่างที่ไร้รูป', 'อรูปฌานละเอียดกว่ารูปฌาน เพราะไม่อาศัยรูปแล้ว เช่น มีความว่างไม่มีที่สุดเป็นอารมณ์ แม้ประณีตมากก็ยังเป็นสิ่งที่เกิดและดับ จึงไม่ใช่ที่พึ่งถาวร', 'ลอยอยู่กลางท้องฟ้าโล่งที่ไม่มีอะไรเลย แต่ลึก ๆ ยังมีความอยากลอยอยู่ตรงนั้นตลอดไป', 'เมื่อใจว่างและโล่ง มีความอยากอยู่ตรงนั้นนาน ๆ ซ่อนอยู่ไหม'],
    's4-3': ['วางไม้บรรทัดที่ใช้วัดตัวเองกับคนอื่น', 'มานะในทางธรรมไม่ได้แปลว่าขยัน แต่คือความถือตัว คิดว่าเหนือกว่าก็ใช่ คิดว่าเสมอกันก็ใช่ คิดว่าด้อยกว่าก็ใช่ เพราะทุกแบบยังมี “ฉัน” เป็นจุดเทียบ', 'คนที่พกไม้บรรทัดติดตัวตลอด เจอใครก็หยิบขึ้นมาวัด ขั้นนี้คือวางไม้บรรทัดลงโดยไม่หยิบขึ้นมาอีก', 'เมื่อเห็นคนอื่นได้ดี ใจแอบเทียบกับตัวเองไหม'],
    's4-4': ['ใจไม่กระเพื่อมอีก', 'ไม่ใช่แค่คิดมากหรือนอนไม่หลับ แต่รวมถึงความไหวของใจที่ละเอียดมาก ซึ่งยังเหลืออยู่แม้ในอนาคามี เมื่อละได้ ใจจึงสงบโดยไม่ต้องประคอง', 'ผิวน้ำที่มีลมพัดเบา ๆ ดูเผิน ๆ เหมือนนิ่ง แต่ยังมีระลอกเล็ก ๆ เมื่อลมหมด ระลอกก็หาย', 'ในความเงียบ ใจยังไหวไปหาเรื่องต่อไปอยู่ไหม'],
    's4-5': ['ความไม่รู้ที่เป็นรากดับลง', 'อวิชชาคือการไม่รู้แจ้งอริยสัจ 4 เป็นรากที่หล่อเลี้ยงกิเลสอื่นทั้งหมด เมื่อรู้แจ้งสมบูรณ์ วงจรของทุกข์จึงไม่มีเหตุให้หมุนต่อ', 'ห้องที่มืดมานับพันปี เมื่อจุดไฟขึ้น ความมืดก็หายไปทันที ไม่ต้องใช้เวลาอีกพันปี', 'มีเรื่องใดที่เรายังเผลอเห็นว่าจะอยู่กับเราตลอดไป'],
    's4-6': ['ไม่มีอะไรหมักดองในใจอีก', 'อาสวะคือกิเลสที่นอนเนื่องมานาน มีสามอย่าง คือกาม ความอยากมีอยากเป็น และความไม่รู้ เมื่อหมดแล้ว กิจที่ต้องทำเพื่อพ้นทุกข์ก็เสร็จสิ้น', 'โอ่งน้ำที่ดูใสแต่มีตะกอนอยู่ก้นโอ่ง พอกวนก็ขุ่น ขั้นนี้คือไม่มีตะกอนเหลือ กวนเท่าไรก็ยังใส', 'ตอนที่ใจดูใส เป็นเพราะไม่มีตะกอน หรือเพราะยังไม่มีอะไรมากวน']
  };
  const TINT = ['#ff8b6e', '#86d2ca', '#f7c331', '#cfbdf0'];
  const tip = $('#tip'), terms = $$('[data-term]');
  let tipFor = null, pinned = false, hideT = 0;
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
  function hideTip() {
    clearTimeout(hideT);
    if (tipFor) tipFor.removeAttribute('aria-describedby');
    terms.forEach(t => t.classList.remove('on'));
    tip.hidden = true; tipFor = null; pinned = false;
  }
  function placeTip() {
    const a = (tipFor.querySelector('text') || tipFor).getBoundingClientRect();
    const dot = tipFor.querySelector('circle')?.getBoundingClientRect() || a;
    const top = Math.min(a.top, dot.top), bottom = Math.max(a.bottom, dot.bottom), mid = a.left + a.width / 2;
    const vw = document.documentElement.clientWidth, w = tip.offsetWidth, h = tip.offsetHeight;
    const room = innerHeight - bottom;
    const up = room < h + 26 && top > room;
    const left = clamp(mid - w / 2, 16, vw - w - 16);
    tip.classList.toggle('up', up);
    tip.style.left = `${left + scrollX}px`;
    // จอเตี้ย: ยอมทับคำที่กด ดีกว่าให้การ์ดล้นจอ
    const want = up ? top - h - 16 : bottom + 16, y = clamp(want, 8, Math.max(8, innerHeight - h - 8));
    tip.classList.toggle('loose', y !== want);
    tip.style.top = `${y + scrollY}px`;
    tip.style.setProperty('--ax', `${clamp(mid - left, 24, w - 24)}px`);
  }
  function showTip(t) {
    clearTimeout(hideT);
    if (tipFor === t) return;
    hideTip();
    const k = t.dataset.term, item = ITEMS[k];
    const part = (name, text) => { const e = el('p', '', 'eg'); e.append(el('b', name), text); return e; };
    const head = (word, short) => { const h = el('header'); h.append(el('b', word), el('span', short)); return h; };
    if (item) {
      const [short, long, picture, look] = item;
      tip.replaceChildren(head(t.closest('.item').querySelector('label b').textContent, short), el('p', long), part('นึกภาพ', picture), part('ลองสังเกตตัวเอง', look));
      tip.style.setProperty('--c', ['#86d2ca', '#f7c331', '#cfbdf0', '#ffdf8f'][k[1] - 1]);
    } else {
      const [word, short, long, eg] = TERMS[k];
      tip.replaceChildren(head(word, short), el('p', long), part('ตัวอย่าง: อ่านคอมเมนต์ที่ต่อว่าเรา', eg));
      tip.style.setProperty('--c', TINT[k < 2 ? 0 : k < 5 ? 1 : k < 9 ? 2 : 3]);
    }
    tip.classList.toggle('wide', !!item);
    tip.hidden = false; tipFor = t;
    t.setAttribute('aria-describedby', 'tip');
    terms.forEach(o => o.classList.toggle('on', o.dataset.term === k));
    placeTip();
  }
  const later = () => { clearTimeout(hideT); if (!pinned) hideT = setTimeout(hideTip, 220); };
  const press = t => { if (tipFor === t && pinned) hideTip(); else { showTip(t); pinned = true; } };
  terms.forEach(t => {
    t.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !(pinned && tipFor)) showTip(t); });
    t.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') later(); });
    t.addEventListener('focus', () => { if (t.matches(':focus-visible')) showTip(t); });
    t.addEventListener('blur', later);
    t.addEventListener('click', () => press(t));
    if (t.tagName !== 'BUTTON') t.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(t); } });
  });
  tip.addEventListener('pointerenter', () => clearTimeout(hideT));
  tip.addEventListener('pointerleave', later);
  tip.addEventListener('click', () => { if (!String(getSelection())) hideTip(); });
  document.addEventListener('pointerdown', e => { if (tipFor && !tip.contains(e.target) && !e.target.closest('[data-term]')) hideTip(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hideTip(); });
  addEventListener('resize', hideTip);

  /* ---------- ลิงก์ในหน้าเลื่อนโดยไม่เติม #... ต่อท้ายที่อยู่เว็บ ---------- */
  const clean = () => history.replaceState(null, '', location.pathname);
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    const to = $(a.getAttribute('href'));
    e.preventDefault();
    to.scrollIntoView();
    to.tabIndex = -1; to.focus({ preventScroll: true });
  }));
  if (location.hash || location.search) addEventListener('load', () => setTimeout(clean, 2000));

  /* ---------- ภาพ: ดวงจิตกับเชือกสิบเส้น ----------
     เส้น 0-2 ขาดที่โสดาบัน, 3-4 บางลงที่สกทาคามีและขาดที่อนาคามี, 5-9 ขาดที่อรหันต์ */
  const N = 240, TAU = Math.PI * 2;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const ROPES = Array.from({ length: 10 }, (_, k) => {
    const g = k < 3 ? 0 : k < 5 ? 1 : 2;
    return {
      base: ['#0d6c72', '#b3125a', '#3a1d5c'][g], lit: ['#4fb3b2', '#ee5f97', '#8562b4'][g],
      tilt: k * 2.399 + .5, lean: .5 + ((k * 7) % 10) * .115, turns: 2,
      spread: .5 + (k % 4) * .12, off: (((k * 3) % 10) - 4.5) * .06
    };
  });
  const SHADE = [
    ['#fffaf0', '#ffd9c2', '#e98362'], ['#ffffff', '#e4f6ee', '#5fb3ae'], ['#fffdf2', '#ffedb5', '#e09d1c'],
    ['#ffffff', '#f0e6ff', '#a58bd6'], ['#ffffff', '#fff6e0', '#f1dcc0']
  ];

  // สถานะของเส้น k ในฉาก s ที่ความคืบหน้า p: gone = หลุดแล้วเท่าไร, w = ความหนา
  function state(s, k, p) {
    if (s === 0) return { gone: 0, w: 1 };
    if (k < 3) return { gone: s === 1 ? clamp(p * 1.7 - k * .3) : 2, w: 1 };
    if (k < 5) return { gone: s < 3 ? 0 : s === 3 ? clamp(p * 1.5 - (k - 3) * .4) : 2, w: s < 2 ? 1 : s === 2 ? mix(1, .36, smooth(p)) : .36 };
    return { gone: s < 4 ? 0 : clamp(p * 2 - (k - 5) * .22), w: 1 };
  }

  class Scene {
    constructor(cv) {
      this.cv = cv; this.c = cv.getContext('2d'); this.s = +cv.dataset.scene; this.p = 0; this.on = false;
      this.box = cv.closest('.stage') || cv.parentElement;
      new ResizeObserver(() => { this.size(); this.draw(performance.now()); }).observe(cv);
      new IntersectionObserver(([e]) => { this.on = e.isIntersecting; if (this.on) wake(); }).observe(cv);
    }
    size() {
      const d = Math.min(devicePixelRatio || 1, 2), w = this.cv.clientWidth, h = this.cv.clientHeight;
      this.cv.width = Math.round(w * d); this.cv.height = Math.round(h * d);
      this.d = d; this.w = w; this.h = h; this.narrow = innerWidth <= 820;
      if (this.s === 0) {
        if (this.narrow) {
          const top = $('.title').offsetTop + $('.title').offsetHeight;
          this.R = Math.max(w * .43, (h - top) * .46); this.x = w * .6; this.y = Math.max(top + this.R + 34, h - this.R * .82);
        } else { this.R = Math.min(w * .225, h * .43); this.x = w * .775; this.y = h * .52; }
      } else { this.R = Math.min(w * .34, h * .31); this.x = w * .5; this.y = h * .44; }
    }
    aim() {
      if (this.s === 0) return 0;
      if (still.matches) return 1;
      const top = this.box.getBoundingClientRect().top / innerHeight;
      return this.narrow ? clamp((.62 - top) / .55) : clamp((.35 - top) / .75);
    }
    rope(k, st, time) {
      const r = ROPES[k], { R, x, y, s } = this, pts = [];
      const yaw = time * .00006 + k * .02;
      const ct = Math.cos(r.lean), sn = Math.sin(r.lean), cy = Math.cos(r.tilt + yaw), sy = Math.sin(r.tilt + yaw);
      const floor = y + R * 1.42 + ((k * 37) % 10 - 5) * R * .018;
      const cx = x + (((k * 7) % 10) - 4.5) * R * .08, fr = R * (.3 + (k % 4) * .1);
      for (let i = 0; i <= N; i++) {
        const u = i / N, a = u * r.turns * TAU;
        const h = r.off + Math.sin(u * TAU) * r.spread * .5, q = Math.sqrt(1 - h * h) * 1.015;
        const X = Math.cos(a) * q, Z = Math.sin(a) * q;
        const Y1 = h * ct - Z * sn, Z1 = h * sn + Z * ct;
        let px = x + (X * cy - Z1 * sy) * R, py = y + Y1 * R, pz = X * sy + Z1 * cy;
        if (st.gone > 0) {                  // คลายออกจากปลายหนึ่ง แล้วกองลงกับพื้น
          const t = smooth(clamp(st.gone * 2 - (1 - u)));
          const b = u * TAU * 1.35 + k;
          const fx = cx + Math.cos(b) * fr * (1 + u * .5) + (u - .5) * R * .5, fy = floor + Math.sin(b) * fr * .2;
          const arc = Math.sin(t * Math.PI) * R * .42;
          px = mix(px, fx, t) + arc * (cx > x ? 1 : -1); py = mix(py, fy, t * t); pz = mix(pz, 1, clamp(t * 4));
        }
        pts.push([px, py, pz]);
      }
      return pts;
    }
    // ปลายเชือกที่ตึงออกไปนอกภาพ ใช้เฉพาะภาพเปิด
    tether(k) {
      const fan = (this.narrow ? mix(-.12, 1.12, k / 9) : mix(-.6, .6, k / 9)) * Math.PI, L = Math.hypot(this.w, this.h), pts = [];
      for (let i = 0; i <= 40; i++) {
        const u = i / 40, bow = Math.sin(u * Math.PI) * this.R * .14 * (k % 2 ? 1 : -1);
        pts.push([this.x + Math.cos(fan) * L * u - Math.sin(fan) * bow, this.y + Math.sin(fan) * L * u + Math.cos(fan) * bow, -1]);
      }
      return pts;
    }
    stroke(pts, front, w, r) {
      const c = this.c, path = new Path2D();
      let pen = false;
      for (let i = 0; i < pts.length; i++) {
        const [px, py, z] = pts[i];
        if ((z >= 0) === front) { if (pen) path.lineTo(px, py); else { path.moveTo(px, py); pen = true; } }
        else { if (pen) path.lineTo(px, py); pen = false; }
      }
      c.setLineDash([]);
      if (front) {                          // เงาเชือกบนผิวทรงกลม
        c.save(); c.beginPath(); c.arc(this.x, this.y, this.R, 0, TAU); c.clip();
        c.translate(w * .35, w * .6); c.strokeStyle = 'rgba(38,16,44,.2)'; c.lineWidth = w * 1.25; c.stroke(path); c.restore();
      }
      c.lineWidth = w; c.strokeStyle = r.base; c.stroke(path);
      c.setLineDash([w * .2, w * .34]); c.lineWidth = w * .62; c.strokeStyle = r.lit; c.stroke(path);
      c.setLineDash([]);
    }
    draw(time) {
      if (!this.w) return;
      const { c, s, R, x, y } = this, p = this.p, t = still.matches ? 9000 : time;
      c.setTransform(this.d, 0, 0, this.d, 0, 0); c.clearRect(0, 0, this.w, this.h);
      c.lineCap = 'butt'; c.lineJoin = 'round';
      const free = s === 4 ? smooth(p) : 0;
      if (s > 0) {                          // เงาบนพื้น จางไปเมื่อเป็นอิสระ
        c.save(); c.translate(x, y + R * 1.42); c.scale(1, .16);
        const g = c.createRadialGradient(0, 0, 0, 0, 0, R * 1.1);
        g.addColorStop(0, `rgba(38,16,44,${.26 * (1 - free * .8)})`); g.addColorStop(1, 'rgba(38,16,44,0)');
        c.fillStyle = g; c.fillRect(-R * 1.1, -R * 1.1, R * 2.2, R * 2.2); c.restore();
      }
      const glow = Math.min(R * 1.75, this.w * .5), h = c.createRadialGradient(x, y, R * .7, x, y, glow);
      const lum = s === 4 ? `255,205,92,${.22 + .5 * free}` : `255,255,255,${.1 + s * .11}`;
      h.addColorStop(0, `rgba(${lum})`); h.addColorStop(1, s === 4 ? 'rgba(255,205,92,0)' : 'rgba(255,255,255,0)');
      c.fillStyle = h; c.beginPath(); c.arc(x, y, glow, 0, TAU); c.fill();

      const ropes = ROPES.map((r, k) => { const st = state(s, k, p); return { r, w: R * .062 * st.w, gone: st.gone, pts: st.gone > 1 ? null : this.rope(k, st, t) }; }).filter(o => o.pts);
      if (s === 0) ROPES.forEach((r, k) => this.stroke(this.tether((k * 3) % 10), false, R * .062, r));
      ropes.forEach(o => this.stroke(o.pts, false, o.w, o.r));
      const [a, b, e] = SHADE[s], g = c.createRadialGradient(x - R * .36, y - R * .42, R * .05, x - R * .1, y - R * .12, R * 1.16);
      g.addColorStop(0, a); g.addColorStop(.5, b); g.addColorStop(1, e);
      c.fillStyle = g; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill();
      if (free) {                           // ดวงจิตกลายเป็นแสง
        const l = c.createRadialGradient(x, y, 0, x, y, R);
        l.addColorStop(0, '#fffefb'); l.addColorStop(.62, '#fffdf4'); l.addColorStop(1, '#ffe9ad');
        c.globalAlpha = free; c.fillStyle = l; c.beginPath(); c.arc(x, y, R + .5, 0, TAU); c.fill(); c.globalAlpha = 1;
      }
      ropes.forEach(o => this.stroke(o.pts, true, o.w, o.r));
    }
  }

  let raf = 0;
  const scenes = $$('canvas[data-scene]').map(cv => new Scene(cv));
  function frame(time) {
    raf = 0;
    const live = scenes.filter(s => s.on);
    live.forEach(s => {
      const to = s.aim();
      s.p = still.matches ? to : Math.abs(to - s.p) < .001 ? to : mix(s.p, to, .09);
      s.draw(time);
    });
    if (live.length && !still.matches && !document.hidden) raf = requestAnimationFrame(frame);
  }
  function wake() { if (!raf) raf = requestAnimationFrame(frame); }
  document.addEventListener('visibilitychange', wake);
  still.addEventListener('change', wake);
})();
