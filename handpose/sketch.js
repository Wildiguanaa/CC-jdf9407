let video; 
let handPose;

let hands=[]; //hands being identified by webcam
let dande=[]; //fluff of the dandelion flowers/weeds
const dandelions = [[130,210], [310,140], [490,230]] //spots dor the dandelions

async function setup() { //this on,ly runs once
    createCanvas(880, 880);
    video = createCapture(VIDEO); //turn on the camera
    video.size(880,880);
    video.hide();  //hide vid

    for (let i=0; i<240; i++) {
        let x= randomGaussian(random([160,320,480]), 20); // x is near a dandelion, randomgaussian means a random number thats typicallhy in the middle https://p5js.org/reference/p5/randomGaussian/
        let y= randomGaussian(200,20); //y near the dndelions top
        dande.push({x, y, startX: x, vx: 0, startY: y}); //start x and y are for where the dandelions start out; vx is for how fast it goes sideways/horizontally
    }
    handPose = await ml5.handPose(); //loading the handpose model
    handPose.detectStart(video, results => hands = results); //https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions for the arrow funciton just a shorter eay i found to write a function
}