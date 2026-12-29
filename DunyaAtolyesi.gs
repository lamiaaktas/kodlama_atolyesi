/**
 * DÜNYA ATÖLYESİ — Kodlama Atölyesi'nin 3B dünya kurma etkinliği (sunucu tarafı)
 *
 * Kurulum (bir kez):
 *  1. Apps Script'te Kodlama Atölyesi projesini açın. Dosyalar → + → Komut dosyası → adı "DunyaAtolyesi" olsun,
 *     bu dosyanın içeriğini yapıştırın. (Code.gs'e dokunmayın; şifreniz orada.)
 *  2. Üstteki işlev listesinden "dunyaKurulum"u seçip Çalıştır'a basın.
 *  3. Dağıt → Dağıtımları yönet → kalem → Sürüm: Yeni sürüm → Dağıt.
 *
 * Öğrencilerin dünyaları, kayıt tablosundaki "Dünyalar" sayfasında; soru kapılarının soruları
 * "Dünya Soruları" sayfasında durur. Sınıf listeleri ve öğretmen şifresi sitenin kendisininkilerdir.
 * Bir öğrenci yalnızca kendi sınıfının dünyalarını gezebilir, yalnızca kendi dünyasını değiştirebilir.
 */

const DN_SAYFA = 'Dünyalar';
const DN_SORU = 'Dünya Soruları';
const DN_BASLIK = ['Güncelleme', 'Sınıf', 'Öğrenci', 'Dünya', 'Kimlik', 'Sürüm', 'Gizli', 'Silindi', 'Resim', 'Kayıt 1', 'Kayıt 2'];
const DN_EN_COK = 6;       // bir öğrencinin en çok dünyası
const DN_PARCA = 45000;
const DN_ADA_EN = 2;
const DN_UZ_EN = 2;
const DN_OZ_EN = 3;         // ortak dünyada bir öğrencinin en çok kaç tasarımı olabilir
const DN_OZ_TOP = 40;       // bir ortak dünyadaki toplam tasarım         // bir öğrenci adasını en çok kaç açık deniz yerine büyütebilir        // ortak dünyada bir öğrencinin en çok kaç adası olabilir    // bir hücreye sığan kayıt uzunluğu
const DN_HAZIR_SORULAR = [
  ['Parolanı kiminle paylaşabilirsin?', 'Ailemle', 'En yakın arkadaşımla', 'Oyundaki herkesle'],
  ['Tanımadığın biri internette adresini sorarsa ne yaparsın?', 'Yazmam, bir büyüğüme söylerim', 'Hemen yazarım', 'Yanlış adres veririm'],
  ['Hangisi güçlü bir paroladır?', 'Mavi7Kedi!Bulut', '123456', 'adım'],
  ['Bir işi adım adım anlatan yönergelere ne denir?', 'Algoritma', 'Klavye', 'Piksel'],
  ['Aynı komutları tekrar tekrar çalıştıran yapıya ne denir?', 'Döngü', 'Ekran', 'Dosya'],
  ['Programdaki hataya ne ad verilir?', 'Bug (hata)', 'Yazıcı', 'Fare'],
  ['Arkadaşına internette kötü mesaj yazılırsa ne yaparsın?', 'Destek olur, bir büyüğe haber veririm', 'Ben de yazarım', 'Görmezden gelirim'],
  ['"Yağmur yağıyorsa şemsiye al" cümlesi hangi yapıya benzer?', 'Koşul (eğer)', 'Döngü', 'Değişken'],
  ['İnternetten aldığın bir resmi ödevinde kullanırken ne yazmalısın?', 'Kaynağını', 'Hiçbir şey', 'Parolanı'],
  ['Oyunda puanı aklında tutan yapıya ne denir?', 'Değişken', 'Döngü', 'Fare']
];

/** Bir kez çalıştırın: tabloda gereken iki sayfayı hazırlar. */
function dunyaKurulum() {
  dnSayfa_();
  dnSoruSayfa_();
  dnNotSayfa_();
  Logger.log('Dünya Atölyesi hazır. Şimdi Dağıt → Dağıtımları yönet → Yeni sürüm yapın.');
}

/* ---------- yardımcılar ---------- */

function dnSayfa_() {
  const t = depo_().tablo;
  let s = t.getSheetByName(DN_SAYFA);
  if (!s) {
    s = t.insertSheet(DN_SAYFA);
    s.getRange('A:K').setNumberFormat('@');
    s.getRange(1, 1, 1, DN_BASLIK.length).setValues([DN_BASLIK]).setFontWeight('bold');
    s.setFrozenRows(1);
    s.hideColumns(9, 3);
  }
  return s;
}

function dnSoruSayfa_() {
  const t = depo_().tablo;
  let s = t.getSheetByName(DN_SORU);
  if (!s) {
    s = t.insertSheet(DN_SORU);
    s.getRange('A:D').setNumberFormat('@');
    s.getRange(1, 1, 1, 4).setValues([['Soru', 'Doğru cevap', 'Yanlış cevap 1', 'Yanlış cevap 2']]).setFontWeight('bold');
    s.setFrozenRows(1);
    s.getRange(2, 1, DN_HAZIR_SORULAR.length, 4).setValues(DN_HAZIR_SORULAR.map(function (r) { return r.map(dnHucre_); }));
  }
  return s;
}

