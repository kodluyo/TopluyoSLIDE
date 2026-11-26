const TopluyoSLIDE = function(codes) {
  return TopluyoSLIDE.statics + TopluyoSLIDE.ParsePages(codes);
};

TopluyoSLIDE.ParsePages = function(codes) {
  const pages = codes.trim().split(/\n---\s*\n/);
  return `<div class="topluyo-slide">${pages.map(TopluyoSLIDE.ParsePage).join("")}</div>`;
};

TopluyoSLIDE.ParsePage = function(code) {
  const codeBlocks = [];

  code = code.replace(
    /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g,
    (_, lang, content) => {
      const id = codeBlocks.length;
      codeBlocks.push(
        `<pre><code class="language-${lang}">${content.replace(/\n$/, "")}</code></pre>`
      );
      return `@@CODEBLOCK_${id}@@`;
    }
  );

  const lines = code.split("\n");
  // Baş ve sondaki gereksiz boş satırları ayıklayıp satır + boşluk ağırlığını hesaplayalım
  const items = [];
  let pendingSpaces = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim() === "") {
      pendingSpaces++;
      continue;
    }
    // Her öğenin kendi ağırlığı (1) + önceki boş satırların katkısı
    const elevation = 1 + pendingSpaces;
    items.push({ line, elevation });
    pendingSpaces = 0;
  }

  // Toplam depth: tüm öğelerin elevation toplamı (en az 1)
  const totalDepth = Math.max(
    1,
    items.reduce((sum, item) => sum + item.elevation, 0)
  );

  let html = `<div class="topluyo-slide-page" style="--depth:${totalDepth}">`;

  for (const item of items) {
    html += TopluyoSLIDE.ParseLine(item.line, item.elevation, true);
  }

  html += "</div>";
  html = html.replace(/@@CODEBLOCK_(\d+)@@/g, (_, id) => codeBlocks[id]);
  return html;
};


TopluyoSLIDE.ParseLine = function(line, elevation=1){
  let position = ""
  if(line.startsWith("# ")){
    line = line.substring(2)
    if(line.endsWith(" #")){position = "position-center";line = line.substring(0,line.length-2);}
    return "<h1 class='"+position+"' padding style='--elevation:"+elevation+"' elevation>"+TopluyoSLIDE.ParseLine(line)+"</h1>"
  }else if(line.startsWith("## ")){
    line = line.substring(3)
    if(line.endsWith(" ##")){position = "position-center";line = line.substring(0,line.length-3);}
    return "<h2 class='"+position+"' padding style='--elevation:"+elevation+"' elevation>"+TopluyoSLIDE.ParseLine(line)+"</h2>"
  }else if(line.startsWith("### ")){
    line = line.substring(4)
    if(line.endsWith(" ###")){position = "position-center";line = line.substring(0,line.length-4);}
    return "<h3 class='"+position+"' padding style='--elevation:"+elevation+"' elevation>"+TopluyoSLIDE.ParseLine(line)+"</h3>"
  }else if(line.startsWith("#### ")){
    line = line.substring(5)
    if(line.endsWith(" ####")){position = "position-center";line = line.substring(0,line.length-5);}
    return "<div class='"+position+"' padding style='--elevation:"+elevation+"' elevation>"+TopluyoSLIDE.ParseLine(line)+"</div>"
  }else if(line.endsWith(" #")){
    line = line.substring(0, line.length-2)
    position = "position-right"
    return "<h3 class='"+position+"' padding style='--elevation:"+elevation+"' elevation>"+TopluyoSLIDE.ParseLine(line)+"</h3>"
  }else if(line.endsWith(" ##")){
    line = line.substring(0, line.length-3)
    position = "position-right"
    return "<div class='"+position+"' padding style='--elevation:"+elevation+"' elevation>"+TopluyoSLIDE.ParseLine(line)+"</div>"
  }else if(line.startsWith("+ ")){
    line = line.substring(2)
    position = "list-plus"
    return "<list class='"+position+"' padding style='--elevation:"+elevation+"' elevation>"+TopluyoSLIDE.ParseLine(line)+"</list>"
  }else if(line.startsWith("X ")){
    line = line.substring(2)
    position = "list-wrong"
    return "<list class='"+position+"' padding style='--elevation:"+elevation+"' elevation>"+TopluyoSLIDE.ParseLine(line)+"</list>"
  }else if(line.startsWith("\" ")){
    line = line.substring(2)
    if(line.endsWith(" \"")){position = "position-center";line = line.substring(0,line.length-2);}
    return "<quote class='"+position+"' padding style='--elevation:"+elevation+"' elevation>"+TopluyoSLIDE.ParseLine(line)+"</quote>"
  }else if(line=="-"){
    return "<div class='"+position+"' padding style='--elevation:"+elevation+"' elevation></div>"
  }
  

  line = line.replace(/^https?:\/\/.*\.(svg|jpe?g|png|webp|gif)/, "<img src='$&' style='--elevation:"+elevation+"' elevation/>");
  line = line.replace(/^(https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/))([a-zA-Z0-9_-]{11}).*/,"<iframe width='560' elevation='315' src='https://www.youtube.com/embed/$2' frameborder='0' allowfullscreen  style='--elevation:"+elevation+"' elevation></iframe>");
  line = line.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
  line = line.replace(/\*(.*?)\*/g, "<em>$1</em>");    
  line = line.replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g,"<pre><code class='language-$1'>$2</code></pre>");

  return "<div style='--elevation:"+elevation+"' elevation>"+line+"</div>"
}


