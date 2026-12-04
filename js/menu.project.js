class ProjectMenuClass extends Submenu
{  
  constructor()
  {
    super("Project", "projects");
    
    this.icons.push(new SubmenuIcon("filereadme", "Readme", ()=>{}));

    this.icons.push(new SubmenuIcon("filexml", "Validate XML", ()=>{}));

    this.icons.push(new SubmenuIcon("checks", "Check Animations", ()=>{}));

    
    document.body.addEventListener("xml", ev=>{
      if(ev?.detail?.action == "load") {        
        Menu.enableSubmenu(['Validate XML', 'Check Animations']);
      }
    });

    Menu.disableSubmenu(['Readme', 'Validate XML', 'Check Animations']);
  }
  
  
};

const ProjectMenu = new ProjectMenuClass();