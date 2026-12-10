//global variables

//for the wave-esq line movements
let backdrop; //canvas behind lines
let lines = [];//list of all lines
let linecount = 300; //amount of lines
let noiseamount = 70; //bigger means smoother and maybe wider curves
let eyevertical = 100; //the verticl position of the eyes

//for the webcam and body position
let bodypose; //global variable for the user's body position
let video; // access webcam video
let poses = []; //storing the various poses 

//for projection mapping
let pMapper;
let pg, quadMap;//pg stands for p5 graphics //quadmap is a four cornered projection mapping surface

let calibrating = false; 

let eyeballsize = 100; 
let meltx = 0; 
let melty = 0.4; 
let pupilsizechangeleft = 20; 
let pupilsizechangeright = 20;

function insidebodyframe(x,y) {
  let tophead= sq((x-155) /90) + sq((y-eyevertical)/85)<1; // https://v1.p5js.org/reference/p5/sq/ inside the head
  let midbody= sq(((x-155)/95)+ sq((y-300)/133))<1; // inside the middle of the body or torso
  return tophead || midbody;
}

function setup(){

  let canvas = createCanvas(windowWidth, windowHeight, WEBGL);   
  canvas.parent('week5-sketch');   


  angleMode(DEGREES);            // for cos/sin in meltedeyeball    
  // 
  pg = createGraphics(400, 400);  
  backdrop = createGraphics(400,400); //making it the same size as the backgroudn
  backdrop.background(0); //have the backdrop start as a black color
  backdrop.strokeWeight(0.6); //making the lines thin
  
  for (let i=0; i<linecount; i++) { //repeating for each line
    lines.push(new Line()); //after one is made add it to the list
  }
  pg.angleMode(DEGREES);         // for pg.rotate   
  // pg.background(34, 0, 0);

    // createCanvas(600,600,WEBGL)
    // background(100)
    // pg =createGraphics(400, 400)
    // pg.background(0)
    pMapper = createProjectionMapper(this);

    quadMap = pMapper.createQuadMap(400, 400);

    console.log(lines.length);

}

function draw(){
    background(0);   
    drawAnimation();               // paints onto pg   

    // pg.ellipse(mouseX, mouseY, 80)

    quadMap.displayTexture(pg);
    // image(pg, 0,0)

}

class Line {
  constructor() { this.reappear();

  } //https://beta.p5js.org/reference/p5/class/
  reappear() {
    do {
      this.x = Math.random() * 400; //random x values
      this.y = Math.random() * 400; //random y values     
    } while (!insidebodyframe(this.x,this.y)); //have it try again if it is outside the body
    this.prevX= this.x; //trying to remember when x starts
    this.prevY=this.y; //so it tries to remember where y starts
  }

  step() {
    let s = noise(this.x/noiseamount, this.y/noiseamount) * 715; //so the noise picks the direction

    this.x += cos(s)*1.4 + meltx * 0.5; //moving x, because of the melt
    this.y += sin(s) *1.4 + melty * 0.5; //moving y, because of the melt

    if (!insidebodyframe(this.x,this.y)) {
      this.reappear(); //go back innside

    } else {
      backdrop.line(this.prevX, this.prevY, this.x, this.y); //drawing small parts
      this.prevX = this.x; //keeping last x up to date
      this.prevY = this.y;//keeping last y up to date
    }

  }
}

