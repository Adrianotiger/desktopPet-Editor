
class XMLAnimationsSound extends XMLNode
{  
  constructor(xml, path="animations.sounds")
  {
    path += ".sound";
    super(xml, path);

    super.addAttribute(
      "animationid", 
      xmlAttrGet(xml, 'animationid')??1, 
      XMLValue.Type.INT
    );

    super.addValue(
      "probability", 
      xmlNodeGet(xml, 'probability')??100, 
      XMLValue.Type.INT
    );

    // loop can be missing
    super.addValue(
      "loop", 
      xmlNodeGet(xml, 'loop', true)??0, 
      XMLValue.Type.INT,
      {minoccurs:0, default:"0"}
    );

    super.addValue(
      "base64", 
      xmlNodeGet(xml, 'base64')??"", 
      XMLValue.Type.CDATA
    );
  }

  refactorAnimation(oldId, newId)
  {
    if(this.animationid == oldId) 
    {
      this.animationid = newId;
      return 1;
    }
    return 0;
  }
  
  get id() { return this.getValue("animationid"); }
  set id(value) { this.setValue("animationid", value); }

  get animationid() { return this.getValue("animationid"); }
  set animationid(value) { this.setValue("animationid", value); }

  get probability() { return this.getValue("probability"); }
  set probability(value) { this.setValue("probability", value); }

  get loop() { return this.getValue("loop"); }
  set loop(value) { this.setValue("loop", value); }

  get base64() { return this.getValue("base64"); }
  set base64(value) { this.setValue("base64", value); }
};
