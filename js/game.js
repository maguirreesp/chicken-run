/**
 *
 * Chicken RUN - FIXED VERSION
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
let eggExplode = false; // FIX: Variable declarada

function startGame() {
	paused = false;
	audioElement.play()
	character.onUnpause();
}

function resetGame() {
	document.location.reload(true);
}

/**
 *
 * THE WORLD
 *
 */

function World() {
	var self = this;
	var element, scene, camera, renderer, light,
		objects, keysAllowed, score, difficulty,
		treePresenceProb, maxTreeSize, fogDistance;

	init();

	function init() {
		element = document.getElementById('world');

		renderer = new THREE.WebGLRenderer({
			alpha: true,
			antialias: true
		});
		renderer.setSize(element.clientWidth, element.clientHeight);
		renderer.shadowMap.enabled = true;
		element.appendChild(renderer.domElement);

		scene = new THREE.Scene();
		fogDistance = 40000;
		scene.fog = new THREE.Fog(0xbadbe4, 1, fogDistance);

		camera = new THREE.PerspectiveCamera(
			60, element.clientWidth / element.clientHeight, 1, 120000);
		camera.position.set(0, 1500, -2000);
		camera.lookAt(new THREE.Vector3(0, 600, -5000));
		window.camera = camera;

		light = new THREE.HemisphereLight(0xffffff, 0xffffff, 1);
		scene.add(light);

		character = new Character();
		scene.add(character.element);

		var ground = createBox(3000, 20, 120000, Colors.grass, 0, -400, -60000);
		scene.add(ground);

		objects = [];
		treePresenceProb = 0.3;
		maxTreeSize = 0.5;
		for (var i = 1; i < 8; i++) {
			createRowOfTrees(i * -3000, treePresenceProb, 0.3, maxTreeSize);
		}

		score = 0;
		difficulty = 0;
		document.getElementById("score").innerHTML = score;

		loop();
	}

	function createRowOfTrees(position, probability, minScale, maxScale) {
		for (var lane = -1; lane < 2; lane++) {
			var randomNumber = Math.random();
			if (randomNumber < probability) {
				var scale = 0.5;
				var tree = new Tree(lane * 800, 60, position, scale);
				objects.push(tree);
				scene.add(tree.mesh);
			}
		}
	}

	/**
	 * FIX: Corregido el loop principal
	 */
	function loop() {
		// FIX: Solo actualizar si no está pausado Y no es game over
		if (!paused && !gameOver) {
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
				// FIX: Lógica de game over mejorada
				handleGameOver(collidedTree);
			}

			score += 1;
			document.getElementById("score").innerHTML = score;
		}

		// Render the page and repeat.
		renderer.render(scene, camera);
		requestAnimationFrame(loop);
	}

	/**
	 * FIX: Nueva función para manejar el game over
	 */
	function handleGameOver(collidedTree) {
		// Detener el juego inmediatamente
		gameOver = true;
		paused = true;
		eggExplode = true;

		// Parar el audio
		audioElement.pause();

		// Elimina el huevo de la escena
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

		// Remueve el objeto colisionado del array
		objects = objects.filter(obj => obj !== collidedTree);

		// Mostrar mensaje de game over
		const variableContent = document.getElementById("variable-content");
		if (variableContent) {
			variableContent.style.visibility = "visible";
			variableContent.innerHTML = "Game over! Presiona la flecha hacia abajo para reiniciar.";
		}

		// FIX: Agregar listener solo una vez
		setupRestartListener();
	}

	/**
	 * FIX: Función separada para configurar el listener de restart
	 */
	function setupRestartListener() {
		function handleRestart(e) {
			if (e.type === 'keydown' && e.keyCode === 40) {
				document.location.reload(true);
			} else if (e.type === 'click') {
				document.location.reload(true);
			}
		}

		// Remover listeners existentes si los hay
		document.removeEventListener('keydown', handleRestart);
		document.removeEventListener('click', handleRestart);

		// Agregar nuevos listeners
		document.addEventListener('keydown', handleRestart, { once: true });
		document.addEventListener('click', handleRestart, { once: true });
	}

	function handleWindowResize() {
		renderer.setSize(element.clientWidth, element.clientHeight);
		camera.aspect = element.clientWidth / element.clientHeight;
		camera.updateProjectionMatrix();
	}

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
				return objects[i];
			}
		}
		return null;
	}
}

