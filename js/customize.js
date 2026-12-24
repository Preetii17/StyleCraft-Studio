import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

// Product information
const selectedProduct = sessionStorage.getItem("selectedProduct") || "tshirt";

const products = {
    tshirt: {
        name: "T-Shirt",
        model: "models/tshirt.glb"
    },
    shirt: {
        name: "Shirt",
        model: "models/shirt.glb"
    },
    jeans: {
        name: "Jeans",
        model: "models/jeans.glb"
    },
    dress: {
        name: "Dress",
        model: "models/dress.glb"
    }
};

const product = products[selectedProduct] || products.tshirt;

document.getElementById("selected-product-name").textContent = product.name;

// Preview container
const container = document.getElementById("preview-3d");

// Scene
const scene = new THREE.Scene();
scene.background = new THREE.Color("#FFFCF8");

// Camera
const camera = new THREE.PerspectiveCamera(
    45,
    container.clientWidth / container.clientHeight,
    0.1,
    1000
);

camera.position.set(0, 1, 4);

// Renderer
const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true
});

renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;

container.appendChild(renderer.domElement);

// Lighting
scene.add(new THREE.AmbientLight(0xffffff, 2));

const light = new THREE.DirectionalLight(0xffffff, 3);
light.position.set(3, 5, 5);
scene.add(light);

// Rotation controls
const controls = new OrbitControls(camera, renderer.domElement);

controls.enableDamping = true;
controls.dampingFactor = 0.05;

// Store garment materials
let garmentMaterials = [];
let originalMaterials = [];

// Text variables
let textTexture = null;
let textCanvas = null;
let textContext = null;
let textMesh = null;

// Load selected 3D garment
const loader = new GLTFLoader();

loader.load(
    product.model,

    function(gltf) {
        const model = gltf.scene;

        // Store garment materials
        model.traverse(function(child) {
            if (child.isMesh) {
                const materials = Array.isArray(child.material)
                    ? child.material
                    : [child.material];

                materials.forEach(function(material) {
                    garmentMaterials.push(material);

                    originalMaterials.push({
                        material: material,
                        originalMap: material.map,
                        originalColor: material.color.clone()
                    });
                });
            }
        });

        // Inspect garment materials
        model.traverse(function(child) {
            if (child.isMesh) {
                console.log("Mesh:", child.name);

                const materials = Array.isArray(child.material)
                    ? child.material
                    : [child.material];

                materials.forEach(function(material) {
                    console.log("Material name:", material.name);
                    console.log("Material type:", material.type);
                    console.log("Has texture:", !!material.map);
                });
            }
        });

        // Calculate model dimensions
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());

        // Center the model
        model.position.sub(center);

        // Scale model
        const maxDimension = Math.max(size.x, size.y, size.z);
        const scale = 2.5 / maxDimension;

        model.scale.setScalar(scale);

        scene.add(model);

        console.log("Garment dimensions:", size);
        console.log("Garment centre:", center);
        console.log("Garment bounds:", box);
        console.log(product.name + " loaded successfully!");
    },

    function(xhr) {
        if (xhr.total) {
            console.log(
                "Loading: " +
                Math.round((xhr.loaded / xhr.total) * 100) +
                "%"
            );
        }
    },

    function(error) {
        console.error("Model loading failed:", error);
    }
);

// Responsive preview
window.addEventListener("resize", function() {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(
        container.clientWidth,
        container.clientHeight
    );
});

// Animation
function animate() {
    requestAnimationFrame(animate);

    controls.update();
    renderer.render(scene, camera);
}

