-- Create the database
CREATE DATABASE IF NOT EXISTS filesharedb;
USE filesharedb;

-- Create Users table
-- The admin user is created immediately.
CREATE TABLE IF NOT EXISTS Users (
    Id INT AUTO_INCREMENT PRIMARY KEY,
    Username VARCHAR(50) NOT NULL UNIQUE,
    Password VARCHAR(255) NOT NULL, -- Plain text for admin, hashed for normal users
    Role VARCHAR(20) NOT NULL -- 'admin' or 'user'
);

-- Insert default admin user with HASHED password
INSERT INTO Users (Username, Password, Role) 
VALUES ('admin', SHA2('admin', 256), 'admin');

-- Create Folders table
CREATE TABLE IF NOT EXISTS Folders (
    Id INT AUTO_INCREMENT PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    CreatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Create Files table
CREATE TABLE IF NOT EXISTS Files (
    Id INT AUTO_INCREMENT PRIMARY KEY,
    FolderId INT NOT NULL,
    FileName VARCHAR(255) NOT NULL,
    SavedName VARCHAR(255) NOT NULL, -- To avoid conflicts on disk
    ContentType VARCHAR(100),
    UploadedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (FolderId) REFERENCES Folders(Id) ON DELETE CASCADE
);
