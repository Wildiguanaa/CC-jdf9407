//global variables

//for the wave-esq line movements
let backdrop; //canvas behind lines
let lines = [];//list of all lines
let linecount = 600; //amount of lines
let noiseamount = 70; //bigger means smoother and maybe wider curves

//ml5 and for the webcam and body position
let video; // access webcam video
let bodypose; //global variable for the user's body position
let handpose; //global variable for the user's hand position
let poses = []; //storing the various poses 
let hands = []; //storing the various hand positions

let facemesh, faces = []; //face model and those results https://docs.ml5js.org/#/reference/facemesh

//the shape of the body global variables
let silhouette; //silhouette of body
const silscale = 0.25; // the silhouette of the body is a quarter of the size of the real one to make it quicker to load and check

// hand movement/drag
let handdirectionx = [0,0]; //hands drag direction/movement along the x axis left (-1) and right (+1)
let handdirectiony = [0,0];//hands drag direction/movement along the y axis up (-1) and down (+1)
let handradius = 145; //how far a hand's pull/or extension reaches

//for projection mapping
let pMapper;
let pg, quadMap;//pg stands for p5 graphics //quadmap is a four cornered projection mapping surface
let calibrating = false; 

// troubleshooting and cam size
let troubleshoot = false; //want to have not a fail safe but just a button to press to see what the computer is seeing just in case i need to troubleshoot
const camwidth = 640;
const camheight = 480;

// which of the joints are connecting to make the body work
const jointbones = [ //these are the pairs of joints/bones i need to connect like arms elbows legs etc.
  ["left_shoulder", "right_shoulder"],
  ["left_shoulder", "left_elbow"],
  ["left_elbow", "left_wrist"],
  ["left_shoulder", "left_hip"],
  ["left_hip", "left_knee"],
  ["left_knee", "left_ankle"],
  ["left_hip", "right_hip"],
  ["right_shoulder", "right_elbow"],
  ["right_elbow", "right_wrist"],
  ["right_shoulder", "right_hip"],
  ["right_hip", "right_knee"],
  ["right_knee", "right_ankle"]
]


// function preload() { //loading models before i use setup function
//   bodypose = ml5.bodypose(); // loading the body model https://docs.ml5js.org/#/reference/bodypose
//   handpose = ml5.handpose();// loading the hand model https://docs.ml5js.org/#/reference/handpose
// }

async function setup(){
  let canvas = createCanvas(windowWidth, windowHeight, WEBGL);   
  canvas.parent('week5-sketch');   
  angleMode(DEGREES);            // for cos/sin in meltedeyeball    
  
  bodypose = await ml5.bodyPose(); //loading the model of the body https://docs.ml5js.org/#/reference/bodypose
  handpose = await ml5.handPose();//loading the model of the hands


  // webcam stuff
  video = createCapture(VIDEO); //turn the wbcam on https://p5js.org/reference/p5/createCapture/
  video.size(camwidth, camheight); 
  video.hide(); // i want to hide the raw video so we end up just seeing the silhouette of the body and its lines 

  //ml5 reading/interpretin g the video
  bodypose.detectStart(video, haveposes); //continuous detection for the above, trying to send over the results to haveposes https://editor.p5js.org/ml5/sketches/OukJYAJAb
  handpose.detectStart(video, havehands);//continuous detection for the above, trying to send over the results to havehands https://editor.p5js.org/ml5/sketches/OukJYAJAb

  pg = createGraphics(camwidth, camheight); 
  pg.pixelDensity(1); //https://p5js.org/reference/p5/pixelDensity/ pixel amount and you can scale it
  backdrop = createGraphics(camwidth,camheight); //making it the same size as the backgroudn
  backdrop.pixelDensity(1); //https://p5js.org/reference/p5/pixelDensity/
  backdrop.background(0); //have the backdrop start as a black color
 
  //visual of the smaller body
  silhouette= createGraphics(camwidth*silscale, camheight*silscale);
  silhouette.pixelDensity(1);
  
  for (let i=0; i<linecount; i++) { //repeating for each line
    lines.push(new Line()); //after one is made add it to the list
  }
  
    pMapper = createProjectionMapper(this);
    quadMap = pMapper.createQuadMap(camwidth, camheight);
  
  facemesh = await ml5.faceMesh(); //load face model
  facemesh.detectStart(video, results => faces = results); //keep the newest faces
}