/* Hücreye yazılan metin formül sayılmasın. */
function dnHucre_(v) { v = String(v == null ? '' : v); return /^[=+\-@]/.test(v) ? "'" + v : v; }
function dnMetin_(v, n) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, n); }

function dnOgrenci_(sinif, ogrenci) {
  sinif = String(sinif || '').trim(); ogrenci = String(ogrenci || '').trim();
  const c = siniflariGetir().filter(function (x) { return x.ad === sinif; })[0];
  if (!c || c.ogrenciler.indexOf(ogrenci) < 0) throw new Error('Sınıf ya da öğrenci listede yok.');
  return { sinif: sinif, ogrenci: ogrenci };
}

function dnKimlik_(id) {
  id = String(id || '');
  if (!/^w[a-z0-9]{6,30}$/.test(id)) throw new Error('Dünya kimliği hatalı.');
  return id;
}

/* İlk 8 sütun; resim ve kayıt sütunları yalnızca gerektiğinde okunur. */
function dnSatirlar_(s) {
  const n = s.getLastRow() - 1;
  if (n < 1) return [];
  return s.getRange(2, 1, n, 8).getValues().map(function (r, i) {
    return { satir: i + 2, tarih: r[0] instanceof Date ? Utilities.formatDate(r[0], SAAT_DILIMI, 'yyyy-MM-dd HH:mm') : String(r[0]),
      sinif: String(r[1]), ogrenci: String(r[2]), ad: String(r[3]), id: String(r[4]), surum: Number(r[5]) || 0, gizli: !!String(r[6]), silindi: !!String(r[7]) };
  }).filter(function (x) { return x.id; });
}

function dnBul_(s, id) {
  return dnSatirlar_(s).filter(function (x) { return x.id === id; })[0] || null;
}

function dnKayit_(s, satir) {
  const v = s.getRange(satir, 10, 1, 2).getValues()[0];
  return String(v[0]) + String(v[1]);
}

function dnResimli_(s, liste) {
  if (!liste.length) return [];
  const ilk = liste[0].satir, son = liste[liste.length - 1].satir;
  const r = s.getRange(ilk, 9, son - ilk + 1, 1).getValues();
  return liste.map(function (x) {
    return { id: x.id, ad: x.ad, sinif: x.sinif, ogrenci: x.ogrenci, tarih: x.tarih, surum: x.surum, gizli: x.gizli, silindi: x.silindi, resim: String(r[x.satir - ilk][0]) };
  }).reverse();
}

/* ---------- öğrenci ---------- */

/** Öğrencinin kendi dünyaları ve soru kapılarının soruları. */
function dunyalarim(sinif, ogrenci) {
  const k = dnOgrenci_(sinif, ogrenci), s = dnSayfa_();
  const l = dnSatirlar_(s).filter(function (x) { return x.sinif === k.sinif && x.ogrenci === k.ogrenci && !x.silindi; });
  return { dunyalar: dnResimli_(s, l), sorular: dnSorular_(), ortak: dunyaOrtakDurum(k.sinif) };
}

/** Sınıf arkadaşlarının dünyaları (öğretmenin gizledikleri görünmez). */
function dunyaGaleri(sinif, ogrenci) {
  const k = dnOgrenci_(sinif, ogrenci), s = dnSayfa_();
  return dnResimli_(s, dnSatirlar_(s).filter(function (x) { return x.sinif === k.sinif && x.ogrenci !== k.ogrenci && !x.silindi && !x.gizli; }));
}

function dunyaAc(sinif, ogrenci, id) {
  const k = dnOgrenci_(sinif, ogrenci), s = dnSayfa_(), x = dnBul_(s, dnKimlik_(id));
  if (!x || x.silindi || x.sinif !== k.sinif || (x.gizli && x.ogrenci !== k.ogrenci)) throw new Error('Bu dünya artık açık değil.');
  return { id: x.id, ad: x.ad, ogrenci: x.ogrenci, surum: x.surum, kayit: dnKayit_(s, x.satir) };
}

/**
 * v: { id, ad, kayit, resim, surum, zorla }
 * surum, öğrencinin elindeki sürümdür. Dünya bu arada başka bir cihazda değiştiyse
 * üzerine yazılmaz, { cakisma: true } döner.
 */
