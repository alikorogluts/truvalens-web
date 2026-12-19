# TruvaLens · Web istemcisi

Deepfake tespit platformunun Next.js 16 tabanlı kullanıcı arayüzü.

---

```mermaid
flowchart LR
    A[Görsel seç] --> B[Yükle]
    B --> C[Analizi izle]
    C -->|Tamamlandı| D[Raporu aç]
    C -->|Başarısız| E[Yeniden dene]
    E --> B
```


## Uygulama ekranı

Next.js uygulamasının yerel olarak çalıştırılmış gerçek ana ekranı. Yalıtılmış test API'si boş analiz geçmişi döndürür; bu görüntü model çıkarımının veya canlı API bağlantısının doğrulanması değildir.

[![TruvaLens görsel yükleme ve analiz geçmişi](docs/screenshots/analysis-home.jpg)](docs/screenshots/analysis-home.jpg)

## Teknoloji Yığını

| Katman | Teknoloji |
|---|---|
| Framework | Next.js 16 (App Router) |
| Dil | TypeScript |
| Stil | Tailwind CSS + CSS Custom Properties |
| Animasyon | Framer Motion |
| İkonlar | Lucide React |
| Bildirimler | Sonner |
| Görsel yükleme | react-dropzone |
| HTTP | Axios |

---

## Kurulum

Node.js 22.12 veya üzerini ve npm kullan. [ASP.NET Core API](https://github.com/alikorogluts/truvalens-api) ile [Python analiz servisi](https://github.com/alikorogluts/truvalens-worker) ayrı çalışır.

Proje kökündeki `.env.local` dosyasına geliştirme API'sinin adresini ve API'deki `JWT_CLIENT_TOKEN` ile eşleşen istemci değerini ekle.

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_CLIENT_TOKEN=replace-with-local-client-id
```

`NEXT_PUBLIC_` değerleri tarayıcıdan okunabilir. JWT imzalama anahtarını veya Supabase sunucu anahtarını bu dosyada istemciye açma. API'nin `ALLOWED_ORIGINS` ayarında geliştirme adresine izin ver.

```sh
npm ci
npm run dev
```

[Uygulamayı aç](http://localhost:3000). Örnek bir görsel yükle ve geçmiş listesinden aynı analizin detayına dön. Üretim derlemesi için `npm run lint` ve `npm run build` çalıştır.

## Proje yapısı

- [Ana sayfa](app/page.tsx) yükleme ve geçmiş bileşenlerini bir araya getirir.
- [Hook'lar](hooks) yükleme, yeniden deneme ve sonuç sorgulamayı yönetir.
- [Axios yapılandırması](lib/axios.ts) istek adresini, çerezleri ve istemci başlıklarını ayarlar.
- [Tipler](types/analysis.types.ts) analiz yanıtlarının alanlarını tanımlar.

## Design Token Sistemi

Tüm renkler, boşluklar ve gölgeler `globals.css`'deki CSS custom property'ler üzerinden yönetilir. Light/dark mode `@media (prefers-color-scheme)` ile otomatik çalışır — JavaScript gerekmez.

### Renk Token'ları

```css
/* Arka plan katmanları */
--bg-page      /* Sayfa arka planı */
--bg-card      /* Kart yüzeyi */
--bg-raised    /* Kart içi yükseltilmiş alan */
--bg-sunken    /* Çukur / inset alan */

/* Sınırlar */
--border-dim     /* Çok hafif ayraç */
--border-base    /* Standart kart sınırı */
--border-bold    /* Vurgulu sınır */
--border-accent  /* Yeşil accent sınırı */

/* Metin */
--t1   /* Başlık / vurgu */
--t2   /* Gövde / ikincil */
--t3   /* İpucu / devre dışı */

/* Semantik renkler */
--green / --green-soft
--red   / --red-soft
--yellow / --yellow-soft
--blue  / --blue-soft
```

### Radius Token'ları

```css
--r1: 6px    /* Buton içi eleman */
--r2: 10px   /* Küçük kart/pill */
--r3: 16px   /* Orta kart */
--r4: 22px   /* Ana kart */
--r5: 30px   /* Upload alanı */
```

---

## Mimari Prensipler

### Single Responsibility
Her bileşen tek bir iş yapar:

| Bileşen | Sorumluluk |
|---|---|
| `ImageUpload` | Dosya seçme ve yükleme |
| `StatusPanel` | Durum gösterimi |
| `GaugeChart` | Sadece radial gauge render |
| `ScoreBar` | Sadece bar render |
| `Lightbox` | Sadece fullscreen görsel |
| `page.tsx` | State birleştirme ve layout |

### Atomic Design
```
atoms       → GaugeChart, ScoreBar, SectionTitle, Lightbox
molecules   → ConfidenceCard, ExifCard, ImageLayersGrid, StatusPanel
organisms   → AnalysisHistory, ImageUpload
templates   → DetailHeader + layout composition
pages       → page.tsx (sadece state + composition)
```

### CSS Token Katmanı
Bileşenler hard-coded renk kullanmaz. Tüm renkler `var(--token)` üzerinden gelir — bu sayede dark/light mod otomatik çalışır ve tema değişikliği tek dosyadan yapılabilir.

---

## Sayfalar

### `/` — Ana Sayfa
Kullanıcının görsel yükleyebildiği ve geçmiş analizlerini gördüğü ana ekran.

**Akış:**
1. Kullanıcı görsel seçer veya sürükler
2. `ImageUpload` → `useImageUpload` hook → `AnalysisService.upload()`
3. Upload tamamlanınca `onUploadSuccess(id)` tetiklenir
4. `StatusPanel` analiz durumunu polling ile takip eder
5. `Completed` durumunda `AnalysisHistory` yenilenir

### `/analysis/[id]` — Analiz Detayı
Belirli bir analizin tüm bulgularını gösteren rapor sayfası.

**Bileşimler:**
- `DetailHeader` — breadcrumb + final verdict
- `ConfidenceCard` — Model skoru, ELA, FFT
- `ExifCard` — metadata bulguları
- `ImageLayersGrid` — 4 AI katman görseli

---

## API entegrasyonu

[Kimlik servisi](services/auth.service.ts) oturumu `/api/v1/auth` üzerinden yönetir. [Analiz servisi](services/analysis.service.ts) aşağıdaki işlemleri sağlar.

| Metot | İstek |
| --- | --- |
| `upload` | `POST /api/v1/analyses` |
| `getResult` | `GET /api/v1/analyses/{id}` |
| `getHistoryPage`, `getHistory` | `GET /api/v1/analyses` |

`gradcamImagePath` alanındaki mevcut katman basit bir görsel bindirmedir. Modelin hangi bölgelere odaklandığını göstermez.

## Light / Dark Mode

Sistem tercihi otomatik algılanır (`prefers-color-scheme`). Kullanıcı toggle'ına gerek yoktur.

| Mod | Arka Plan | Kart | Metin |
|---|---|---|---|
| Dark | `#0a0a0a` | `#111111` | `#ededed` |
| Light | `#eef0f5` | `#ffffff` | `#0e1117` |

---

## Katkı

1. `main` branch'ten yeni branch aç: `git checkout -b feat/özellik-adı`
2. Değişiklikleri yap
3. `npm run build` ile hata kontrolü yap
4. PR aç — açıklamada değişikliğin amacını belirt