//ml5 callbacks where called back automatically with the new results
function haveposes(results) {
  poses = results; //saves the body poses
}
function havehands(results) {
  hands = results; //saves hands
}


function draw(){
    background(0); 
    updatesilhouette();  //try and recreate or redraw the picture of the body from each latest position or pose 
    updatehands(); //same as above concept
    drawAnimation();               // paints onto pg   
    quadMap.displayTexture(pg);
}


function updatesilhouette() {
  silhouette.background(0); //black background outside the body
  for (let pose of poses) { //makiung sure every person is found/detected
    silhouette.stroke(249); //near white inside the body
    silhouette.fill(249); //same as above!!!
    let ls = pose.left_shoulder;
    let rs = pose.right_shoulder;
    if (!sure(ls) || !sure(rs)) continue; //i should just skip this if the shoulders become unclear https://www.w3schools.com/js/js_continue.asp and https://www.w3schools.com/jsref/jsref_continue.asp and this for the logical operatoe https://www.w3schools.com/js/js_logical.asp
    let shoulderw = dist(ls.x,ls.y,rs.x,rs.y) * silscale; //width of body https://p5js.org/reference/p5/dist/ 

    //tryna get the arms and legs
    silhouette.strokeWeight(max(4, shoulderw*0.3)); //the thickness scales with the size of the body
    for (let jointbone of jointbones) {
      let a = pose[jointbone[0]];
      let b = pose[jointbone[1]];
      if (sure(a) && sure(b)) {
        silhouette.line(a.x *silscale, a.y*silscale,
          b.x *silscale, b.y*silscale);
      }
    }

    //midbody/torso tryna make it a filled block (four corners shape thing)
    let lh = pose.left_hip;
    let rh = pose.right_hip;
    if (sure(lh) && sure(rh)) {
      silhouette.noStroke();
      silhouette.beginShape();
      silhouette.vertex(ls.x*silscale, ls.y*silscale);
      silhouette.vertex(rs.x*silscale, rs.y*silscale);   
      silhouette.vertex(rh.x*silscale, rh.y*silscale);
      silhouette.vertex(lh.x*silscale, lh.y*silscale); 
      silhouette.endShape(CLOSE);   
    }

    //the head
    let nose = pose.nose;
    if (sure(nose)) {
      silhouette.noStroke();
      silhouette.ellipse(nose.x*silscale, nose.y*silscale,
        shoulderw*0.9, shoulderw*1.1);
    }
  }
  silhouette.stroke(249);
  silhouette.strokeWeight(6);
  for (let h of hands) for (let [a,b] of handpose.getConnections())
    silhouette.line(h.keypoints[a].x*silscale, h.keypoints[a].y*silscale, h.keypoints[b].x*silscale, h.keypoints[b].y*silscale);
  silhouette.loadPixels(); //so i can read pixel colors quickly
}


//just making the question is the joint real/trustworhty answered hopefully a bit better
function sure(point) {
  return point && point.confidence > 0.2; //the joint probably exists and the model is 20 persent sure/certain
}


//rewriting insidebodyframe as it used to be tied to the eyes
function insidebodyframe(x,y) {
  let mx = floor(x * silscale); //cam position then translates to mask position
  let my = floor(y*silscale);
  if (mx <0 || mx>=silhouette.width ||my<0 || my>=silhouette.height){
    return false; //if it is off or outside the edge of the silhouette it means it is outside
  }
  return silhouette.pixels[(my*silhouette.width + mx)*4] >128; //white means its inside
}


//direction of hands
function updatehands() {
  for (let i=0; i<2; i++) { //only up to two hands unfortunately lol
    let targetx = 0; //no hand means no drag of line movement
    let targety = 0;
    if (hands[i]) { //if there are hands detected
      let wrist = hands[i].keypoints[0]; //point 0 = the wrist
      let tip = hands[i].keypoints[8]; //point 8 = fingetip index finger
      let v = createVector(tip.x - wrist.x, tip.y - wrist.y); //wrist to tip of finger
      v.normalize(); //length 1 = direction only 
      targetx = v.x;
      targety = v.y;
    }
    handdirectionx[i] = lerp(handdirectionx[i], targetx, 0.1); //smooth towards target easing
    handdirectiony[i] = lerp(handdirectiony[i], targety, 0.1);
  }
}