function dunyaKaydet(sinif, ogrenci, v) {
  const k = dnOgrenci_(sinif, ogrenci), id = dnKimlik_(v && v.id);
  const kayit = String(v.kayit || ''), resim = String(v.resim || '');
  if (!/^DUNYA[JZ][\w+\/=]+$/.test(kayit)) throw new Error('Dünya kaydı hatalı.');
  if (kayit.length > DN_PARCA * 2) throw new Error('Bu dünya çok büyük, kaydedilemedi.');
  const resimYaz = /^data:image\/jpeg;base64,[\w+\/=]+$/.test(resim) && resim.length < 45000;
  const ad = dnMetin_(v.ad, 40) || 'Adsız dünya';
  const s = dnSayfa_(), kilit = LockService.getScriptLock();
  kilit.waitLock(25000);
  try {
    const hepsi = dnSatirlar_(s), x = hepsi.filter(function (y) { return y.id === id; })[0];
    const simdi = Utilities.formatDate(new Date(), SAAT_DILIMI, 'yyyy-MM-dd HH:mm');
    let satir, surum;
    if (x) {
      if (x.sinif !== k.sinif || x.ogrenci !== k.ogrenci) throw new Error('Bu dünya senin değil.');
      if (x.silindi) throw new Error('Bu dünya silinmiş.');
      if (!v.zorla && x.surum !== (Number(v.surum) || 0)) {
        if (dnKayit_(s, x.satir) === kayit) return { surum: x.surum };
        return { cakisma: true, surum: x.surum };
      }
      satir = x.satir; surum = x.surum + 1;
    } else {
      if (hepsi.filter(function (y) { return y.sinif === k.sinif && y.ogrenci === k.ogrenci && !y.silindi; }).length >= DN_EN_COK)
        throw new Error('En çok ' + DN_EN_COK + ' dünyan olabilir. Yenisi için birini sil.');
      satir = s.getLastRow() + 1; surum = 1;
      if (satir > s.getMaxRows()) s.insertRowsAfter(s.getMaxRows(), 50);
    }
    s.getRange(satir, 10, 1, 2).setNumberFormat('@').setValues([[kayit.slice(0, DN_PARCA), kayit.slice(DN_PARCA)]]);
    s.getRange(satir, 1, 1, 6).setNumberFormat('@').setValues([[simdi, dnHucre_(k.sinif), dnHucre_(k.ogrenci), dnHucre_(ad), id, String(surum)]]);
    if (resimYaz) s.getRange(satir, 9).setValue(resim);
    SpreadsheetApp.flush();
    return { surum: surum };
  } finally {
    kilit.releaseLock();
  }
}

/** Silinen dünya tabloda kalır; öğretmen panelden geri getirebilir. */
function dunyaSil(sinif, ogrenci, id) {
  const k = dnOgrenci_(sinif, ogrenci), s = dnSayfa_(), x = dnBul_(s, dnKimlik_(id));
  if (!x) return true;
  if (x.sinif !== k.sinif || x.ogrenci !== k.ogrenci) throw new Error('Bu dünya senin değil.');
  s.getRange(x.satir, 8).setValue('Evet');
  return true;
}

/* ---------- sorular ---------- */

function dnSorular_() {
  const c = CacheService.getScriptCache(), hit = c.get('dn:soru');
  if (hit) return JSON.parse(hit);
  const s = dnSoruSayfa_(), n = s.getLastRow() - 1;
  const l = n < 1 ? [] : s.getRange(2, 1, n, 4).getValues().map(function (r) { return r.map(function (x) { return dnMetin_(x, 200); }); })
    .filter(function (r) { return r[0] && r[1] && (r[2] || r[3]); }).slice(0, 200);
  try { c.put('dn:soru', JSON.stringify(l), 300); } catch (e) {}
  return l;
}

function dunyaSorulari(sifre) {
  sifreKontrol_(sifre);
  CacheService.getScriptCache().remove('dn:soru');
  return dnSorular_();
}

/** liste: [[soru, doğru, yanlış1, yanlış2], ...] */
function dunyaSorulariKaydet(sifre, liste) {
  sifreKontrol_(sifre);
  const l = (liste || []).slice(0, 200).map(function (r) { return [0, 1, 2, 3].map(function (i) { return dnMetin_(r[i], i ? 80 : 200); }); })
    .filter(function (r) { return r[0] && r[1] && (r[2] || r[3]); });
  const kilit = LockService.getScriptLock();
  kilit.waitLock(20000);
  try {
    const s = dnSoruSayfa_(), n = s.getLastRow() - 1;
    if (n > 0) s.getRange(2, 1, n, 4).clearContent();
    if (l.length) s.getRange(2, 1, l.length, 4).setNumberFormat('@').setValues(l.map(function (r) { return r.map(dnHucre_); }));
    SpreadsheetApp.flush();
  } finally {
    kilit.releaseLock();
  }
  CacheService.getScriptCache().remove('dn:soru');
  return dnSorular_();
}

/* ---------- öğretmen ---------- */

function dunyaPanel(sifre, sinif) {
  sifreKontrol_(sifre);
  const s = dnSayfa_();
  return dnResimli_(s, dnSatirlar_(s).filter(function (x) { return x.sinif === String(sinif || '').trim(); }));
}

function dunyaPanelAc(sifre, id) {
  sifreKontrol_(sifre);
  const s = dnSayfa_(), x = dnBul_(s, dnKimlik_(id));
  if (!x) throw new Error('Dünya bulunamadı.');
  return { id: x.id, ad: x.ad, sinif: x.sinif, ogrenci: x.ogrenci, tarih: x.tarih, kayit: dnKayit_(s, x.satir) };
}

