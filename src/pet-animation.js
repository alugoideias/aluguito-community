// The control points follow the capybara's face, paws and feet on the desktop canvas.
const capybaraMotions = ['idle', 'waving', 'thinking', 'walking', 'jumping', 'flying', 'dancing', 'coffee'];
const capybaraEyeX = [62, 128];
const capybaraEyeY = 70;
const fullTurn = Math.PI * 2;

function easeMotion(value) {
 const t = Math.max(0, Math.min(1, value));
 return t * t * (3 - 2 * t);
}

function capybaraPose(time, motion) {
 const wave = period => Math.sin(time * fullTurn / period);
 const pose = { headX: 0, headY: -1.2 * wave(3000), tilt: 0.018 * wave(3600),
  pawX: 0, leftPaw: 0, rightPaw: 0, stride: 0, lift: 0, squash: 0, cup: 0 };
 switch (motion) {
  case 'waving':
   pose.rightPaw = (10 + 4 * wave(360)) * easeMotion(time / 180) * easeMotion((1400 - time) / 220);
   pose.tilt = -0.08;
   break;
  case 'thinking':
   pose.headX = 2 * wave(2300);
   pose.tilt = 0.075 * wave(2900);
   pose.rightPaw = 2 + wave(1800);
   break;
  case 'walking':
   pose.stride = 8 * wave(640);
   pose.headX = 2 * wave(640);
   pose.leftPaw = -3 * wave(640);
   pose.rightPaw = 3 * wave(640);
   pose.lift = 2 * Math.abs(wave(640));
   break;
  case 'jumping': {
   const flight = Math.max(0, Math.min(1, (time - 170) / 770));
   pose.lift = 19 * Math.sin(Math.PI * flight);
   pose.squash = time < 170 ? 6 * Math.sin(Math.PI * time / 170) :
    4 * Math.sin(Math.PI * Math.max(0, Math.min(1, (time - 940) / 220)));
   pose.leftPaw = pose.rightPaw = 4 * Math.sin(Math.PI * flight);
   break;
  }
  case 'flying':
   pose.lift = 8 + 5 * wave(1050);
   pose.tilt = 0.07 * wave(1400);
   pose.leftPaw = pose.rightPaw = 5 + 3 * wave(680);
   pose.pawX = -3;
   break;
  case 'dancing':
   pose.stride = 6 * wave(660);
   pose.headX = 4 * wave(660);
   pose.tilt = 0.10 * wave(660);
   pose.lift = 4 * Math.abs(wave(660));
   pose.leftPaw = 3 * (1 + wave(660));
   pose.rightPaw = 3 * (1 - wave(660));
   break;
  case 'coffee':
   pose.cup = easeMotion((time - 150) / 520) * easeMotion((3800 - time) / 500);
   pose.sip = easeMotion((time - 1000) / 750) * easeMotion((2950 - time) / 700);
   pose.leftPaw = pose.rightPaw = 4 * pose.cup + 7 * pose.sip;
   pose.pawX = 4 * pose.cup;
   pose.headY = 2 * pose.sip;
   break;
 }
 return pose;
}

function drawCapybaraCup(context, source, pose) {
 if (!pose.cup) return;
 context.save();
 context.translate(96, 151 - 42 * pose.sip - pose.lift);
 context.globalAlpha = pose.cup;
 context.lineWidth = 2.5;
 context.strokeStyle = '#17383d';
 context.fillStyle = '#f4cc85';
 context.beginPath();
 context.ellipse(11, 2, 5, 4, 0, 0, fullTurn);
 context.stroke();
 context.beginPath();
 context.roundRect(-12, -5, 24, 16, [3, 3, 6, 6]);
 context.fill();
 context.stroke();
 context.fillStyle = '#68473b';
 context.beginPath();
 context.ellipse(0, -4, 10, 2.5, 0, 0, fullTurn);
 context.fill();
 context.lineCap = 'round';
 for (const side of [-1, 1]) {
  context.beginPath();
  context.moveTo(side * 39, -9 + 25 * pose.sip);
  context.quadraticCurveTo(side * 30, 11 + 10 * pose.sip, side * 15, 4);
  context.lineWidth = 12;
  context.strokeStyle = '#17383d';
  context.stroke();
  context.lineWidth = 9;
  context.strokeStyle = '#438c8a';
  context.stroke();
 }
 for (const [side, pawX] of [[-1, 55], [1, 137]]) {
  context.save();
  context.translate(side * 14, 4);
  context.rotate(side * -.30);
  context.beginPath();
  context.ellipse(0, 0, 6.5, 5, 0, 0, fullTurn);
  context.clip();
  context.drawImage(source, pawX - 6, 137, 12, 11, -7, -6, 14, 12);
  context.restore();
 }
 context.restore();
}

async function createPetAnimation(canvas, skin) {
 if (skin.id !== 'capivara') return null;
 const image = new Image();
 image.src = skin.url;
 await image.decode();
 const { width, height } = canvas;
 const context = canvas.getContext('2d', { willReadFrequently: true });
 const source = new OffscreenCanvas(width, height).getContext('2d');
 source.imageSmoothingQuality = 'high';
 const scale = Math.min(width / image.width, height / image.height);
 const w = image.width * scale, h = image.height * scale;
 source.drawImage(image, (width - w) / 2, (height - h) / 2, w, h);
 const texture = source.getImageData(0, 0, width, height).data;
 const output = context.createImageData(width, height);

 // Smooth falloff keeps the neck and the joints attached as the nearby pixels move.
 const weights = Array.from({ length: width * height }, (_, index) => {
  const x = index % width, y = Math.floor(index / width);
  const side = x < width / 2 ? -1 : 1;
  const pawX = side < 0 ? 55 : 137;
  return {
   head: easeMotion((130 - y) / 29),
   paw: easeMotion(1 - Math.hypot((x - pawX) / 27, (y - 139) / 28)),
   foot: easeMotion((y - 157) / 25) * easeMotion((Math.abs(x - 96) - 2) / 22),
   side
  };
 });

 function draw(time, motion) {
  const pose = capybaraPose(time, motion);
  const blink = easeMotion(1 - Math.abs((time % 3900) - 1800) / 140);
  const pixels = output.data;
  for (let index = 0; index < weights.length; index++) {
   const x = index % width, y = Math.floor(index / width);
   const { head, paw, foot, side } = weights[index];
   const shift = pose.stride * side;
   const sx = Math.round(x - head * (pose.headX - (y - 102) * pose.tilt) + side * pose.pawX * paw - shift * foot * .35);
   const sy = Math.round(y + pose.lift - pose.squash * (190 - y) / 168 -
    head * (pose.headY + (x - 96) * pose.tilt) +
    (side < 0 ? pose.leftPaw : pose.rightPaw) * paw * 1.65 + Math.max(0, shift) * foot);
   const to = index * 4;
   if (sx < 0 || sx >= width || sy < 0 || sy >= height) {
    pixels[to + 3] = 0;
    continue;
   }
   let from = (sy * width + sx) * 4;
   if (blink > .25 && Math.abs(sy - capybaraEyeY) > (1 - blink) * 10 + 1) {
    const eye = capybaraEyeX.find(center => Math.hypot((sx - center) / 8, (sy - capybaraEyeY) / 10) < 1);
    if (eye !== undefined) from = (sy * width + eye + (sx < eye ? -10 : 10)) * 4;
   }
   for (let channel = 0; channel < 4; channel++) pixels[to + channel] = texture[from + channel];
  }
  context.putImageData(output, 0, 0);
  drawCapybaraCup(context, source.canvas, pose);
 }
 return { motions: capybaraMotions, draw };
}
