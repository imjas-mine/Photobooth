let video;
let canvas;

function setup() {
  canvas = createCanvas(windowWidth, windowHeight);
  canvas.position(0, 0); 
  
  // Initialize video capture
  video = createCapture(VIDEO);
  video.size(640, 480);
  video.hide(); 
}

function draw() {
  background(18, 18, 18); 
  
  // Calculate centered position
  let x = (width - 640) / 2;
  let y = (height - 480) / 2;
  
  image(video, x, y);
  
    noFill();
  stroke(255, 100);
  strokeWeight(2);
  rect(x - 10, y - 10, 640 + 20, 480 + 20, 10); // Rounded frame around video
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
