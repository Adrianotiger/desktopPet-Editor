# ![File](../icons/project.png) Tutorial: Project

The Animations section is the most important. But the project has other files: `icon.png` and `README.md`.  
They are used in Github to show your pet and in the application in the Info-section or when a user downloads your mate.  

For a good working pet, you should also validate it and check if everything is ok. This is done in this section.  

- ![README.md](../icons/filereadme.png) [Edit README.md](../help/tutorial_editor_proj.md#Readme)
- ![Validate](../icons/filexml.png) [Validate XML](../help/tutorial_editor_proj.md#Validate)
- ![Checks](../icons/checks.png) [Check Animations](../help/tutorial_editor_proj.md#Check)
---

## README
![Readme](../icons/filereadme.png)

The README is the info-web-page of your pet. Every pet has this page and here you can write something about the pet, something about your, credits and what you want about your work.  

![Readme](../help/screenshots/readme.webp)

The readme is a markdown file. This editor has a simple editor to write it with the right format. So you don't need to know what `#` is or so.  
Just write it as would it be a word-file.  
Note: it is limited, you can't add images or special formatting. If you try to do that, the file will not be rendered correctly in the application.

## VALIDATE
![Validate](../icons/filexml.png)

Before you publish your pet, or if you used a pet from a previous version, it is important to validate the XML.  
There is an important file: https://github.com/Adrianotiger/desktopPet/blob/master/Resources/animations.xsd  

This file describe what the XML should contains and how it should be formatted. If it fails, the animation could crash on the application and the normal sheep will appear at this point.  

To validate your animations.xml, just open this menu and the XML will be checked.  
![Validate](../help/screenshots/validate.webp)  

Press on the red like to go directly to the right line in the XML. It could be hard at beginning. In future, pressing on it will open directly the right section inside the editor.  
At the moment you have to manually see where to solve the error once you see it (or you can use the discussion board to ask 😄)  

## Check
![checks](../icons/checks.png)  
This is also really important operation to do before you upload your pet!  
This will check everything in your animation and check the linked pets:  
- if an animation will never play
- if an animation has a wrong format
- if the id is not present
- ...
Shortly, everything that can't be validated with the XML validator! 