/** alan: "gizli" (sınıf galerisinde görünmesin) ya da "silindi" (geri getirmek için false). */
function dunyaDurum(sifre, id, alan, deger) {
  sifreKontrol_(sifre);
  const s = dnSayfa_(), x = dnBul_(s, dnKimlik_(id));
  if (!x) throw new Error('Dünya bulunamadı.');
  s.getRange(x.satir, alan === 'silindi' ? 8 : 7).setValue(deger ? 'Evet' : '');
  return true;
}

/* ===================== Ortak dünya =====================
   Her sınıfın takımadası: ortada herkesin kurabildiği sınıf meydanı, çevresinde her öğrencinin kendi adası.
   Bir adaya sahibi ve sahibinin izin verdiği arkadaşları parça koyabilir; gezmek herkese açıktır.
   Öğrencilerin değişiklikleri birkaç saniyede bir buraya gelir,
   önbellekte sıraya konur ve herkese aynı sırayla dağıtılır. Yaklaşık 20 saniyede bir Drive'daki
   "Kodlama Çalışmaları/Ortak Dünyalar" klasöründeki dosyaya yazılır.
   durum: "kapali" (öğrenci görmez) · "kur" (birlikte kurulur) · "oyna" (yalnızca oynanır) */

const DN_DURUMLAR = ['kapali', 'kur', 'oyna'];

const DN_EN = 168, DN_ADA = 24;   // dünya 7 x 7 ada yeri, her biri 24 x 24 kare
const DN_BICIM = 2;               // kayıt biçimi; eski biçimdeki dünyanın dosyası Drive'da kalır, yenisi açılır

/* Ayarlar her birkaç saniyede bir okunduğu için önbellekten verilir. */
function dnOzellik_(ad) {
  const c = CacheService.getScriptCache(), hit = c.get('dnz:' + ad);
  if (hit) return JSON.parse(hit);
  let v = {};
  try { v = JSON.parse(PropertiesService.getScriptProperties().getProperty(ad) || '{}') || {}; } catch (e) { v = {}; }
  c.put('dnz:' + ad, JSON.stringify(v), 1800);
  return v;
}
function dnOzellikYaz_(ad, v) {
  PropertiesService.getScriptProperties().setProperty(ad, JSON.stringify(v));
  CacheService.getScriptCache().put('dnz:' + ad, JSON.stringify(v), 1800);
}
function dnOrtakHarita_() { return dnOzellik_('DN_ORTAK'); }
function dnOrtakYaz_(h) { dnOzellikYaz_('DN_ORTAK', h); }

/* Ada planı: { v: sürüm, a: ['', 'Ada Yıldız', ...], i: { "1": [2, 5] } }
   a'daki sıra ada numarasıdır (0: meydan); i, hangi adada hangi arkadaşların kurabildiğini tutar. */
function dnPlan_(f) { return dnOzellik_('DNP_' + f); }

/* Ada numarasının haritadaki yeri. Sayfadaki "yerler" ile aynı sıra olmalı. */
function dnYerler_() {
  const l = [];
  for (let z = 0; z < 7; z++) for (let x = 0; x < 7; x++) l.push([x, z]);
  const h = function (q) { const a = Math.abs(q[0] - 3), b = Math.abs(q[1] - 3); return Math.max(a, b) * 1000 + a * a + b * b; };
  l.sort(function (a, b) { return h(a) - h(b) || a[1] - b[1] || a[0] - b[0]; });
  const m = {};
  l.forEach(function (q, i) { m[q[0] + q[1] * 7] = i; });
  return m;
}

/* Ada yerleri: plan.y[n] n numaralı adanın yer numarası (yoksa n); plan.u {yer: ada} adaya katılmış (büyütülmüş) açık deniz yerleri. */
function dnSlot_(p, n) { return p.y && p.y[n] != null ? Number(p.y[n]) : n; }
function dnHarita_(p) {
  const h = {};
  for (let n = 0; n < p.a.length; n++) h[dnSlot_(p, n)] = n;
  Object.keys(p.u || {}).forEach(function (k) { h[k] = Number(p.u[k]); });
  return h;
}
function dnYerListe_() {
  const m = dnYerler_(), l = [];
  Object.keys(m).forEach(function (k) { l[m[k]] = [Number(k) % 7, Math.floor(Number(k) / 7)]; });
  return l;
}
/* Yeni adayı ilk boş yere koyar. Boş yer yoksa false. */
function dnAdaEkle_(p, ad) {
  const h = dnHarita_(p);
  let s = -1;
  for (let q = 0; q < 49; q++) if (h[q] === undefined) { s = q; break; }
  if (s < 0) return false;
  p.y = p.y || {};
  p.y[p.a.length] = s;
  p.a.push(ad);
  return true;
}

function dnKilit_(fn, sure) {
  const k = LockService.getScriptLock();
  if (!k.tryLock(sure || 10000)) throw new Error('Sunucu şu an yoğun.');
  try { return fn(); } finally { k.releaseLock(); }
}

