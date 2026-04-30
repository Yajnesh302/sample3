using System;
using System.Collections.Generic;

namespace FileShareBackend.Models
{
    public class User
    {
        public int Id { get; set; }
        public string Username { get; set; }
        public string Password { get; set; }
        public string Role { get; set; }
    }

    public class LoginRequest
    {
        public string Username { get; set; }
        public string Password { get; set; }
    }

    public class FolderRequest
    {
        public string Name { get; set; }
    }

    public class FileRenameRequest
    {
        public string FileName { get; set; }
    }

    public class Folder
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class UploadedFile
    {
        public int Id { get; set; }
        public int FolderId { get; set; }
        public string FileName { get; set; }
        public string SavedName { get; set; }
        public string ContentType { get; set; }
    }

    public class FileSearchResult : UploadedFile
    {
        public string FolderName { get; set; }
    }

    public class SearchResult
    {
        public List<Folder> Folders { get; set; }
        public List<FileSearchResult> Files { get; set; }

        public SearchResult()
        {
            Folders = new List<Folder>();
            Files = new List<FileSearchResult>();
        }
    }
}