// Create Pattern Texture
function createPatternTexture(pattern, patternColor, baseColor) {

    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;

    const ctx = canvas.getContext("2d");

    // Apply base garment colour
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 512, 512);

    // Apply pattern colour
    ctx.fillStyle = patternColor;

    if (pattern === "polka") {

        for (let x = 25; x < 512; x += 70) {
            for (let y = 25; y < 512; y += 70) {
                ctx.beginPath();
                ctx.arc(x, y, 12, 0, Math.PI * 2);
                ctx.fill();
            }
        }

    } else if (pattern === "stripes") {

        for (let x = 0; x < 512; x += 60) {
            ctx.fillRect(x, 0, 25, 512);
        }

    } else if (pattern === "checks") {

        for (let x = 0; x < 512; x += 100) {
            for (let y = 0; y < 512; y += 100) {

                if ((x / 100 + y / 100) % 2 === 0) {
                    ctx.fillRect(x, y, 100, 100);
                }
            }
        }

    } else if (pattern === "floral") {

        for (let x = 40; x < 512; x += 100) {
            for (let y = 40; y < 512; y += 100) {

                for (let i = 0; i < 5; i++) {
                    const angle = (Math.PI * 2 * i) / 5;

                    ctx.beginPath();
                    ctx.arc(
                        x + Math.cos(angle) * 12,
                        y + Math.sin(angle) * 12,
                        9,
                        0,
                        Math.PI * 2
                    );
                    ctx.fill();
                }
            }
        }

    } else if (pattern === "geometric") {

        ctx.strokeStyle = patternColor;
        ctx.lineWidth = 5;

        for (let x = 0; x < 512; x += 80) {
            for (let y = 0; y < 512; y += 80) {
                ctx.strokeRect(x + 10, y + 10, 55, 55);
            }
        }
    }

    const texture = new THREE.CanvasTexture(canvas);

    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(3, 3);

    return texture;
}


// Pattern Customization
const patternSelect = document.getElementById("pattern-select");
const patternColor = document.getElementById("pattern-color");

let currentPatternTexture = null;
let currentBaseColor = "#7047EB";

function applyPattern() {

    const selectedPattern = patternSelect.value;

    // Restore original texture when Solid is selected
    if (selectedPattern === "solid") {

        garmentMaterials.forEach(function(material) {
            const original = originalMaterials.find(
                item => item.material === material
            );

            if (original) {
                material.map = original.originalMap;
                material.color.set(currentBaseColor);
                material.needsUpdate = true;
            }
        });

        if (currentPatternTexture) {
            currentPatternTexture.dispose();
            currentPatternTexture = null;
        }

        return;
    }

    if (currentPatternTexture) {
        currentPatternTexture.dispose();
    }

    currentPatternTexture = createPatternTexture(
        selectedPattern,
        patternColor.value,
        currentBaseColor
    );

    garmentMaterials.forEach(function(material) {

        material.map = currentPatternTexture;

        // Prevent material colour from tinting the pattern
        material.color.set("#ffffff");

        material.needsUpdate = true;
    });
}


// Pattern selection
patternSelect.addEventListener("change", applyPattern);


// Pattern colour selection
patternColor.addEventListener("input", function() {

    if (patternSelect.value !== "solid") {
        applyPattern();
    }

});


// Colour Customization
const colorButtons = document.querySelectorAll(".color-btn");
const customColor = document.getElementById("custom-color");
const colorCode = document.getElementById("color-code");


// Change garment colour
function changeGarmentColor(color) {

    currentBaseColor = color;

    if (patternSelect.value !== "solid") {

        // Update pattern while preserving pattern colour
        applyPattern();

    } else {

        garmentMaterials.forEach(function(material) {

            material.color.set(color);
            material.needsUpdate = true;

        });

    }

    colorCode.textContent = color.toUpperCase();
    customColor.value = color;
}


// Preset colour buttons
colorButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        const selectedColor = button.dataset.color;
        changeGarmentColor(selectedColor);

    });

});


// Custom colour picker
customColor.addEventListener("input", function() {

    changeGarmentColor(customColor.value);

});

// Text customization
const customText = document.getElementById("custom-text");
const textColor = document.getElementById("text-color");
const fontFamily = document.getElementById("font-family");
const fontSize = document.getElementById("font-size");

// Create text canvas
textCanvas = document.createElement("canvas");
textCanvas.width = 1024;
textCanvas.height = 512;

textContext = textCanvas.getContext("2d");

// Create text texture
textTexture = new THREE.CanvasTexture(textCanvas);
textTexture.colorSpace = THREE.SRGBColorSpace;

// Text material
const textMaterial = new THREE.MeshBasicMaterial({
    map: textTexture,
    transparent: true,
    depthTest: true,
    side: THREE.DoubleSide
});

