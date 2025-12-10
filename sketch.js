let video;
let canvas;
let pg;
let compositionBuffer;

let currentFilter = 'none';
let stamps = []; 
let selectedStamp = null; 
let placedStamps = []; 
let videoX, videoY; 
let sidebarWidth = 340;

let selectedShapeTool = null; 
let borderColor = '#ffffff';
let fillColor = '#ff0000';
let borderThickness = 2;
let drawnShapes = [];
let currentShape = null;
let creationOrder = 0;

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
  compositionBuffer = createGraphics(640, 480);
  
  let filterButtons = selectAll('.filter-btn');
  for (let btn of filterButtons) {
    btn.mousePressed(() => {
      currentFilter = btn.attribute('data-filter');
      for (let b of filterButtons) b.removeClass('active');
      btn.addClass('active');
    });
  }
  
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
  
  let resetButton = select('#reset-btn');
  resetButton.mousePressed(resetAll);

  let captureButton = select('#capture-btn');
  captureButton.mousePressed(captureImage);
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
  let availableWidth = width - sidebarWidth;
  videoX = sidebarWidth + (availableWidth - 640) / 2;
  if (availableWidth < 640) videoX = sidebarWidth + 20; 
  
  videoY = (height - 480) / 2;
  
  pg.image(video, 0, 0);
  
  if (currentFilter === 'invert') {
    pg.filter(INVERT);
  } else if (currentFilter === 'posterize') {
    pg.filter(POSTERIZE, 3);
  } else if (currentFilter === 'gray') {
    pg.filter(GRAY);
  } else if (currentFilter === 'blur') {
    pg.filter(BLUR, 3);
  }
  
  compositionBuffer.clear();
  compositionBuffer.image(pg, 0, 0);
  
  let allElements = [];
  
  for (let shape of drawnShapes) {
    allElements.push({
      type: 'shape',
      data: shape,
      order: shape.order
    });
  }
  
  for (let stamp of placedStamps) {
    allElements.push({
      type: 'stamp',
      data: stamp,
      order: stamp.order
    });
  }
  
  allElements.sort((a, b) => a.order - b.order);
  
  for (let element of allElements) {
    if (element.type === 'shape') {
      drawShapeToBuffer(compositionBuffer, element.data);
    } else if (element.type === 'stamp') {
      compositionBuffer.image(element.data.img, element.data.x - 75, element.data.y - 75, 150, 150);
    }
  }
  
  background(15, 23, 42);
  
  image(compositionBuffer, videoX, videoY);
  
  if (currentShape) {
    drawShapeToCanvas(currentShape);
  }
  
  if (selectedStamp !== null && isMouseOverVideo()) {
    push();
    tint(255, 180);
    image(stamps[selectedStamp], mouseX - 75, mouseY - 75, 150, 150);
    pop();
  }
  
  noFill();
  stroke(255, 30);
  strokeWeight(2);
  rect(videoX - 1, videoY - 1, 642, 482, 12);
}

function drawShapeToBuffer(buffer, shape) {
  buffer.push();
  
  if (shape.fillColor) {
    buffer.fill(shape.fillColor);
  } else {
    buffer.noFill();
  }
  
  if (shape.thickness > 0) {
    buffer.stroke(shape.borderColor);
    buffer.strokeWeight(shape.thickness);
  } else {
    buffer.noStroke();
  }
  
  let x = min(shape.startX, shape.endX);
  let y = min(shape.startY, shape.endY);
  let w = abs(shape.endX - shape.startX);
  let h = abs(shape.endY - shape.startY);
  
  if (shape.type === 'rectangle') {
    buffer.rect(x, y, w, h);
  } else if (shape.type === 'ellipse') {
    buffer.ellipse(shape.startX + (shape.endX - shape.startX) / 2, 
                   shape.startY + (shape.endY - shape.startY) / 2, 
                   w, h);
  }
  
  buffer.pop();
}

function drawShapeToCanvas(shape) {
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
  if (mouseX < sidebarWidth) return;

  if (!isMouseOverVideo()) return;
  
  if (selectedStamp !== null) {
    let bufferX = mouseX - videoX;
    let bufferY = mouseY - videoY;
    
    placedStamps.push({
      img: stamps[selectedStamp],
      x: bufferX,
      y: bufferY,
      order: creationOrder++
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
      let savedShape = {
        type: currentShape.type,
        startX: currentShape.startX - videoX,
        startY: currentShape.startY - videoY,
        endX: currentShape.endX - videoX,
        endY: currentShape.endY - videoY,
        borderColor: currentShape.borderColor,
        fillColor: currentShape.fillColor,
        thickness: currentShape.thickness,
        order: creationOrder++
      };
      drawnShapes.push(savedShape);
    }
    
    currentShape = null;
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

function resetAll() {
  placedStamps = [];
  drawnShapes = [];
  currentShape = null;
  
  selectedStamp = null;
  selectedShapeTool = null;
  
  let stampButtons = selectAll('.stamp-btn');
  for (let i = 0; i < stampButtons.length; i++) {
    stampButtons[i].removeClass('active');
  }
  
  let shapeToolButtons = selectAll('.shape-tool-btn');
  for (let i = 0; i < shapeToolButtons.length; i++) {
    shapeToolButtons[i].removeClass('active');
  }
  
  // Reset filters
  currentFilter = 'none';
  let filterButtons = selectAll('.filter-btn');
  for (let btn of filterButtons) {
     if (btn.attribute('data-filter') === 'none') {
       btn.addClass('active');
     } else {
       btn.removeClass('active');
     }
  }
}

function keyPressed() {
  if (key === ' ' || keyCode === 32) {
    captureImage();
    return false;
  }
}

function captureImage() {
  let timestamp = year() + '-' + nf(month(), 2) + '-' + nf(day(), 2) + '_' + 
                  nf(hour(), 2) + '-' + nf(minute(), 2) + '-' + nf(second(), 2);
  compositionBuffer.save('photobooth_' + timestamp + '.png');
}
