# GaksMC Launcher

Electron + minecraft-launcher-core + msmc ile yapılmış açık kaynak Minecraft launcher.

## Çalıştırma
    npm install
    npm start

## .exe derleme
    npm run build      # dist/ klasörüne çıkar
veya GitHub'a yükle, Actions > Build GaksMC > Artifacts'tan indir.

## Notlar
- Java gerekir (1.20.5+ için Java 21, 1.17-1.20.4 için Java 17, eskiler için Java 8). Java yolunu launcher'dan girebilirsin.
- Oyun dosyaları %appdata%\.gaksmc içine iner.
- Microsoft girişi için hesabın Minecraft Java satın almış olmalı. Yoksa offline kullanıcı adıyla girilir.
