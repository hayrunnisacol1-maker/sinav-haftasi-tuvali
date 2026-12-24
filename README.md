# Sınav Haftası Tuvali

[Vercel’de aç](https://sinav-haftasi-tuvali.vercel.app) · [Tanıtım videosu (75 saniye, sessiz)](docs/Tuval.mp4)

İlk açılışta boş bir pano. Türkçe isteğini yaz veya örneklerden birine dokun. Önizlemede başlığı ve içeriği düzelt. “Tuvale ekle” ile sabitle. Sınav tarihini belirtmediysen kaydetmeden önce seç.

- Geri sayım, görev listesi, not, pomodoro ve konu ilerlemesi.
- Kutuları üst şeritten taşı, sağ alt köşeden boyutlandır. Kalemle düzenle, × ile sil.
- Veriler aynı tarayıcının localStorage alanında kalır. Tarayıcı verilerini silmek panoyu da temizler. Süren pomodoro bitiş saatini saklar.
- Yerel mod sınırlı Türkçe anahtar kelimelerle çalışır. Örneğin “Not: Kitabı al”, “25 dakika pomodoro” veya “Fizik %40”.
- Sağ üstten kendi Gemini API anahtarını girebilirsin. Yalnızca bellekte tutulur, sayfa yenilenince silinir. Bu modda istek doğrudan Google Gemini Flash’a gönderilir. JSON doğrulanır, arayüzü React çizer. Özel bilgi girme.

## Kurulum

Node 22 veya üzeriyle proje klasöründe sırasıyla `npm ci`, `npm test`, `npm run dev`. Üretim derlemesi `npm run build` ile dist dizinine çıkar. Vercel için Vite önayarını kullan. Ortam değişkeni gerekmez.

## Kontrol

Boş panoda her türü önizle, vazgeçince eklenmediğini doğrula. Birer kutu ekle. Görev işaretle, pomodoroyu başlat ve ilerlemeyi değiştir. Taşıma ve boyutlandırmadan sonra yenileyip verileri karşılaştır. Düzenleme ve silmeyi kontrol et. Birim testlerinde Gemini yanıtları taklit edilir.