TopluyoSLIDE.HELPER = function(){
  let scrollTimeout, currentIndex = 0, isAnimating = false;
  const goToSlide = index => {
      const slides = [...document.querySelectorAll('.topluyo-slide-page')];
      //if (isAnimating) return;
      //isAnimating = true;
      currentIndex = index;
      slides[currentIndex].scrollIntoView({behavior:'smooth',block:'start'});
      //setTimeout(() => isAnimating = false, 200);
  };

  window.addEventListener('scroll', () => {
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
          currentIndex = Math.round(window.scrollY / window.innerHeight);
          goToSlide(currentIndex);
      }, 120);
  });

  window.addEventListener('keydown', e => {
      const slides = [...document.querySelectorAll('.topluyo-slide-page')];
      if (e.key === 'ArrowDown') return e.preventDefault(), goToSlide(Math.min(currentIndex + 1, slides.length - 1));
      if (e.key === 'ArrowUp') return e.preventDefault(), goToSlide(Math.max(currentIndex - 1, 0));
  });



  document.addEventListener("click", function (e) {
      const link = e.target.closest("a");
      if (!link) return;
      const href = link.getAttribute("href");
      if (!href || href.startsWith("#")) return;
      e.preventDefault();
      window.open(link.href, "_blank");
  });
}

TopluyoSLIDE.statics = `
<style>
@import url('https://fonts.googleapis.com/css2?family=Nunito:ital,wght@0,200..1000;1,200..1000&display=swap');
@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:ital,wght@0,100..800;1,100..800&display=swap');
body{
    font-family: "Nunito", system-ui;
    font-optical-sizing: auto;
    font-weight:500;
    user-select:none;
    cursor:default;
    --primary: #DE11BA;
  }
</style>

<style>

[elevation]{
    height:calc(var(--elevation) * (100vh - 4em) / var(--depth));
}
.topluyo-slide-page > *{
    padding: calc((100vh - 4em) / 100);
}

[elevation] [elevation]{
    height:100%;
}
*{
    padding:0;
    margin:0;
    box-sizing:border-box;
}

.topluyo-slide {
    width:100%;
    height:100%;
}

.topluyo-slide-page{
    width:100%;
    height:100vh;
    padding:2em;
    box-sizing:border-box;
    font-size:4vmin;
}

.topluyo-slide-page:nth-child(even) {
    background: #222;
    color:#FFF;
}

.topluyo-slide iframe{
    width:100%;
    border:none;
    border-radius:1em;
}

img{
    max-width:100%;
    max-height:100%;
}
h1,h2,h3,list,quote{display:flex;}
h1 div,h2 div,h3 div,list div,quote div,.topluyo-slide-page div div{
    display:flex;
    align-items:center;
    gap:1em;
    width: 100%;
}
h1.position-center div,
h2.position-center div,
h3.position-center div,
quote.position-center div,
div.position-center div{
    justify-content:center;
    text-align:center;
}

h1.position-right div,
h2.position-right div,
h3.position-right div,
quote.position-right div,
div.position-right div{
    justify-content:end;
}

list.list-plus div:before{    
    background-image: url(data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iMjRweCIgdmlld0JveD0iMCAtOTYwIDk2MCA5NjAiIHdpZHRoPSIyNHB4IiBmaWxsPSIjZGUxMWJhIj48cGF0aCBkPSJtMzgyLTM1NCAzMzktMzM5cTEyLTEyIDI4LTEydDI4IDEycTEyIDEyIDEyIDI4LjVUNzc3LTYzNkw0MTAtMjY4cS0xMiAxMi0yOCAxMnQtMjgtMTJMMTgyLTQ0MHEtMTItMTItMTEuNS0yOC41VDE4My00OTdxMTItMTIgMjguNS0xMnQyOC41IDEybDE0MiAxNDNaIi8+PC9zdmc+);
}
list.list-wrong div:before{    
    background-image: url(data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iMjRweCIgdmlld0JveD0iMCAtOTYwIDk2MCA5NjAiIHdpZHRoPSIyNHB4IiBmaWxsPSIjRUEzMzIzIj48cGF0aCBkPSJNNDgwLTQyNCAyODQtMjI4cS0xMSAxMS0yOCAxMXQtMjgtMTFxLTExLTExLTExLTI4dDExLTI4bDE5Ni0xOTYtMTk2LTE5NnEtMTEtMTEtMTEtMjh0MTEtMjhxMTEtMTEgMjgtMTF0MjggMTFsMTk2IDE5NiAxOTYtMTk2cTExLTExIDI4LTExdDI4IDExcTExIDExIDExIDI4dC0xMSAyOEw1MzYtNDgwbDE5NiAxOTZxMTEgMTEgMTEgMjh0LTExIDI4cS0xMSAxMS0yOCAxMXQtMjgtMTFMNDgwLTQyNFoiLz48L3N2Zz4=);
}

list div:before{
    content: "";
    background-position: center;
    background-size: cover;
    height: 2em;
    aspect-ratio: 1;
}
quote div{
    background:#8882;
    padding:.5em;
    border-radius:.5em;
}
quote div:before{
    content: "“";
    font-size: 3em;
    opacity: 0.2;
}
quote.position-center div:after{
    content: "”";
    font-size: 3em;
    opacity: 0.2;
}
pre{
    height: 100%;
    background: #8882;
    padding: .5em;
    border-radius: .5em;
    overflow: auto;
    border-left: #DE11BA solid .5em;
    font-family: 'JetBrains Mono', monospace;
}
pre code{
    font-family: 'JetBrains Mono', monospace;
}
a{
    color:var(--primary)
}
</style>

<script>
${ TopluyoSLIDE.HELPER.toString() }
<\/script>
 `;
