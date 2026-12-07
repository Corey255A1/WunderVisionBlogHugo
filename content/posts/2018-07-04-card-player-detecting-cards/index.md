---
title: "Card Player: Detecting Cards"
date: "2018-07-04"
summary: "Part 4: Solitaire Player Series. Card Image detection using OpenCV."
thumbnail: "thumb.jpg"
slug: "card-player-detecting-cards"
tags: ["MachineLearning","ComputerVision","Python"]
---
**Phase 4** of my Card Player series. I am attempting to create a solitaire playing bot in python. 
* **Phase 1**: [Prepare the data set]({{< ref "/posts/2018-06-23-card-player-keras-tensorflow" >}})
* **Phase 2**: [Training]({{< ref "/posts/2018-06-24-card-player-keras-training" >}})
* **Phase 3**: [Simulate Solitaire]({{< ref "/posts/2018-07-04-card-player-command-line-solitaire" >}})
* **Phase 4**: [Label the playing field]({{< ref "/posts/2018-07-04-card-player-detecting-cards" >}})


Here is the location of the source code for this project: https://github.com/Corey255A1/PlayingCardsNeuralNet 

<div class="embed-youtube">
<iframe width="100%" height="100%" src="https://www.youtube.com/embed/nJPVZGcZZyQ" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
</div>

I first had to figure out how to extract out all of the top most cards for labeling. This proved a little challenging since the cards can be offset by various degrees. Also when the stack has several face up ones stacked up, it looks like a single blob during processing. 

So my processing steps include, blurring, thresholding based on HSV, and eroding.

```python
    def __getImageMask(self,img):
        hsv = cv2.cvtColor(img,cv2.COLOR_BGR2HSV)
        hsv = cv2.GaussianBlur(hsv,(15,15),0)
        mask = cv2.inRange(hsv, self.__lower_thresh, self.__upper_thresh)
        mask = cv2.erode(mask,(5,5),iterations=4)
        #cv2.imshow("mask",mask)
        #cv2.waitKey()
        return mask
```

That produces the black and white image on the right. As you can see, the 5 and 4 kind of get combined into a super card. I had to do some extra calculations to get just the top facing card portion of the blob. 

I leverage the fact that a card can be only a certain size and the fact that the top card is always the furthest down. 

```python
    def __getBoundingRects(self,mask):
        (im2, conts, ret) = cv2.findContours(mask,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
        for c in conts:
            p = cv2.arcLength(c,True)
            if p > 500:
                a = cv2.approxPolyDP(c,0.03*p,True)
                if len(a) >= 4: #Four Points
                    (x,y,w,h) = cv2.boundingRect(a)
                    #Account for vertical card stack
                    if h>self.__cardHeight:
                        y=(y+h)-self.__cardHeight
                        h=self.__cardHeight
                    #Account for horizontal card stack
                    if w>self.__cardWidth:
                        x=(x+w)-self.__cardWidth
                        w=self.__cardWidth
                    yield (x,y,w,h)  
```

In the end we wind up with a bunch of rectangles around things. Now I do a check if it is longer than a card, I crop it to only the bottom part of it. If it is wider than a card, I crop it to only the right side of it. This accounts for long columns and the offset discard pile. 

Once we have all of those rectangles, the script then extracts the pixels from each rectangle and passes them in to the neural network to determine what card it is.

```python
    def GetCurrentCards(self,img):
        mask = self.__getImageMask(img)
        cardmap = {}
        for (x,y,w,h) in self.__getBoundingRects(mask):
            extract = img[y:y+h,x:x+w]
            #cv2.imshow("extract",extract)
            #cv2.waitKey()
            cX = x+(w/2)
            cY = y+(h/2)
            mapval = ""
            if cY<self.TOP_ROW_Y:
                if self.DRAWPILE_X.inRange(cX): mapval = self.DRAWPILE
                elif self.H1_X.inRange(cX):mapval = self.H1
                elif self.H2_X.inRange(cX):mapval = self.H2
                elif self.H3_X.inRange(cX):mapval = self.H3
                elif self.H4_X.inRange(cX):mapval = self.H4
            else:
                if self.C1_X.inRange(cX): mapval = self.C1
                elif self.C2_X.inRange(cX):mapval = self.C2
                elif self.C3_X.inRange(cX):mapval = self.C3
                elif self.C4_X.inRange(cX):mapval = self.C4
                elif self.C5_X.inRange(cX):mapval = self.C5
                elif self.C6_X.inRange(cX):mapval = self.C6
                elif self.C7_X.inRange(cX):mapval = self.C7

            gray = cv2.cvtColor(extract,cv2.COLOR_BGR2GRAY)
            #_, gray = cv2.threshold(gray,128,255,cv2.THRESH_BINARY)
            cardmap[mapval] = (gray,(int(cX),int(cY)))
        return cardmap
```

It also determines which pile the card belongs to based on the position of the card. 

CardExtraction is the source that deals with extracting the cards from the image. I wasn't focusing on making it general, so it is pretty tailored to the default size of the klondike board.  
[https://github.com/Corey255A1/PlayingCardsNeuralNet/blob/master/PlayingCardID/PlayingCardID/CardExtraction.py](https://github.com/Corey255A1/PlayingCardsNeuralNet/blob/master/PlayingCardID/PlayingCardID/CardExtraction.py)

At first, the neural network was having troubles being accurate with the face cards. Specifically with the suits. So I had to do some retraining. What I finally did was tweak the layout of the model itself, tweak the augmentation a little bit, and also (probably the biggest factor) went through and captured all of the cards from the MS Solitaire to train against. It was kind of cool because I actually was using the neural network I had to give its best guess of all of the cards extract from the board, so that I didn't have to manually label each and every card! I just had to correct the few it was having troubles with.

Once I did that I wound up with a network that can detect all of the cards on the board perfectly. 

SolitairePlayer handles grabbing the screen and passing the pieces into the model for labeling.  
[https://github.com/Corey255A1/PlayingCardsNeuralNet/blob/master/PlayingCardID/PlayingCardID/SolitairePlayer.py](https://github.com/Corey255A1/PlayingCardsNeuralNet/blob/master/PlayingCardID/PlayingCardID/SolitairePlayer.py)

`#Keras #MachineLearning #AI #SoftwareEngineering #computerscience #ComputerVision #Python #python`