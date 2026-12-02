const README = new class 
{
  #raw = "";
  #original = "";
  
  constructor()
  {

  }

  setText(txt)
  {
    this.#raw = txt;
  }

  setLoadText(txt)
  {
    this.#original = txt;
    this.#raw = txt;
  }

  get txt() { return this.#raw; }
  get hasChanged() { return this.#raw != this.#original; }
}