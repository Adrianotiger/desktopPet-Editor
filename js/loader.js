window.addEventListener("load", ()=>{
  let divParent = document.getElementsByClassName("tabcollection")[0];

  let div = _CN("div", {class:"infobox tabdiv"}, [], divParent);

  let divLoader = _CN("div", {style:"background:black;color:yellow;margin:0 auto;text-align:center;font-size:150%;"}, ["LOADING..."]);

  _CN("div", {class:"messagebox"}, [
    _CN("h2", {}, ["Preview"]),
    _CN("p", {}, ["This is just a preview. It doesn't fully works.", _CN("br"), "It is just a preview of the development of this project"]),
    divLoader
  ], div);

  setTimeout(()=>{loaderScripts(divLoader, div, divParent);}, 100);
  
});

async function loaderScripts(div, tabDiv, divMain)
{
  const scripts = ["extra.message", "menu", "tab", "extra.console", "xml", "readme", "extra.contextmenu"];
  let loadedScripts = 0;
  div.textContent = `Loading scripts (0/${scripts.length})...`;
  scripts.forEach((s)=>{
    _CN("script", {src:`js/${s}.js`}, [], document.head).addEventListener("load",()=>{
      if(++loadedScripts == scripts.length)
      {
        loaderFinished(divMain, tabDiv, div);
      }
      div.textContent = `Loading scripts (${loadedScripts}/${scripts.length})...`;
    });
  });
}

function loaderFinished(divMain, tabDiv, textDiv)
{
  let str = null;
  let loadInterval = setInterval(()=>{
    str = XML.loadString;
    if(str)
    {
      textDiv.textContent = str;
    }
    else if(!Tabs.isLoaded)
    {
      textDiv.textContent = "Loading tabs...";
    }
    else
    {
      const cm = new ContextMenu(document.body);
      cm.addMenu("help", "Help", ()=>{
        Menu.execute("app");
      });

      clearInterval(loadInterval);
      textDiv.textContent = "Loaded 100%";
      setTimeout(()=>{
        divMain.removeChild(tabDiv);
        Menu.execute("open");
      }, 200);
    }
  }, 500);
}