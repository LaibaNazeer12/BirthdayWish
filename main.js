import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.158.0/build/three.module.js";

// Scene, Camera, Renderer
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth/window.innerHeight, 0.1, 1000);
camera.position.z = 6;

const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Lights
scene.add(new THREE.AmbientLight(0xffffff, 0.7));
const pointLight = new THREE.PointLight(0xff69b4, 1.5);
pointLight.position.set(5,5,5);
scene.add(pointLight);

// Stars background
const starGeo = new THREE.BufferGeometry();
const starVertices = [];
for(let i=0;i<2000;i++){
  starVertices.push((Math.random()-0.5)*200,(Math.random()-0.5)*200,(Math.random()-0.5)*200);
}
starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starVertices,3));
const stars = new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xffffff,size:0.25,transparent:true,opacity:0.6}));
scene.add(stars);

// Cube face texture with darker ribbons
function createDecoratedFace(text1,text2,emoji){
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Light pink background
  ctx.fillStyle = '#ffccd9';
  ctx.fillRect(0,0,512,512);

  // Darker ribbon color
  const ribbonColor = '#cc3366'; // darker pink / magenta
  ctx.fillStyle = ribbonColor;
  ctx.fillRect(0,200,512,40); // horizontal ribbon thicker
  ctx.fillRect(200,0,40,512); // vertical ribbon thicker

  // Small golden stars decoration
  ctx.fillStyle = '#ffd700';
  for(let i=0;i<50;i++){
    const x=Math.random()*512;
    const y=Math.random()*512;
    ctx.beginPath();
    ctx.arc(x,y,4,0,2*Math.PI);
    ctx.fill();
  }

  // Text
  ctx.fillStyle = 'white';
  ctx.textAlign = 'center';
  ctx.shadowColor = '#ff66cc';
  ctx.shadowBlur = 20;
  ctx.font = 'bold 48px Arial';
  ctx.fillText(text1,256,150);
  ctx.fillText(text2,256,220);

  // Emoji big
  ctx.font = '120px Arial';
  ctx.shadowBlur = 50;
  ctx.fillText(emoji,256,400);

  return new THREE.CanvasTexture(canvas);
}

// Cube faces: decorated with ribbons, dots, text, and emojis
const faceTexts = [
  ["Happy Birthday Eisha","", "🎂"],
  ["From Laiba","", "🎁"],
  ["Happy Birthday Eisha","", "🎈"],
  ["From Laiba","", "🎉"],
  ["Happy Birthday Eisha","", "🍰"],
  ["From Laiba","", "🧁"],
];

const materials = faceTexts.map(f => new THREE.MeshStandardMaterial({
  map:createDecoratedFace(f[0],f[1],f[2]),
  roughness:0.3,
  metalness:0.8,
  emissive:new THREE.Color(0xffb6c1),
  emissiveIntensity:0.4
}));

// Cube
const cubeGeo = new THREE.BoxGeometry(3,3,3);
const cube = new THREE.Mesh(cubeGeo,materials);
scene.add(cube);

// Orbiting sparkle lights
const sparkleLights=[];
for(let i=0;i<6;i++){
  const l = new THREE.PointLight(0xffb6c1,0.5,5);
  l.position.set(Math.random()*2-1,Math.random()*2-1,Math.random()*2-1);
  scene.add(l);
  sparkleLights.push(l);
}

// Confetti
const confetti=[];
function createConfetti(){
  for(let i=0;i<350;i++){
    const geo = new THREE.SphereGeometry(0.05,8,8);
    const colors=[0xffb6c1,0xffd700,0xffffff,0xff99cc];
    const mat = new THREE.MeshBasicMaterial({color:colors[Math.floor(Math.random()*colors.length)]});
    const p = new THREE.Mesh(geo,mat);
    p.position.set(0,0,0);
    p.velocity={x:(Math.random()-0.5)*0.8, y:Math.random()*0.8, z:(Math.random()-0.5)*0.8};
    scene.add(p);
    confetti.push(p);
  }
}

// Explosion after 3s
let exploded=false;
setTimeout(()=>{
  exploded=true;
  cube.visible=false;
  document.getElementById("wish").style.display="block";
  createConfetti();
},3000);

// Animate
function animate(){
  requestAnimationFrame(animate);

  stars.material.opacity=0.5+Math.sin(Date.now()*0.005)*0.5;

  if(!exploded){
    cube.rotation.x+=0.02;
    cube.rotation.y+=0.02;
  }

  sparkleLights.forEach((l,i)=>{
    l.position.x=Math.sin(Date.now()*0.002+i)*3;
    l.position.y=Math.cos(Date.now()*0.002+i)*3;
  });

  confetti.forEach(p=>{
    p.position.x+=p.velocity.x;
    p.position.y+=p.velocity.y;
    p.position.z+=p.velocity.z;
    p.velocity.y-=0.01;
  });

  renderer.render(scene,camera);
}

animate();

// Resize
window.addEventListener('resize',()=>{
  camera.aspect=window.innerWidth/window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth,window.innerHeight);
});