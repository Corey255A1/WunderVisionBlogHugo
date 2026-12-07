---
title: "Simple JavaScript Letter Draw"
date: "2019-09-02"
summary: "JavaScript code that creates a cool letter etching animation"
thumbnail: "thumb.jpg"
slug: "simple-javascript-letter-draw"
tags: ["Javascript"]
---
![Letter Draw](LetterEtch.gif "Letter Draw")

I am by no means a web developer. My day job is a desktop application developer. However, I dabble in little bits of everything if it isn't obvious by my blog posts. If you have a GitHub account you can create a simple static webpage to mess around with however you want. If you checkout [https://corey255a1.github.io/](https://corey255a1.github.io/) you can see some of the little JavaScript projects I have been working on. I like the fact that you can directly draw on a canvas. With JavaScript and HTML you can code pretty much anything you can think of with minimal setup. Its also something I can easily do from my Chromebook. I don't think anything I do in those projects would be considered best practices for JavaScript, but hey, they work!

I had been imagining letters being drawn out line by line sort of like it was being laser cut. The HTML for this project is very simple.

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>WunderVision Letter Etch</title>
</head>
<body>
    <input type="text" id="words">
    <button onclick="startDrawing()">Draw</button><button onclick="increaseSize()">INC</button><button onclick="decreaseSize()">dec</button><br>
    <canvas id="draw" width="800" height="640"></canvas>
    <script src="LetterEtch.js"></script>
