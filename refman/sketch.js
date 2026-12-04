// making a few global variables
let silhouette;
let outline;
let pg;

let quotes = ["helloooo","werld"];


//preload makes sure that my images load first before anything else can start
// function preload() {
// }

async function setup() {
    createCanvas(650,950);
    background(255); //255 = pure white
    silhouette= await loadImage("media/silhouette_protoman.png"); //loading an image to create an object or boundary for my purpose lol https://p5js.org/reference/p5/loadImage/
    outline= await loadImage("/media/proto_man_path.png");
    
    pg =createGraphics(width, height);
    pg.background(255); //https://p5js.org/reference/p5/background/
    pg.imageMode(CENTER); //making sure images are positioned from their center point and not the top left corner of them https://p5js.org/reference/p5/imageMode/

    pg.image(silhouette,width/2,height/2, 455, 700);
    // pg.loadPixels();
}

function draw() {

    if (!pg) return;
    
    // pick randomly a spot on the canvas
    let x= random(width);
    let y= random(height);
    
    let point= pg.get(x,y); //https://p5js.org/reference/p5/get/ get retrieves a region or specific pixel from the canvas 

    if (blue(point)<129) {
        fill(0);
        noStroke();
        textAlign(CENTER, CENTER);
        textSize(random(11,22));

        let quote= random(quotes);
        text(quote,x,y);
    }

    imageMode(CENTER);
    blendMode(MULTIPLY);
    image(outline, width/2,height/2, 455,700);
    blendMode(BLEND);
}