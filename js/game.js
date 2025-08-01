/**
 *
 * Chicken RUN
 * ----
 * Simple Temple-Run-esque game, created with love by Coding Chickens.
 *
 */

/**
 * Constants used in this game.
 */
var Colors = {
	cherry: 0xe35d6a,
	blue: 0x1560bd,
	white: 0xFFFFFF,
	black: 0x000000,
	brown: 0x59332e,
	peach: 0xffdab9,
	yellow: 0xffff00,
	olive: 0x556b2f,
	grey: 0x696969,
	sand: 0xc2b280,
	brownDark: 0x23190f,
	green: 0x669900,
	brownEgg: 0xfce8c9,
	grass: 0x88cc88,
	red: 0xDC143C,
	peachpuff: 0xffe4b5,
};

var deg2Rad = Math.PI / 180;

const audioElement = new Audio('https://storage.googleapis.com/flapping-enter.appspot.com/chill-song.mp3');

let character = null;
let paused = true;
let gameOver = false;


function startGame() {
	paused = false;
	audioElement.play()
	character.onUnpause();
	// document.getElementById("variable-content").style.visibility = "hidden";
	// document.getElementById("controls").style.display = "none";

}

function resetGame() {
	document.location.reload(true);
}

/**
 *
 * THE WORLD
 *
 */

/**
  * A class of which the world is an instance. Initializes the game
  * and contains the main game loop.
  */
