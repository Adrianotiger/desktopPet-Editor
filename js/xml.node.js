class XMLNode
{
  // Keep the parsed contents in separate collections: values/attributes are wrapped
  // as XMLValue objects, while child elements are stored as XMLNode (or XMLValue) lists.

  // Values, without subnodes. Simple text as node content.
  values = {};
  // Nodes (can be also values but have a class containing it)
  nodes = {};
  // Attributes of this node.
  attributes = [];
  // The source DOM node is retained so this model can be cloned or returned unchanged.
  #nodeName = "";
  #xml = null; 
  
  #xsd = null;
  // xsdOrder. Maintain the order of the constructor also when saving the XML-string.
  #xsdOrder = [];

  path = "";

  constructor(originalXml, path)
  {
    const pathnames = path.split(".");
    this.path = path;
    this.#xml = originalXml;
    this.#nodeName = pathnames.length >= 0 ? pathnames[pathnames.length-1] : path;
    if(!originalXml) throw Error("Invalid XML param");
    if(!path) throw Error("No name set");

    this.#xsd = XSD.xsdNode(path);
    this.#xsd.children.forEach(c=>{
      if(c.name) this.#xsdOrder.push(c.name);
    });
  }

  get xsd() { return this.#xsd; }

  addValue(key, value, type, options={})
  {
    // XMLValue preserves the source text while exposing a typed value to the editor.
    this.values[key] = new XMLValue(value, type, options); 
    if(!this.#xsdOrder.includes(key)) this.#xsdOrder.push(key);
  }

  addAttribute(key, value, type)
  {
    // Attributes share the same value handling as elements; this list marks which
    // entries must be written into the opening tag during serialization.
    this.values[key] = new XMLValue(value, type); 
    this.attributes.push(key);
  }

  addNode(key, node)
  {
    // Store children as lists because XML can contain multiple elements with the same tag.
    if(!this.nodes[key])
      this.nodes[key] = [];

    if(node) this.nodes[key].push(node);
    if(!this.#xsdOrder.includes(key)) this.#xsdOrder.push(key);
  }

  replaceNode(key, node)
  {
    this.nodes[key] = node;
  }

  getValue(key)
  {
    return this.values[key].value;
  }

  hasKey(key)
  {
    return Object.keys(this.values).includes(key);
  }

  setValue(key, value)
  {
    // Only keys initialized by the node's constructor can be edited through this API.
    if(!Object.keys(this.values).includes(key))
    {
      console.error(`Key ${key} not found in node`);
      return;
    }
    this.values[key].value = value;
  }

  getNode(key)
  {
    return this.nodes[key];
  }

  check()
  {
    // Validate recursively so callers can check an entire XML tree from its root.
    let errors = [];
    Object.keys(this.nodes).forEach(k=>{
      this.nodes[k].forEach(tn=>{
        const err = tn.check();
        if(err && err.length > 0) errors = errors.concat(tn.check());
      });
    });

    Object.keys(this.values).forEach(k=>{
      const v = this.values[k];
      const err = v.check();
      if(err) errors.push({node:this, name:k, value:v, msg:err});
    });

    return errors;
  }

  clone()
  {
    if(!this.#xml) throw new Error(`Cannot clone ${this.constructor.name} without its source XML`);
    // Reconstruct this same model type from a deep copy, keeping the clone independent
    // from changes made to the original DOM tree.
    // DO NOT COPY FROM ORIGINAL XML, as it could be refactored to another id!
    //return new this.constructor(this.#xml.cloneNode(true));
    const temp2 = new DOMParser().parseFromString(
      this.getXml(), 
      "text/xml"
    ).documentElement;
    const temp3 = XML.xmlDoc.importNode(temp2, true);
    return new this.constructor(temp3);
  }

  getXml(original = false, beautify = false)
  {
    // Use the original DOM node when requested; otherwise rebuild the element from the
    // model's values and children so edited content can be exported.
    if(original) return this.#xml;

    // no node and no values... Empty tag can (or better NEED TO) be removed!
    if(Object.keys(this.values).length == 0 && 
      Object.keys(this.nodes).length == 0 &&
      this.attributes.length == 0) 
        return "";

    let pad = "";
    let pad2 = "";
    if(beautify) {
      pad2 = "\n" + pad.padStart(beautify+2, " ");
      pad = "\n" + pad.padStart(beautify, " ");
    }

    let ret = `${pad}<${this.#nodeName}`;
    this.attributes.forEach(a=>{
      ret += ` ${a}="${this.values[a].original}"`;
    });
    ret += `>`;

    this.#xsdOrder.forEach(xsdKey=>{
      if(Object.keys(this.values).includes(xsdKey))
      {
        if(this.attributes.indexOf(xsdKey) < 0) // only if not in the attributes
        {
          const nodeVal = this.values[xsdKey];
          // "_" is the convention for text directly inside an element, such as <next>42</next>.
          if(xsdKey=="_") ret += `${nodeVal.original}`;
          // If a value is the same as the default XSD value, we do not need to loose space, so we don't write it.
          else if(nodeVal.default == nodeVal.original && nodeVal.minoccurs == 0) ret += "";
          // Write node and value directly.
          else ret += `${pad2}<${xsdKey}>${nodeVal.original}</${xsdKey}>`;
        }
      }
      else if(Object.keys(this.nodes).includes(xsdKey))
      {
        this.nodes[xsdKey].forEach(nk=>{
          // A child may be plain text content (XMLValue) or another structured XMLNode.
          if(nk instanceof XMLValue) ret += `${pad2}<${xsdKey}>${nk.original}</${xsdKey}>`;
          else ret += nk.getXml(false, beautify?beautify+2:false);
        });
      }
      else
      {
        let canBeMissing = false;
        this.xsd.children.forEach(xsdc=>{
          if(xsdc.name == xsdKey && xsdc.minOccurs == 0) canBeMissing = true;
        });

        if(!canBeMissing)
        {
          console.error(`Undefined value ${xsdKey} on Node`, this);
        }
      }
    });
    
    ret += `${pad}</${this.#nodeName}>`;
    return ret;
  }

};
