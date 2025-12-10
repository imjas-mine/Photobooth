let video;
let canvas;
let pg; // Offscreen graphics buffer
let filterSelect;

// Stamp system variables
let stamps = []; // Array to hold stamp images
let selectedStamp = null; // Currently selected stamp index
let placedStamps = []; // Array to track placed stamps {img, x, y}
let videoX, videoY; // Video position on canvas

function preload() {
  // Load all 4 stamp images
  stamps[0] = loadImage('assets/camera.png');
  stamps[1] = loadImage('assets/smiley.png');
  stamps[2] = loadImage('assets/star.png');
  stamps[3] = loadImage('assets/sunglasses.png');
}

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
  
  // Setup stamp button click handlers
  let stampButtons = selectAll('.stamp-btn');
  for (let i = 0; i < stampButtons.length; i++) {
    stampButtons[i].mousePressed(() => selectStamp(i));
  }
}

function selectStamp(index) {
  selectedStamp = index;
  
  // Update UI to show active stamp
  let stampButtons = selectAll('.stamp-btn');
  for (let i = 0; i < stampButtons.length; i++) {
    if (i === index) {
      stampButtons[i].addClass('active');
    } else {
      stampButtons[i].removeClass('active');
    }
  }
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
  
  videoX = (width - 640) / 2;
  videoY = (height - 480) / 2;
  
  // Draw the buffer to the main canvas
  image(pg, videoX, videoY);
  
  // Draw all placed stamps (older ones first, newer ones on top)
  for (let stamp of placedStamps) {
    image(stamp.img, stamp.x - 75, stamp.y - 75, 150, 150);
  }
  
  // Draw preview stamp if one is selected and mouse is over video area
  if (selectedStamp !== null && isMouseOverVideo()) {
    push();
    tint(255, 180); // Make preview semi-transparent
    image(stamps[selectedStamp], mouseX - 75, mouseY - 75, 150, 150);
    pop();
  }
  
  noFill();
  stroke(255, 100);
  strokeWeight(2);
  rect(videoX - 10, videoY - 10, 640 + 20, 480 + 20, 10); 
}

function isMouseOverVideo() {
  return mouseX >= videoX && mouseX <= videoX + 640 &&
         mouseY >= videoY && mouseY <= videoY + 480;
}

function mousePressed() {
  // Only place stamp if one is selected and mouse is over video area
  if (selectedStamp !== null && isMouseOverVideo()) {
    // Add stamp to placed stamps array
    placedStamps.push({
      img: stamps[selectedStamp],
      x: mouseX,
      y: mouseY
    });
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