function World() {

	// Explicit binding of this even in changing contexts.
	var self = this;

	// Scoped variables in this world.
	var element, scene, camera, renderer, light,
		objects, keysAllowed, score, difficulty,
		treePresenceProb, maxTreeSize, fogDistance;

	// Initialize the world.
	init();

	/**
	  * Builds the renderer, scene, lights, camera, and the character,
	  * then begins the rendering loop.
	  */
	function init() {

		// Locate where the world is to be located on the screen.
		element = document.getElementById('world');

		// Initialize the renderer.
		renderer = new THREE.WebGLRenderer({
			alpha: true,
			antialias: true
		});
		renderer.setSize(element.clientWidth, element.clientHeight);
		renderer.shadowMap.enabled = true;
		element.appendChild(renderer.domElement);

		// Initialize the scene.
		scene = new THREE.Scene();
		fogDistance = 40000;
		scene.fog = new THREE.Fog(0xbadbe4, 1, fogDistance);

		// Initialize the camera with field of view, aspect ratio,
		// near plane, and far plane.
		camera = new THREE.PerspectiveCamera(
			60, element.clientWidth / element.clientHeight, 1, 120000);
		camera.position.set(0, 1500, -2000);
		camera.lookAt(new THREE.Vector3(0, 600, -5000));
		window.camera = camera;

		// Set up resizing capabilities.
		// window.addEventListener('resize', handleWindowResize, false);

		// Initialize the lights.
		light = new THREE.HemisphereLight(0xffffff, 0xffffff, 1);
		scene.add(light);

		// Initialize the character and add it to the scene.
		character = new Character();
		scene.add(character.element);

		var ground = createBox(3000, 20, 120000, Colors.grass, 0, -400, -60000);
		scene.add(ground);

		objects = [];
		treePresenceProb = 0.3; // Less eggs.
		maxTreeSize = 0.5;
		for (var i = 1; i < 8; i++) {
			createRowOfTrees(i * -3000, treePresenceProb, 0.3, maxTreeSize);
		}

		// Start receiving feedback from the player.
		// var left = 37;
		// var up = 38;
		// var right = 39;
		// var p = 80;

		// keysAllowed = {};
		// document.addEventListener(
		// 	'keydown',
		// 	function(e) {
		// 		if (!gameOver) {
		// 			var key = e.keyCode;
		// 			if (keysAllowed[key] === false) return;
		// 			keysAllowed[key] = false;
		// 			if (paused && !collisionsDetected() && key > 18) {
		// 				startGame();
		// 			} else {
		// 				if (key == p) {
		// 					paused = true;
		// 					character.onPause();
		// 					document.getElementById(
		// 						"variable-content").style.visibility = "visible";
		// 					document.getElementById(
		// 						"variable-content").innerHTML =
		// 						"Game is paused. Press any key to resume.";
		// 				}
		// 				if (key == up && !paused) {
		// 					character.onUpKeyPressed();
		// 				}
		// 				if (key == left && !paused) {
		// 					character.onLeftKeyPressed();
		// 				}
		// 				if (key == right && !paused) {
		// 					character.onRightKeyPressed();
		// 				}
		// 			}
		// 		}
		// 	}
		// );
		// document.addEventListener(
		// 	'keyup',
		// 	function(e) {
		// 		keysAllowed[e.keyCode] = true;
		// 	}
		// );
		// document.addEventListener(
		// 	'focus',
		// 	function(e) {
		// 		keysAllowed = {};
		// 	}
		// );

		// Initialize the scores and difficulty.
		score = 0;
		difficulty = 0;
		document.getElementById("score").innerHTML = score;

		// Begin the rendering loop.
		loop();

	}
	function createRowOfTrees(position, probability, minScale, maxScale) {
		for (var lane = -1; lane < 2; lane++) {
			var randomNumber = Math.random();
			if (randomNumber < probability) {
				var scale = 0.5; // O el tamaño fijo que prefieras
				var tree = new Tree(lane * 800, 60, position, scale);
				objects.push(tree);
				scene.add(tree.mesh);
			}
		}
	}
	console.log("🌍 Objetos en la escena:", scene.children);
	/**
	  * The main animation loop.
	  */
	function loop() {
		// Update the game.
		if (!paused || true) {
			console.log("LOOP")
			// Add more trees and increase the difficulty.
			if ((objects[objects.length - 1].mesh.position.z) % 3000 == 0) {
				difficulty += 1;
				var levelLength = 30;
				if (difficulty % levelLength == 0) {
					var level = difficulty / levelLength;
					switch (level) {
						case 1:
							treePresenceProb = 0.35;
							maxTreeSize = 0.5;
							break;
						case 2:
							treePresenceProb = 0.35;
							maxTreeSize = 0.85;
							break;
						case 3:
							treePresenceProb = 0.5;
							maxTreeSize = 0.85;
							break;
						case 4:
							treePresenceProb = 0.5;
							maxTreeSize = 1.1;
							break;
						case 5:
							treePresenceProb = 0.5;
							maxTreeSize = 1.1;
							break;
						case 6:
							treePresenceProb = 0.55;
							maxTreeSize = 1.1;
							break;
						default:
							treePresenceProb = 0.55;
							maxTreeSize = 1.25;
					}
				}
				if ((difficulty >= 5 * levelLength && difficulty < 6 * levelLength)) {
					fogDistance -= (25000 / levelLength);
				} else if (difficulty >= 8 * levelLength && difficulty < 9 * levelLength) {
					fogDistance -= (5000 / levelLength);
				}
				createRowOfTrees(-30000, treePresenceProb, 0.5, maxTreeSize);
				scene.fog.far = fogDistance;
			}

			// Move the eggs closer to the character.
			objects.forEach(function(object) {
				object.mesh.position.z += 60;
			});

			// Remove eggs that are outside of the world.
			objects = objects.filter(function(object) {
				return object.mesh.position.z < 0;
			});

			// Make the character move according to the controls.
			character.update();

			// Check for collisions between the character and objects.
			var collidedTree = collisionsDetected();
			if (collidedTree) {
				// Elimina el huevo completo de la escena
				scene.remove(collidedTree.mesh);
				// Crea los fragmentos en la misma posición y escala
				var brokenEgg = createBrokenEgg(
					collidedTree.mesh.position.x,
					collidedTree.mesh.position.y,
					collidedTree.mesh.position.z,
					collidedTree.scale,
					collidedTree.eggMesh.material.color.getHex()
				);
				scene.add(brokenEgg);
				objects = objects.filter(obj => obj !== collidedTree);
				eggExplode = true;
				gameOver = true;
				// Remove the collided tree from the scene.

				audioElement.pause();
				paused = true;
				// Reiniciar con tecla ↓ o con clic en el mensaje
				// variableContent = document.getElementById("variable-content");

				// Mostrar mensaje pequeño
				// if (variableContent) {
				// 	variableContent.style.visibility = "visible";
				// 	variableContent.innerHTML = "Click o ↓ para reiniciar";
				// }

				// 🔁 Agrega solo una vez el listener global para click y tecla ↓
				document.addEventListener('keydown', handleRestart, { once: true });
				document.addEventListener('click', handleRestart, { once: true });

				function handleRestart(e) {
					if (e.keyCode == 40) {
						document.location.reload(true);
					}
				}
				document.addEventListener('keydown', handleRestart);

				const variableContent = document.getElementById("variable-content");
				if (variableContent) {
					variableContent.style.visibility = "visible";
					variableContent.innerHTML = "Game over! Presiona la flecha hacia abajo para reiniciar.";

				var table = document.getElementById("ranks");
				// var rankNames = ["Typical Engineer", "Couch Potato", "Weekend Jogger", "Daily Runner",
				// 	"Local Prospect", "Regional Star", "National Champ", "Second Mo Farah"];
				// var rankIndex = Math.floor(score / 15000);

				// If applicable, display the next achievable rank.
				// if (score < 124000) {
				// 	var nextRankRow = table.insertRow(0);
				// 	nextRankRow.insertCell(0).innerHTML = (rankIndex <= 5)
				// 		? "".concat((rankIndex + 1) * 15, "k-", (rankIndex + 2) * 15, "k")
				// 		: (rankIndex == 6)
				// 			? "105k-124k"
				// 			: "124k+";
				// 	nextRankRow.insertCell(1).innerHTML = "*Score within this range to earn the next rank*";
				// }

				// Display the achieved rank.
				// var achievedRankRow = table.insertRow(0);
				// achievedRankRow.insertCell(0).innerHTML = (rankIndex <= 6)
				// 	? "".concat(rankIndex * 15, "k-", (rankIndex + 1) * 15, "k").bold()
				// 	: (score < 124000)
				// 		? "105k-124k".bold()
				// 		: "124k+".bold();
				// achievedRankRow.insertCell(1).innerHTML = (rankIndex <= 6)
				// 	? "Congrats! You're a ".concat(rankNames[rankIndex], "!").bold()
				// 	: (score < 124000)
				// 		? "Congrats! You're a ".concat(rankNames[7], "!").bold()
				// 		: "Congrats! You exceeded the creator's high score of 123790 and beat the game!".bold();

			// 	// Display all ranks lower than the achieved rank.
			// 	if (score >= 120000) {
			// 		rankIndex = 7;
			// 	}
			// 	for (var i = 0; i < rankIndex; i++) {
			// 		var row = table.insertRow(i);
			// 		row.insertCell(0).innerHTML = "".concat(i * 15, "k-", (i + 1) * 15, "k");
			// 		row.insertCell(1).innerHTML = rankNames[i];
			// 	}
			// 	if (score > 124000) {
			// 		var row = table.insertRow(7);
			// 		row.insertCell(0).innerHTML = "105k-124k";
			// 		row.insertCell(1).innerHTML = rankNames[7];
			// 	}
				}

			score += 1;
			document.getElementById("score").innerHTML = score;
		}

		// Render the page and repeat.
		renderer.render(scene, camera);
		requestAnimationFrame(loop);
	}

	/**
	  * A method called when window is resized.
	  */
	function handleWindowResize() {
		renderer.setSize(element.clientWidth, element.clientHeight);
		camera.aspect = element.clientWidth / element.clientHeight;
		camera.updateProjectionMatrix();
	}

	/**
	 * Creates and returns a row of trees according to the specifications.
	 *
	 * @param {number} POSITION The z-position of the row of trees.
	 * @param {number} PROBABILITY The probability that a given lane in the row
	 *                             has a tree.
	 * @param {number} MINSCALE The minimum size of the trees. The trees have a
	 *							uniformly distributed size from minScale to maxScale.
	 * @param {number} MAXSCALE The maximum size of the trees.
	 *
	 */
	function createRowOfTrees(position, probability, minScale, maxScale) {
		for (var lane = -1; lane < 2; lane++) {
			var randomNumber = Math.random();
			if (randomNumber < probability) {
				var scale = 0.5; // O el tamaño fijo que prefieras
				var tree = new Tree(lane * 800, 60, position, scale);
				objects.push(tree);
				scene.add(tree.mesh);
			}
		}
	}

	/**
	 * Returns true if and only if the character is currently colliding with
	 * an object on the map.
	 */
	function collisionsDetected() {
		var charMinX = character.element.position.x - 115;
		var charMaxX = character.element.position.x + 115;
		var charMinY = character.element.position.y - 310;
		var charMaxY = character.element.position.y + 320;
		var charMinZ = character.element.position.z - 40;
		var charMaxZ = character.element.position.z + 40;
		for (var i = 0; i < objects.length; i++) {
			if (objects[i].collides(charMinX, charMaxX, charMinY,
					charMaxY, charMinZ, charMaxZ)) {
				return objects[i]; // Return the object that collided with the character.
			}
		}
		return null; // No collisions detected.
	}

}

/**
 *
 * IMPORTANT OBJECTS
 *
 * The character and environmental objects in the game.
 *
 */

/**
 * The player's character in the game.
 */
function Character() {

	// Explicit binding of this even in changing contexts.
	var self = this;

	// Character defaults that don't change throughout the game.
	this.skinColor = Colors.white;
	this.hairColor = Colors.red;
	this.shirtColor = Colors.white;
	this.shortsColor = Colors.sand;
	this.jumpDuration = 0.6;
	this.jumpHeight = 2000;

	// Initialize the character.
	init();

	/**
	  * - element (grupo raíz)
  		- body (esfera grande)
		- head (esfera pequeña)
		- pico (cono)
		- cresta (cilindros o semiesferas)
		- ala izquierda (esfera aplanada)
		- ala derecha (esfera aplanada)
		- pata izquierda (cilindro)
		- pata derecha (cilindro)
	  *
	  * Also set up the starting values for evolving parameters throughout
	  * the game.
	  *
	  */
	function init() {
 //después de cambiar init hay que cambiar update.
		// Build the character.
		self.element = createGroup(0, 0, -4000);
	const body = new THREE.Mesh(
		new THREE.SphereGeometry(130, 32, 32),
		new THREE.MeshPhongMaterial({ color: Colors.peachpuff, flatShading: true })
	);
	self.element.add(body);

	const head = new THREE.Mesh(
		new THREE.SphereGeometry(80, 32, 32),
		new THREE.MeshPhongMaterial({ color: Colors.white, flatShading: true })
	);
	head.position.set(0, 250, 30);
	self.element.add(head);

for (let i = -1; i <= 1; i++) {
	const cresta = new THREE.Mesh(
		new THREE.SphereGeometry(42, 16, 16),
		new THREE.MeshPhongMaterial({ color: Colors.red, flatShading: true })
	);
	cresta.position.set(i * 10, 310, 30);
	self.element.add(cresta);
}

	const alaIzq = new THREE.Mesh(
		new THREE.SphereGeometry(50, 16, 16),
		new THREE.MeshPhongMaterial({ color: Colors.white, flatShading: true })
	);
	alaIzq.scale.set(1.2, 1, 0.5); // Aplana la esfera para que parezca ala
	alaIzq.position.set(-90, 130, 0);
	self.element.add(alaIzq);


	const alaDer = alaIzq.clone();
	alaDer.position.set(90, 130, 0);
	self.element.add(alaDer);

	const pataIzq = new THREE.Mesh(
		new THREE.CylinderGeometry(10, 10, 60, 12),
		new THREE.MeshPhongMaterial({ color: Colors.yellow, flatShading: true })
	);
	pataIzq.position.set(-30, 40, 0);
	self.element.add(pataIzq);

	const pataDer = pataIzq.clone();
	pataDer.position.set(30, 40, 0);
	self.element.add(pataDer);

		// Initialize the player's changing parameters.
		self.runningStartTime = new Date() / 1000;
		self.pauseStartTime = new Date() / 1000;
		self.jumpDuration = 0.6;
		self.jumpHeight = 1500;
		self.stepFreq = 2;
		self.queuedActions = [];
		self.isJumping = false;
		self.isSwitchingLeft = false;
		self.isSwitchingRight = false;
		self.currentLane = 0;
	}

	function createLimb(dx, dy, dz, color, x, y, z) {
		var limb = createGroup(x, y, z);
		var offset = -1 * (Math.max(dx, dz) / 2 + dy / 2);
		var limbBox = createBox(dx, dy, dz, color, 0, offset, 0);
		limb.add(limbBox);
		return limb;
	}

	/**
	 * A method called on the character when time moves forward.
	 */
	this.update = function() {

		// Obtain the current time for future calculations.
		var currentTime = new Date() / 1000;

		// Apply actions to the character if none are currently being
		// carried out.
		if (!self.isJumping &&
			!self.isSwitchingLeft &&
			!self.isSwitchingRight &&
			self.queuedActions.length > 0) {
			switch(self.queuedActions.shift()) {
				case "up":
					self.isJumping = true;
					self.jumpStartTime = new Date() / 1000;
					break;
				case "left":
					if (self.currentLane != -1) {
						self.isSwitchingLeft = true;
					}
					break;
				case "right":
					if (self.currentLane != 1) {
						self.isSwitchingRight = true;
					}
					break;
			}
		}

		// If the character is jumping, update the height of the character.
		// Otherwise, the character continues running.
		if (self.isJumping) {
			var jumpClock = currentTime - self.jumpStartTime;
			self.element.position.y = self.jumpHeight * Math.sin(
				(1 / self.jumpDuration) * Math.PI * jumpClock) +
				sinusoid(2 * self.stepFreq, 0, 20, 0,
					self.jumpStartTime - self.runningStartTime);

			if (jumpClock > self.jumpDuration) {
				self.isJumping = false;
				self.runningStartTime += self.jumpDuration;
			}
		} else {
			var runningClock = currentTime - self.runningStartTime;
			self.element.position.y = sinusoid(
				2 * self.stepFreq, 0, 20, 0, runningClock);

			// If the character is not jumping, it may be switching lanes.
			if (self.isSwitchingLeft) {
				self.element.position.x -= 200;
				var offset = self.currentLane * 800 - self.element.position.x;
				if (offset > 800) {
					self.currentLane -= 1;
					self.element.position.x = self.currentLane * 800;
					self.isSwitchingLeft = false;
				}
			}
			if (self.isSwitchingRight) {
				self.element.position.x += 200;
				var offset = self.element.position.x - self.currentLane * 800;
				if (offset > 800) {
					self.currentLane += 1;
					self.element.position.x = self.currentLane * 800;
					self.isSwitchingRight = false;
				}
			}
		}
	}

	/**
	  * Handles character activity when the left key is pressed.
	  */
	this.onLeftKeyPressed = function() {
		self.queuedActions.push("left");
	}

	/**
	  * Handles character activity when the up key is pressed.
	  */
	this.onUpKeyPressed = function() {
		self.queuedActions.push("up");
	}

	/**
	  * Handles character activity when the right key is pressed.
	  */
	this.onRightKeyPressed = function() {
		self.queuedActions.push("right");
	}

	/**
	  * Handles character activity when the game is paused.
	  */
	this.onPause = function() {
		self.pauseStartTime = new Date() / 1000;
	}

	/**
	  * Handles character activity when the game is unpaused.
	  */
	this.onUnpause = function() {
		var currentTime = new Date() / 1000;
		var pauseDuration = currentTime - self.pauseStartTime;
		self.runningStartTime += pauseDuration;
		if (self.isJumping) {
			self.jumpStartTime += pauseDuration;
		}
	}

}
function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
/**
  *Aquí va la función que permitirá crear el huevo.
  */
function Tree(x, y, z, s) { //Función EGG.
	// Explicit binding.
	var self = this;

	// Este será el mesh 3D para el huevo. (Contenedor vacío)
	this.mesh = new THREE.Object3D(); //Clase objeto 3D, base para un objeto.
  var color = Math.random() > 0.5 ?
  Colors.sand : Colors.white; //Función para aleatorizar el color del huevo.

  var eggMaterial = new THREE.MeshPhongMaterial ({
		color: color,
		shininess: 30,
		flatShading: true
	});

  var egg = waveCreateEgg(600, 400, eggMaterial); //Forma del huevo, con tamaño personalizado.
	this.eggMesh = egg;
	egg.position.y = 60; //Esto es para levantar al huevo sobre el eje y.
	// Se activan las sombras del huevo.
	egg.castShadow = true;
	egg.receiveShadow = true;

	this.mesh.add(egg); //Aquí se añade la mesh con las variables que se crearon anteriormente.
	this.mesh.position.set(x, y, z);

	this.mesh.scale.set(s, s, s); //Escala del huevo. (s = escala general)
	this.scale = s; //Guarda la escala.

	/**
	Esta función detecta la colisión del huevo y una caja.
	 */
	this.collides = function(minX, maxX, minY, maxY, minZ, maxZ) {
		var eggMinX = self.mesh.position.x - this.scale * 250;
		var eggMaxX = self.mesh.position.x + this.scale * 250;
		var eggMinY = self.mesh.position.y;
		var eggMaxY = self.mesh.position.y + this.scale * 1150;
		var eggMinZ = self.mesh.position.z - this.scale * 250;
		var eggMaxZ = self.mesh.position.z + this.scale * 250;
		return eggMinX <= maxX && eggMaxX >= minX
			&& eggMinY <= maxY && eggMaxY >= minY
			&& eggMinZ <= maxZ && eggMaxZ >= minZ;
	}

}

function waveCreateEgg(w, h, material) {

	const arr = [];

	// girth (grosor)
	const girth = h;

	// apex (punta): controla qué tan puntiaguda o redondeada es la parte de arriba.
	const apex = girth * 0.111111111;

	// Este bucle recorre un semicírculo (180° = π radianes).
	// Crea puntos desde la base hasta la parte superior del huevo.
	for (let rad = 0; rad <= Math.PI; rad += 0.1047) {
		// Calculamos coordenadas x e y para cada punto de la silueta.
		const x = (apex * Math.cos(rad) + girth) * Math.sin(rad);// x define el grosor (forma curva del huevo).

		// y define la altura en ese punto. El valor negativo voltea el huevo para que esté parado.
		const y = -Math.cos(rad) * w;

		// Creamos un punto 2D con esas coordenadas y lo agregamos al arreglo.
		arr.push(new THREE.Vector2(x, y));
	}

	// Usamos esos puntos para crear una geometría con forma de huevo.
	// LatheGeometry gira el perfil 2D alrededor del eje Y para hacer una figura 3D.
	return new THREE.Mesh(new THREE.LatheGeometry(arr, 24), material); // 24 = resolución (más segmentos = más suave)
}


function createBrokenEgg(x, y, z, s, color){
    const yOffset = 60;
    console.log("Se creó un huevo roto en:", x, y, z, "con escala:", s);
    const eggMaterial = new THREE.MeshPhongMaterial({
        color: color,
        shininess: 30,
        flatShading: true
    });
    var group = new THREE.Object3D();
    group.position.set(x, y + yOffset, z);
    group.scale.set(s, s, s);

    // Array de puntos para los fragmentos (perfil de huevo)
    const w = 200, h = 120;
    const arr = [];
    const girth = h;
    const apex = girth * 0.111111111;
    for (let rad = 0; rad <= Math.PI; rad += 0.1047) {
        const px = (apex * Math.cos(rad) + girth) * Math.sin(rad);
        const py = -Math.cos(rad) * w;
        arr.push(new THREE.Vector2(px, py));
    }

	const cantidadDeFragmentos = 4; // O el número que quieras
	const radio = 250; // Qué tan abierto es el arco (ajusta este valor)
	const centroY = 50; // Altura base del arco (ajusta si lo quieres más arriba o abajo)

for (let i = 0; i < cantidadDeFragmentos; i++) {
    // Calcula el ángulo para cada fragmento, repartidos en un arco de 180°
    const angulo = Math.PI * (i / (cantidadDeFragmentos - 1)); // De 0 a PI
    const x = Math.cos(angulo) * radio;
    const y = Math.sin(angulo) * radio + centroY;
        let fragmento = new THREE.Mesh(new THREE.LatheGeometry(arr, 24), eggMaterial);
        // Ejemplo de posiciones: distribuye los fragmentos en X
        fragmento.position.set(x, y, 0);
        fragmento.rotation.x = Math.PI / 2;
        fragmento.rotation.y = Math.PI / 2;
        fragmento.rotation.z = Math.PI / 2;
        group.add(fragmento);
	 }
			return group;
		}
	}