function dunyaOrtakDurum(sinif) {
  const o = dnOrtakHarita_()[String(sinif || '').trim()];
  return o ? o.d : 'kapali';
}

function dunyaOrtakAyar(sifre, sinif, durum) {
  sifreKontrol_(sifre);
  sinif = String(sinif || '').trim();
  if (DN_DURUMLAR.indexOf(durum) < 0) throw new Error('Geçersiz durum.');
  if (!siniflariGetir().some(function (c) { return c.ad === sinif; })) throw new Error('Sınıf bulunamadı.');
  return dnKilit_(function () {
    const h = dnOrtakHarita_();
    if (!h[sinif] || !h[sinif].f || h[sinif].b !== DN_BICIM) h[sinif] = { f: dnOrtakDosya_(sinif), b: DN_BICIM };
    h[sinif].d = durum;
    dnOrtakYaz_(h);
    return durum;
  });
}

/** Yeni, boş bir ortak dünya başlatır. Eskisinin dosyası Drive'da kalır. */
function dunyaOrtakSifirla(sifre, sinif) {
  sifreKontrol_(sifre);
  sinif = String(sinif || '').trim();
  return dnKilit_(function () {
    const h = dnOrtakHarita_(), o = h[sinif];
    if (!o) throw new Error('Bu sınıfın ortak dünyası henüz açılmadı.');
    try { dnOrtakBosalt_(o.f); } catch (e) {}
    PropertiesService.getScriptProperties().deleteProperty('DNP_' + o.f);
    o.f = dnOrtakDosya_(sinif); o.b = DN_BICIM;
    dnOrtakYaz_(h);
    return true;
  });
}

function dnOrtakDosya_(sinif) {
  const k = altKlasor_(depo_().klasor, 'Ortak Dünyalar');
  const ad = temizAd_(sinif) + ' - ' + Utilities.formatDate(new Date(), SAAT_DILIMI, 'yyyy-MM-dd HH.mm') + '.json';
  const id = k.createFile(ad, JSON.stringify({ sira: 0, hucre: [] }), 'application/json').getId();
  const s = siniflariGetir().filter(function (x) { return x.ad === sinif; })[0];
  dnOzellikYaz_('DNP_' + id, { v: 1, a: [''].concat((s ? s.ogrenciler : []).slice(0, 48)), i: {} });
  return id;
}

function dnOrtakOku_(f) {
  return JSON.parse(DriveApp.getFileById(f).getBlob().getDataAsString('UTF-8'));
}

/* Sıradaki numara. Önbellek boşalmışsa dosyadakinden epey ileri atlanır; geride kalan ekranlar dünyayı baştan yükler.
   Kilit içinde çağrılmalı. */
function dnOrtakSira_(f) {
  const c = CacheService.getScriptCache(), v = c.get('dno:' + f + ':s');
  if (v != null) return Number(v);
  const d = dnOrtakOku_(f);
  d.sira += 1000;
  DriveApp.getFileById(f).setContent(JSON.stringify(d));
  const o = {}; o['dno:' + f + ':s'] = String(d.sira); o['dno:' + f + ':y'] = String(d.sira);
  c.putAll(o, 21600);
  return d.sira;
}

/* Önbellekteki değişiklikleri dosyaya işler. Kilit içinde çağrılmalı. */
function dnOrtakBosalt_(f) {
  const c = CacheService.getScriptCache(), P = 'dno:' + f + ':', son = dnOrtakSira_(f), d = dnOrtakOku_(f);
  c.put(P + 'm', '1', 20);
  if (d.sira >= son) return d;
  const anahtar = [];
  for (let i = d.sira + 1; i <= son; i++) anahtar.push(P + 'b' + i);
  const g = c.getAll(anahtar), m = new Map(d.hucre.map(function (h) { return [h[0], h]; }));
  anahtar.forEach(function (a) {
    if (!g[a]) return;
    const b = JSON.parse(g[a]);
    b[1].forEach(function (p) { m.delete(p[0]); m.set(p[0], p.length > 1 && p[1] ? [p[0], p[1], p[2], p[3], b[0]] : [p[0], 0]); });
  });
  d.hucre = Array.from(m.values());
  d.sira = son;
  DriveApp.getFileById(f).setContent(JSON.stringify(d));
  c.put(P + 'y', String(son), 21600);
  return d;
}

function dnOrtakTemiz_(ops) {
  return (Array.isArray(ops) ? ops : []).slice(0, 800).filter(function (p) {
    return Array.isArray(p) && Number.isInteger(p[0]) && p[0] >= 0 && p[0] < DN_EN * DN_EN * 16 && (!p[1] || /^[a-z_]{2,12}$/.test(p[1]));
  }).map(function (p) {
    if (!p[1]) return [p[0], 0];
    const d = p[3] && typeof p[3] === 'object' && JSON.stringify(p[3]).length < 1500 ? p[3] : 0;
    return [p[0], p[1], Number(p[2]) & 3, d];
  });
}

