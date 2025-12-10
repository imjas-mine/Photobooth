let video;
let canvas;
let pg; // Offscreen graphics buffer
let filterSelect;

function setup() {
  canvas = createCanvas(windowWidth, windowHeight);
  canvas.position(0, 0); 
  
  // Initialize video capture
  video = createCapture(VIDEO);
  video.size(640, 480);
  video.hide(); 

  // Create offscreen buffer
  pg = createGraphics(640, 480);
  
  filterSelect = select('#filter-select');
}

function draw() {
  background(18, 18, 18); 
  
  pg.image(video, 0, 0);
  
  let currentFilter = filterSelect.value();
  
  if (currentFilter === 'invert') {
    pg.filter(INVERT);
  } else if (currentFilter === 'posterize') {
    pg.filter(POSTERIZE, 3);
  } else if (currentFilter === 'gray') {
    pg.filter(GRAY);
  } else if (currentFilter === 'blur') {
    pg.filter(BLUR, 3);
  }
  
  let x = (width - 640) / 2;
  let y = (height - 480) / 2;
  
  // Draw the buffer to the main canvas
  image(pg, x, y);
  
  noFill();
  stroke(255, 100);
  strokeWeight(2);
  rect(x - 10, y - 10, 640 + 20, 480 + 20, 10); 
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