// Para un huevo más alto, w= 15, más gordo h=16, más liso arr= 48

/**
 *
 * UTILITY FUNCTIONS
 *
 * Functions that simplify and minimize repeated code.
 *
 */

/**
 * Utility function for generating current values of sinusoidally
 * varying variables.
 *
 * @param {number} FREQUENCY The number of oscillations per second.
 * @param {number} MINIMUM The minimum value of the sinusoid.
 * @param {number} MAXIMUM The maximum value of the sinusoid.
 * @param {number} PHASE The phase offset in degrees.
 * @param {number} TIME The time, in seconds, in the sinusoid's scope.
 * @return {number} The value of the sinusoid.
 *
 */
function sinusoid(frequency, minimum, maximum, phase, time) {
	var amplitude = 0.5 * (maximum - minimum);
	var angularFrequency = 2 * Math.PI * frequency;
	var phaseRadians = phase * Math.PI / 180;
	var offset = amplitude * Math.sin(
		angularFrequency * time + phaseRadians);
	var average = (minimum + maximum) / 2;
	return average + offset;
}

function createGroup(x, y, z) {
	var group = new THREE.Group();
	group.position.set(x, y, z);
	return group;
}

function createBox(dx, dy, dz, color, x, y, z, notFlatShading) {
	var geom = new THREE.BoxGeometry(dx, dy, dz);
	var mat = new THREE.MeshPhongMaterial({
		color:color,
		flatShading: notFlatShading != true
	});
	var box = new THREE.Mesh(geom, mat);
	box.castShadow = true;
	box.receiveShadow = true;
	box.position.set(x, y, z);
	return box;
}