/**
 * The player's character in the game.
 */
function Character() {
	var self = this;

	this.skinColor = Colors.white;
	this.hairColor = Colors.red;
	this.shirtColor = Colors.white;
	this.shortsColor = Colors.sand;
	this.jumpDuration = 0.6;
	this.jumpHeight = 2000;

	init();

	function init() {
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
		alaIzq.scale.set(1.2, 1, 0.5);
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

	this.update = function() {
		var currentTime = new Date() / 1000;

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

	this.onLeftKeyPressed = function() {
		self.queuedActions.push("left");
	}

	this.onUpKeyPressed = function() {
		self.queuedActions.push("up");
	}

	this.onRightKeyPressed = function() {
		self.queuedActions.push("right");
	}

	this.onPause = function() {
		self.pauseStartTime = new Date() / 1000;
	}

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

function Tree(x, y, z, s) {
	var self = this;

	this.mesh = new THREE.Object3D();
	var color = Math.random() > 0.5 ? Colors.sand : Colors.white;

	var eggMaterial = new THREE.MeshPhongMaterial({
		color: color,
		shininess: 30,
		flatShading: true
	});

	var egg = waveCreateEgg(600, 400, eggMaterial);
	this.eggMesh = egg;
	egg.position.y = 60;
	egg.castShadow = true;
	egg.receiveShadow = true;

	this.mesh.add(egg);
	this.mesh.position.set(x, y, z);
	this.mesh.scale.set(s, s, s);
	this.scale = s;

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
	const girth = h;
	const apex = girth * 0.111111111;

	for (let rad = 0; rad <= Math.PI; rad += 0.1047) {
		const x = (apex * Math.cos(rad) + girth) * Math.sin(rad);
		const y = -Math.cos(rad) * w;
		arr.push(new THREE.Vector2(x, y));
	}

	return new THREE.Mesh(new THREE.LatheGeometry(arr, 24), material);
}

function createBrokenEgg(x, y, z, s, color) {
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

	const w = 200, h = 120;
	const arr = [];
	const girth = h;
	const apex = girth * 0.111111111;
	for (let rad = 0; rad <= Math.PI; rad += 0.1047) {
		const px = (apex * Math.cos(rad) + girth) * Math.sin(rad);
		const py = -Math.cos(rad) * w;
		arr.push(new THREE.Vector2(px, py));
	}

	const cantidadDeFragmentos = 4;
	const radio = 250;
	const centroY = 50;

	for (let i = 0; i < cantidadDeFragmentos; i++) {
		const angulo = Math.PI * (i / (cantidadDeFragmentos - 1));
		const x = Math.cos(angulo) * radio;
		const y = Math.sin(angulo) * radio + centroY;
		let fragmento = new THREE.Mesh(new THREE.LatheGeometry(arr, 24), eggMaterial);
		fragmento.position.set(x, y, 0);
		fragmento.rotation.x = Math.PI / 2;
		fragmento.rotation.y = Math.PI / 2;
		fragmento.rotation.z = Math.PI / 2;
		group.add(fragmento);
	}
	return group;
}

/**
 * UTILITY FUNCTIONS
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
		color: color,
		flatShading: notFlatShading != true
	});
	var box = new THREE.Mesh(geom, mat);
	box.castShadow = true;
	box.receiveShadow = true;
	box.position.set(x, y, z);
	return box;
}

function createCylinder(radiusTop, radiusBottom, height, radialSegments,
	color, x, y, z) {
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

/**
 * TEACHABLE MACHINE INTEGRATION
 */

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
	if (TMVariables.lastUpdatedCamera - timestamp < 1000 / 10) {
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
	// FIX: Verificar si el juego ha terminado antes de ejecutar acciones
	if (gameOver) {
		return;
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
			if (!paused) {
				character.onLeftKeyPressed();
			}
			break;
		case "right":
			if (!paused) {
				character.onRightKeyPressed();
			}
			break;
	}
}

function drawPose(pose) {
	if (TMVariables.webcam.canvas) {
		TMVariables.ctx.drawImage(TMVariables.webcam.canvas, 0, 0);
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
	canvas.width = size;
	canvas.height = size;
	TMVariables.ctx = canvas.getContext("2d");

	new World();
}

window.addEventListener('load', start);