import sys,glob
from PIL import Image,ImageDraw
fs=sorted(glob.glob(sys.argv[1]));cols=3;w=420;h=268
W=Image.new('RGB',(cols*w,((len(fs)+cols-1)//cols)*h),'white');d=ImageDraw.Draw(W)
for i,f in enumerate(fs):
  im=Image.open(f).convert('RGB');im.thumbnail((w,h-14));x,y=(i%cols)*w,(i//cols)*h;W.paste(im,(x,y+14));d.text((x+2,y),f.split('/')[-1],fill='black')
W.save(sys.argv[2])
