---
title: "UWP vs .Net Framework File Access"
date: "2019-06-24"
summary: "For better or worse I started working on a UWP (Universal Windows P..."
thumbnail: "thumb.jpg"
slug: "uwp-vs-net-framework-file-access"
tags: ["C#",".NET"]
---
![File System](FileSystem.png "A File System")

Source: [https://github.com/Corey255A1/.NetStandardFileSystemInterface](https://github.com/Corey255A1/.NetStandardFileSystemInterface)

For better or worse I started working on a UWP (Universal Windows Platform) app that I have published to the Microsoft Store. It is still in a hidden state so that I can continue testing it before publishing out to the rest of the world.

Due to the sandbox nature of UWP applications there are quite a bit of differences between UWP and just writing a plain old .Net Framework application. One being that Loop Back network connections are disabled and another being reading and writing off of the filesystem. The application I've been working on starts a really simple HTTP server - [/posts/net-standard-simple-http-server-websockets/](/posts/net-standard-simple-http-server-websockets/) - and allows people to play the game while the controller operates the app. The problem is that due to the loop back restriction, looking at this site from the same computer that is running the app is impossible. (Without jumping through hoops: [https://stackoverflow.com/questions/33259763/uwp-enable-local-network-loopback](https://stackoverflow.com/questions/33259763/uwp-enable-local-network-loopback)) Because of this, I decided to just spin out the game hosting portion into its own dll and build a simple WPF (Windows Presentation Foundation) frontend for it. This way, I can run the same game hosting code and test the webpages without using a VM, which I had been doing for testing. To use the DLL between .Net Framework and UWP, I put it in a .Net Standard 2.0 DLL. Your UWP project has to have a minimum target of the 16299 version or higher to use those dlls.

A Big hurdle for this was the difference in file access. The code I was refactoring would look in a folder and load all of the objects into memory. UWP does not allow the app free reign of the filesystem. The only files it can access are ones it has created in its own sand box, or ones that the user has explicitly chosen using a FilePicker. The API it uses is within the **Windows.Storage** namespace. You have to access objects using a StorageFile, StorageFolder, or StorageItem (Which both StorageFile and StorageFolder derive). If you use the classic **System.IO** objects they will throw File Permission errors. To make something that I could share between UWP and .Net Framework, I created a new interface that I then implement in both UWP and .Net Framework. Then to use the calls in the DLL where in the past it would pass in a StorageFolder, it now passes an IFileSystemObject. Looking at the interface implementations between the .NetFramework and UWP you can get a sense of what the equivalent calls. 

The demo source and projects are here: [https://github.com/Corey255A1/.NetStandardFileSystemInterface](https://github.com/Corey255A1/.NetStandardFileSystemInterface) Below are the snippets. 

```csharp
public interface IFileSystemObject
    {
        bool IsDirectory();
        bool IsFile();
        string FullPath();
        string FileName();
        string DirectoryName();
        Task<IFileSystemObject> GetFile(string file);
        Task<byte[]> ReadAllBytes();

        Task<String> ReadAllText();

        Task<Stream> GetReadStream();
        

        Task<IEnumerable<IFileSystemObject>> EnumerateItems();
    }
```



I haven't added any Writes yet, but using this, it would be trivial. All of the UWP file system calls are async and need to be awaited. So in the Interface, I defined all of the methods to return Tasks. You can add the Async call without ruining the interface.

```csharp
public class UWPFileSystemObject: IFileSystemObject
    {
        protected IStorageItem _fsitem;
        public UWPFileSystemObject(IStorageItem fsitem) { _fsitem = fsitem; }
        public string FileName() => _fsitem.Name;
        public string DirectoryName() => _fsitem.Name;
        public string FullPath() => _fsitem.Path;
        public bool IsDirectory() => _fsitem.IsOfType(StorageItemTypes.Folder);
        public bool IsFile() => _fsitem.IsOfType(StorageItemTypes.File);

        public async Task<IFileSystemObject> GetFile(string file)
        {
            StorageFile fsitem = await StorageFile.GetFileFromPathAsync($"{_fsitem.Path}\\{file}");
            return new UWPFileSystemObject(fsitem);
        }

        public async Task<byte[]> ReadAllBytes()
        {
            return (await FileIO.ReadBufferAsync(_fsitem as StorageFile)).ToArray();
        }

        public async Task<String> ReadAllText()
        {
            return (await Windows.Storage.FileIO.ReadTextAsync(_fsitem as StorageFile));
        }

        public async Task<IEnumerable<IFileSystemObject>> EnumerateItems()
        {
            var fsobjects = new List<IFileSystemObject>();            
            foreach (var file in await (_fsitem as StorageFolder).GetItemsAsync())
            {
                fsobjects.Add(new UWPFileSystemObject(file));
            }
            return fsobjects;
        }

        public async Task<Stream> GetReadStream()
        {
            return await (_fsitem as StorageFile).OpenStreamForReadAsync();
        }
    }
```


The .Net Framework calls however, are synchronous. So in order to return a Task and be awaitable, they have to be wrapped in a Task.Run() call. 

```csharp
public class FrameworkFSObject : IFileSystemObject
    {
        protected string _path;
        public FrameworkFSObject(string path) { _path = path; }
        public string FileName() => Path.GetFileName(_path);
        public string DirectoryName() => Path.GetDirectoryName(_path);
        public string FullPath() => _path;
        public bool IsDirectory() => Directory.Exists(_path);
        public bool IsFile() => File.Exists(_path);

        public Task<IFileSystemObject> GetFile(string file)
        {
            return Task.Run(() =>
            {
                if (File.Exists($"{_path}\\{file}"))
                {
                    return (new FrameworkFSObject($"{_path}\\{file}")) as IFileSystemObject;
                }
                else
                {
                    return null;
                }
            });
        }

        public Task<byte[]> ReadAllBytes()
        {
            return Task.Run(() =>
            {
                return File.ReadAllBytes(_path);
            });
        }

        public Task<String> ReadAllText()
        {
            return Task.Run(() =>
            {
                return File.ReadAllText(_path);
            });
        }

        public Task<IEnumerable<IFileSystemObject>> EnumerateItems()
        {
            return Task.Run(()=> {
                var fsobjects = new List<IFileSystemObject>();
                foreach (var file in Directory.EnumerateFileSystemEntries(_path))
                {
                    fsobjects.Add(new FrameworkFSObject(file));

                }
                return fsobjects.AsEnumerable();
            }); 

        }

        public Task<Stream> GetReadStream()
        {
            return Task.Run(()=> {
                return File.Open(_path, FileMode.Open) as Stream;
            });
        }

    }
```

So there you go, if you want to write a Library that accesses the filesystem in both UWP and .Net Framework applications, you can go this route!