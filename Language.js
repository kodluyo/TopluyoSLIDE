function ConvertToData(text){
  for(let key in Pratiku.Datas){
    text = text.replace(`{${key}}`,Pratiku.Datas[key]);
  }
  return text;
}

function ConvertToWord(text,language){
  return text.toLocaleLowerCase(language).split(/[\!\?\.\,\;\:\Â¿\ï¼\ã€\ï¼Ÿ\ã€‚]/).join(" ").split(/\ +/).join(" ").trim();
}

var Speak = { 
  synth: null,
  languages: {},
  init: function(){
    return new Promise((resolve,reject)=>{
      const synth = this.synth = window.speechSynthesis;
      const loadVoices= () => {
        let voices = synth.getVoices();
        for (let i = 0; i < voices.length; i++) {
          this.languages[voices[i].lang.replace("_","-")] = voices[i];
        }
        resolve(this.languages);
      }
      // in Google Chrome the voices are not ready on page load
      if ('onvoiceschanged' in synth) {
        synth.onvoiceschanged = loadVoices;
      } else {
        loadVoices();
      }
      synth.speak(new SpeechSynthesisUtterance(''));
      synth.pause();
    });
  },
  audio:null,
  speak: function(text,language='en-US'){
    function encode(content){
      return ConvertToWord(content,language);
      return btoa(unescape(encodeURIComponent(content)))
    }
    
    return new Promise((resolve,reject)=>{
      if(this.audio!=null){
        this.audio.pause();
        this.audio = null;
      }
      var audio = this.audio = new Audio('https://telebord.com/pratiku/speak.php?word='+encodeURIComponent(encode(text))+'&text='+encodeURIComponent(text)+'&lang='+encodeURIComponent(language));
      audio.play();
      audio.onended = function(){
        resolve();
      }
    });


    return new Promise((resolve,reject)=>{
      this.synth.resume();
      this.synth.pause();

      let utterThis = new SpeechSynthesisUtterance(text);
      utterThis.text = text;
      utterThis.voice = this.languages[language];
      utterThis.lang = language;
      //utterThis.voiceURI = this.languages[language].voiceURI;
      //this.synth.speak(utterThis);
      

      // utterThis.pitch=1;
      // utterThis.rate=0.85;
      // Fix late speak
      
      let isStarted = false;
      utterThis.onstart = ()=>{
        isStarted = true;
        utterThis.onstart = null;
        this.synth.resume();
      }
      utterThis.onend = ()=>{
        resolve();
      }
      this.synth.speak(utterThis);
      this.synth.pause();
      setTimeout(()=>{
        if(!isStarted){
          this.synth.resume();
        }
      },250);
      
    })
  },
  google: function(text,language='en-US'){
    let url = "https://texttospeech.googleapis.com/v1beta1/text:synthesize";
    var json={
      "audioConfig": {
        "audioEncoding": "LINEAR16",
        "effectsProfileId": [
          "telephony-class-application"
        ],
        "pitch": 0,
        "speakingRate": 1
      },
      "input": {
        "text": "Ø£Ù‡Ù„Ø§Ù‹!"
      },
      "voice": {
        "languageCode": "ar-XA",
        "name": "ar-XA-Wavenet-A"
      }
    }

    fetch(url,{
      method: "POST",
      body: JSON.stringify(json),
      headers: {
        "Content-Type": "application/json",
      }
    })

  }
};




SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
var Listen={
  recognition: null,
  init: function(){

  },
  listen:function(language='en-US',autoStart=true){
    let base = {};

    base.result = function(text,confidence){
      console.log(text,confidence);
    }
    base.final = function(text,confidence){

    }

    if(Listen.recognition!=null){
      Listen.recognition.abort();
    }

    Listen.recognition = base.recognition = new SpeechRecognition();
    base.recognition.continuous = false;
    base.recognition.interimResults = true;
    base.recognition.lang = language;
    base.recognition.onresult = function(e) {
      var transcript = Array.from(e.results[0]).map(e=>e.transcript).join(" ");
      var confidence = Array.from(e.results[0])[0].confidence;

      transcript = e.results[0][0].transcript;
      confidence = e.results[0][0].confidence;
      if(e.results[0].isFinal){
        base.final(transcript,confidence);
      }else{
        base.result(transcript,confidence);
      }
    }

    base.start = function(){
      base.pause = false;
      if(base.recognition.state!="active")
        base.recognition.start();
      base.recognition.state = "active";
    }

    base.stop = function(){
      base.pause = true;
      if(base.recognition.state!="inactive")
        base.recognition.abort();
      base.recognition.state = "inactive";
    }

    if(autoStart)
      base.start();
    
    return base;
  }
}





var Translate = {
  translate: function(text,source='en-US',target="tr-TR"){
    return new Promise((resolve,reject)=>{
      fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl='+source+'&tl='+target+'&dt=t&q='+encodeURIComponent(text))
      .then(response => response.json())
      .then(data => {
        var result = data.filter(e=>e!=null && e instanceof Array && e.length!=0)[0].map(e=>e[0]).join(" ")
        resolve(result);
        //resolve(data[0][0][0]);
      });
    });
  },
  translateArray: function(text,source='en-US',target="tr-TR"){
    return new Promise((resolve,reject)=>{
      fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl='+source+'&tl='+target+'&dt=t&q='+encodeURIComponent(text))
      .then(response => response.json())
      .then(data => {
        //TODO : Fix
        //resolve(data[0][0][0]);
      });
    });
  },
  
  libre: function(text,source='en-US',target="tr-TR"){
    return new Promise((resolve,reject)=>{
      fetch("https://translate.argosopentech.com/translate", {
        method: "POST",
        body: JSON.stringify({
          q: text,
          source: source,
          target: target,
          format: "text"
        }),
        headers: { "Content-Type": "application/json" }
      }).then(e=>e.json()).then(data=>{
        resolve( data.translatedText );
      });
    });
  }
}
