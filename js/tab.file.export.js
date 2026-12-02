class ExportTabClass extends TabClass
{ 
  #resultDiv;

  constructor()
  {
    super("Export");
  }

  show(params)
  {
    super.show(params);

    this.div.innerHTML = "";

    _CN("h1", {}, ["Export"], this.div);
    _CN("hr", {}, [], this.div);

    const divButtons = _CN("div", {}, [], this.div);

    let buttXml = _CN("button", {style:"margin:10px;line-height:32px;width:128px;"}, [
      _CN("img", {class:"icon icon64", "data-icon":"exportxml"}), 
      _CN("br"),
      "Export XML..."
    ], divButtons);
    buttXml.addEventListener("click", ()=>{
      this.createXml();
    });
    if(OpenTab.projectFolder.projType == "")
    {
      buttXml.enabled = false;
      buttXml.style.opacity = "0.5";
    }

    let buttZip = _CN("button", {style:"margin:10px;line-height:32px;width:128px;"}, [
      _CN("img", {class:"icon icon64", "data-icon":"exportzip"}), 
      _CN("br"),
      "Export ZIP..."
    ], divButtons);
    buttZip.addEventListener("click", ()=>{
      this.createZip();
    });
    if(OpenTab.projectFolder.projType != "local")
    {
      buttZip.enabled = false;
      buttZip.style.opacity = "0.5";
    }

    let buttGit = _CN("button", {style:"margin:10px;line-height:32px;width:128px;"}, [
      _CN("img", {class:"icon icon64", "data-icon":"exportgithub"}), 
      _CN("br"),
      "Export to GitHub..."
    ], divButtons);
    buttGit.addEventListener("click", ()=>{
      this.createGitHubIssue();
    });
    
    if(OpenTab.projectFolder.projType != "local")
    {
      buttGit.enabled = false;
      buttGit.style.opacity = "0.5";
    }

    _CN("p", {style:"margin:20px;"}, ["Once you generate the XML from this project, you can export the animations.xml (drag&drop) or you can save your entire project (animations.xml, README.md and icon.png) as zip."], this.div);

    _CN("hr", {style:"width:80%;margin:10px auto;"}, [], this.div);

    this.#resultDiv = _CN("div", {}, [], this.div);
  }

  hide()
  {
    super.hide();
  }
  

  createXml()
  {
    this.#resultDiv.innerHTML = "<h3>Generated XML</h3>";

    const xml = XML.getXml();

    let iconExport = _CN("img", {class:"icon icon64 iconalive", "data-icon":"export", style:"pointer-events:none;"});
    let spanExport = _CN("i", {}, ["Drag&Drop this file over your pet"]);
    let divExport = _CN("span", {style:"cursor:grab;width:128px;height:86px;display:inline-block;", draggable:"true"}, [
      iconExport, _CN("br"), spanExport
    ], this.#resultDiv);
    
    let iconSaveAni = _CN("img", {class:"icon icon64", "data-icon":"filesave"});
    let buttonExportAni = _CN("button", {}, [iconSaveAni, _CN("br"), _CN("span", {}, ["Save as..."])]);

    _CN("table", {style:"margin:0 auto;padding:20px;border-spacing:20px;"}, [_CN("tr", {}, [
      _CN("td", {}, [divExport]),
      _CN("td", {}, [buttonExportAni]),
    ])], this.#resultDiv);
    
    buttonExportAni.addEventListener("click", ()=>{
      SaveTab.saveFileDialog();
    });

    divExport.addEventListener("dragstart", (e)=>{
      divExport.style.cursor = "grabbing";
      e.dataTransfer.setData("text/plain", xml);
    });
  }

  createZip()
  {
    this.#resultDiv.innerHTML = "<h3>Generating ZIP...</h3>";
    const chunks = [];

    loadScripts(["../3thparty/fflate"], true).then(async ()=>{
      const zip = new fflate.Zip((err, dat, final) => {
        if (err) 
        {
          console.error(err);
          // output of the streams
          //console.log(dat, final);
        }

        // Push each compressed chunk into the array
        chunks.push(dat);

        _CN("b", {}, ["."], this.#resultDiv);

        // When final is true, the entire archive is ready
        if (final) 
        {
          this.#resultDiv.innerHTML = "<h3>ZIP generated!</h3>";

          const blob = new Blob(chunks, { type: 'application/zip' });

          try {
            window.showSaveFilePicker({
              suggestedName: 'animations.zip',
              id: 'e-sheep-openfolder',
              startIn: 'downloads',
              types: [{
                description: 'Animation file',
                accept: { 'application/zip': ['.zip', '.zip'] }
              }]
            }).then(async fileHandle=>{
              const writableStream = await fileHandle.createWritable();
              await writableStream.write(blob);
              await writableStream.close();

              Msg.show({title:"ZIP saved", content:"ZIP successfully saved"});
            });
          } catch (err) {
            console.log("Canceled by user", err);
            return;
          }
        }
      });

      // 2. Create the file stream and register it with the zip object
      const xmlFile = new fflate.ZipDeflate('animations.xml', { level: 9 });
      zip.add(xmlFile);
      xmlFile.push(fflate.strToU8(XML.getXml()), true);

      const readmeFile = new fflate.ZipDeflate('README.md', { level: 9 });
      zip.add(readmeFile);
      readmeFile.push(fflate.strToU8(README.txt), true);

      const pngStream = new fflate.ZipPassThrough("icon.png");
      zip.add(pngStream);
      const pngBuffer = await OpenTab.projectFolder.icon.arrayBuffer();
      pngStream.push(new Uint8Array(pngBuffer), true);

      zip.end();
    });
  }

  createGitHubIssue()
  {
    this.#resultDiv.innerHTML = "<h3>Uploading files...</h3>";

    loadScripts(["extra.supabase"], true).then(async ()=>{
      Supabase.waitLoaded().then(()=>{
        this.#createGitForm();
      });
      
    });
  }

  async #createGitForm()
  {
    const formData = new FormData()
    formData.append('files', new Blob([XML.getXml()], { type: 'text/xml' }), 'animations.xml');
    formData.append('files', new Blob([README.txt], { type: 'text/plain' }), 'README.md');
    formData.append('files', OpenTab.projectFolder.icon);

    const { data, error } = await Supabase.uploadFiles( formData );
    console.log(data.urls, error) // Array of your 3 ten-minute signed URLs

    if(error)
    {
      this.#resultDiv.innerHTML = "<h3>Error:</h3>" + error;
      return;
    }
    
    this.#resultDiv.innerHTML  ="<h3>Files uploaded!</h3>";
    _CN("p", {}, ["Files were uplaoded successfully.", _CN("br"), _CN("b", {}, ["Note: links are valid only 20 minutes! You need to create the Github issue in less than 20 minutes."])], this.#resultDiv);
    const gitType = _CN("select", {}, [_CN("option", {value:""}, ["Select Upload type"]), _CN("option", {value:"new"}, ["NEW Pet"]), _CN("option", {value:"update"}, ["Update existing pet"])]);
    const gitAuthor = _CN("input", {type:"text", value:XML.header.author});
    const gitPet = _CN("input", {type:"text", value:XML.header.title});
    const gitDescription = _CN("input", {type:"text", value:"", placeholder:"Description of the upload."});
    const gitCreate = _CN("button", {}, ["Upload to Github!"]);

    _CN("table", {style:"margin:0 auto;"}, [
      _CN("tr", {}, [
        _CN("td", {}, ["Upload Type:"]),
        _CN("td", {}, [gitType])
      ]),
      _CN("tr", {}, [
        _CN("td", {}, ["Author"]),
        _CN("td", {}, [gitAuthor])
      ]),
      _CN("tr", {}, [
        _CN("td", {}, ["Pet Name"]),
        _CN("td", {}, [gitPet])
      ]),
      _CN("tr", {}, [
        _CN("td", {}, ["Description"]),
        _CN("td", {}, [gitDescription])
      ]),
      _CN("tr", {}, [
        _CN("td", {colspan:2}, [gitCreate])
      ])
    ], this.#resultDiv);

    _CN("p", {}, ["A new Github window will open. You can finish the submit there"], this.#resultDiv);

    gitCreate.addEventListener("click", ()=>{
      if(gitPet.value.length == 0) 
      {
        Msg.show({title:"Missing Name", content:"You have to add a name to your uploading pet"});
        return;
      }
      if(gitAuthor.value.length == 0) 
      {
        Msg.show({title:"Missing Author", content:"Add the name of the author. This name is listed with the pet"});
        return;
      }
      if(gitDescription.value.length == 0) 
      {
        Msg.show({title:"Missing Description", content:"Add a short description for this uploading process."});
        return;
      }

      let link = "https://github.com/Adrianotiger/desktopPet-Editor/issues/new?";
      if(gitType.value == "new")
      {
        link += "template=new-pet.yml";
        link += "&title=" + encodeURIComponent(`[New Pet] ${gitPet.value}`);        
      }
      else if(gitType.value == "update")
      {
        link += "template=update-pet.yml";
        link += "&title=" + encodeURIComponent(`[Update Pet] ${gitPet.value}`);
      }
      else
      {
        Msg.show({title:"error", content:"Select the upload type!"});
        return;
      }
      link += "&author=" + encodeURIComponent(`${gitAuthor.value}`);  
      link += "&petname=" + encodeURIComponent(`${gitPet.value}`);  
      link += "&description=" + encodeURIComponent(`${gitDescription.value} \n---\nUPLOADED FROM Online DesktopPet Editor`);

      let urls = "";
      data.urls.forEach((u, j)=>{
        urls += `[${u.fileName}](${u.url})  \n`;
      });
      link += "&installation=" + encodeURIComponent(urls);

      window.open(
        link,
        "_blank",
        "noopener"
      );
    });
  }
  
};

const ExportTab = new ExportTabClass();