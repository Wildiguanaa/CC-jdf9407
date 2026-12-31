// lantern fly 

// my audio file: https://freesound.org/people/Nox_Sound/sounds/553075/

//my global variables
let sketch; //my drawing of the lantern
let lanternbuzz; //buzzing sound
let bugsting; //sting noise
let amp; //how loud the noise is (measures it)
let fft; //measuring frequency of the pitch
let buzzing = false;

let readytostart = false; //files are loaded
let starting = false; //clicking to start audio
let stungtime = -80; //the sting noise happens 
let leavelight = true; //fly leaving light before it gets stung again
let level = 0;//how loud the sound is currently 0= quiet 1= loud
let pitch=0; //how high or llow the pitch of the sound is 0 is low pitched and vice versa
const lightx = 375; //where im trying to put the light in my drawing
const lighty = 395;

function load(loading, loc) { //https://www.w3schools.com/js/js_functions.asp loading recieves loadImage/loadSound and loc gets file location
    function startLoading(works, fails) {//https://www.w3schools.com/js/js_callback.asp works and fails are callbaxcks, a function which is handed to another function
        //when p5 file is ready it calls on works and vice versa for fails
    loading(loc, works, fails);
    }

    return new Promise(startLoading); //a promise means the future end result of an async action; it'll be executed when ready
}
    

async function setup() {
    // some links i like for async: https://www.w3schools.com/js/js_async.asp 
    createCanvas(750,750);
    noCursor(); //gets rid of cursor because im having a fly replace it 
    
    // sketch= await load(loadImage, "media/lantern.png"); //for load image and sound: https://p5js.org/reference/p5/async_await/
    // lanternbuzz= await load(loadSound, "media/buzzinglightsound.wav");
    // bugsting= await load(loadSound, "media/bugzap.wav");

    sketch= await loadImage ("media/lantern.png"); //for load image and sound: https://p5js.org/reference/p5/async_await/
    lanternbuzz= await loadSound ("media/buzzinglightsound.wav");
    bugsting= await loadSound ("media/bugzap.wav");

    //measuring amplitude while using pr.amplitude https://p5js.org/reference/p5.sound/p5.Amplitude/
    amp = new p5.Amplitude(); 
    lanternbuzz.connect(amp); //connect() makes sure the measure is directed at the buzz sound
    // amp.setInput(lanternbuzz);

    //measures pitch/frequency with p5.fft https://p5js.org/reference/p5.sound/p5.FFT/
    fft = new p5.FFT(); 
    // fft.setInput(lanternbuzz);
    lanternbuzz.connect(fft);

    bugsting.connect(amp);
    bugsting.connect(fft);

    readytostart = true; //this comes before my draw function

}

function draw() {
    // background(50);
    if(!readytostart) return;
    //lanterndrawing is background
    image(sketch,0,0,width,height);

    //distance sting timing and volume
    //millis()= milliseconds since the sketch
    let d = dist(mouseX,mouseY, lightx, lighty);
    let stung = millis() - stungtime <1455; //millis = number of milliseconds since a sketch began running is returned https://p5js.org/reference/p5/millis/
    // let nearness = map(d, 300, 40, 0, 1, true);
    // if (starting) setVol(lanternbuzz, stung ? 0 : nearness);

    let onlight = abs(mouseX - lightx) <85 && abs(mouseY - lighty) <188;
    if (starting && onlight && !stung) {
        if(!buzzing) {
            lanternbuzz.loop();
            buzzing = true;
        }
    }
    else if (buzzing) {
        // lanternbuzz.setLoop(false);
        console.log("not on light")
        lanternbuzz.pause();
        buzzing = false;
    }
    // let nearness = map(dist(mouseX,mouseY, lightx, lighty), 500, 0,0, 1, true); //distance thats calculated between points https://p5js.org/reference/p5/dist/
    // if (starting) lanternbuzz.setVolume(stung ? 0: nearness); //? is th e ternary operator= id else https://www.w3schools.com/js/js_if_ternary.asp

    //the fly getting zapped if it touches the light, then it leaves
    if (starting && d < 40 && !stung) { //&& = logical and which means returning true if both things are true https://www.w3schools.com/js/js_logical.asp
        bugsting.play(); //play means beginning the sound file https://p5js.org/reference/p5.SoundFile/play/
        stungtime = millis();
    }

    let loudness = 0; //it should be 0 when the fly is not touching the glowin g part
    if (starting && onlight) loudness = constrain(amp.getLevel()*4, 0, 1);
    level = lerp(level, loudness, 0.2);
    // level = lerp(level, constrain(amp.getLevel() *4,0,1),0.08); //lerp = finding the number between two other numbers with specificity https://p5js.org/reference/p5/lerp/ and constrain https://p5js.org/reference/p5/constrain/ bounds a number between a max and min value 
    // get level = to retrieve the current amp value of the sound/audio https://p5js.org/reference/p5.Amplitude/getLevel/
    pitch = lerp(pitch, getPitch(), 0.2);

    drawglowing();
    drawfly(mouseX + random(-7, 7)* level, mouseY + random(-7,7) * level, stung);

    fill(255);
    textAlign(CENTER);
    textSize(20);
    if (!starting) text("click to begin (might need to click more than once)", width/2,25);

    // text("volume: " + nearness.toFixed(2) + "  level: " + level.toFixed(2), width / 2, height - 20);
}

function drawglowing() {
    noStroke();
    fill(0, 188 - level * 190);
    rect(0, 0, width, height);

    let glows = lerpColor(color(255, 144, 32), color(118, 190, 250), constrain(pitch/ 0.3, 0,1));
    glows.setAlpha(58);
    fill(glows);

    push();
    rectMode(CENTER);
    rect(lightx, lighty, 180 + level * 201, 375 + level * 295, 90);
    rect(lightx, lighty, 100 + level * 102, 300 + level * 215, 45)
    // circle(lightx, lighty, 89 + level * 450);
    // circle(lightx, lighty, 44 + level * 224);
    pop();
}

function mousePressed() {
    // if (!readytostart || starting) return;
    if (!readytostart) return;
    userStartAudio();
    // lanternbuzz.loop();
    starting = true;

}

// function setVol(sound, v) {
//     // if (sound.setVolume) sound.setVolume(v);
//     // sound.output.gain.value = v; //0= silent 1 = fullest
//     sound.amp(v*v);
//     // else sound.amp(v);
// }

function getPitch() {
    let spec = fft.analyze();
    let total = 0;
    let weigh = 0;
    for (let i=0; i < spec.length; i++){
        let v = spec[i];
        if (v<0) v= pow(9, v/18);
        total += v;
        weigh += v *i;
    }
    return weigh/ (total*spec.length) || 0;
}

function drawfly(x,y, stung){
    noStroke();
    fill(220,230, 255, 155);
    ellipse(x, y-8 + sin(frameCount * 1.4)* 10 * level, 45, 15);
    fill("yellow");
    if (stung) fill("orange");
    ellipse(x,y, 13, 25); 
}


