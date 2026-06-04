const canvas = document.getElementById("game")
const ctx = canvas.getContext("2d")

/* ================= BASIC SETTINGS ================= */

let grid = 20
let tileCount = canvas.width / grid

let snake = {
x: 10,
y: 10,
dx: 1,
dy: 0,
cells: [],
maxCells: 4
}

let apple = { x: 15, y: 15 }

let score = 0
let bestScore = localStorage.getItem("snake_best") || 0

let speed = 120
let level = 1

let paused = false
let running = false
let gameOver = false

let theme = "#00ff88"

/* ================= UI ELEMENTS ================= */

const scoreEl = document.getElementById("score")
const bestEl = document.getElementById("best")
const levelEl = document.getElementById("level")
const speedEl = document.getElementById("speed")

const startScreen = document.getElementById("startScreen")
const pauseScreen = document.getElementById("pauseScreen")
const gameOverScreen = document.getElementById("gameOverScreen")

const startBtn = document.getElementById("startBtn")
const restartBtn = document.getElementById("restartBtn")
const resumeBtn = document.getElementById("resumeBtn")
const backToMenuBtn = document.getElementById("backToMenuBtn")

const finalScoreEl = document.getElementById("finalScore")

bestEl.textContent = bestScore

/* ================= EFFECT SYSTEMS ================= */

let particles = []
let explosions = []

let gridOffset = 0

let gridEnabled = true
let glowEnabled = true
let particlesEnabled = true
let waveEnabled = true
let explosionEnabled = true

/* ================= PARTICLES ================= */

function createParticles(x,y){

for(let i=0;i<12;i++){

particles.push({

x:x,
y:y,
vx:(Math.random()-0.5)*4,
vy:(Math.random()-0.5)*4,
life:40

})

}

}

function updateParticles(){

particles.forEach(p=>{

p.x += p.vx
p.y += p.vy
p.life--

ctx.fillStyle = theme
ctx.fillRect(p.x,p.y,3,3)

})

particles = particles.filter(p=>p.life>0)

}

/* ================= EXPLOSION ================= */

function createExplosion(x,y){

for(let i=0;i<30;i++){

explosions.push({

x:x,
y:y,
vx:(Math.random()-0.5)*6,
vy:(Math.random()-0.5)*6,
life:50

})

}

}

function drawExplosions(){

explosions.forEach(p=>{

p.x += p.vx
p.y += p.vy
p.life--

ctx.fillStyle="orange"
ctx.fillRect(p.x,p.y,4,4)

})

explosions = explosions.filter(p=>p.life>0)

}

/* ================= GRID ================= */

function drawGrid(){

if(!gridEnabled) return

gridOffset += 0.2

ctx.strokeStyle="rgba(0,255,150,0.07)"

for(let x=0;x<canvas.width;x+=grid){

ctx.beginPath()
ctx.moveTo(x+gridOffset,0)
ctx.lineTo(x+gridOffset,canvas.height)
ctx.stroke()

}

for(let y=0;y<canvas.height;y+=grid){

ctx.beginPath()
ctx.moveTo(0,y+gridOffset)
ctx.lineTo(canvas.width,y+gridOffset)
ctx.stroke()

}

}

/* ================= GLOW ================= */

function drawGlow(x,y,color){

if(!glowEnabled){

ctx.fillStyle=color
ctx.fillRect(x*grid,y*grid,grid-2,grid-2)
return

}

ctx.shadowColor=color
ctx.shadowBlur=20
ctx.fillStyle=color
ctx.fillRect(x*grid,y*grid,grid-2,grid-2)
ctx.shadowBlur=0

}

/* ================= SNAKE ================= */

function drawSnake(){

snake.cells.forEach((cell,i)=>{

let offset = 0

if(waveEnabled){

offset = Math.sin(Date.now()/120 + i)*2

}

drawGlow(cell.x,(cell.y+offset/grid),theme)

if(i===0){

ctx.fillStyle="white"

ctx.beginPath()
ctx.arc(cell.x*grid+6,cell.y*grid+8,2,0,Math.PI*2)
ctx.fill()

ctx.beginPath()
ctx.arc(cell.x*grid+12,cell.y*grid+8,2,0,Math.PI*2)
ctx.fill()

}

})

}

/* ================= APPLE ================= */

function drawApple(){

drawGlow(apple.x,apple.y,"red")

}

/* ================= GAME RESET ================= */

function resetGame(){

snake.x = 10
snake.y = 10
snake.cells = []
snake.maxCells = 4
snake.dx = 1
snake.dy = 0

apple.x = Math.floor(Math.random()*tileCount)
apple.y = Math.floor(Math.random()*tileCount)

score = 0
level = 1
speed = 120

scoreEl.textContent = score
levelEl.textContent = level

gameOver=false
paused=false

}

