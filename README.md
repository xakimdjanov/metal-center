# Metal Center — sayt

Metall savdosi uchun ombor, sotuv, xarajat va hisobotlar ilovasi. Brauzerda ham, Telegram ichida ham ishlaydi.

- **Sayt:** https://metal-center.vercel.app
- **Bot:** [@metal_center_bot](https://t.me/metal_center_bot)
- **Backend kodi:** [metal-center-backend](https://github.com/xakimdjanov/metal-center-backend)

**Texnologiyalar:** React 18, Vite 5, Tailwind CSS 3, React Router 6, Recharts, Axios.

## Sahifalar

| Sahifa | Nima bor | Kimga |
|---|---|---|
| Dashboard | Ombor, tushum, xarajat, grafiklar | hamma (ishchiga foyda ko'rinmaydi) |
| Ombor | Metallar qoldig'i va partiyalar (tahrirlash, o'chirish boshliqda) | hamma |
| Metall kirimi, Sotuvlar, Xarajatlar | Ro'yxat, qo'shish, bekor qilish | hamma (buxgalter faqat ko'radi, bekor qilish boshliqda) |
| Ishchilar oyligi | Ishchiga oylik berish, qaysi oyda kim qancha olgani | boshliq, buxgalter |
| Metall turlari | Nomi, narxi, holati | boshliq, buxgalter |
| Hisobotlar | Davr bo'yicha natija, PDF va Excel | boshliq, buxgalter |
| Audit jurnali | Kim nima qilgani | boshliq, buxgalter |
| Foydalanuvchilar | Qo'shish, ulashish, bloklash, o'chirish, faoliyat tarixi | boshliq |

Uch til bor: o'zbekcha (lotin), o'zbekcha (kirill), ruscha. Yorug' va qorong'i rejim bor.

## Kompyuterda ishga tushirish

Node.js 22 kerak. Avval [backendni](https://github.com/xakimdjanov/metal-center-backend) ishga tushiring.

```bash
git clone https://github.com/xakimdjanov/metal-center.git
cd metal-center
npm ci
npm run dev
```

Sayt http://localhost:5173 da ochiladi, `/api` so'rovlari `http://localhost:5000` ga ketadi. Backend boshqa manzilda bo'lsa:

```bash
VITE_PROXY_TARGET=http://localhost:5050 npm run dev
```

| Buyruq | Vazifasi |
|---|---|
| `npm run dev` | Ishlab chiqish rejimi |
| `npm run build` | `dist/` ga tayyor sayt yig'adi |
| `npm run preview` | Yig'ilgan saytni ko'rish |

| O'zgaruvchi | Vazifasi |
|---|---|
| `VITE_PROXY_TARGET` | `dev` va `preview` da backend manzili |
| `VITE_ALLOWED_HOSTS` | `dev` da ruxsat berilgan qo'shimcha domenlar, vergul bilan (masalan ngrok) |
| `VITE_API_URL` | API ni to'g'ridan-to'g'ri chaqirish uchun. Odatda kerak emas, standart `/api` |

## Vercel'ga qo'yish

Repo'ni Vercel'da import qilib, **Deploy** ni bosing, boshqa sozlama kerak emas. Hammasi `vercel.json` da:

- `/api/*` so'rovlari backend serveriga uzatiladi. **Server manzili o'zgarsa**, shu fayldagi `destination` ni almashtiring.
- Qolgan manzillar `index.html` ni ochadi, sahifa yangilanganda 404 chiqmaydi.

Sayt manzili o'zgarsa, backend `.env` dagi `WEB_APP_URL` va `CORS_ORIGIN` ni ham yangilab, backendni qayta ishga tushiring. Aks holda bot eski saytni ochadi.

## Papkalar

```
src/
  api/          backend so'rovlari
  components/   tugma, oyna, jadval, forma, filtr va menyu
  context/      kirgan foydalanuvchi, til va rejim
  hooks/        ma'lumot olish, ro'yxat, tarjima
  layouts/      umumiy sahifa qolipi
  pages/        sahifalar
  routes/       ruxsatni tekshirish
  utils/        sana va pul formati, tarjimalar, Telegram
  index.css     dizayn (glass uslubi)
```