/** v: { oda, sira, ops, bitti, yer:[x,y,z], iz: { c, h, n, p } (oynarken karakterin izi), pv: plan sürümü, iste: 'ada sahibi', izin: { kim, ver } } — değişiklikleri alır, arkadaşlarınkini geri verir. */
function dunyaOrtakEsle(sinif, ogrenci, v) {
  const k = dnOgrenci_(sinif, ogrenci);
  return dnOrtakEsle_(k.sinif, k.ogrenci, v || {}, false);
}
function dunyaOrtakOgretmen(sifre, sinif, v) {
  sifreKontrol_(sifre);
  return dnOrtakEsle_(String(sinif || '').trim(), 'Öğretmen', v || {}, true);
}

/* Oynayan karakterin görünüşü ve son saniyelerdeki izi. */
function dnIz_(iz) {
  if (!iz || !Array.isArray(iz.p)) return [];
  const p = iz.p.slice(-30).filter(function (a) { return Array.isArray(a) && a.length === 4 && a.every(function (x) { return typeof x === 'number' && isFinite(x); }); });
  return p.length ? [{ c: Number(iz.c) || 0, h: String(iz.h || '').slice(0, 10), n: Number(iz.n) || 0, p: p }] : [];
}

function dnOrtakEsle_(sinif, kim, v, ogretmen) {
  let o = dnOrtakHarita_()[sinif];
  if (!o || !o.f || (o.d === 'kapali' && !ogretmen)) return { durum: 'kapali', bicim: DN_BICIM };
  if (o.b !== DN_BICIM) {
    o = dnKilit_(function () {
      const h = dnOrtakHarita_(), x = h[sinif];
      if (x.b !== DN_BICIM) { x.f = dnOrtakDosya_(sinif); x.b = DN_BICIM; dnOrtakYaz_(h); }
      return x;
    });
  }
  const c = CacheService.getScriptCache(), f = o.f, P = 'dno:' + f + ':';
  const ayni = v.oda === f;
  let plan = dnPlan_(f), no = plan.a.indexOf(kim);
  if (no < 0 && !ogretmen) {
    plan = dnKilit_(function () {
      const p = dnPlan_(f);
      if (p.a.indexOf(kim) < 0) { if (!dnAdaEkle_(p, kim)) throw new Error('Bu dünyada boş ada kalmadı.'); p.v++; dnOzellikYaz_('DNP_' + f, p); }
      return p;
    });
    no = plan.a.indexOf(kim);
  }
  if (!ogretmen && v.izin && v.izin.kim) plan = dnKilit_(function () {
    const p = dnPlan_(f), g = p.a.indexOf(String(v.izin.kim));
    if (g > 0 && g !== no) {
      const l = (p.i[no] || []).filter(function (x) { return x !== g; });
      if (v.izin.ver) l.push(g);
      if (l.length) p.i[no] = l; else delete p.i[no];
      p.v++; dnOzellikYaz_('DNP_' + f, p);
      c.remove(P + 'r' + no + '_' + g);
      c.put(P + 'c' + g, JSON.stringify([kim, !!v.izin.ver]), 120);
    }
    return p;
  });
  if (!ogretmen && v.iste) { const g = plan.a.indexOf(String(v.iste)); if (g > 0 && g !== no) c.put(P + 'r' + g + '_' + no, '1', 7200); }
  // Her öğrenci bir ada daha alabilir (en çok DN_ADA_EN). Yeni ada, plan.a'ya aynı adın bir kez daha eklenmesidir.
  let adaHata = '';
  // Öğretmen sınıf adası ekler: sahibi boş ('') olan adayı herkes kurar (0 numara sınıf meydanı).
  if (ogretmen && v.yeniSinifAda) plan = dnKilit_(function () {
    const p = dnPlan_(f);
    if (!dnAdaEkle_(p, '')) adaHata = 'Takımadada boş ada yeri kalmadı.';
    else { p.v++; dnOzellikYaz_('DNP_' + f, p); }
    return p;
  });
  // Adayı büyütme: komşu açık deniz yeri adaya katılır (öğrenci en çok DN_UZ_EN yer).
  if (Array.isArray(v.uzat)) plan = dnKilit_(function () {
    const p = dnPlan_(f), h = dnHarita_(p), s = Number(v.uzat[0]), n = Number(v.uzat[1]), l = dnYerListe_();
    if (!(s >= 0 && s < 49) || h[s] !== undefined || !(n >= 0 && n < p.a.length)) { adaHata = 'Burası artık boş değil.'; return p; }
    if (ogretmen ? p.a[n] !== '' : p.a[n] !== kim) { adaHata = 'Yalnızca kendi adanı büyütebilirsin.'; return p; }
    if (!ogretmen && Object.keys(p.u || {}).filter(function (k) { return p.a[p.u[k]] === kim; }).length >= DN_UZ_EN) { adaHata = 'Adanı en çok ' + DN_UZ_EN + ' kez büyütebilirsin.'; return p; }
    const komsu = Object.keys(h).some(function (k) { if (h[k] !== n) return false; const a = l[Number(k)], b = l[s]; return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1; });
    if (!komsu) { adaHata = 'Bu deniz adanın yanında değil.'; return p; }
    p.u = p.u || {}; p.u[s] = n; p.v++; dnOzellikYaz_('DNP_' + f, p);
    return p;
  });
  if (!ogretmen && v.yeniAda) plan = dnKilit_(function () {
    const p = dnPlan_(f), say = p.a.filter(function (x) { return x === kim; }).length;
    if (say >= DN_ADA_EN) adaHata = 'Zaten ' + DN_ADA_EN + ' adan var.';
    else if (!dnAdaEkle_(p, kim)) adaHata = 'Takımadada boş ada yeri kalmadı.';
    else { p.v++; dnOzellikYaz_('DNP_' + f, p); }
    return p;
  });

  // Tasarımlar (öğrencilerin küplerle yaptığı eşyalar): ortak dosyada d.oz içinde saklanır; plan.ozv değişince ekranlar yeniden alır.
  let ozHata = '';
  if (ayni && (o.d === 'kur' || ogretmen) && (v.ozKaydet || v.ozSil)) plan = dnKilit_(function () {
    const d = dnOrtakOku_(f); d.oz = d.oz || {};
    if (v.ozSil) {
      const k = String(v.ozSil);
      if (d.oz[k] && (ogretmen || d.oz[k].w === kim)) delete d.oz[k];
    }
    if (v.ozKaydet && v.ozKaydet.o) {
      const k = String(v.ozKaydet.k || ''), x = v.ozKaydet.o, js = JSON.stringify(x);
      if (!/^oz[a-z]{3,10}$/.test(k) || js.length > 16000 || !Array.isArray(x.v)) ozHata = 'Tasarım kaydedilemedi.';
      else if (d.oz[k] && d.oz[k].w !== kim && !ogretmen) ozHata = 'Bu tasarımı yalnızca yapan kişi değiştirebilir.';
      else if (!d.oz[k] && !ogretmen && Object.keys(d.oz).filter(function (q) { return d.oz[q].w === kim; }).length >= DN_OZ_EN) ozHata = 'Adalarda en çok ' + DN_OZ_EN + ' tasarım yapabilirsin.';
      else if (!d.oz[k] && Object.keys(d.oz).length >= DN_OZ_TOP) ozHata = 'Sınıfın tasarım yeri doldu.';
      else d.oz[k] = { ad: String(x.ad || '').slice(0, 24), b: Number(x.b) || 1, v: x.v.slice(0, 400), kod: x.kod || {}, w: d.oz[k] ? d.oz[k].w : kim };
    }
    DriveApp.getFileById(f).setContent(JSON.stringify(d));
    try { c.put(P + 'oz', JSON.stringify(d.oz), 21600); } catch (e) { c.remove(P + 'oz'); }
    const p = dnPlan_(f); p.ozv = (p.ozv || 0) + 1; p.v++; dnOzellikYaz_('DNP_' + f, p);
    return p;
  });

  let ops = ayni && (o.d === 'kur' || ogretmen) ? dnOrtakTemiz_(v.ops) : [];
  if (ops.length && !ogretmen) {
    const yer = dnYerler_(), har = dnHarita_(plan);
    ops = ops.filter(function (p) {
      const a = har[yer[Math.floor(p[0] % DN_EN / DN_ADA) + 7 * Math.floor(Math.floor(p[0] / DN_EN) % DN_EN / DN_ADA)]];
      return (a >= 0 && plan.a[a] === '') || (a > 0 && plan.a[a] === kim) || (a > 0 && (plan.i[plan.a.indexOf(plan.a[a])] || []).indexOf(no) >= 0);
    });
  }
  if (ops.length) {
    dnKilit_(function () {
      const s = dnOrtakSira_(f) + 1, y = {};
      y[P + 'b' + s] = JSON.stringify([kim, ops]);
      c.putAll(y, 180);
      c.put(P + 's', String(s), 21600);
    });
  }
  if (v.bitti) c.remove(P + 'k' + kim);
  else if (Array.isArray(v.yer)) c.put(P + 'k' + kim, JSON.stringify(v.yer.slice(0, 3).map(Number).concat(dnIz_(v.iz))), 20);

  // ara sıra dosyaya yaz
  const sira0 = c.get(P + 's');
  if (sira0 != null && c.get(P + 'y') !== sira0 && (v.bitti || !c.get(P + 'm'))) {
    try { dnKilit_(function () { dnOrtakBosalt_(f); }, v.bitti ? 8000 : 50); } catch (e) {}
  }
  if (v.bitti) return { durum: o.d, bicim: DN_BICIM };

  const sonuc = { durum: o.d, oda: f, bicim: DN_BICIM };
  if (adaHata) sonuc.adaHata = adaHata;
  if (ozHata) sonuc.ozHata = ozHata;
  if (v.ozv !== undefined && Number(v.ozv) !== (plan.ozv || 0)) {
    let z = c.get(P + 'oz');
    if (!z) { z = JSON.stringify(dnOrtakOku_(f).oz || {}); try { c.put(P + 'oz', z, 21600); } catch (e) {} }
    sonuc.oz = JSON.parse(z); sonuc.ozv = plan.ozv || 0;
  }
  const adlar = plan.a.slice(1).concat('Öğretmen').filter(function (a, i, l) { return a && a !== kim && l.indexOf(a) === i; });
  const sor = adlar.map(function (a) { return P + 'k' + a; });
  if (!ogretmen) { plan.a.forEach(function (a, i) { if (i && i !== no) sor.push(P + 'r' + no + '_' + i); }); sor.push(P + 'c' + no); }
  const bul = c.getAll(sor);
  sonuc.kisiler = adlar.filter(function (a) { return bul[P + 'k' + a]; }).map(function (a) { return [a, JSON.parse(bul[P + 'k' + a])]; });
  if (!ogretmen) {
    sonuc.istekler = plan.a.filter(function (a, i) { return i && bul[P + 'r' + no + '_' + i]; });
    if (bul[P + 'c' + no]) { sonuc.cevap = JSON.parse(bul[P + 'c' + no]); c.remove(P + 'c' + no); }
  }
  if (!ayni || Number(v.pv) !== plan.v) sonuc.plan = plan;
  const once = Number(v.sira), son = c.get(P + 's');
  if (ayni && once >= 0 && son != null && Number(son) >= once && Number(son) - once <= 150) {
    const anahtar = [];
    for (let i = once + 1; i <= Number(son); i++) anahtar.push(P + 'b' + i);
    const g = anahtar.length ? c.getAll(anahtar) : {};
    if (anahtar.every(function (a) { return g[a]; })) {
      sonuc.sira = Number(son);
      sonuc.ops = anahtar.map(function (a) { return JSON.parse(g[a]); });
      return sonuc;
    }
  }
  const d = dnKilit_(function () { return dnOrtakBosalt_(f); }, 15000);
  sonuc.sira = d.sira;
  sonuc.hucre = d.hucre;
  return sonuc;
}

