class ReadmeTabClass extends TabClass
{ 
  constructor()
  {
    super("Readme");

    loadScripts(["../3thparty/showdown"], true);


  }

  show(params)
  {
    super.show(params);

    this.div.innerHTML = "";
    _CN("h1", {}, ["Readme"], this.div);
    _CN("hr", {style:"margin:30px;"}, [], this.div);

    let textarea = _CN("div", {id:"infotext", style:"text-align:left;"}, []);

    let table = _CN("table", {style:"width:80%;margin:0 auto;"}, [], this.div);

    _CN("tr", {}, [
      _CN("td", {colspan:4}, [
        "README.md:", 
        _CN("br"), 
        textarea
      ])
    ], table);
    
    const editor = new SimpleEditor(textarea, { 
      theme: 'light',
      markdown: true,
      toolbar: true,
      buttons: ['bold','italic','underline','heading','list','link','linebreak','undo'],
     /* buttons: ['link','linebreak','undo'],*/
      maxheight:"60vh",
      onChange: ()=>{
        README.setText(editor.getContent());
      }
    });
    editor.setContent(README.txt);
  }

  hide()
  {
    super.hide();
  }
  
};

const ReadmeTab = new ReadmeTabClass();