class Line {
  constructor() { this.reappear();
  } //https://beta.p5js.org/reference/p5/class/
  reappear() {
    this.alive = false; //no spot found yet
    for (let tries = 0; tries <20; tries ++) {
      // let x = random(camwidth);
      // let y = random(camheight);
      let group = random([...faces, ...hands]); // to pick a face or hand https://p5js.org/reference/p5/random/
      let k = group && random() < 0.5 ? random(group.keypoints) : null; // half start on features https://www.w3schools.com/js/js_comparisons.asp
      let x = k ? k.x : random(camwidth); // feature or random x https://www.w3schools.com/js/js_if_else.asp
      let y = k ? k.y : random(camheight); // feature or random y https://www.w3schools.com/js/js_if_else.asp
      if (insidebodyframe(x,y)){
        this.x = x;
        this.y = y;
        this.prevX = x;
        this.prevY = y;
        this.alive = true;
        break;
      }
    }
  }

  //   do {
  //     this.x = Math.random() * 400; //random x values
  //     this.y = Math.random() * 400; //random y values     
  //   } while (!insidebodyframe(this.x,this.y)); //have it try again if it is outside the body
  //   this.prevX= this.x; //trying to remember when x starts
  //   this.prevY=this.y; //so it tries to remember where y starts
  // }

  step() { //if there are no spots yet try again during the next frame
    if (random() < 0.03) this.alive = false; // refresh lines so features stay full https://p5js.org/reference/p5/random/
    if (!this.alive) {
      this.reappear();
      return;
    }

    let s = noise(this.x/noiseamount, this.y/noiseamount) * 715; //so the noise picks the direction

    let dx = cos(s)*1.4;
    let dy = sin(s)* 1.4;

    // this.x += cos(s)*1.4 + meltx * 0.5; //moving x, because of the melt
    // this.y += sin(s) *1.4 + melty * 0.5; //moving y, because of the melt

    //each hand drags nearby lines close to them
    for (let i=0; i<hands.length && i <2; i++) {
      let center = hands[i].keypoints[9];
      let d = dist(this.x, this.y, center.x, center.y); //the distance to hand
      if (d<handradius) {
        let strength = map(d, 0, handradius, 1, 0);
        dx += handdirectionx[i] * strength * 5;
        dy += handdirectiony[i] * strength * 5;
      }
    }

    this.x += dx; //applying the total amount of movement
    this.y += dy; 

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
  backdrop.noStroke();
  backdrop.fill(0,12);
  backdrop.rect(0,0,camwidth,camheight);
  backdrop.stroke(255,120,120,220);
  backdrop.strokeWeight(1.2); //thicker strokeweight
  for (let s of lines) s.step();

  pg.blendMode(SCREEN);
  pg.image(backdrop,0,0);
  pg.blendMode(BLEND);

  // pg.noStroke();
  // pg.fill(255, 210, 210);
  // for (let f of faces) for (let k of f.keypoints) pg.circle(k.x,k.y,2.5);
  // pg.stroke(255, 210, 210);
  // pg.strokeWeight(4);
  // for (let h of hands) for (let [a,b] of handpose.getConnections())
  //   pg.line(h.keypoints[a].x, h.keypoints[a].y, h.keypoints[b].x, h.keypoints[b].y);
  
  //what the computer sees
  if (troubleshoot) {
    pg.tint(255,60); //making ths silhouette see through 
    pg.image(silhouette, 0, 0, camwidth, camheight); //silhouette being stretched to its fullest size
    pg.noTint();
    pg.noStroke();
    pg.fill(0, 255, 0); //having green dot on every hand point
    for (let h of hands) {
      for (let k of h.keypoints) pg.ellipse(k.x, k.y, 6);
    }
  }
}

//   let reachx = 0;   
//   let reachy = 0.4;   
//   if (mouseIsPressed && !calibrating) {     
//     reachx = (mouseX - pg.width / 2) / (pg.width / 2);     
//     reachy = (mouseY - pg.height / 2) / (pg.height / 2);   
//   }   
  
//   meltx = lerp(meltx, reachx, 0.05);   
  
//   melty = lerp(melty, reachy, 0.05);    // shadows   
//   pg.noStroke();   
//   pg.fill(0, 0, 0, 80);   
  
//   randomSeed(minute());   
  
//   randomSeed(minute());   
  
  
// }  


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
    case "d":
    troubleshoot = !troubleshoot; // d button toggles the troubleshoot view
    break;
  } 
}





