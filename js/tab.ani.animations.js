let aniCanvasLetAnimate = false;

class AniCanvasClass
{
  #ani;
  #canvas;
  #ctx;
  #seq = [];
  #frames = [];
  #frameIndex;
  #lastTimestamp;
  #forceAni;
  #x = 0;
  #y = 0;
  #w = 0;
  #h = 0;
  #fullCanvas = false;

  constructor(ani, w, h)
  {    
    this.#ani = ani;
    this.#w = w;
    this.#h = h;
    this.#canvas = _CN("canvas", {width:w, height:h});
    this.#seq = [];
    this.#frameIndex = 0;

    this.#calcFrames(ani?.sequence);

    this.#forceAni = false;
  }

  get id() { return this.#ani.id; }
  get name() { return this.#ani.name; }
  
  getCanvas()
  {
    return this.#canvas;
  }
  
  animate(force=false)
  {
    this.#forceAni = force;
    this.#lastTimestamp = 0;
    this.#frameIndex = 0;
    this.#ctx = this.#canvas.getContext('2d');
    if(this.#seq.length >= 0 && this.#frames.length > 0)
    {
      requestAnimationFrame((timestamp) => {
        this.#lastTimestamp = timestamp;
        this.#_animate(timestamp);
      });
    }
    else
    {
      let img = new Image();
      img.src = "icons/removed.png";
      img.addEventListener("load", ()=>{ this.#ctx.drawImage(img, 0, 0, this.#canvas.width, this.#canvas.height) });
    }
  }

  resizeCanvasToEmulateScreen(newW, newH)
  {
    this.#x = parseInt((newW - this.#w) / 2);
    this.#y = newH - this.#h;
    this.#canvas.height = newH;
    this.#canvas.width = newW;
    this.#fullCanvas = true;
  }

  updateFrames(seq)
  {
    this.#frames = [];
    this.#calcFrames(seq)
  }

  updateAni(ani)
  {
    this.#ani = ani;
    this.#frames = [];
    this.#calcFrames(ani?.sequence)
  }

  #calcFrames(seq)
  {
    if(!this.#ani) return;

    const start = this.#ani.start;
    const end = this.#ani.end;
    let totFrames = seq.frame.length;
    if(seq.repeat > 0)
      totFrames += seq.repeat * (seq.frame.length - seq.repeatfrom);

    this.#frameIndex = 0;
    this.#seq = [];
    
    seq.frame.forEach(f=>{
      const frame = {
        f:f.value, 
        i:parseInt(start.interval + (end.interval-start.interval) * this.#seq.length / totFrames), 
        o:start.opacity + (end.opacity-start.opacity) * this.#seq.length / totFrames,
        x:start.x + (end.x-start.x) * this.#seq.length / totFrames,
        y:start.y + (end.y-start.y) * this.#seq.length / totFrames,
        offy:start.offy + (end.offy-start.offy) * this.#seq.length / totFrames
      };
      this.#seq.push(frame);
      this.#frames.push(frame);
    });
    
    let ind = this.#seq.length;
    while(this.#seq.length < totFrames)
    {
      if(++ind >= seq.frame.length) ind = seq.repeatfrom;
      this.#seq.push({
        f:seq.frame[ind].value, 
        i:parseInt(start.interval + (end.interval-start.interval) * this.#seq.length / totFrames), 
        o:start.opacity + (end.opacity-start.opacity) * this.#seq.length / totFrames,
        x:start.x + (end.x-start.x) * this.#seq.length / totFrames,
        y:start.y + (end.y-start.y) * this.#seq.length / totFrames,
        offy:start.offy + (end.offy-start.offy) * this.#seq.length / totFrames
      });
    }
    if(seq.repeat == 0 && this.#seq.length > 0) this.#seq[0].i = 1000;
  }
  
  #_animate(currentTimestamp) 
  {
    if(!this.#ani || this.#seq?.length == 0) return;

    if(aniCanvasLetAnimate || this.#forceAni)
      requestAnimationFrame(this.#_animate.bind(this));
    
    const timeElapsed = currentTimestamp - this.#lastTimestamp;

    if (timeElapsed >= this.#seq[this.#frameIndex].i) 
    {
      this.#lastTimestamp = currentTimestamp - (timeElapsed % this.#seq[this.#frameIndex].i);
      this.#ctx.clearRect(0, 0, this.#canvas.width, this.#canvas.height);

      if(this.#fullCanvas) // use full canvas for animation
      {
        this.#x += this.#seq[this.#frameIndex].x;
        this.#y += this.#seq[this.#frameIndex].y;

        if(this.#x < 0) this.#x = this.#canvas.width - this.#w;
        else if(this.#x > this.#canvas.width - this.#w) this.#x = 0;
        if(this.#y < 0) this.#y = this.#canvas.height - this.#h;
        else if(this.#y > this.#canvas.height - this.#h) this.#y = 0;
      }
      
      this.#ctx.globalAlpha = this.#seq[this.#frameIndex].o;
      this.#ctx.drawImage(
        XML.getImage(this.#seq[this.#frameIndex].f), 
        this.#x, 
        this.#y
      );

      this.#frameIndex = (this.#frameIndex + 1) % this.#seq.length;
    }
  }
};

class AnimationsTabClass extends TabClass
{
  #buttons = [];
  #nextId;

  constructor()
  {
    super("Animations");
    
    document.body.addEventListener("xml", ev=>{
      if(ev?.detail?.action == "load") {
        Tabs.show(this);
        this.loadAnimations();
      }
    });
  }

  reload()
  {
    this.loadAnimations();
  }
  
  async loadAnimations()
  {
    this.div.innerHTML = "";
    this.#buttons = [];
    _CN("h1", {}, ["Animations"], this.div);
    _CN("hr", {style:"width:80%;margin:10px auto;"}, [], this.div);
    
    const img = XML.getImage();
    const w = (XML.getImage().getFrameWidth() + 10)+'px';
    const h = (XML.getImage().getFrameHeight() + 10 + 34)+'px';

    this.#nextId = 1;
        
    XML.animations.forEach(ani=>{
      const canv = new AniCanvasClass(ani, img.getFrameWidth(), img.getFrameHeight());
      const i = _CN("i", {}, [`[${ani.id}]`]);
      const s = _CN("span", {}, [ani.name]);
      const b = _CN("button", {class:"anidiv", style:`--box-width:${w};--box-height:${h}`, title:ani.name}, [canv.getCanvas(), i, s], this.div);
      const cm = new ContextMenu(b);
      cm.addMenu("folderopen", "Open", ()=>{
        const a = XML.getAnimation(ani.id);
        Menu.execute("animation", {ani:a});
      });
      cm.addMenu("editclone", "Clone", ()=>{
        const a = XML.getAnimation(ani.id);
        Menu.execute("animation", {ani:a});
        setTimeout(()=>{
          AnimationTab.cloneAnimation();
        }, 500);
      });
      cm.addMenu("editdelete", "Delete", ()=>{
        const a = XML.getAnimation(ani.id);
        Menu.execute("animation", {ani:a});
        setTimeout(()=>{
          AnimationTab.removeAnimation();
        }, 500);
      });
      
      if(ani.id >= this.#nextId) this.#nextId = ani.id + 1;

      this.#buttons.push({
        b: b, 
        c: canv
      });
      
      b.addEventListener("click", ()=>{
        // As the animation can be changed on the fly, get the current one
        const a = XML.getAnimation(ani.id);
        Menu.execute("animation", {ani:a});
      });
      
    });
    
    setTimeout(()=>{
      XML.animations.forEach((ani, j)=>{
        this.#buttons[j].c.animate();
      });
    }, 500);
  }
  
  show()
  {
    super.show();
    if(!aniCanvasLetAnimate)
    {
      aniCanvasLetAnimate = true;
      
      this.#buttons.forEach(b=>{
        b.c.animate();
      });
    }
    if(XML.animations.length > 20)
    {
      const inp = _CN("input", {type:"text", value:""});
      TabMenu.addIcon("editfilter", "Filter", ()=>{
        setTimeout(()=>{inp.focus();}, 50);
        Msg.show({title:"Filter animations", content:_CN("div", {}, [_CN("p", {}, ["Filter animations by key"]), inp]), buttons:["filter", "cancel"]}, ()=>{
          [...this.div.getElementsByTagName("button")].forEach((butt)=>{
            const txt = butt.getElementsByTagName("span")[0]?.textContent;
            if(txt && txt.indexOf(inp.value) >= 0) butt.style.opacity = 1.0;
            else butt.style.opacity = 0.3;
          });
        });
      });
    }
    TabMenu.addIcon("editadd", "Add animation", ()=>{
      XML.insertAnimation(this.#nextId);
      this.loadAnimations();
    });
    aniCanvasLetAnimate = true;
  }
  
  hide()
  {
    super.hide();
    aniCanvasLetAnimate = false;
  }
  
  
};

const AnimationsTab = new AnimationsTabClass();