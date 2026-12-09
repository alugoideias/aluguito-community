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
   pose.grip = easeMotion((time - 120) / 530) * easeMotion((3900 - time) / 450);
   pose.cup = easeMotion((time - 490) / 160) * easeMotion((3530 - time) / 160);
   pose.sip = easeMotion((time - 1000) / 750) * easeMotion((2950 - time) / 700);
   pose.headY = 2 * pose.sip;
   break;
 }
 return pose;
}

const coffeeArms = [
 { shoulder: [58, 123], hand: [54, 143], outline: [
  [52, 119], [61, 122], [66, 128], [64, 141], [61, 149],
  [53, 151], [42, 149], [37, 138], [41, 128], [48, 123]
 ] },
 { shoulder: [134, 123], hand: [138, 143], outline: [
  [140, 119], [131, 122], [126, 128], [128, 141], [131, 149],
  [139, 151], [150, 149], [155, 138], [151, 128], [144, 123]
 ] }
];

function traceCoffeeArm(context, arm) {
 context.beginPath();
 for (const [x, y] of arm.outline) context.lineTo(x, y);
 context.closePath();
}

function drawCoffeeArm(context, arm, contact, front = false) {
 const [sx, sy] = arm.shoulder, [hx, hy] = arm.hand;
 const dx = contact[0] - sx, dy = contact[1] - sy;
 const stretch = Math.hypot(dx, dy) / Math.hypot(hx - sx, hy - sy);
 const angle = Math.atan2(dy, dx) - Math.atan2(hy - sy, hx - sx);
 context.save();
 context.translate(sx, sy);
 context.rotate(angle);
 context.scale(stretch, stretch);
 context.translate(-sx, -sy);
 if (front) {
  // The lower part of each original paw overlaps the cup where it grips.
  context.beginPath();
  context.ellipse(hx, hy, 7.6, 5.4, 0, 0, fullTurn);
  context.clip();
 }
 context.drawImage(arm.image, 0, 0);
 context.restore();
}

function drawCapybaraCup(context, arms, pose) {
 if (!pose.grip) return;
 const cupY = 140 - 36 * pose.sip;
 const contacts = arms.map((arm, index) => {
  const [x, y] = arm.hand;
  const gripX = index === 0 ? 82 : 111;
  return [x + (gripX - x) * pose.grip, y + (cupY + 4 - y) * pose.grip];
 });
 arms.forEach((arm, index) => drawCoffeeArm(context, arm, contacts[index]));
 context.save();
 context.translate(96, cupY);
 context.rotate(-.12 * pose.sip);
 context.globalAlpha = pose.cup;
 context.lineWidth = 2;
 context.strokeStyle = '#4d352a';
 context.fillStyle = '#f4cc85';
 context.beginPath();
 context.ellipse(11, 2, 5, 4, 0, 0, fullTurn);
 context.stroke();
 context.beginPath();
 context.roundRect(-13, -5, 26, 16, [3, 3, 6, 6]);
 context.fill();
 context.stroke();
 context.fillStyle = '#68473b';
 context.beginPath();
 context.ellipse(0, -4, 11, 2.5, 0, 0, fullTurn);
 context.fill();
 context.restore();
 arms.forEach((arm, index) => drawCoffeeArm(context, arm, contacts[index], true));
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
 const coffeeBody = new OffscreenCanvas(width, height).getContext('2d');
 coffeeBody.drawImage(source.canvas, 0, 0);
 coffeeBody.globalCompositeOperation = 'destination-out';
 const arms = coffeeArms.map(arm => {
  const isolated = new OffscreenCanvas(width, height).getContext('2d');
  traceCoffeeArm(isolated, arm);
  isolated.clip();
  isolated.drawImage(source.canvas, 0, 0);
  traceCoffeeArm(coffeeBody, arm);
  coffeeBody.fill();
  return { ...arm, image: isolated.canvas };
 });
 // Restore the flank concealed by the lowered arms in the original drawing.
 coffeeBody.globalCompositeOperation = 'destination-over';
 coffeeBody.save();
 coffeeBody.beginPath();
 coffeeBody.moveTo(64, 115);
 coffeeBody.bezierCurveTo(58, 124, 51, 133, 51, 149);
 coffeeBody.bezierCurveTo(50, 161, 58, 171, 72, 174);
 coffeeBody.lineTo(120, 174);
 coffeeBody.bezierCurveTo(134, 171, 142, 161, 141, 149);
 coffeeBody.bezierCurveTo(141, 133, 134, 124, 128, 115);
 coffeeBody.closePath();
 coffeeBody.clip();
 coffeeBody.imageSmoothingQuality = 'high';
 coffeeBody.drawImage(source.canvas, 50, 151, 92, 21, 50, 115, 92, 60);
 const torso = coffeeBody.createLinearGradient(50, 0, 142, 0);
 torso.addColorStop(0, '#275d60');
 torso.addColorStop(.22, '#478c87');
 torso.addColorStop(.78, '#478c87');
 torso.addColorStop(1, '#275d60');
 coffeeBody.fillStyle = torso;
 coffeeBody.fillRect(49, 114, 94, 61);
 coffeeBody.restore();
 const coffeeTexture = coffeeBody.getImageData(0, 0, width, height).data;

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
  const artwork = pose.grip ? coffeeTexture : texture;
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
   for (let channel = 0; channel < 4; channel++) pixels[to + channel] = artwork[from + channel];
  }
  context.putImageData(output, 0, 0);
  drawCapybaraCup(context, arms, pose);
 }
 return { motions: capybaraMotions, draw };
}
