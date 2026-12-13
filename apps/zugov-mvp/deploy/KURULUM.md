# zugov.xyz kurulumu

Bu klasör uygulamayı (apps/zugov-mvp) ve grounding engine modelini bir VPS üzerinde çalıştırmak
için gereken üç dosyayı içerir. Hiçbiri bu depoda denenmedi: derleme ve testler geçiyor ama
Docker imajı ve model kabı bir sunucuda henüz ayağa kaldırılmadı. İlk kurulumda adım adım git.

## Ne çalışacak

| parça | nerede | not |
| --- | --- | --- |
| Postgres ve yönetişim arka ucu | deponun `deploy/docker-compose.yml` dosyası | zaten var, dokunulmuyor |
| Uygulama (`mvp`) | bu klasördeki ek compose dosyası | 127.0.0.1:3400 |
| Model (`model`) | aynı ek dosya | llama.cpp, dışarıya açık değil |
| nginx | sunucunun kendi nginx'i | zugov.xyz isteklerini 3400'e aktarır |

Uygulama ve arka uç aynı veritabanını kullanmak zorunda. Oturumlar arka ucun tablosunda durur ve
uygulama kimin giriş yaptığını oradan okur.

## Adımlar

1. Sunucuda depoyu güncelle ve `zugov-mvp` dalına geç.

2. `deploy/.env` dosyasına `mvp.env.example` içindeki satırları ekle ve doldur.
   - `ZUGOV_IDENTITY_SECRET` için `openssl rand -hex 32` çıktısını kullan. Bu değeri sakla ve
     yedekle. Değişirse e-posta ve Google ile giren herkes yeni ve boş bir hesaba düşer.
   - Google girişi için Google Cloud Console'da bir OAuth istemcisi aç (tür: Web application),
     yönlendirme adresi olarak `https://zugov.xyz/api/auth/google/callback` yaz, verilen kimlik
     ve gizli anahtarı `GOOGLE_CLIENT_ID` ile `GOOGLE_CLIENT_SECRET` satırlarına koy.
   - E-posta kodu için bir SMTP hesabı gerekir. `SMTP_URL` tek satırlık bir adrestir, örnek:
     `smtps://kullanici:sifre@smtp.ornek.org:465`.
   - Google ve SMTP satırları boş kalırsa o giriş yolları sitede hiç görünmez, site yine çalışır.

3. Modeli sunucunun belleğine göre seç (`free -h` ile bak). `ZUGOV_MODEL_REPO` satırı:
   - 8 GB ve arka uç yığını da aynı makinedeyse `unsloth/Qwen3.5-2B-GGUF:Q4_K_M`
   - 8 GB ve makine büyük ölçüde boşsa ya da 12 GB ve üstüyse `unsloth/Qwen3.5-4B-GGUF:Q4_K_M`
   - 16 GB ve üstüyse `unsloth/Qwen3.5-9B-GGUF:Q4_K_M`

4. Depo kökünden başlat:

   ```bash
   docker compose --env-file deploy/.env \
     -f deploy/docker-compose.yml \
     -f apps/zugov-mvp/deploy/docker-compose.mvp.yml \
     up -d --build mvp model
   ```

   Model kabı ilk açılışta ağırlıkları indirir (varsayılan için yaklaşık 3,5 GB). İlerlemeyi
   `docker compose ... logs -f model` ile izle.

5. Kontrol et:

   ```bash
   curl -s http://127.0.0.1:3400/api/model          # available: true olmalı
   curl -s http://127.0.0.1:3400/api/auth/methods   # email ve google true olmalı
   ```

6. nginx'te zugov.xyz bloğunu `nginx-zugov-xyz.conf` içindekiyle değiştir, `nginx -t` ile sına,
   yeniden yükle. Bu adıma kadar zugov.xyz eski ön yüzü göstermeye devam eder. Geri dönmek
   istersen eski bloğu geri koymak yeter.

## Bilinmesi gerekenler

- Model CPU üzerinde çalışır. Bir belgenin bir parçasını özetlemek küçük bir VPS'te bir dakikayı
  bulabilir. Özetler dil başına bir kez üretilir ve saklanır, ikinci okuyan beklemez.
- Model kabı açılmazsa site yine çalışır. Özetler metinden alınan cümlelere düşer ve arayüz bunu
  söyler.
- Qwen3.5 görsel de okuyabilen bir modeldir ve llama.cpp görsel kısmını da indirir. Bellek
  darsa model komutuna `--no-mmproj` eklenebilir. Bu bayrak sunucuda denenmedi.
- Topluluklar katılıma açıksa ve varsayılan kademe oy verebiliyorsa, bir kişi birden fazla
  e-posta adresi ya da tarayıcı kimliğiyle birden fazla oy verebilir. Gerçek bir oylamadan önce
  topluluğun katılım politikasını onaya bağla.
