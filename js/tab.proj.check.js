class CheckXMLTabClass extends TabClass
{
  constructor()
  {
    super("Check Animations");
  }

  show(params)
  {
    super.show(params);

    this.div.innerHTML = "<h2>Check your animations</h2>Coming soon...";

  }

  hide()
  {
    super.hide();
  }

  
  
};

const CheckXMLTab = new CheckXMLTabClass();