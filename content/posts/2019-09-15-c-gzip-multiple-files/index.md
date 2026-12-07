---
title: "C# GZip Multiple Files"
date: "2019-09-15"
summary: "Using C# quickly Compress and Decompress multiple files  without the use of 3rd party libraries!"
thumbnail: "thumb.jpg"
slug: "c-gzip-multiple-files"
tags: ["C#"]
---
- [Source](https://github.com/Corey255A1/WunderVisionMiscCode/blob/master/GZipMulti/GZipMultiLib/GZipFiles.cs)
![](Compression.jpg)
An application I'm working on deals with loading in a group of files. I wanted to make it easier to import and export packages and so was looking at the compression options that C# has built in.

The **System.IO.Compression** namespace includes the **GZipStream** class that can be used to compress files and memory. The examples on MSDN show the straight forward way of compressing a single file, however in my case I wanted to do several files. Not wanting to use any 3rd party libraries, I came up with my own way of doing this.


GZipStream compresses a MemoryStream. The trick is to create a memory stream that contains the files to compress, and write it out in a single block. However the issue then becomes, how do you know what the files are and how big are they?

I blocked out the memory like this.  
[FileNameLength 4bytes]  
[FileName (FileNameLength bytes)]  
[FileLength 8bytes] [File (FileLength bytes)]  
.. repeat  

```csharp
using (MemoryStream stream = new MemoryStream())
{
	foreach (FileInfo file in files)
	{
		byte[] filenameBytes = Encoding.Unicode.GetBytes(file.Name);
		byte[] filenameLength = BitConverter.GetBytes(filenameBytes.Length);
		var fstream = file.OpenRead();
		long size = fstream.Length;
		byte[] fileBytesLength = BitConverter.GetBytes(size);
		stream.Write(filenameLength, 0, filenameLength.Length);
		stream.Write(filenameBytes, 0, filenameBytes.Length);
		stream.Write(fileBytesLength, 0, fileBytesLength.Length);
		fstream.CopyTo(stream);
	}
	stream.Position = 0;

	using (FileStream compressTo = File.Create(filepath))
	{
		using (GZipStream compression = new GZipStream(compressTo, CompressionMode.Compress))
		{
			stream.CopyTo(compression);
		}
	}
}
```

I was having issues at first when trying to write out the MemoryStream, and finally realized the issue was because the stream position was at the end of the memory stream. Be sure to stream.Position = 0 the stream before calling the CopyTo. 

Then when Decompressing the package it is straight forward how to get the files. 

```csharp
using (FileStream decompressFrom = File.OpenRead(filepath))
{
	using (GZipStream compression = new GZipStream(decompressFrom, CompressionMode.Decompress))
	{
		using (MemoryStream decomp = new MemoryStream())
		{
			compression.CopyTo(decomp);
			decomp.Position = 0;
			byte[] filenameLength = new byte[4];
			byte[] fileBytesLength = new byte[8];
			while (decomp.Position != decomp.Length)
			{
				decomp.Read(filenameLength, 0, filenameLength.Length);
				int filenameInt = BitConverter.ToInt32(filenameLength, 0);

				byte[] filenameBytes = new byte[filenameInt];
				decomp.Read(filenameBytes, 0, filenameBytes.Length);
				string filename = Encoding.Unicode.GetString(filenameBytes);

				decomp.Read(fileBytesLength, 0, fileBytesLength.Length);
				long filesizeInt = BitConverter.ToInt64(fileBytesLength, 0);

				byte[] fileBytes = new byte[filesizeInt];
				decomp.Read(fileBytes, 0, fileBytes.Length);

				File.WriteAllBytes(outputfolder + filename, fileBytes);
			}
		}
	}
```

Calling the CopyTo on the GZipStream decompresses the files into the MemoryStream, and then it traverses through the memory parsing out each file.

And with that, you can package and unpackage multiple files! No Thirdparty libs required! This could be extended to include nested directories fairly easily. Just include the directories in the file name and when unpacking, create them. In my case I just need one level of files.