function drawAnimation() {   
  pg.background(0, 0, 0);   
  pg.noStroke();   
  pg.fill(91,30,31); 
  pg.ellipse(150,eyevertical,188,180); //head
  pg.ellipse(150,280,201,240);  //midbody or torso

  backdrop.noStroke();
  backdrop.fill(0,4);
  backdrop.rect(0,0,400,400);
  backdrop.stroke(255,120,120,220);
  backdrop.strokeWeight(1.2); //thicker strokeweight
  for (let s of lines) s.step();

  pg.blendMode(SCREEN);
  pg.image(backdrop,0,0);
  pg.blendMode(BLEND);
  // pg.text("Week 6 Sketch", pg.width / 20, pg.height / 12);    // eyeball swells by the hour   
  eyeballsize = map(hour(), 0, 23, 50, 80);    // where the melt goes (mouse used directly, like your mapper template)   
  
  let reachx = 0;   
  let reachy = 0.4;   
  if (mouseIsPressed && !calibrating) {     
    reachx = (mouseX - pg.width / 2) / (pg.width / 2);     
    reachy = (mouseY - pg.height / 2) / (pg.height / 2);   
  }   
  
  meltx = lerp(meltx, reachx, 0.05);   
  
  melty = lerp(melty, reachy, 0.05);    // shadows   
  pg.noStroke();   
  pg.fill(0, 0, 0, 80);   
  pg.ellipse(pg.width / 4 + 6, eyevertical / 2 + 6, eyeballsize);   
  pg.ellipse(pg.width / 2 + 6, eyevertical / 2 + 6, eyeballsize);    // LEFT eye   
  meltedeyeball(pg.width / 4);   
  drawVeins(pg.width / 4, 22);   
  randomSeed(minute());   
  pupilsizechangeleft = lerp(pupilsizechangeleft, random(10, 35), 0.05);   
  drawIris(pg.width / 4, map(second(), 0, 60, 0, 360), pupilsizechangeleft);    // RIGHT eye   
  meltedeyeball(pg.width / 2);   
  drawVeins(pg.width / 2, 24);   
  randomSeed(minute());   
  pupilsizechangeright = lerp(pupilsizechangeright, random(10, 35), 0.05);   
  drawIris(pg.width / 2, map(second(), 0, 60, 0, 360), pupilsizechangeright); 
}  

function drawVeins(x, count) {   
  pg.push();   
  pg.translate(x, eyevertical / 2);   
  pg.stroke(100, 20, 20, 50);   
  pg.strokeWeight(2);   
  pg.noFill();   
  let step = 360 / count;   
  for (let i = 0; i < count; i++) {     
    pg.line(20, 0, eyeballsize / 2, 0);  // replaces polarLine     
    pg.ellipse(26, 0, 6, 10);            // replaces polarEllipse     
    pg.rotate(step);   
  }   
    pg.pop(); 
}  
    
function drawIris(x, angle, pupilSize) {   
  pg.push();  
  pg.translate(x + meltx * 15, eyevertical / 2 + melty * 15);   
  pg.rotate(angle);   
  pg.noStroke();   
  pg.fill("green");   
  pg.ellipse(15, 0, 70);   
  pg.fill("black");   
  pg.ellipse(15, 0, pupilSize);   
  pg.pop(); 
}  
  
function meltedeyeball(x) {   
  pg.fill(200);   
  pg.noStroke();   
  pg.beginShape();   
  for (let i = 0; i < 360; i += 5) {     
    let r = eyeballsize / 2;     
    let xpoint = cos(i) * r;     
    let ypoint = sin(i) * r;      
    let direction = cos(i) * meltx + sin(i) * melty;     
    let pulled = max(0, direction);      
    xpoint += meltx * pulled * 75;     
    ypoint += melty * pulled * 75;     
    ypoint += noise(i * 0.1, frameCount * 0.2) * 10 * pulled;      
    pg.vertex(x + xpoint,  eyevertical/ 2 + ypoint);   
  }   
    pg.endShape(CLOSE); 
}  

function keyPressed() {   
  switch (key) {     case "c":       
    pMapper.toggleCalibration();       
    calibrating = !calibrating;       
    break;     
    case "f":       
    let fs = fullscreen();       
    fullscreen(!fs);       
    break;     
    case "l":       
    pMapper.load("maps/map.json");       
    break;     
    case "s":       
    pMapper.save("map.json");      
    break;   
  } 
}







// function keyPressed() {
//   switch (key) {
//     case "c":
//       pMapper.toggleCalibration();
//       break;
//     case "f":
//       let fs = fullscreen();
//       fullscreen(!fs);
//       break;
//     case "l":
//       pMapper.load("maps/map.json");
//       break;

//     case "s":
//       pMapper.save("map.json");
//       break;
//   }
// }