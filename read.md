# Offline FileShare Application: Complete Architecture Guide

This document explains every single detail of how your application works, the technologies we chose, why we chose them, and how the different parts communicate with each other.

---

## 1. The Technology Stack (What We Are Using & Why)

Because your ultimate goal is to run this on a completely **offline, air-gapped machine** using **Visual Studio 2015**, we had to carefully select technologies that do not require modern internet-based build tools (like npm or Node.js) while still delivering a highly premium, modern user experience.

### Backend (The Server)
*   **Technology:** C# with ASP.NET Web API 2 (.NET Framework 4.5.2)
*   **Why:** This is the native, bulletproof web framework for Visual Studio 2015. It allows us to create a "RESTful API"—a server that speaks pure JSON data instead of messy HTML.
*   **Database:** MySQL Server (using `MySql.Data` v8.0.32)
*   **Why:** MySQL is lightweight, easy to install offline, and perfectly handles the relational data (Users, Folders, Files) we need to store.
*   **Authentication:** OWIN JWT (JSON Web Tokens)
*   **Why:** Instead of old-school browser cookies (which are prone to security vulnerabilities and scaling issues), we use JWTs. When a user logs in, the server gives them a cryptographic "token" (like a digital VIP pass). The frontend holds this token and shows it to the server every time it wants to upload or delete a file.

### Frontend (The User Interface)
*   **Technology:** Pure HTML5, CSS3, and AngularJS (v1.x)
*   **Why:** Modern frameworks like React or Angular 14 require an active internet connection to download thousands of Node modules (`npm install`) and require complex build steps (`npm run build`). **AngularJS** is a massive leap forward from standard JavaScript because it gives us Single-Page Application (SPA) capabilities, but it only requires a single file (`angular.min.js`) that we can easily copy to a USB drive!
*   **Styling:** Bootstrap 5 (Local) + Custom `premium.css`
*   **Why:** Bootstrap gives us the grid layout and card designs instantly, while the custom CSS adds the modern "Glassmorphism" look, smooth gradients, and micro-animations.
*   **PDF Engine:** Mozilla PDF.js (Local)
*   **Why:** Browsers handle PDFs differently. By using a custom PDF.js renderer, we ensure that PDFs load instantly, securely, and look exactly the same on every single computer.

---

## 2. How The Different Parts Are Connected

The application is built on a **Decoupled Architecture**. This means the Frontend (HTML/JS) and the Backend (C#/SQL) are two completely separate brains that only talk to each other through a specific language (JSON) over HTTP.

### A. The Entry Point: `Startup.cs`
When you press the green play button in Visual Studio, the web server (IIS Express) starts up and immediately looks for `Startup.cs`. 
*   It configures the **OWIN** pipeline (Open Web Interface for .NET).
*   It sets up the JWT Authentication system, telling the server: *"If someone gives you a token, here is the secret key (`Web.config`) to verify if it's real."*
*   It turns on the Web API routing so the server knows where to send requests.

### B. The Frontend Brain: `app.js` & `index.html`
When a user opens the browser, they hit `index.html`. 
1.  **The FOUC Fix:** The screen stays hidden for a millisecond while AngularJS reads `app.js`.
2.  **Angular Initialization:** `app.js` creates the `FileShareApp` module. It sets up an `authInterceptor`—a piece of code that intercepts *every single network request* leaving the browser and forcefully injects the user's JWT Token into the hidden headers.
3.  **Login Flow:** The user types their username and password. `index.html` calls `AuthService.login()`, which fires an HTTP POST to the backend.

### C. The Security Gatekeeper: `AuthController.cs`
The request arrives at `api/auth/login`.
1.  The C# code takes the username and password and securely asks the MySQL database if they match.
2.  If they match, C# generates a JWT string containing the user's Role (`admin` or `user`) and signs it using the Secret Key.
3.  It sends this token back to the browser.
4.  The browser saves it in `SessionStorage` and redirects the user to `admin.html` or `user.html`.

### D. The File Manager: `FilesController.cs`
Once the user is on `admin.html`, the page immediately requests the list of folders.
1.  AngularJS sends `GET /api/files/folders`. It automatically attaches the JWT token.
2.  The request hits `FilesController.cs`. The `[Authorize(Roles = "admin,user")]` tag acts like a bouncer. It checks the token. Since the token is valid, it lets the request through.
3.  C# queries the MySQL database (`SELECT * FROM Folders`) and returns a JSON array of folders.
4.  AngularJS receives the JSON and instantly updates the HTML using `ng-repeat="folder in folders"`.

### E. The Physical Storage: The `StaticUploads` Folder
When an Admin uploads a file:
1.  The file is sent via `POST` as a Multipart Form Data stream.
2.  `FilesController.UploadFile()` reads the raw bytes of the file.
3.  **Security Check:** It reads the first 5 bytes to verify the "Magic Number" is exactly `%PDF-`. This guarantees hackers cannot upload `.exe` viruses disguised as PDFs!
4.  It generates a unique random name (e.g., `84cb2bf2-xxx.pdf`) so files with the same name don't overwrite each other.
5.  It saves the physical `.pdf` file to the `StaticUploads` folder on the hard drive.
6.  It saves the original name, random name, and Folder ID into the MySQL `Files` table.

Because we renamed the physical folder to exactly match the URL (`/StaticUploads`), the IIS Web Server handles serving those PDFs natively to the browser at lightning-fast hardware speeds, completely bypassing C# when the user clicks "Secure View".

---

## 3. Summary of the File Structure

*   **`Web.config`:** The master configuration file. Holds the MySQL connection string, the JWT Secret Key, and tells IIS how to handle routes.
*   **`Startup.cs`:** The engine starter. Wakes up the server and configures security.
*   **`Models/Models.cs`:** The blueprints. Defines what a `User`, `Folder`, and `UploadedFile` look like in C# so data can be easily converted to JSON.
*   **`Controllers/`:** The brain of the backend. Contains the logic for Auth and Files.
*   **`*.html`:** The visual screens (Index, Admin, User, View).
*   **`app.js`:** The brain of the frontend. Controls navigation, holds the JWT token, and manages API calls.
*   **`packages/`:** The offline vault. Contains every `.dll` file the C# backend needs to run, entirely eliminating the need for `nuget.exe` or the internet!
