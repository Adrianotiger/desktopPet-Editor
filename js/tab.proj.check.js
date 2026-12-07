class CheckXMLTabClass extends TabClass
{
  constructor()
  {
    super("Check Animations");
  }

  show(params)
  {
    super.show(params);

    this.div.innerHTML = "<h2>Check your animations...</h2>";

    _CN("h3", {}, ["Check NEXT IDs..."], this.div);
    setTimeout(()=>{this.check_1();}, 200);
  }

  hide()
  {
    super.hide();
  }

  check_1()
  {
    let errors = 0;
    let warnings = 0;
    let validIds = [];
    XML.animations.forEach(a=>{
      if(validIds.includes(a.id)) 
      {
        errors++;
        _CN("div", {class:"errordiv"}, [`⛔ Error on animation #${a.id}: this ID is defined twice! The second animation will never be played.`], this.div);
      }
      validIds.push(a.id)
    });

    XML.spawns.forEach(s=>{
      if(!validIds.includes(s.next[0].value)) 
      {
        errors++;
        _CN("div", {class:"errordiv"}, [`⛔ Error on spawn #${s.id}: Next ID ${s.next[0].value} does not exists!`], this.div);
      }
    });

    XML.animations.forEach(a=>{
      ["sequence", "border", "gravity", "interact"].forEach(nk=>{
        a[nk].next.forEach(n=>{
          if(!validIds.includes(n.value)) 
          {
            errors++;
            _CN("div", {class:"errordiv"}, [`⛔ Error on animation #${a.id}: Next ID on '${nk}' ${n.value} does not exists!`], this.div);
          }
          if(n.attributes.trigger && !validIds.includes(n.trigger)) 
          {
            errors++;
            _CN("div", {class:"errordiv"}, [`⛔ Error on animation #${a.id}: Next TRIGGER ID on '${nk}' ${n.value} does not exists!`], this.div);
          }
        });
      });
    });

    XML.childs.forEach(c=>{
      if(!validIds.includes(c.id)) 
      {
        errors++;
        _CN("div", {class:"errordiv"}, [`⛔ Error on child #${c.id}: ID of the animation doesn't exists! Child will never created.`], this.div);
      }
      if(!validIds.includes(c.next[0].value)) 
      {
        errors++;
        _CN("div", {class:"errordiv"}, [`⛔ Error on child #${c.id}: Next ID ${c.next[0].value} does not exists!`], this.div);
      }
    });

    XML.sounds.forEach(s=>{
      if(!validIds.includes(s.id)) 
      {
        errors++;
        _CN("div", {class:"errordiv"}, [`⛔ Error on sound #${s.id}: ID of the animation doesn't exists! Sound will never played.`], this.div);
      }
    });

    if(errors == 0)  _CN("div", {class:""}, ["✅ No errors on Ids!"], this.div);

    _CN("h3", {}, ["Check Animations name..."], this.div);
    setTimeout(()=>{this.check_2();}, 200);
  }

  check_2()
  {
    let names = [];
    let keys_important = ["fall", "drag", "kill"];
    let keys_optional = ["fall soft", "fall hard", "sync", "toss"];
    let errors = 0;
    let warnings = 0;

    XML.animations.forEach(a=>{
      if(names.includes(a.name)) 
      {
        errors++;
        let id2 = [];
        XML.animations.forEach(a2=>{if(a2.id != a.id && a2.name==a.name) id2.push(a2.id);});
        _CN("div", {class:"errordiv"}, [`⛔ Error on animation #${a.id}: The name '${a.name}' is defined twice (also on id(s) '${id2.join(", ")}')!`], this.div);
      }
      names.push(a.name);
    });

    keys_important.forEach(key=>{
      if(!names.includes(key)) 
      {
        warnings++;
        _CN("div", {class:"warningdiv"}, [`⚠️ Animation name '${key}' was not used. This name has a special feature and would be nice if you use it.`], this.div);
      }
    });

    keys_optional.forEach(key=>{
      if(!names.includes(key)) _CN("div", {class:"warningdiv"}, [`🛈 Animation name '${key}' not used. It is ok.`], this.div);
    });

    if(errors == 0)  _CN("div", {class:""}, ["✅ No errors on Names!"], this.div);

    _CN("h3", {}, ["Check Animation links..."], this.div);
    setTimeout(()=>{this.check_3();}, 200);
  }

  check_3()
  {
    let errors = 0;
    let warnings = 0;

    let table = _CN("table", {border:1}, [
      _CN("tr", {}, [
        _CN("th", {rowspan:2}, ["Animation"]), _CN("th", {}, ["From"]), _CN("th", {}, ["From"]), _CN("th", {colspan:4}, ["From Next:"]),
      ]),
      _CN("tr", {}, [
         _CN("th", {}, ["spawns"]), _CN("th", {}, ["childs"]), _CN("th", {}, ["sequence"]), _CN("th", {}, ["border"]), _CN("th", {}, ["gravity"]), _CN("th", {}, ["interact"]),
      ])
    ]);

    XML.animations.forEach(a=>{
      let next = {};
      let c = [];
      let s = [];
      let k = [];

      let specialKey = ["drag", "toss", "kill", "sync", "fall soft", "fall hard"];
      if(specialKey.includes(a.name)) k.push(a.id);

      XML.animations.forEach(a2=>{
        if(a2.id == a.id) return;
        ["sequence", "border", "gravity", "interact"].forEach(nk=>{
          if(!next[nk]) next[nk] = [];
          a2[nk].next.forEach(n=>{
            if(n.value == a.id) next[nk].push(a2.id);
            if(n.attributes.trigger && n.trigger == a.id) next[nk].push(a2.id);
          });
        });
      });
      XML.spawns.forEach(s2=>{
        if(s2.next[0].value == a.id) s.push(s2.id);
      });
      XML.childs.forEach(c2=>{
        if(c2.next[0].value == a.id) c.push(c2.id);
      });

      let tr = _CN("tr", {}, [_CN("td", {}, ["# "+a.id]), _CN("td", {}, [s.length>0?s.length:""]), _CN("td", {}, [c.length>0?c.length:""])], table);
      Object.keys(next).forEach(k=>{
        _CN("td", {}, [next[k].length>0?next[k].length:""], tr);
      });

      let links = 0;
      Object.keys(next).forEach(nk=>{links += next[nk].length});
      links += c.length + s.length + k.length;

      if(links == 0)
      {
        warnings++;
        _CN("div", {class:"warningdiv"}, [`⚠️ Warning on animation #${a.id}: Nothing is linking to this animation. So it will never played!`], this.div);
      }
    });

    let div = _CN("div", {style:"display:inline-block;max-height:20px;overflow:hidden;cursor:pointer;"}, ["▶ Detail", _CN("br"), table], this.div);
    div.addEventListener("click", ()=>{
      if(parseInt(div.style.maxHeight) == 20) div.style.maxHeight = "";
      else div.style.maxHeight = "20px";
    });


    if(errors == 0)  _CN("div", {class:""}, ["✅ No errors on Links!"], this.div);

    //_CN("h3", {}, ["Check Animation links..."], this.div);
    setTimeout(()=>{this.check_over();}, 200);
  }

  check_over()
  {
    _CN("h1", {}, ["Checks completed!"], this.div);
  }

  
  
};

const CheckXMLTab = new CheckXMLTabClass();