function createCylinder(radiusTop, radiusBottom, height, radialSegments,
						color, x, y, z) { //Aquí es donde van los valores asignados anteriormente, como el 1 en TOP.
	var geom = new THREE.CylinderGeometry(
		radiusTop, radiusBottom, height, radialSegments);
	var mat = new THREE.MeshPhongMaterial({
		color: color,
		flatShading: true
	});
	var cylinder = new THREE.Mesh(geom, mat);
	cylinder.castShadow = true;
	cylinder.receiveShadow = true;
	cylinder.position.set(x, y, z);
	return cylinder;
}

let TMVariables = {
	model: null,
	webcam: null,
	ctx: null,
	maxPredictions: 0,
	lastPrediction: null,
	lastUpdatedCamera: 0,
}

async function loopCamera(timestamp) {
		TMVariables.webcam.update();
		TMVariables.lastUpdatedCamera = timestamp;
		if(TMVariables.lastUpdatedCamera - timestamp < 1000 / 10) {
			await predict();
		}
		window.requestAnimationFrame(loopCamera);
}

async function predict() {
		const { pose, posenetOutput } = await TMVariables.model.estimatePose(TMVariables.webcam.canvas);
		const prediction = await TMVariables.model.predict(posenetOutput);

		for (let i = 0; i < TMVariables.maxPredictions; i++) {
				if (prediction[i].probability.toFixed(2) > 0.8 && TMVariables.lastPrediction !== prediction[i].className) {
					TMVariables.lastPrediction = prediction[i].className;
					executeAction(prediction[i].className);
				}
		}
		drawPose(pose);
}

