let video; 
let handPose;
// https://docs.ml5js.org/#/reference/handpose
let hands=[]; //hands being identified by webcam
let dande=[]; //fluff of the dandelion flowers/weeds
// const dandelions = [[130,210], [310,140], [490,230]] //spots dor the dandelions

async function setup() { //this on,ly runs once
    createCanvas(880, 880);
    video = createCapture(VIDEO); //turn on the camera
    video.size(880,880);
    video.hide();  //hide vid

    for (let i=0; i<240; i++) {
        let x= randomGaussian(random([160,320,480]), 20); // x is near a dandelion, randomgaussian means a random number thats typicallhy in the middle https://p5js.org/reference/p5/randomGaussian/
        let y= randomGaussian(200,20); //y near the dndelions top
        dande.push({x, y, startX: x, sideways: 0, startY: y}); //start x and y are for where the dandelions start out; sideways is for how fast it goes sideways/horizontally
    }
    handPose = await ml5.handPose(); //loading the handpose model
    handPose.detectStart(video, results => hands = results); // to continuously keep finding hands https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions for the arrow funciton just a shorter eay i found to write a function
}

function draw() { //draw loops foreverr
    background(0);
    translate(width,0); //mirrror the visual
    scale(-1,1);
    image(video, 0,0,880, 880); //see yourself 
    stroke("blue"); //color for the dandelion stems
    strokeWeight(3);
    for (let x of [160,320,480]) line(x,210,x,490);
    stroke("white"); //white dots dandelion fluff
    strokeWeight(8);
    for (let s of dande) {
        point(s.x,s.y);
        for (let h of hands) {
            let f = h.index_finger_tip;
            if (dist(s.x,s.y,f.x,f.y) <20) s.sideways = random([-3,3]); //was the dandelion touched; if so fly away from finger/s
                s.sideways=(s.x - dande.x) *0.3; // fly away from the finger/s
                s.sideways=(s.y - f.y) *0.3;

        }
        s.x += s.sideways;
        if (s.sideways) s.y += random(-2,1);
        if (s.x < 0 || s.x > width) {
            s.x = s.startX;
            s.y= s.startY;
            s.sideways = 0;
        }
    }
}