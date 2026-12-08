import React, { useEffect, useRef } from "react";
import * as THREE from "three";

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  uniform float uTime;
  uniform float uCycle;
  uniform vec2 uResolution;
  uniform vec2 uMouse;

  varying vec2 vUv;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(cos(0.5), sin(0.5), -sin(0.5), cos(0.5));
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = rot * p * 2.04 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  float waveHeight(vec2 p, float t) {
    float w = 0.0;
    w += sin(p.x * 1.4 + t * 1.1 + p.y * 0.6) * 0.35;
    w += sin(p.x * 2.9 - t * 1.6 + p.y * 1.8) * 0.18;
    w += fbm(p * vec2(1.2, 2.8) + vec2(t * 0.25, -t * 0.45)) * 0.55;
    w += fbm(p * vec2(3.5, 7.0) - vec2(t * 0.5, t * 0.8)) * 0.22;
    return w;
  }

  vec3 getSkyPalette(float elev, out vec3 zenith, out vec3 horizon, out vec3 sunCol) {
    vec3 nightZenith = vec3(0.015, 0.025, 0.065);
    vec3 nightHorizon = vec3(0.04, 0.07, 0.14);
    vec3 nightSun = vec3(0.55, 0.68, 0.95);

    vec3 goldenZenith = vec3(0.11, 0.19, 0.42);
    vec3 goldenHorizon = vec3(0.98, 0.44, 0.16);
    vec3 goldenSun = vec3(1.0, 0.78, 0.38);

    vec3 dayZenith = vec3(0.14, 0.42, 0.82);
    vec3 dayHorizon = vec3(0.62, 0.82, 0.96);
    vec3 daySun = vec3(1.0, 0.97, 0.88);

    float twilight = smoothstep(-0.22, 0.03, elev);
    float golden = smoothstep(-0.04, 0.06, elev) * (1.0 - smoothstep(0.12, 0.38, elev));
    float day = smoothstep(0.10, 0.42, elev);

    zenith = mix(nightZenith, goldenZenith, twilight);
    zenith = mix(zenith, dayZenith, day);

    horizon = mix(nightHorizon, goldenHorizon, twilight);
    horizon = mix(horizon, dayHorizon, day);
    horizon = mix(horizon, vec3(1.0, 0.36, 0.14), golden * 0.45);

    sunCol = mix(nightSun, goldenSun, twilight);
    sunCol = mix(sunCol, daySun, day);

    return horizon;
  }

  void main() {
    vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
    vec2 uv = (vUv - 0.5) * aspect;

    // Gentle camera parallax
    vec2 camOffset = (uMouse - 0.5) * vec2(0.08, 0.04);
    vec3 ro = vec3(camOffset.x, 1.35 + camOffset.y, 0.0);
    vec3 rd = normalize(vec3(uv.x, uv.y - 0.02, -1.35));

    // Sun orbital path (0 = midnight, 0.25 = sunrise, 0.5 = noon, 0.75 = sunset)
    float angle = (uCycle - 0.25) * 6.2831853;
    float sunY = sin(angle) * 0.52;
    float sunX = cos(angle) * -0.68;
    vec3 sunDir = normalize(vec3(sunX, sunY, -1.0));

    vec3 zenithCol, horizonCol, sunCol;
    getSkyPalette(sunDir.y, zenithCol, horizonCol, sunCol);

    float horizonFactor = pow(1.0 - clamp(abs(rd.y), 0.0, 1.0), 3.2);
    vec3 sky = mix(zenithCol, horizonCol, horizonFactor);

    // Atmospheric Mie sun glow
    float sunDot = max(dot(rd, sunDir), 0.0);
    float sunDisc = smoothstep(0.9982, 0.9994, sunDot);
    float sunHalo = pow(sunDot, 12.0) * 0.55 + pow(sunDot, 64.0) * 0.65;
    float sunVisible = smoothstep(-0.12, 0.02, sunDir.y);

    sky += sunCol * sunHalo * (0.45 + 0.55 * sunVisible);
    sky += sunCol * 2.4 * sunDisc * sunVisible;

    // Twinkling stars at night
    float nightMask = 1.0 - smoothstep(-0.14, 0.08, sunDir.y);
    if (nightMask > 0.01 && rd.y > 0.0) {
      vec2 starUv = rd.xy / (rd.z + 1.4) * 95.0;
      vec2 starId = floor(starUv);
      float starRnd = hash(starId);
      if (starRnd > 0.972) {
        vec2 starPos = fract(starUv) - 0.5;
        float dist = length(starPos);
        float twinkle = 0.65 + 0.35 * sin(uTime * (2.0 + starRnd * 5.0) + starRnd * 40.0);
        float star = smoothstep(0.22, 0.02, dist) * twinkle * nightMask * smoothstep(0.0, 0.25, rd.y);
        sky += vec3(0.85, 0.92, 1.0) * star;
      }
    }

    // Volumetric cloud layer
    if (rd.y > 0.015) {
      float cloudDist = 14.0 / (rd.y + 0.14);
      vec2 cloudUv = rd.xz * cloudDist * 0.11 + vec2(uTime * 0.018, uTime * 0.006);
      float c1 = fbm(cloudUv);
      float c2 = fbm(cloudUv * 2.3 - vec2(uTime * 0.01, 0.0));
      float cloudDensity = smoothstep(0.46, 0.78, c1 * 0.72 + c2 * 0.28);
      cloudDensity *= smoothstep(0.015, 0.16, rd.y);

      float rimLight = pow(sunDot, 5.0) * 0.85 + 0.25;
      vec3 cloudBase = mix(zenithCol * 0.85, horizonCol * 0.95, 0.55);
      vec3 cloudLit = mix(cloudBase, sunCol * 1.25, rimLight * smoothstep(-0.15, 0.15, sunDir.y));
      sky = mix(sky, cloudLit, cloudDensity * 0.68);
    }

    vec3 col = sky;

    // Distant horizon islands
    if (rd.y >= -0.005 && rd.y < 0.06) {
      float ridge = sin(rd.x * 5.5 + 1.1) * 0.012 + sin(rd.x * 13.0 - 0.4) * 0.006 + fbm(vec2(rd.x * 8.0, 1.0)) * 0.014;
      float islandMask = smoothstep(0.002, -0.002, rd.y - max(0.0, ridge - 0.006));
      vec3 islandCol = mix(vec3(0.02, 0.03, 0.06), horizonCol * 0.35, 0.45);
      col = mix(col, islandCol, islandMask * 0.85);
    }

    // 3D Ray-plane ocean with dynamic wave normals & sun specular path
    if (rd.y < 0.0) {
      float t = -ro.y / rd.y;
      vec3 hitPos = ro + rd * t;
      vec2 waterUv = hitPos.xz * 0.42;

      float distFade = exp(-t * 0.018);
      float eps = 0.06;
      float hC = waveHeight(waterUv, uTime);
      float hX = waveHeight(waterUv + vec2(eps, 0.0), uTime);
      float hZ = waveHeight(waterUv + vec2(0.0, eps), uTime);

      float bumpStrength = mix(0.02, 0.14, distFade);
      vec3 normal = normalize(vec3((hC - hX) * bumpStrength / eps, 1.0, (hC - hZ) * bumpStrength / eps));

      vec3 viewDir = -rd;
      vec3 reflDir = reflect(-viewDir, normal);
      reflDir.y = abs(reflDir.y);

      float reflHorizon = pow(1.0 - clamp(reflDir.y, 0.0, 1.0), 3.0);
      vec3 skyRefl = mix(zenithCol, horizonCol, reflHorizon);

      vec3 deepWater = mix(vec3(0.01, 0.03, 0.07), vec3(0.02, 0.12, 0.22), smoothstep(-0.1, 0.35, sunDir.y));
      float fresnel = pow(1.0 - max(dot(viewDir, normal), 0.0), 4.0);
      fresnel = clamp(0.08 + 0.92 * fresnel, 0.0, 1.0);

      vec3 waterCol = mix(deepWater, skyRefl, fresnel * 0.82);

      // Sun shimmer & glitter trail across waves
      vec3 halfVec = normalize(sunDir + viewDir);
      float specTight = pow(max(dot(normal, halfVec), 0.0), 220.0);
      float specBroad = pow(max(dot(normal, halfVec), 0.0), 28.0);
      float sunReflVis = smoothstep(-0.12, 0.03, sunDir.y);

      waterCol += sunCol * (specTight * 2.8 + specBroad * 0.42) * sunReflVis * distFade;
      col = mix(horizonCol, waterCol, distFade);
    }

    // Subtle filmic tone mapping
    col = col / (1.0 + col * 0.18);
    col = pow(max(col, 0.0), vec3(0.95));

    gl_FragColor = vec4(col, 1.0);
  }