function executeAction(action) {
	if (gameOver) {
		return; // Stop further execution of the game loop
	}

	switch (action) {
		case "handsup":
			if (paused) {
				startGame();
			} else {
				character.onUpKeyPressed();
			}
			break;
		case "left":
			character.onLeftKeyPressed();
			break;
		case "right":
			character.onRightKeyPressed();
			break;
	}
}

function drawPose(pose) {
		if (TMVariables.webcam.canvas) {
				TMVariables.ctx.drawImage(TMVariables.webcam.canvas, 0, 0);
				// if (pose) {
				// 		const minPartConfidence = 0.8;
				// 		tmPose.drawKeypoints(pose.keypoints, minPartConfidence, TMVariables.ctx);
				// 		tmPose.drawSkeleton(pose.keypoints, minPartConfidence, TMVariables.ctx);
				// }
		}
}


async function start() {
	const URL = "https://teachablemachine.withgoogle.com/models/f3vA4_8U8/";
	const modelURL = URL + "model.json";
	const metadataURL = URL + "metadata.json";
	TMVariables.model = await tmPose.load(modelURL, metadataURL);
	TMVariables.maxPredictions = TMVariables.model.getTotalClasses();

	const size = 200;
	const flip = true;
	TMVariables.webcam = new tmPose.Webcam(size, size, flip);
	await TMVariables.webcam.setup();
	await TMVariables.webcam.play();
	window.requestAnimationFrame(loopCamera);

	const canvas = document.getElementById("canvas");
	canvas.width = size; canvas.height = size;
	TMVariables.ctx = canvas.getContext("2d");

  // listenToStartMusic();
  // listenToStopMusic();

	new World();
}

window.addEventListener('load', start);