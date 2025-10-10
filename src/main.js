import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';

// init scène, caméra, rendu
const scene = new THREE.Scene();
scene.background = new THREE.Color( 1, 1, 1);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(30, 30, 30);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

// contrôles pour naviguer dans la scène
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;

// Paramètres du jeu
const gridSize = 100;
const cellSize = 1;
const cells = [];

// grille de cellules
for (let x = 0; x < gridSize; x++) {
  cells[x] = [];
  for (let z = 0; z < gridSize; z++) {
    const geometry = new THREE.BoxGeometry(cellSize, cellSize, cellSize);
    const material = new THREE.MeshStandardMaterial({ color: 'rgb(145, 35, 35)' });
    const cube = new THREE.Mesh(geometry, material);
    cube.position.set(x - gridSize / 2 + 0.5, 0, z - gridSize / 2 + 0.5);
    scene.add(cube);
    cells[x][z] = { mesh: cube, alive: Math.random() > 0.7 };
  }
}

// mise à jour l'affichage des cellules
function updateCells() {
  for (let x = 0; x < gridSize; x++) {
    for (let z = 0; z < gridSize; z++) {
      cells[x][z].mesh.material.color.set(cells[x][z].alive ? 'rgba(42, 255, 170, 1)' : 'rgba(7, 132, 0, 1)');
    }
  }
}

// compter les voisins vivants autour d'une cellule aux coordonnées (x, z)
function countLiveNeighbors(x, z) {
  let count = 0;
  for (let i = -1; i <= 1; i++) {
    for (let j = -1; j <= 1; j++) {
      // ignore la cellule elle-même (i=0 et j=0)
      if (i === 0 && j === 0) continue;
      // calcule les coordonnées du voisin
      const nx = x + i;
      const nz = z + j;
      if (nx >= 0 && nx < gridSize && nz >= 0 && nz < gridSize && 
        cells[nx][nz].alive) // vérifie que le voisin est vivant
        {
        count++;
      }
    }
  }
  return count;
}

// calcul de la prochaine génération
function nextGeneration() {

  const newCells = JSON.parse(JSON.stringify(cells));
  // parcourt chaque cellule de la grille
  for (let x = 0; x < gridSize; x++) {
    for (let z = 0; z < gridSize; z++) {
      // Compte le nombre de voisins vivants pour la cellule (x, z)
      const liveNeighbors = countLiveNeighbors(x, z);

      // Applique les règles du game of life
      if (cells[x][z].alive) {
        // Règle 1 : Une cellule vivante reste vivante si elle a 2 ou 3 voisins vivants
        newCells[x][z].alive = liveNeighbors === 2 || liveNeighbors === 3;
      } else {
        // Règle 2 : Une cellule morte devient vivante si elle a exactement 3 voisins vivants
        newCells[x][z].alive = liveNeighbors === 3;
      }
    }
  }

  // Met à jour l'état de chaque cellule avec les nouvelles valeurs calculées
  for (let x = 0; x < gridSize; x++) {
    for (let z = 0; z < gridSize; z++) {
      cells[x][z].alive = newCells[x][z].alive;
    }
  }

  // Met à jour l'affichage des cellules (couleurs)
  updateCells();
}


// lumière
const light = new THREE.DirectionalLight(0xffffff, 1);
light.position.set(1, 1, 1);
scene.add(light);
scene.add(new THREE.AmbientLight(0x404040));


// rendu
let lastUpdate = 0;
const updateInterval = 100; // intervalle maj (ms)

function animate(time) {
  requestAnimationFrame(animate);
  controls.update();
  if (time - lastUpdate > updateInterval) {
    nextGeneration();
    lastUpdate = time;
  }
  renderer.render(scene, camera);
}

animate(0);


