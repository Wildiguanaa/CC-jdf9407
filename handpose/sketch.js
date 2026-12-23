let video; 
let handpose;

let hands=[]; //hands being identified by webcam
let dande=[]; //fluff of the dandelion flowers/weeds
const dandelions = [[130,210], [310,140], [490,230]] //spots dor the dandelions

async function setup() { //this on,ly runs once
    createCanvas(880, 880);
    video = createCapture(VIDEO); //turn on the camera
    video.size(880,880);
    video.hide(); 
}