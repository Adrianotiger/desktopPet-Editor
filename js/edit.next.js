// Edit the next node.
// Note: As there are some animation ID that are not defined in the next node, subnode can be used to set the node to change!
//       In this case, parent (or baseNode is not anymore an object but a value)

class NextEditor
{
  #baseNode;
  #div;
  #trash;
  #addNext;
  next;
  #originalStyle = {};
  #options = {attributes:[], goto:true, edit:true, maxitems:99, minitems:1};
  #onChanged = null;
  #divHeight = "";
  #subnode = "next";
  #canvasArray = [];

  constructor(parent, parentDiv, options, subnode)
  {
    this.#baseNode = parent;
    if(subnode) this.#subnode = subnode;
    this.#trash = _CN("div", { class: "aniframeeditortrash" }, ["🗑️"]);
    this.#addNext = _CN("div", { class: "aniframeeditoradd" }, ["＋ "]);
    this.#div = _CN("div", {class:"aniframeeditor", style:"padding-right:30px;padding-top:15px;"}, [
        _CN("i", {}, [` > ${this.#subnode}:`]),
        this.#trash,
        this.#addNext
    ], parentDiv);
    this.next = [];

    console.log(parent, parentDiv, options, subnode);

    let xsdAttr = []; 
    parent.xsd?.children[0]?.attributes?.forEach(ca=>{xsdAttr.push(ca.name);});
    if(xsdAttr.length == 0) parent.xsd?.choices[0]?.options[2]?.children[0].attributes?.forEach(ca=>{xsdAttr.push(ca.name);});

    this.#options.attributes = (options?.attributes ?? xsdAttr);
    this.#options.goto       = (options?.goto ?? true);
    this.#options.maxitems   = (options?.maxitems ?? 99);
    this.#options.minitems   = (options?.minitems ?? 1);
    this.#options.edit       = (options?.edit ?? true);
    

    if(this.#baseNode?.next == null || this.#options.maxitems <= this.#baseNode?.next?.length)
      this.#addNext.style.display = "none";
    if(this.#baseNode?.next == null || this.#options.minitems >= this.#baseNode?.next?.length)
      this.#trash.style.display = "none";

    if(this.#options.maxitems == this.#options.minitems)
    {
      this.#divHeight = "100px";
      this.#div.style.height = this.#divHeight;
    }

    if(this.#options.edit)
    {
      let resize = _CN("button", {title:"Resize box", style:"position:absolute;right:6px;top:0px;line-height:12px;height:25px;"}, ["🗖"], parentDiv);
      resize.addEventListener("click", ()=>{
        this.#resize(parentDiv, resize);
      });
    }

    this.#trash.addEventListener("dragover", (e) => {
      e.preventDefault();
      this.#trash.style.transform = "scale(1.2)";
    });

    this.#trash.addEventListener("dragleave", () => {
      this.#trash.style.transform = "scale(1.0)";
    });

    this.#trash.addEventListener("drop", (e) => {
      this.#trash.style.transform = "scale(1.0)";
      if(this.#trash.style.opacity < 0.9) return;

      e.preventDefault();

      const removeIndex = parseInt(e.dataTransfer.getData("text/plain"), 10);
      this.next.splice(removeIndex, 1);

      if(this.#onChanged != null) this.#onChanged(null);
      this.#renderNexts();
    });

    this.#addNext.addEventListener("click", ()=>{
      let xml = XML.createElement("next");
      xml.setAttribute("probability", "100");
      xml.setAttribute("only", "none");
      if(this.#options.attributes.includes("trigger")) xml.setAttribute("trigger", "1");
      if(this.#options.attributes.includes("direction")) xml.setAttribute("direction", "any");
      xml.textContent = "1";
      let newNext = new XMLAnimationsNext(xml, this.#baseNode.path);
      this.next.push(newNext);
      if(!this.#baseNode.next)
        this.#baseNode.next = [];
      this.#baseNode.next.push(newNext);

      if(this.#onChanged != null) this.#onChanged(newNext);
      this.#renderNexts();
    });
    
    setTimeout(()=>{
      if(this.#subnode == "next")
      {
        if(Array.isArray(this.#baseNode?.next))
        {
          this.#baseNode?.next?.forEach(f=>{
            this.next.push(f);
          });
        }
        else if(this.#baseNode?.next)
          this.next.push(this.#baseNode?.next);
      }
      else 
      {
        this.next.push(this.#baseNode[this.#subnode]);
      }

      this.#renderNexts();
    }, 100);
  }

  get div() { return this.#div; }

  onChanged(func)
  {
    this.#onChanged = func;
  }

  stopAnimations()
  {
    this.#canvasArray.forEach(c=>{
      try{c.updateAni(null);}catch(e){};
    });
  }

  #resize(parent, resize)
  {
    if(parent.style.position == "relative")
    {
      this.#originalStyle.width = parent.style.width;

      parent.style.position = "absolute";
      parent.style.top = "10px";
      parent.style.right = "20px";
      parent.style.width = "calc(80vw - 300px)";
      parent.style.maxWidth = "80vw";
      parent.style.height = "76vh";
      parent.style.backgroundColor = "var(--tab-bg)";
      parent.style.zIndex = 100;
      if(resize)resize.textContent = "🗗";
      this.#div.style.height = "71vh";
    }
    else
    {
      parent.style.position = "relative";
      parent.style.top = "";
      parent.style.left = "";
      parent.style.transform = "";
      parent.style.width = this.#originalStyle.width;
      parent.style.height = "";
      parent.style.zIndex = 1;
      if(resize)resize.textContent = "🗖";
      this.#div.style.height = this.#divHeight;
    }
  }

  #openPicker(nextIndex, aniIndex, key)
  {
    const div = _CN("div", {class:"anispritesheetselector"});
    let canvs = [];
    let img = XML.getImage();
    XML.animations.forEach(ani=>{
      const canv = new AniCanvasClass(ani, img.getFrameWidth(), img.getFrameHeight());
      
      const b = _CN("div", {title:ani.name}, [canv.getCanvas(), _CN("i", {style:"font-size:12px;text-align:center;display:block;"}, [ani.name])], div);

      if(ani.id == aniIndex)
      {
        b.style.boxShadow = "inset 3px 3px 8px white, inset -3px -3px 8px lightblue, 0px 0px 5px var(--hover)";
        canv.getCanvas().style.opacity = 1.0;
      }

      canv.animate(true);
      canvs.push(canv);
      
      b.addEventListener("click", ()=>{
        canvs.forEach(c=>{c.animate(false);});
        if(this.next[nextIndex][key]) this.next[nextIndex][key] = ani.id;
        else this.next[nextIndex] = ani.id;
        Msg.close();

        if(this.#onChanged != null) this.#onChanged(this.next[nextIndex]);
        this.#renderNexts();
      });
      
    });

    setTimeout(()=>{
      [...div.getElementsByTagName("canvas")].forEach(c=>{
        if(c.id != aniIndex) c.style.opacity = 0.8;
      });
    }, 1000);

    const divFilter = _CN("div", {class:"filterDiv", style:"position:absolute;top:0px;right:0px;height:30px;"}, [], div);
    let filter = new TextFilterIcon(divFilter);

    filter.onEdit((filterText)=>{
      canvs.forEach(c=>{
        c.getCanvas().parentNode.style.opacity = 1.0;
        if(filterText.length > 0 && c.name.indexOf(filterText) < 0)
        {
          c.getCanvas().parentNode.style.opacity = 0.2;
        }
      });
    });

    Msg.show({title:"Select animation", content:div, buttons:["Cancel"]}, ()=>{
      canvs.forEach(c=>{c.animate(false);});
    });
  }

  #renderNexts()
  {
    while(this.#div.children.length > 3) this.#div.removeChild(this.#div.children[3]);
    this.#trash.style.opacity = 0.2;

    this.#canvasArray = [];

    let newNexts = [];
    this.next.forEach((n, j)=>{
      const ani = XML.getAnimation(n.value ?? n); // n can be a NEXT-object or just a value
      const c = new AniCanvasClass(ani, XML.getImage().getFrameWidth(), XML.getImage().getFrameHeight());
      let trigger = null;
      let div = null;

      if(this.#options.attributes.includes("trigger"))
      {
        trigger = new AniCanvasClass(XML.getAnimation(n.trigger), XML.getImage().getFrameWidth(), XML.getImage().getFrameHeight());
        div = _CN("div", {class:"aninextitem", draggable:"true", "data-index":j}, [
          _CN("span", {style:"grid-row:span 2;"}, ["＋", trigger.getCanvas(), "=", c.getCanvas()])
        ], this.#div);
      }
      else
      {
        div = _CN("div", {class:"aninextitem", draggable:"true", "data-index":j}, [c.getCanvas()], this.#div);
      }
      
      const editAni = _CN("a", {}, ["✏️(Edit) "]);
      editAni.addEventListener("click", (e)=>{
        e.stopPropagation();
        this.#resize(this.#div.parentNode);
      });

      let openAni = null;
      if(this.#options.goto)
      {
        openAni = _CN("a", {}, ["📂(GoTo) "]);
        openAni.addEventListener("click", (e)=>{
          e.stopPropagation();
          const a = XML.getAnimation(ani.id);
          Menu.execute("animation", {ani:a});
        });
      }
      
      let prob = null;
      let limit = null;
      
      let direction = null;
      let hasManyOptions = this.#options.attributes.includes("direction");

      if(this.#options.attributes.includes("probability"))
      {
        prob = _CN("input", {type:"number", min:1, max:100, value:n.probability, draggable:true, style:"padding:2px;text-align:center;"});
        if(hasManyOptions) prob.style.maxWidth = "50px";
        prob.addEventListener("dragstart", (e)=>{e.preventDefault();});
      }

      if(this.#options.attributes.includes("only"))
      {
        limit = _CN("select", {style:"padding:2px;"}, []);
        if(hasManyOptions) limit.style.maxWidth = "100px";

        let nodeName = null;
        let nodeEnum = [];
        (n.xsd.children[0]?.attributes ?? n.xsd.attributes).forEach(a=>{
          if(a.name == "only")
          {
            nodeName = a.type;
            nodeEnum = XSD.getSimpleTypeEnum(nodeName);
          }
        });

        nodeEnum = nodeEnum?.map(x => [x.value, x.documentation]);
        if(nodeEnum)
        {
          nodeEnum.forEach(([okey, odoc]) => {
            const so = _CN("option", {value:okey, title:odoc}, [okey], limit);
            if(n.only == so.value) {so.selected = true; limit.value=so.value; }
          });
        }
        else if(n.only != "none")
        {
          console.error("Node NEXT does not have enum " + n.only + ", will change to `none`");
          n.only = "none";
        }
      }

      if(this.#options.attributes.includes("direction"))
      {
        direction = _CN("select", {style:"padding:2px;max-width:100px;"}, []);

        Object.entries(XMLValue.Direction).forEach(([dkey, dval]) => {
          const so = _CN("option", {value:dval}, [dkey], direction);
          if(n.direction == so.value) {so.selected = true; direction.value=so.value; }
        });
      }

      prob?.addEventListener("click", (e)=>{e.preventDefault();e.stopPropagation();});
      limit?.addEventListener("click", (e)=>{e.preventDefault();e.stopPropagation();});
      direction?.addEventListener("click", (e)=>{e.preventDefault();e.stopPropagation();});

      prob?.addEventListener("change", ()=>{n.probability = prob.value;});
      limit?.addEventListener("change", ()=>{n.only = limit.value;});
      direction?.addEventListener("change", ()=>{n.direction = direction.value;});

      _CN("span", {class:"spanSmall"}, [
        this.#options.edit && this.#options.attributes.length > 0 ? editAni : " ", openAni ?? " "
      ], div);
      _CN("span", {class:"spanBig"}, [
        "Prob.: ", prob ?? "-", " - ",
        "Limit: ", limit ?? "-" , 
        "Dir.: ", direction ?? "-"
      ], div);
      
      if(trigger)
        _CN("span", {style:"text-align:center;grid-column:2"}, ["＋", `[${n.trigger}] ${XML.getAnimation(n.trigger).name??"-"} `, '=', `[${ani?.id??"-"}] ${ani?.name??"-"} `], div);
      else
        _CN("span", {style:"text-align:center;grid-column:2"}, [`[${ani?.id??"-"}] ${ani?.name??"-"} `], div);

      c.animate(true);
      trigger?.animate(true);

      newNexts.push(n);
      this.#canvasArray.push(c);

      if(this.#options.edit)
      {
        c.getCanvas().addEventListener("click", (e) => {
          this.#openPicker(j, n.value, "value");
        });

        trigger?.getCanvas().addEventListener("click", (e) => {
          this.#openPicker(j, n.trigger, "trigger");
        });
      }

      // remember index
      div.addEventListener("dragstart", (e) => {
        e.dataTransfer.setData("text/plain", j);
        this.#trash.style.opacity = 1;
      });
      div.addEventListener("dragend", (e) => {
        this.#trash.style.opacity = 0.2;
      });
    });
    
    if(Array.isArray(this.#baseNode[this.#subnode])) this.#baseNode[this.#subnode] = newNexts;
    else this.#baseNode[this.#subnode] = newNexts[0];
    
  }
};