/* ================= GAME OVER ================= */

function endGame(){

gameOver=true
running=false

if(explosionEnabled){

createExplosion(snake.x*grid,snake.y*grid)

}

finalScoreEl.textContent = score

gameOverScreen.classList.add("active")

}

/* ================= MAIN LOOP ================= */

function loop(){

if(!running) return

if(paused) return

setTimeout(()=>{

requestAnimationFrame(loop)

ctx.clearRect(0,0,canvas.width,canvas.height)

drawGrid()

snake.x += snake.dx
snake.y += snake.dy

if(snake.x<0 || snake.x>=tileCount || snake.y<0 || snake.y>=tileCount){

endGame()
return

}

snake.cells.unshift({x:snake.x,y:snake.y})

if(snake.cells.length>snake.maxCells){

snake.cells.pop()

}

drawApple()
drawSnake()

drawExplosions()
updateParticles()

if(snake.x===apple.x && snake.y===apple.y){

snake.maxCells++

score++
scoreEl.textContent=score

createParticles(apple.x*grid,apple.y*grid)

apple.x = Math.floor(Math.random()*tileCount)
apple.y = Math.floor(Math.random()*tileCount)

if(score%5===0){

level++
speed -= 8

levelEl.textContent=level

}

if(score>bestScore){

bestScore=score
localStorage.setItem("snake_best",bestScore)
bestEl.textContent=bestScore

}

}

snake.cells.forEach((cell,index)=>{

for(let i=index+1;i<snake.cells.length;i++){

if(cell.x===snake.cells[i].x && cell.y===snake.cells[i].y){

endGame()

}

}

})

},speed)

}

/* ================= KEYBOARD ================= */

document.addEventListener("keydown",e=>{

if(e.code==="Space"){

paused=!paused

pauseScreen.classList.toggle("active",paused)

if(!paused) loop()

}

if(e.key==="ArrowLeft" && snake.dx===0){

snake.dx=-1
snake.dy=0

}

if(e.key==="ArrowRight" && snake.dx===0){

snake.dx=1
snake.dy=0

}

if(e.key==="ArrowUp" && snake.dy===0){

snake.dy=-1
snake.dx=0

}

if(e.key==="ArrowDown" && snake.dy===0){

snake.dy=1
snake.dx=0

}

})

/* ================= TOUCH SWIPE ================= */

let touchStartX=0
let touchStartY=0

canvas.addEventListener("touchstart",e=>{

touchStartX = e.touches[0].clientX
touchStartY = e.touches[0].clientY

})

canvas.addEventListener("touchend",e=>{

let dx = e.changedTouches[0].clientX - touchStartX
let dy = e.changedTouches[0].clientY - touchStartY

if(Math.abs(dx)>Math.abs(dy)){

if(dx>0 && snake.dx===0){snake.dx=1;snake.dy=0}
else if(dx<0 && snake.dx===0){snake.dx=-1;snake.dy=0}

}else{

if(dy>0 && snake.dy===0){snake.dy=1;snake.dx=0}
else if(dy<0 && snake.dy===0){snake.dy=-1;snake.dx=0}

}

})

/* ================= BUTTONS ================= */

startBtn.onclick = ()=>{

startScreen.classList.remove("active")

resetGame()

running=true

loop()

}

restartBtn.onclick = ()=>{

gameOverScreen.classList.remove("active")

resetGame()

running=true

loop()

}

resumeBtn.onclick = ()=>{

paused=false
pauseScreen.classList.remove("active")
loop()

}

backToMenuBtn.onclick = ()=>{

gameOverScreen.classList.remove("active")
startScreen.classList.add("active")

running = false
gameOver = false

}


/* ================= THEME ================= */

document.querySelectorAll(".theme-btn").forEach(btn=>{

btn.onclick=()=>{

theme = btn.dataset.color

}

})

/* ================= TOGGLES ================= */

document.getElementById("gridToggle").onchange=e=>{
gridEnabled=e.target.checked
}

document.getElementById("particlesToggle").onchange=e=>{
particlesEnabled=e.target.checked
}

document.getElementById("glowToggle").onchange=e=>{
glowEnabled=e.target.checked
}

document.getElementById("waveToggle").onchange=e=>{
waveEnabled=e.target.checked
}

document.getElementById("explosionToggle").onchange=e=>{
explosionEnabled=e.target.checked
}

/* ================= RESET BEST ================= */

document.getElementById("resetBestBtn").onclick=()=>{

localStorage.removeItem("snake_best")

bestScore=0
bestEl.textContent=0

}
