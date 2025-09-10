import { Client } from "colyseus.js";
import * as THREE from "three";

const WS_URL = (import.meta as any).env?.VITE_WS_URL ?? "ws://localhost:2567";
const client = new Client(WS_URL);
const room = await client.joinOrCreate("pong");

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b1020);
const camera = new THREE.PerspectiveCamera(70, innerWidth/innerHeight, 0.1, 100);
camera.position.set(0,0,3);

const paddleMat = new THREE.MeshBasicMaterial({color:0xffffff});
const paddleGeo = new THREE.PlaneGeometry(0.05,0.3);

const paddleA = new THREE.Mesh(paddleGeo, paddleMat);
paddleA.position.x = -0.9;
const paddleB = new THREE.Mesh(paddleGeo, paddleMat);
paddleB.position.x = 0.9;

const ball = new THREE.Mesh(new THREE.PlaneGeometry(0.06,0.06), paddleMat);
scene.add(paddleA, paddleB, ball);

// track my seat
let mySeat: "A" | "B" | null = null;

room.onStateChange((state: any)=>{
  const me = room.sessionId;
  mySeat = state.A.sessionId === me ? "A" : (state.B.sessionId === me ? "B" : null);
  const pA = state.paddles?.get?.("A"); if (pA) paddleA.position.y = pA.y;
  const pB = state.paddles?.get?.("B"); if (pB) paddleB.position.y = pB.y;
  if (state.ball) ball.position.set(state.ball.x, state.ball.y, 0);
});

// simple input: mouse Y -> paddle Y
let ny = 0;
addEventListener("mousemove", e=>{ ny = -((e.clientY/innerHeight)*2-1); });
setInterval(()=>{ if (mySeat) room.send("input", { t: performance.now(), x: 0, y: ny }); }, 33);

// claim & ready UI
const claimA = document.getElementById("claimA");
const claimB = document.getElementById("claimB");
const readyBtn = document.getElementById("ready");
claimA?.addEventListener("click", ()=> room.send("claim", { seat:"A" }));
claimB?.addEventListener("click", ()=> room.send("claim", { seat:"B" }));
readyBtn?.addEventListener("click", ()=> room.send("ready", { ready:true }));

function animate(){
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
animate();

addEventListener("resize", ()=>{
  camera.aspect = innerWidth/innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
