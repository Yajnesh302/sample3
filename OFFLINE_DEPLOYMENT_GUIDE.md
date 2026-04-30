# Ultimate Offline Guide: Visual Studio 2015

This guide explains exactly how to deploy, open, and run your legacy-converted project on a server that has absolutely no internet connection.

---

## 1. The Magic of `nuget.exe` (What it did)
Normally, when you open a project in Visual Studio, it reads a file called `packages.config` and immediately tries to connect to the internet to download required C# libraries (like the `MySql` database connector or the `Newtonsoft.Json` tools). 
If the server has no internet, Visual Studio 2015 will crash instantly and refuse to compile your code.

To solve this, I ran a background program called **`nuget.exe`** on your current Internet PC. This is the official Microsoft Package Manager. I told it to read your project, download all 21 required libraries from the internet, and permanently embed them into a physical `packages` folder directly inside your project directory. 

Because that `packages` folder now physically exists on your hard drive, Visual Studio 2015 will look in that folder, find everything it needs, and **never ask for the internet!**

---

## 2. Server Requirements
Before you try to open the project, you must ensure Visual Studio 2015 is actually equipped to handle websites. 

If the person who installed Visual Studio only checked the basic "C# Desktop" box, it will say *(Incompatible)* when you try to open this project.
1. Open Windows **Control Panel** -> **Programs and Features**.
2. Right-click **Visual Studio Community 2015** -> Click **Change/Modify**.
3. Under the `Windows and Web Development` category, ensure **Microsoft Web Developer Tools** is checked and installed.

---

## 3. How to Run the Application

Once you are on the offline server, follow these exact steps:

1. **Transfer the Code**
   Copy this entire `antigravity` folder onto a USB drive and paste it onto the offline server.
   
2. **Open the Solution**
   Go inside the `FileShareBackend` folder and double-click the **`FileShareBackend.sln`** file. This will automatically launch Visual Studio 2015.

3. **Build the Code**
   Look at the top menu and click **Build** -> **Build Solution** (or press `Ctrl + Shift + B`). 
   Look at the Output window at the bottom of the screen. It should say `Build: 1 succeeded`.

4. **Start the Server**
   Press **`F5`** on your keyboard (or click the green "Play" triangle button at the top menu that usually says "IIS Express").
   
Visual Studio 2015 will automatically spin up the background IIS Express Web Server and instantly launch your default web browser straight to your `index.html` login page!

> [!TIP]
> **Editing Code:**
> Any time you edit the C# `.cs` files, you must stop the server (the red square stop button) and press **F5** again to recompile.
> Any time you edit the HTML or CSS files, you do not need to restart Visual Studio! Just save the file and refresh your web browser.
