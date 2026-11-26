# TopluyoSLIDE

Usage:
```
<script src="https://kodluyo.github.io/TopluyoSLIDE/TopluyoSLIDE.js"></script>
<div id="TopluyoSLIDE">
# TopluyoSLIDE
+ Hızlı Sunum Oluşturma
+ Otomatik Sayfalama
+ Hızlı Derleme
---
İkinci sayfa burada yer alır.
Her satır bir blok olarak ele alınır.


Eğer bu şekilde üç tane boşluk varsa yukarıdaki gibi. Bu metni uzun bir metin olarak ele alır.
---
## Alıntı Metinleri
" İyilik iyidir
İyilik iyidir "
" İyilik İyidir "
---
## İşaretler
+ Olumlu
* Normal
X Olumsuz
---
## Video



https://www.youtube.com/watch?v=bcyvZIoQp9A
---
" Umarım Faydalı olmuştur "
</div>
<script>
  TopluyoSLIDE.HELPER();
  document.body.innerHTML = TopluyoSLIDE(document.querySelector("#TopluyoSLIDE").textContent.trim("\n"))
</script>
```

Rendered:

https://kodluyo.github.io/TopluyoSLIDE/example.html