/* ===================== YZ'ye notlar =====================
   Öğrencilerin "şu eklensin, bu değişsin" notları. Tablodaki "YZ Notları" sayfasında toplanır. */

function dnNotSayfa_() {
  const t = depo_().tablo;
  let s = t.getSheetByName('YZ Notları');
  if (!s) {
    s = t.insertSheet('YZ Notları');
    s.getRange('A:G').setNumberFormat('@');
    s.getRange(1, 1, 1, 7).setValues([['Tarih', 'Sınıf', 'Öğrenci', 'Konu', 'Not', 'Yapıldı', 'Kimlik']]).setFontWeight('bold');
    s.setFrozenRows(1);
  }
  return s;
}

function dnNotlar_(s) {
  const n = s.getLastRow() - 1;
  if (n < 1) return [];
  return s.getRange(2, 1, n, 7).getValues().map(function (r, i) {
    return { satir: i + 2, tarih: r[0] instanceof Date ? Utilities.formatDate(r[0], SAAT_DILIMI, 'yyyy-MM-dd HH:mm') : String(r[0]),
      sinif: String(r[1]), ogrenci: String(r[2]), tur: String(r[3]), metin: String(r[4]), yapildi: !!String(r[5]), id: String(r[6]) };
  }).filter(function (x) { return x.metin; });
}

