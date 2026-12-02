class ProjectMenuClass extends Submenu
{  
  constructor()
  {
    super("Project", "projects");
    
    this.icons.push(new SubmenuIcon("filereadme", "Readme", ()=>{}));

    this.icons.push(new SubmenuIcon("filexml", "Validate XML", ()=>{}));

    
    document.body.addEventListener("xml", ev=>{
      if(ev?.detail?.action == "load") {
        //Menu.openSubMenu(this);
        if(OpenTab.projectFolder.projType == "local")
        {
          Menu.enableSubmenu(['Readme']);
        }
        else
        {
          Menu.disableSubmenu(['Readme']);
        }
        
      }
    });

    Menu.disableSubmenu(['Readme', 'Readme']);
  }
  
  
};

const ProjectMenu = new ProjectMenuClass();