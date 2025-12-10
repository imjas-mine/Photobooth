let video;
let canvas;
let pg; 
let filterSelect;

let stamps = []; 
let selectedStamp = null; 
let placedStamps = []; 
let videoX, videoY; 

let selectedShapeTool = null; 
let borderColor = '#ffffff';
let fillColor = '#ff0000';
let borderThickness = 2;
let drawnShapes = [];
let currentShape = null;

function preload() {
  stamps[0] = loadImage('assets/camera.png');
  stamps[1] = loadImage('assets/smiley.png');
  stamps[2] = loadImage('assets/star.png');
  stamps[3] = loadImage('assets/sunglasses.png');
}

function setup() {
  canvas = createCanvas(windowWidth, windowHeight);
  canvas.position(0, 0); 
  
  video = createCapture(VIDEO);
  video.size(640, 480);
  video.hide(); 

  pg = createGraphics(640, 480);
  
  filterSelect = select('#filter-select');
  
  let stampButtons = selectAll('.stamp-btn');
  for (let i = 0; i < stampButtons.length; i++) {
    stampButtons[i].mousePressed(() => selectStamp(i));
  }
  
  let shapeToolButtons = selectAll('.shape-tool-btn');
  for (let i = 0; i < shapeToolButtons.length; i++) {
    let btn = shapeToolButtons[i];
    btn.mousePressed(() => selectShapeTool(btn.attribute('data-shape')));
  }
  
  let borderColorPicker = select('#border-color');
  let fillColorPicker = select('#fill-color');
  borderColorPicker.input(() => {
    borderColor = borderColorPicker.value();
  });
  fillColorPicker.input(() => {
    fillColor = fillColorPicker.value();
  });
  
  let thicknessButtons = selectAll('.thickness-btn');
  for (let i = 0; i < thicknessButtons.length; i++) {
    let btn = thicknessButtons[i];
    btn.mousePressed(() => selectThickness(parseInt(btn.attribute('data-thickness'))));
  }
}

function selectStamp(index) {
  selectedStamp = index;
  selectedShapeTool = null;
  
  let stampButtons = selectAll('.stamp-btn');
  for (let i = 0; i < stampButtons.length; i++) {
    if (i === index) {
      stampButtons[i].addClass('active');
    } else {
      stampButtons[i].removeClass('active');
    }
  }
  
  let shapeToolButtons = selectAll('.shape-tool-btn');
  for (let i = 0; i < shapeToolButtons.length; i++) {
    shapeToolButtons[i].removeClass('active');
  }
}

function selectShapeTool(toolName) {
  selectedShapeTool = toolName;
  selectedStamp = null;
  
  let shapeToolButtons = selectAll('.shape-tool-btn');
  for (let i = 0; i < shapeToolButtons.length; i++) {
    let btn = shapeToolButtons[i];
    if (btn.attribute('data-shape') === toolName) {
      btn.addClass('active');
    } else {
      btn.removeClass('active');
    }
  }
  
  let stampButtons = selectAll('.stamp-btn');
  for (let i = 0; i < stampButtons.length; i++) {
    stampButtons[i].removeClass('active');
  }
}

function selectThickness(thickness) {
  borderThickness = thickness;
  
  let thicknessButtons = selectAll('.thickness-btn');
  for (let i = 0; i < thicknessButtons.length; i++) {
    let btn = thicknessButtons[i];
    if (parseInt(btn.attribute('data-thickness')) === thickness) {
      btn.addClass('active');
    } else {
      btn.removeClass('active');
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
  
  image(pg, videoX, videoY);
  
  for (let shape of drawnShapes) {
    drawShape(shape);
  }
  
  if (currentShape) {
    drawShape(currentShape);
  }
  
  for (let stamp of placedStamps) {
    image(stamp.img, stamp.x - 75, stamp.y - 75, 150, 150);
  }
  
  if (selectedStamp !== null && isMouseOverVideo()) {
    push();
    tint(255, 180);
    image(stamps[selectedStamp], mouseX - 75, mouseY - 75, 150, 150);
    pop();
  }
  
  noFill();
  stroke(255, 100);
  strokeWeight(2);
  rect(videoX - 10, videoY - 10, 640 + 20, 480 + 20, 10); 
}

function drawShape(shape) {
  push();
  
  if (shape.fillColor) {
    fill(shape.fillColor);
  } else {
    noFill();
  }
  
  if (shape.thickness > 0) {
    stroke(shape.borderColor);
    strokeWeight(shape.thickness);
  } else {
    noStroke();
  }
  
  let x = min(shape.startX, shape.endX);
  let y = min(shape.startY, shape.endY);
  let w = abs(shape.endX - shape.startX);
  let h = abs(shape.endY - shape.startY);
  
  if (shape.type === 'rectangle') {
    rect(x, y, w, h);
  } else if (shape.type === 'ellipse') {
    ellipse(shape.startX + (shape.endX - shape.startX) / 2, 
            shape.startY + (shape.endY - shape.startY) / 2, 
            w, h);
  }
  
  pop();
}

function isMouseOverVideo() {
  return mouseX >= videoX && mouseX <= videoX + 640 &&
         mouseY >= videoY && mouseY <= videoY + 480;
}

function mousePressed() {
  if (!isMouseOverVideo()) return;
  
  if (selectedStamp !== null) {
    placedStamps.push({
      img: stamps[selectedStamp],
      x: mouseX,
      y: mouseY
    });
  }
  
  if (selectedShapeTool !== null) {
    currentShape = {
      type: selectedShapeTool,
      startX: mouseX,
      startY: mouseY,
      endX: mouseX,
      endY: mouseY,
      borderColor: borderColor,
      fillColor: fillColor,
      thickness: borderThickness
    };
  }
}

function mouseDragged() {
  if (currentShape && isMouseOverVideo()) {
    currentShape.endX = mouseX;
    currentShape.endY = mouseY;
  }
}

function mouseReleased() {
  if (currentShape) {
    let w = abs(currentShape.endX - currentShape.startX);
    let h = abs(currentShape.endY - currentShape.startY);
    
    if (w > 5 && h > 5) {
      drawnShapes.push(currentShape);
    }
    
    currentShape = null;
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