/** v: { id, tur, metin } */
function dunyaNotBirak(sinif, ogrenci, v) {
  const k = dnOgrenci_(sinif, ogrenci), id = dnKimlik_(v && v.id), metin = dnMetin_(v.metin, 300);
  if (metin.length < 3) throw new Error('Not boş.');
  return dnKilit_(function () {
    const s = dnNotSayfa_(), l = dnNotlar_(s);
    if (l.some(function (x) { return x.id === id; })) return true;
    if (l.filter(function (x) { return !x.yapildi && x.sinif === k.sinif && x.ogrenci === k.ogrenci; }).length >= 20)
      throw new Error('En çok 20 notun bekleyebilir. Öğretmenin okuyunca yenisini yazabilirsin.');
    const satir = s.getLastRow() + 1;
    if (satir > s.getMaxRows()) s.insertRowsAfter(s.getMaxRows(), 50);
    s.getRange(satir, 1, 1, 7).setNumberFormat('@').setValues([[Utilities.formatDate(new Date(), SAAT_DILIMI, 'yyyy-MM-dd HH:mm'),
      dnHucre_(k.sinif), dnHucre_(k.ogrenci), dnHucre_(dnMetin_(v.tur, 30)), dnHucre_(metin), '', id]]);
    return true;
  });
}

function dunyaNotlari(sifre) {
  sifreKontrol_(sifre);
  return dnNotlar_(dnNotSayfa_()).reverse().slice(0, 500);
}

function dunyaNotDurum(sifre, id, yapildi) {
  sifreKontrol_(sifre);
  const s = dnNotSayfa_(), x = dnNotlar_(s).filter(function (y) { return y.id === String(id); })[0];
  if (!x) throw new Error('Not bulunamadı.');
  s.getRange(x.satir, 6).setValue(yapildi ? 'Evet' : '');
  return true;
}