`;

export default function SunsetBackground({ cycleSpeed = 0.018 }) {
  const containerRef = useRef(null);
  const mouseRef = useRef({ x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5 });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    container.appendChild(renderer.domElement);

    const uniforms = {
      uTime: { value: 0 },
      uCycle: { value: 0.72 }, // Starts right at golden sunset, then sets & rises continuously
      uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      depthWrite: false,
      depthTest: false,
    });

    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    scene.add(mesh);

    const handleResize = () => {
      renderer.setSize(window.innerWidth, window.innerHeight);
      uniforms.uResolution.value.set(window.innerWidth, window.innerHeight);
    };

    const handleMouseMove = (e) => {
      mouseRef.current.targetX = e.clientX / window.innerWidth;
      mouseRef.current.targetY = 1.0 - e.clientY / window.innerHeight;
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("mousemove", handleMouseMove);

    let animId;
    let lastTime = performance.now();

    const animate = (now) => {
      const dt = Math.min((now - lastTime) * 0.001, 0.1);
      lastTime = now;

      uniforms.uTime.value += dt;
      uniforms.uCycle.value = (uniforms.uCycle.value + dt * cycleSpeed) % 1.0;

      mouseRef.current.x += (mouseRef.current.targetX - mouseRef.current.x) * 0.05;
      mouseRef.current.y += (mouseRef.current.targetY - mouseRef.current.y) * 0.05;
      uniforms.uMouse.value.set(mouseRef.current.x, mouseRef.current.y);

      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
      material.dispose();
      mesh.geometry.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [cycleSpeed]);

  return (
    <div
      ref={containerRef}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 0,
        pointerEvents: "none",
      }}
    />
  );
}