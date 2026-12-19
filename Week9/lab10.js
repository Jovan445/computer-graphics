import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import GUI from 'lil-gui'

const scene = new THREE.Scene()

const width = innerWidth / 2

const camera = new THREE.PerspectiveCamera(
    55, width / innerHeight, 0.1, 100
)
camera.position.set(7, 6, 10)

document.body.style.margin = '0'
document.body.style.display = 'flex'

// SRGB Renderer
const SRGBrenderer = new THREE.WebGLRenderer({ antialias: true })
SRGBrenderer.setSize(width, innerHeight)
SRGBrenderer.shadowMap.enabled = true
SRGBrenderer.outputColorSpace = THREE.SRGBColorSpace
document.body.appendChild(SRGBrenderer.domElement)

// Linear Renderer
const LinearRenderer = new THREE.WebGLRenderer({ antialias: true })
LinearRenderer.setSize(width, innerHeight)
LinearRenderer.shadowMap.enabled = true
LinearRenderer.outputColorSpace = THREE.LinearSRGBColorSpace
document.body.appendChild(LinearRenderer.domElement)

// Tone mapping
SRGBrenderer.toneMapping = THREE.ReinhardToneMapping
SRGBrenderer.toneMappingExposure = 0.4

LinearRenderer.toneMapping = THREE.ACESFilmicToneMapping
LinearRenderer.toneMappingExposure = 0.4

const control = new OrbitControls(camera, SRGBrenderer.domElement)

// Ground
const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    new THREE.MeshStandardMaterial({
        color: 0x453e3e,
        side: THREE.DoubleSide
    })
)

ground.receiveShadow = true
ground.rotation.x = -Math.PI / 2
scene.add(ground)

// Sphere
const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.3, 48, 32),
    new THREE.MeshStandardMaterial({
        color: 0x4dbbc7,
        roughness: 0.35
    })
)

sphere.castShadow = true
sphere.position.set(-3, 1.3, 0)

// Cube
const cube = new THREE.Mesh(
    new THREE.BoxGeometry(2, 2, 2),
    new THREE.MeshStandardMaterial({
        color: 0xe067d4,
        roughness: 0.5
    })
)

cube.castShadow = true
cube.position.set(0, 1.3, 1)

// Torus
const torus = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.8, 0.3, 120, 16),
    new THREE.MeshStandardMaterial({
        color: 0xdce067,
        roughness: 0.4
    })
)

torus.castShadow = true
torus.position.set(3, 1.5, 0)

scene.add(sphere, cube, torus)

// Lights
const point1 = new THREE.PointLight(0xffffff, 500)
point1.position.set(-2, 4, 2)
point1.castShadow = true

const point2 = new THREE.PointLight(0xffffff, 50)
point2.position.set(2, 4, 4)

scene.add(point1, point2)

// HSV to RGB conversion
function hsvToRGB(h, s, v) {
    const c = v * s
    const hp = h / 60
    const x = c * (1 - Math.abs((hp % 2) - 1))

    let r = 0, g = 0, b = 0

    if (hp < 1) {
        r = c; g = x
    }
    else if (hp < 2) {
        r = x; g = c
    }
    else if (hp < 3) {
        g = c; b = x
    }
    else if (hp < 4) {
        g = x; b = c
    }
    else if (hp < 5) {
        r = x; b = c
    }
    else {
        r = c; b = x
    }

    const m = v - c

    return {
        r: r + m,
        g: g + m,
        b: b + m
    }
}

// GUI
const gui = new GUI()

const params = {
    h: 186,
    s: 0.613,
    v: 0.780
}

function updateColor() {
    const rgb = hsvToRGB(params.h, params.s, params.v)

    sphere.material.color.setRGB(
        rgb.r,
        rgb.g,
        rgb.b,
        THREE.SRGBColorSpace
    )
}

gui.add(params, 'h', 0, 360, 1)
    .name('Hue')
    .onChange(updateColor)

gui.add(params, 's', 0, 1, 0.01)
    .name('Saturation')
    .onChange(updateColor)

gui.add(params, 'v', 0, 1, 0.01)
    .name('Value')
    .onChange(updateColor)

updateColor()

// Animation
function animate() {
    requestAnimationFrame(animate)
    control.update()

    SRGBrenderer.render(scene, camera)
    LinearRenderer.render(scene, camera)
}

animate()