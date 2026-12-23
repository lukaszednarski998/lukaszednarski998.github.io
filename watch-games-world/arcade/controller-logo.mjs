import * as THREE from './three.module.min.js';
import { GLTFLoader } from './GLTFLoader.js';

const slot = document.querySelector('[data-controller-logo]');
if (slot) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let renderer, model, shader, frame = 0, last = 0, visible = true;
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-.75, .75, .58, -.58, .01, 20);
  camera.position.set(0, .05, 4);
  camera.lookAt(0, 0, 0);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x531010, 2.0));
  const key = new THREE.DirectionalLight(0xffffff, 3.2);
  key.position.set(-2, 3, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0xff1225, 2.0);
  rim.position.set(3, -1, -2); scene.add(rim);

  function render(time = 0) {
    frame = 0;
    if (!renderer || !model) return;
    const active = visible && !document.hidden && !reduce.matches;
    if (active && time - last >= 1000 / 30) {
      model.rotation.y = (time * .00035) % (2 * Math.PI);
      if (shader) shader.uniforms.lightTime.value = time * .001;
      renderer.render(scene, camera); last = time;
    }
    if (active) frame = requestAnimationFrame(render);
  }
  function start() { if (renderer && model && !frame && !reduce.matches && visible && !document.hidden) frame = requestAnimationFrame(render); }
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(150, 100, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.domElement.setAttribute('aria-hidden', 'true');
    renderer.domElement.addEventListener('webglcontextlost', event => {
      event.preventDefault();
      slot.classList.remove('controller-ready');
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      renderer.domElement.remove();
      renderer.dispose(); renderer = null;
    });
    slot.appendChild(renderer.domElement);
    const root = new URL('.', import.meta.url);
    new GLTFLoader().load(new URL('controller-optimized.glb', root).href, gltf => {
      if (!renderer) return;
      model = gltf.scene;
      const box = new THREE.Box3().setFromObject(model);
      const center = box.getCenter(new THREE.Vector3());
      model.position.sub(center);
      model.traverse(part => {
        if (!part.isMesh || !part.material) return;
        part.material.onBeforeCompile = program => {
          shader = program;
          program.uniforms.lightTime = { value: 0 };
          program.fragmentShader = 'uniform float lightTime;\n' + program.fragmentShader;
          program.fragmentShader = program.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
            vec3 c = diffuseColor.rgb;
            float high = max(c.r, max(c.g, c.b));
            float low = min(c.r, min(c.g, c.b));
            float vivid = smoothstep(.16, .55, high - low) * smoothstep(.1, .6, high);
            float redPulse = .20 + .25 * (0.5 + 0.5 * sin(lightTime * 2.7));
            float colorPulse = .15 + .35 * (0.5 + 0.5 * sin(lightTime * 3.4 + c.g * 6.0 + c.b * 3.0));
            float isRed = smoothstep(.05, .3, c.r - max(c.g, c.b));
            totalEmissiveRadiance += c * vivid * mix(colorPulse, redPulse, isRed);
          `);
        };
      });
      scene.add(model); renderer.render(scene, camera);
      slot.classList.add('controller-ready'); start();
    }, undefined, () => { if (renderer) { renderer.dispose(); renderer.domElement.remove(); renderer = null; } });
    if ('IntersectionObserver' in window) new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting; if (visible) start();
    }).observe(slot);
    document.addEventListener('visibilitychange', start);
    reduce.addEventListener?.('change', () => { if (!reduce.matches) start(); });
  } catch (_) { if (renderer) renderer.dispose(); }
}
