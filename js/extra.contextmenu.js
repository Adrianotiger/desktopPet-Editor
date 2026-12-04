class ContextMenu {
  #div = null;
  #table = null;
  #menu = null;
  #menus = [];

  constructor(parent)
  {
    this.#div = parent;

    parent.style.cursor = "context-menu";

    parent.addEventListener('contextmenu', (event) => {
      event.preventDefault();
      event.stopPropagation();

      const rect = parent.getBoundingClientRect();
      this.#menu.style.left = (event.clientX - rect.left - 50) + "px";
      this.#menu.style.top  = (event.clientY - rect.top - 18) + "px";

      this.#menu.style.display = "inline-block";

      setTimeout(()=>{
        this.#menu.style.opacity = 1;
        this.show();
      }, 20);
    });

    this.#table = _CN("table");
    this.#menu = _CN("div", {class:"contextmenu"}, [
      this.#table
    ], parent);
  }

  addMenu(icon, text, func)
  {
    const tr = _CN("tr", {}, [], this.#table);
    if(icon)
      _CN("td", {}, [_CN("img", {class:"icon icon24", "data-icon":icon})], tr);
    else
      _CN("td", {}, [" "], tr);
    _CN("td", {}, [text], tr);
    tr.addEventListener("click", (e)=>{
      e.stopPropagation();
      e.preventDefault();
      func();
      this.hide();
    });
  }

  show()
  {
    setTimeout(()=>{
      this.#menu.style.display = "";
    }, 400);
  }

  hide()
  {
    this.#menu.style.opacity = 0.0;
  }
};
