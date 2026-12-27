// A tiny pixel workshop. Every sprite is drawn on a transparent low-res canvas.
function painter(canvas) {
  const c=canvas.getContext('2d');
  return (x,y,w,h,color)=>{ c.fillStyle=color; c.fillRect(x,y,w,h); };
}
function courier(canvas,variant,side) {
  const rect=painter(canvas), ink='#090b1c', light='#ffffff';
  const [base,shade,glow]=side ? ['#ff7357','#b73252','#ffdc9c'] : ['#3de5f1','#157cbb','#b9fffe'];
  const armor=(x,y,w,h)=>{
    rect(x-1,y-1,w+2,h+2,ink);rect(x,y,w,h,shade);
    rect(x,y,w-1,h-1,base);rect(x+1,y,w-2,1,glow);
  };
  for(const x of [5,15]) {armor(x,18,5,5);armor(x-1,22,8,3);rect(x+1,22,3,1,light);}
  armor(3,12,17,8);rect(7,16,10,3,ink);rect(9,16,6,2,glow);
  armor(0,14,5,6);armor(19,14,5,6);rect(1,19,3,2,shade);rect(20,19,3,2,shade);
  armor(3,5,18,10);armor(5,4,14,3);rect(4,6,15,2,base);
  armor(1,8,3,5);rect(6,8,16,6,ink);rect(7,9,14,1,'#2b3151');
  if(variant===0){
    rect(0,3,9,2,ink);rect(1,3,7,1,base);rect(2,4,7,2,base);
    rect(8,10,4,1,glow);rect(10,11,3,1,light);rect(17,10,3,2,glow);
  }else{
    if(variant===1){armor(4,2,3,4);armor(16,2,3,4);}
    else {rect(10,1,2,4,ink);armor(9,0,4,2);}
    if(variant===3) armor(6,3,10,2);
    rect(9,10,3,3,glow);rect(17,10,3,3,glow);
    if(variant===4) rect(12,11,5,1,glow);
  }
  if(side)canvas.style.transform='scaleX(-1)';
}
function skyline(canvas) {
  const rect=painter(canvas);
  let n=31;
  const rand=k=>{ n=n*16807%2147483647;return n%k; };
  const bands=['#111329','#1e2043','#2d2854','#47316c','#734481','#b75b89','#fd927d','#ffd483'];
  bands.forEach((color,i)=>rect(0,[0,18,33,45,54,61,67,72][i],400,90,color));
  for(let i=0;i<80;i++)rect(rand(400),rand(50),1,1,'#e2dfff');
  for(let i=0;i<45;i++)rect(rand(400),35+rand(37),rand(30),1, '#ffb9ea44');
  for(let y=-19;y<=19;y++){
    const r=Math.round(Math.sqrt(361-y*y));
    if(y<1 || y%4!==0)rect(200-r,59+y,r*2,1,y<0?'#fff4ac':'#ffb370');
  }
  for(let layer=0;layer<3;layer++){
    for(let x=0;x<400;){
      const w=4+rand(15), y=75-rand(9+Math.floor(Math.abs(200-x)/6))+layer*4;
      const wall=['#784471','#392c59','#151631'][layer];
      rect(x,y,w,42,wall);rect(x+2,y-3,3,4,wall);
      if(rand(4)===0){rect(x+3,y-9,1,8,wall);rect(x+3,y-10,1,1,'#ff9769');}
      for(let a=x+2;a<x+w-1;a+=3)for(let b=y+2;b<86;b+=3)
        if(!rand(3))rect(a,b,1,1,rand(2)?'#ffab78':'#9284de');
      x+=w+rand(4);
    }
  }
  rect(0,84,400,16,'#101027');rect(0,84,400,1,'#b28dde');
  for(let x=0;x<400;x+=14)rect(x,88,8,1,'#474165');
  for(const x of [92,308]){
    rect(x-44,80,88,6,'#181628');rect(x-42,80,84,1,'#ccc1ff');
    rect(x-40,83,80,1,x===92?'#3de5f1':'#ff7357');
  }
  // Taped parcel in the setting sun.
  rect(190,55,20,18,'#301a31');rect(191,56,18,15,'#c56529');
  rect(191,56,18,6,'#ffdb63');rect(191,63,17,7,'#ff9d32');
  rect(198,56,4,10,'#fff5ae');rect(193,67,4,2,'#733438');
}
