// Converts the <start> / <end> fragments of an animation into a small JS object.
// The rest of the app can treat these values as structured data instead of raw XML,
// while still keeping the original XML available for export/save operations.
class XMLAnimationsAnimationPos extends XMLNode
{  
  constructor(xml, title, path)
  {
    path += "." + title;
    super(xml, path);

    // X/Y and interval are stored as formulas so the editor can accept expressions
    // such as "screenW/2" or "imageW-10" instead of only fixed numbers.
    // The null-coalescing fallback keeps older XML files valid even when a tag is missing.
    super.addValue(
      "x", 
      xmlNodeGet(xml, 'x')??0, 
      XMLValue.Type.FORMULA
    );

    super.addValue(
      "y", 
      xmlNodeGet(xml, 'y')??0, 
      XMLValue.Type.FORMULA
    );

    super.addValue(
      "offsety", 
      xmlNodeGet(xml, 'offsety')??0, 
      XMLValue.Type.INT
    );

    super.addValue(
      "opacity", 
      xmlNodeGet(xml, 'opacity')??0, 
      XMLValue.Type.DOUBLE
    );
    
    super.addValue(
      "interval", 
      xmlNodeGet(xml, 'interval')??200, 
      XMLValue.Type.FORMULA
    );

  }
  
  get x() { return this.getValue("x"); }
  set x(value) { this.setValue("x", value); }
  get xOriginal() { return this.values["x"].original; }

  get y() { return this.getValue("y"); }
  set y(value) { this.setValue("y", value); }
  get yOriginal() { return this.values["y"].original; }

  get offsety() { return this.getValue("offsety"); }
  set offsety(value) { this.setValue("offsety", value); }

  get opacity() { return this.getValue("opacity"); }
  set opacity(value) { this.setValue("opacity", value); }

  get interval() { return this.getValue("interval"); }
  set interval(value) { this.setValue("interval", value); }
  get intervalOriginal() { return this.values["interval"].original; }
}

// Some animation branches contain multiple <next> transitions (for example, a border
// or gravity path that can branch to different follow-up states). This wrapper stores
// each child <next> node as a collection so the editor can enumerate them uniformly.
class XMLAnimationNextCollection extends XMLNode
{
  constructor(xml, nodeName, path)
  {
    path += "." + nodeName;
    super(xml, path);

    if(xml != null)
    {
      [...xml.querySelectorAll('next')].forEach(n=>{
        super.addNode(
          "next",
          new XMLAnimationsNext(n, path)
        );
      });
    }
  }

  get next() {return this.getNode("next")??[];}
  set next(value) {this.replaceNode("next", value);}
}

// Represents one full <animation> entry from the XML file.
// The editor is built around these objects because they expose a convenient JS API
// for the UI, while still being able to serialize back to XML later.
class XMLAnimationsAnimation extends XMLNode
{  
  constructor(xml, path="animations.animations")
  {
    path += ".animation";
    super(xml, path);

    // The id is a useful key when the UI wants to fetch a specific animation by number.
    super.addAttribute(
      "id", 
      xmlAttrGet(xml, 'id')??1, 
      XMLValue.Type.INT
    );

    super.addValue(
      "name", 
      xmlNodeGet(xml, 'name')??"noname_"+this.id, 
      XMLValue.Type.STRING
    );
    
    // Each animation defines a start and end pose, plus a sequence of frames.
    // These sections are expected to exist; their constructors wrap the source XML and
    // will reject missing nodes rather than silently creating empty ones.
    super.addNode(
      "start",
      new XMLAnimationsAnimationPos(xml.querySelector('start'), "start", path)
    );
    super.addNode(
      "end",
      new XMLAnimationsAnimationPos(xml.querySelector('end'), "end", path)
    );
    super.addNode(
      "sequence",
      new XMLAnimationsSequence(xml.querySelector('sequence'), path)
    );

    // Border, gravity and interact are not simple scalar values; they are collections of <next>
    // transitions that may lead to different follow-up animations.
    super.addNode(
      "border",
      new XMLAnimationNextCollection(xml.querySelector('border')??XML.createElement("border"), "border", path)
    );

    super.addNode(
      "gravity",
      new XMLAnimationNextCollection(xml.querySelector('gravity')??XML.createElement("gravity"), "gravity", path)
    );

    super.addNode(
      "interact",
      new XMLAnimationNextCollection(xml.querySelector('interact')??XML.createElement("interact"), "interact", path)
    );
  }

  get id() { return this.getValue("id"); }
  set id(value) { this.setValue("id", value); }
  
  get name() { return this.getValue("name"); }
  set name(value) { this.setValue("name", value); }

  // Accessors are intentionally simple: the rest of the code can write
  // animation.start.x, animation.sequence.repeat, etc., without worrying about XML DOM details.
  get start() { return this.getNode("start")[0]; }
  get end() { return this.getNode("end")[0]; }
  get sequence() { return this.getNode("sequence")[0]; }

  get border() { return this.getNode("border")[0]; }
  get gravity() { return this.getNode("gravity")[0]; }
  get interact() { return this.getNode("interact")[0]; }

  refactorAnimation(oldId, newId)
  {
    let changed = false;
    if(this.id == oldId) 
    {
      this.id = newId;
      changed = true;
    }
    ["sequence", "border", "gravity", "interact"].forEach(key=>{
      this[key].next.forEach(n=>{
        if(n.value == oldId) { n.value = newId; changed = true; }
        if(n.hasKey("trigger") && n.trigger == oldId) { n.trigger = newId; changed = true; }
      });
    });

    return changed ? 1 : 0;
  }

  getTotalProbability(node, filter)
  {
    let ret = 0;
    if(this.getNode(node) && Array.isArray(this.getNode(node)[0]?.nodes?.next))
    {
      this.getNode(node)[0].nodes.next.forEach(n=>{
        ret += n.probability;
      });
    }
    return ret;
  }

  getAnimationReferences()
  {
    let ret = [];
    XML.animations.forEach((a, j)=>{
      if(a.id != this.id) {
        let found = false;
        a.sequence.next?.forEach(an=>{
          if(!found && an.value == this.id) {
            found = true;
            ret.push(a.id);
          }
        });
        a.border?.next?.forEach(an=>{
          if(!found && an.value == this.id) {
            found = true;
            ret.push(a.id);
          }
        });
        a.gravity?.next?.forEach(an=>{
          if(!found && an.value == this.id) {
            found = true;
            ret.push(a.id);
          }
        });
      }
    });
    return ret;
  }
};
