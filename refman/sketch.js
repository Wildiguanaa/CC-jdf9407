// making some global variables
let silhouette;
let outline;
let pg;

//preload makes sure that my images load first before anything else can start
function preload() {
    silhouette= loadImage("/media/silhouette_protoman.png"); //loading an image to create an object or boundary for my purpose lol https://p5js.org/reference/p5/loadImage/
}

function setup() {
    createCanvas(650,950);
    background(255); //255 = pure white
}