</body>
</html>
```

A input box for the words to etch, a button to draw it, buttons for increasing and decreasing the size, the canvas for drawing and the reference to the JavaScript. Simple!

I wanted the letters to be drawn at arbitrary sizes, so my design involved thinking of the letters as vectors in a (0-1, 0-1) = (x,y) square. Remember in computer graphics (0,0) is the top-left corner of the region. So the letter C would be (1,0) (right, top) to (0,0) (left, top) to (0, 1) (left, bottom) to (1, 1) (right, bottom). This allows it to be scaled to any size simply by multiplying it by the size!

```javascript
function Letter()
{
    const self = this;
    self.LineDefs=[];
    self.LastX = 0;
    self.LastY = 0;
    self.AddLine = function(x1,y1,x2,y2){
        self.LineDefs.push({X1:x1,Y1:y1,X2:x2,Y2:y2})
        self.LastX = x2;
        self.LastY = y2;
        return self;
    }
    self.NextLine = function(x2,y2){
        self.LineDefs.push({X1:self.LastX,Y1:self.LastY,X2:x2,Y2:y2})
        self.LastX = x2;
        self.LastY = y2;
        return self;
    }
    
    self.GetLines = function(x,y,w,h){
        var ret = [];
        for(var l in self.LineDefs){
            var line =self.LineDefs[l];
            ret.push({
                startX:(x + w*line.X1),
                startY:(y + h*line.Y1),
                endX:(x + w*line.X2),
                endY:(y + h*line.Y2)
            });
        }
        return ret;
    }
    
    return self;
};
```

In older JavaScript the way to make a "class" is to define a function. There are some weird scoping things that happen with "this" which is why in most of my little projects my class sets self to this at the top. This ensures if I'm using self, it is what I think it is. The LastX and LastY values are for storing the end point of the last line that was added. This makes it easier when defining a letter to just add the next line based on the last line. GetLines takes in the x,y offset for the top left corner and the width and height of the letter. Then it generates a new list of all of the lines at their offset and scale.

The NextLine and AddLine functions return itself so that the calls can be chained together. You will see in a minute.

```javascript
function DrawLetter(lines){
    const self = this;
    self.Speed = 20;
    self.Lines = lines;
    self.lineIdx = 0;
    self.lineCount = self.Lines.length;
    self.currentLine = self.Lines[self.lineIdx];
    self.currentStep = 1;
    self.dstep = Math.floor(distance(self.currentLine)/self.Speed);
    if(self.dstep<=0) self.dstep=1;
    self.xStep = (self.currentLine.endX - self.currentLine.startX)/self.dstep;
    self.yStep = (self.currentLine.endY - self.currentLine.startY)/self.dstep;
    self.sx = self.currentLine.startX;
    self.sy = self.currentLine.startY;
    self.ex = self.sx;
    self.ey = self.sy;
    self.DrawNext = function(ctx){
        ctx.beginPath();
        ctx.moveTo(self.sx, self.sy);
        ctx.lineTo(self.sx+self.xStep, self.sy+self.yStep);
        ctx.stroke();
        
        if(self.currentStep<self.dstep){
            self.currentStep++;
            self.sx = self.sx + self.xStep;
            self.sy = self.sy + self.yStep;
        }
        else
        {
            self.lineIdx++;
            if(self.lineIdx < self.lineCount){
                self.currentLine = self.Lines[self.lineIdx];
                self.dstep = Math.floor(distance(self.currentLine)/self.Speed);
                if(self.dstep<=0) self.dstep=1;
                self.xStep = (self.currentLine.endX - self.currentLine.startX)/self.dstep;
                self.yStep = (self.currentLine.endY - self.currentLine.startY)/self.dstep;
                self.currentStep = 1;
                self.sx = self.currentLine.startX;
                self.sy = self.currentLine.startY;
            }
            else
            {
                return false;
            }
        }
        return true;
    }
};
```

The DrawLetter "class" takes care of splitting up the lines into smaller lines. On each call to the DrawNext function it draws the next line segment of the current line of the letter that it represents. If the letter is finished, it returns false, otherwise it returns true. This is what gives it the drawing/etching effect.

```javascript
AllLetters = {
A: new Letter()
 .AddLine(0.5,0,0,1)
 .AddLine(0.5,0,1,1)
 .AddLine(0,0.5,1,0.5),

B: new Letter()
  .AddLine(0,0, 0.7,0)
  .NextLine(1,0.2)
  .NextLine(0.7,0.4)
  .NextLine(0.4,0.5)
  .NextLine(0.4,0.5)
  .NextLine(0.7,0.6)
  .NextLine(1,0.8)
  .NextLine(0.7, 1)
  .NextLine(0, 1)
  .NextLine(0,0),
  
C: new Letter()
    .AddLine(1,0, 0,0)
    .NextLine(0,1)
    .NextLine(1,1),
```

I then created an object of all capital letters of the alphabet. I suppose I could have made it take a list of objects and parse that rather than the addline/nextline syntax, but there are a million ways to skin a cat.

```javascript
var letters = [];
var xidx = 5;
var yidx = 5;
var size = 20;

ctx.strokeStyle='rgb(0,0,255)';

var currentLetter = 0;
var letterCount = letters.length;

function Update()
{
    if(!letters[currentLetter].DrawNext(ctx))
    {
        currentLetter++;
        if(currentLetter<letterCount)
        {
            window.requestAnimationFrame(Update);
        }
    }
    else{
        window.requestAnimationFrame(Update);
    }
};

function startDrawing()
{
    ctx.clearRect(0,0,Width, Height);
    var chars = textbox.value.toUpperCase();
    letters = [];
    xidx = 5;
    yidx = 5;
    for(var a in chars){
        if(/^([A-Z])$/.test(chars[a])){
            letters.push(new DrawLetter(AllLetters[chars[a]].GetLines(xidx,yidx, size, size)));
        }
        else if(chars[a] == "-"){
            xidx = -size;
            yidx += size+5;
        }
        xidx += size+5;
        if(xidx > Width){
            xidx = 5;
            yidx += size+5;
        }
    }
    letterCount = letters.length
    currentLetter = 0;
    Update();
};
```

When the Draw button is clicked, the startDrawing function is called. I get the value from the text box and make it all uppercase. Then loop through each character. The /^([A-Z])$/.test(chars[a]) is testing if the character matches the regex. In this case I'm checking if it is A-Z. If it is, I use that character to get the letter from the AllLetters object. JavaScript allows you to get variables from the object using strings. I call the GetLines to get a list of lines that are scaled and offset and create a new DrawLetter to handle it. I suppose I could have reused the same DrawLetter over and over. I handled the special - character case and skip a row down. Else if the character doesn't match anything we just skip it. Then we call the Update(); Update() calls the DrawNext on the current letter until the letter is done and calls the requestAnimationFrame to keep the loop going until all letters are done. 

And that's it, you have a pretty cool letter etching effect!

Check it Out here! [https://corey255a1.github.io/LetterEtch/LetterEtch.html](https://corey255a1.github.io/LetterEtch/LetterEtch.html)