// Text plane
const textGeometry = new THREE.PlaneGeometry(1, 0.5);

textMesh = new THREE.Mesh(textGeometry, textMaterial);

// Initial text position
textMesh.position.set(0, 0, 0.42);

scene.add(textMesh);

// Initially hide empty text
textMesh.visible = false;

// ---------------------------------
// DRAG AND DROP TEXT CUSTOMIZATION
// ---------------------------------

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

let isDraggingText = false;

const dragPlane = new THREE.Plane();
const dragOffset = new THREE.Vector3();

// Convert pointer position into Three.js coordinates
function updatePointerPosition(event) {

    const rect = renderer.domElement.getBoundingClientRect();

    pointer.x =
        ((event.clientX - rect.left) / rect.width) * 2 - 1;

    pointer.y =
        -((event.clientY - rect.top) / rect.height) * 2 + 1;
}

// When user clicks on the text
renderer.domElement.addEventListener("pointerdown", function(event) {

    if (!textMesh.visible) return;

    updatePointerPosition(event);

    raycaster.setFromCamera(pointer, camera);

    const intersects = raycaster.intersectObject(textMesh);

    if (intersects.length > 0) {

        isDraggingText = true;

        // Disable garment rotation while dragging
        controls.enabled = false;

        // Create a drag plane at the text's current depth
        const cameraDirection = new THREE.Vector3();

        camera.getWorldDirection(cameraDirection);

        // Keep text at a fixed depth while dragging
        dragPlane.set(new THREE.Vector3(0, 0, 1),
            -textMesh.position.z
        );
        // Keep the original click position
        dragOffset.copy(textMesh.position).sub(
            intersects[0].point
        );

        renderer.domElement.style.cursor = "grabbing";

        renderer.domElement.setPointerCapture(event.pointerId);
    }
});

// Move text while pointer is moving
renderer.domElement.addEventListener("pointermove", function(event) {

    if (!isDraggingText) return;

    updatePointerPosition(event);

    raycaster.setFromCamera(pointer, camera);

    const intersectionPoint = new THREE.Vector3();

    if (raycaster.ray.intersectPlane(
        dragPlane,
        intersectionPoint
    )) {

        const newPosition = intersectionPoint.add(dragOffset);

        // Move only horizontally and vertically
        textMesh.position.x = newPosition.x;
        textMesh.position.y = newPosition.y;
    }
});

// Stop dragging
function stopDraggingText(event) {

    if (!isDraggingText) return;

    isDraggingText = false;

    // Enable garment rotation again
    controls.enabled = true;

    renderer.domElement.style.cursor = "grab";

    if (renderer.domElement.hasPointerCapture(event.pointerId)) {
        renderer.domElement.releasePointerCapture(event.pointerId);
    }
}

renderer.domElement.addEventListener(
    "pointerup",
    stopDraggingText
);

renderer.domElement.addEventListener(
    "pointercancel",
    stopDraggingText
);

// Show pointer cursor when hovering over text
renderer.domElement.addEventListener("pointermove", function(event) {

    if (isDraggingText || !textMesh.visible) return;

    updatePointerPosition(event);

    raycaster.setFromCamera(pointer, camera);

    const intersects = raycaster.intersectObject(textMesh);

    renderer.domElement.style.cursor =
        intersects.length > 0 ? "grab" : "default";
});

// ---------------------------------
// UPDATE TEXT APPEARANCE
// ---------------------------------

function updateText() {

    const text = customText.value;

    textContext.clearRect(0, 0, 1024, 512);

    if (text.trim() !== "") {

        const size = Number(fontSize.value);

        textContext.font =
            `bold ${size}px ${fontFamily.value}`;

        textContext.fillStyle = textColor.value;
        textContext.textAlign = "center";
        textContext.textBaseline = "middle";

        textContext.fillText(
            text,
            512,
            256,
            950
        );

        textMesh.visible = true;

    } else {

        textMesh.visible = false;
    }

    textTexture.needsUpdate = true;
}

// Listen for text changes
customText.addEventListener("input", updateText);
textColor.addEventListener("input", updateText);
fontFamily.addEventListener("change", updateText);
fontSize.addEventListener("input", updateText);

// Start animation
animate();
