class ValidateXMLTabClass extends TabClass
{
  #scriptLoaded = false;

  constructor()
  {
    super("Validate XML");
  }

  show(params)
  {
    super.show(params);

    this.div.innerHTML = "<h2>Loading LibXML2 library...</h2>";

    this.validate();
  }

  hide()
  {
    super.hide();
  }

  async validate()
  {
    const { XmlDocument, XsdValidator } = await import('../3thparty/libxml2/index.mjs');

    const xmlStr = XML.getXml(2);
    const xmlDoc = XmlDocument.fromString(xmlStr);
    const xsdDoc = XmlDocument.fromString(XSD.string);
    const validator = XsdValidator.fromDoc(xsdDoc);

    console.log(xmlDoc);
    console.log(xsdDoc);
    console.log(validator);

    this.div.innerHTML = "<h2>LibXML2 Loaded</h2><br><br>";

    try {
      let res = validator.validate(xmlDoc);
      console.log(res, validator);

      _CN("div", {}, [_CN("b", {}, ["All XML checks passed successfully!"])], this.div);
    } catch (err) {
      console.error(err);
      _CN("h2", {}, ["ERRORS"], this.div);

      if(Array.isArray(err.details))
      {
        err.details.forEach(errd=>{
          _CN("div", {style:"text-align:left;cursor:pointer;background-color:var(--danger);border-radius:10px;box-shadow:3px 3px 3px #f00;"}, [
            _CN("span", {style:"width:120px;display:inline-block;"}, [`line ${errd.line} `, _CN("sup", {}, [` lv.${errd.level}`])]),
            _CN("span", {style:""}, [errd.message])
          ], this.div).addEventListener("click", ()=>{
            const lines = xmlDoc2.split('\n');
            let startPos = 0, endPos = 0, k = 0;
            for(k=0;k<errd.line-1;k++)
              startPos += lines[k].length + 1;
            endPos = startPos + lines[k].length;

            textarea.focus();
            textarea.setSelectionRange(startPos, endPos);
            textarea.scrollTop = Math.max(0, 16*errd.line-100);
          });
        });

        let xmlDoc2 = "";
        const xmlSplit = xmlStr.split("\n");

        xmlSplit.forEach((l, j)=>{
          const j2 = j+1;
          if(l.length > 100) xmlDoc2 += `[${j2}] ${l.substring(0,100)}...`;
          else xmlDoc2 += `[${j2}] ${l}`;
          xmlDoc2 += "\n";
        });

        const textarea = _CN("textarea", {style:"width:80%;height:300px;margin-top:20px;line-height:16px;"}, [xmlDoc2], this.div);
      }

    } finally {
      validator.dispose();
      xsdDoc.dispose();
      xmlDoc.dispose();
    }
  }
  
};

const ValidateXMLTab = new ValidateXMLTabClass();