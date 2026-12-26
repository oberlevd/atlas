import type { CountryRecord } from './data';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { feature } from 'topojson-client';
import { getCountry } from './data';

const DEG = Math.PI / 180;
const MAP_WIDTH = 4096;
const MAP_HEIGHT = 2048;
const HOME = { lat: 30, lng: 29, distance: 3.86 };
const IDLE_ROTATION_DELAY = 17000;
const SPHERE = new THREE.Sphere(new THREE.Vector3(), 1);
const COLORS = {
  me: ['#5aafad', '#33656e'],
  her: ['#c16a9c', '#73435e'],
  both: ['#e67b61', '#ab514e'],
  wish: ['#b9a1fb', '#51436d'],
  planned: ['#ffc17f', '#745744'],
};

const style = `
.atlas-globe-stage { position:absolute; inset:0; overflow:hidden; touch-action:none; }
.atlas-globe-stage canvas { display:block; width:100%; height:100%; cursor:grab; touch-action:none; transition:opacity .7s ease; }
.atlas-globe-stage canvas:active { cursor:grabbing; }
.atlas-globe-markers { position:absolute; inset:0; pointer-events:none; overflow:hidden; transition:opacity .7s ease; }
.atlas-globe-stage.is-loading canvas, .atlas-globe-stage.is-loading .atlas-globe-markers { opacity:0; visibility:hidden; }
.atlas-globe-loading { position:absolute; inset:0; display:flex; align-items:center; justify-content:center; gap:9px; color:#b4c6b7; font-size:11px; letter-spacing:.035em; pointer-events:none; }
.atlas-globe-loading[hidden] { display:none; }
.atlas-globe-loading::before { content:''; width:12px; height:12px; border:1px solid #d5ddcb30; border-top-color:#e5bea1; border-radius:50%; animation:atlas-loading 1.1s linear infinite; }
.atlas-globe-loading.is-partial { inset:auto 14px 16px; justify-content:center; text-align:center; font-size:10px; }
.atlas-globe-loading.is-partial::before { display:none; }
@keyframes atlas-loading { to { transform:rotate(360deg); } }
.atlas-globe-pin-leader { position:absolute; height:1px; background:#ffc399a0; transform-origin:left center; }
.atlas-globe-point { position:absolute; display:grid; place-items:center; padding:0; width:13px; height:13px; border:1px solid #fff9; border-radius:50%; background:var(--marker); color:#16101b; box-shadow:0 0 0 3px color-mix(in srgb,var(--marker) 22%,transparent),0 0 13px var(--marker); pointer-events:auto; cursor:pointer; transform:translate(-50%,-50%); font-family:inherit; }
.atlas-globe-point[hidden] { display:none; }
.atlas-globe-point[data-number] { width:17px; height:17px; font-family:inherit; font-weight:800; font-size:9px; line-height:1; }
.atlas-globe-point[data-wish] { width:8px; height:8px; border:0; animation:atlas-wish 2.5s ease-out infinite; }
.atlas-globe-point[data-visited] { border-color:#a8ffde; background:#88e4bc; }
.atlas-globe-point:hover, .atlas-globe-point:focus-visible { z-index:3; border-color:#fff; }
.atlas-globe-point span { position:absolute; left:calc(100% + 9px); top:50%; transform:translateY(-50%); padding:6px 9px; border:1px solid #b7d3bb38; border-radius:7px; background:#112d29eb; color:#fff6e7; backdrop-filter:blur(10px); box-shadow:0 4px 20px #0003; font-family:inherit; font-size:10px; font-weight:600; line-height:1.1; white-space:nowrap; pointer-events:none; }
.atlas-globe-point span[hidden] { display:none; }
.atlas-globe-point:hover span, .atlas-globe-point:focus-visible span { display:block; }
.atlas-globe-point span img { display:none; width:68px; height:40px; object-fit:cover; border-radius:3px; margin-bottom:4px; }
.atlas-globe-point:hover img, .atlas-globe-point:focus-visible img { display:block; }
.atlas-globe-hover { position:absolute; top:0; left:0; white-space:nowrap; padding:8px 11px; border:1px solid #d5dccf50; background:#f5f1e6; color:#173b35; border-radius:7px; font-size:11px; font-weight:700; box-shadow:0 4px 18px #0003; pointer-events:none; z-index:4; }
@keyframes atlas-wish { 0% { box-shadow:0 0 0 2px color-mix(in srgb,var(--marker) 45%,transparent),0 0 8px var(--marker); } 80%,100% { box-shadow:0 0 0 10px transparent,0 0 8px var(--marker); } }
@media (prefers-reduced-motion:reduce) { .atlas-globe-point[data-wish], .atlas-globe-loading::before { animation:none; } .atlas-globe-stage canvas, .atlas-globe-markers { transition:none; } }
`;

const surfaceVertex = `
  varying vec2 vUv;
  varying vec3 vPoint;
  varying vec3 vWorld;
  void main() {
    vUv = uv;
    vPoint = position;
    vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const surfaceFragment = `
  uniform sampler2D atlas;
  uniform sampler2D geography;
  uniform sampler2D relief;
  uniform sampler2D terrainNormal;
  uniform sampler2D clouds;
  uniform vec3 sun;
  uniform float cloudOffset;
  uniform float night;
  varying vec2 vUv;
  varying vec3 vPoint;
  varying vec3 vWorld;
  void main() {
    vec3 normal = normalize(vPoint);
    vec3 east = normalize(vec3(normal.z, 0.00001, -normal.x));
    vec3 north = cross(normal, east);
    vec2 bump = texture2D(terrainNormal, vUv).rg * 2.0 - 1.0;
    vec3 terrainDirection = normalize(normal + (east * bump.x + north * bump.y) * 0.18);
    vec3 viewDirection = normalize(cameraPosition - vWorld);
    float facing = clamp(dot(normal, viewDirection), 0.0, 1.0);
    float diffuse = smoothstep(-0.24, 0.72, dot(terrainDirection, sun));
    vec3 palette = texture2D(atlas, vUv).rgb;
    vec3 geographic = texture2D(geography, vUv).rgb;
    vec3 terrain = texture2D(relief, vUv).rgb;
    float height = dot(terrain, vec3(0.299, 0.587, 0.114));
    float reliefEdge = height - dot(texture2D(relief, vUv + vec2(0.00085, 0.00125)).rgb, vec3(0.299, 0.587, 0.114));
    float land = smoothstep(0.08, 0.3, geographic.r);
    float highlighted = smoothstep(0.55, 0.9, geographic.r);
    float cloud = pow(texture2D(clouds, vec2(fract(vUv.x + cloudOffset), vUv.y)).a, 2.2);
    float rim = pow(1.0 - facing, 3.3);
    float vignette = mix(0.56, 1.0, smoothstep(0.0, 0.74, facing));
    vec3 ocean = vec3(0.007, 0.032, 0.030) + terrain * vec3(0.16, 0.35, 0.29);
    vec3 naturalLand = mix(vec3(0.025, 0.063, 0.043), terrain * vec3(0.61, 0.74, 0.53), 0.82);
    vec3 cartography = mix(naturalLand, palette * (0.66 + height * 0.72), highlighted * 0.86);
    vec3 color = mix(ocean, cartography, land) * vignette * (0.39 + 0.88 * diffuse);
    color += vec3(0.13, 0.19, 0.11) * land * reliefEdge * diffuse;
    color += vec3(0.025, 0.031, 0.026) * cloud * (0.25 + diffuse * 0.55);
    color += vec3(0.039, 0.115, 0.092) * rim * (0.3 + 0.7 * diffuse);
    float specular = pow(max(dot(normal, normalize(viewDirection + sun)), 0.0), 36.0);
    color += vec3(0.055, 0.089, 0.061) * specular * (1.0 - land);
    color += vec3(0.10, 0.073, 0.030) * pow(diffuse, 4.0) * rim;
    color = mix(color, color * vec3(0.67, 0.79, 0.81) + vec3(0.002, 0.006, 0.006), night * 0.5);
    // A single dark ink line separates visited countries without a bright halo.
    color = mix(color, vec3(0.006, 0.018, 0.015), smoothstep(0.04, 0.9, geographic.b) * 0.88);
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

const atmosphereFragment = `
  varying vec3 vPoint;
  varying vec3 vWorld;
  void main() {
    vec3 normal = normalize(vPoint);
    vec3 viewDirection = normalize(cameraPosition - vWorld);
    float facing = abs(dot(normal, viewDirection));
    float edge = smoothstep(0.0, 0.18, facing) * (1.0 - smoothstep(0.18, 0.42, facing));
    vec3 tint = mix(vec3(0.18, 0.47, 0.39), vec3(0.54, 0.57, 0.34), smoothstep(-0.28, 0.8, normal.y));
    gl_FragColor = vec4(tint, edge * 0.24);
  }
`;

function canvas(width, height) {
  const element = document.createElement('canvas');
  element.width = width;
  element.height = height;
  return element;
}

function vectorAt(lat, lng, radius = 1) {
  const latitude = lat * DEG;
  const longitude = lng * DEG;
  const horizontal = Math.cos(latitude) * radius;
  return new THREE.Vector3(horizontal * Math.cos(longitude), radius * Math.sin(latitude), -horizontal * Math.sin(longitude));
}

function coordinatesAt(point) {
  return { lat: Math.asin(THREE.MathUtils.clamp(point.y, -1, 1)) / DEG, lng: Math.atan2(-point.z, point.x) / DEG };
}

function projectMap(lat, lng) {
  return [(lng + 180) * MAP_WIDTH / 360, (90 - lat) * MAP_HEIGHT / 180];
}

function colorKey(record) {
  if (record?.status === 'visited') return record.who || 'both';
  return record?.status;
}

function mapColors(profile) {
  const valid = (value, fallback) => /^#[0-9a-f]{6}$/i.test(value || '') ? value : fallback;
  const me = valid(profile?.me, COLORS.me[0]);
  const her = valid(profile?.her, COLORS.her[0]);
  const shade = (color, amount) => `#${new THREE.Color(color).lerp(new THREE.Color('#252333'), amount).getHexString()}`;
  return { ...COLORS, me: [me, shade(me, 0.72)], her: [her, shade(her, 0.72)], both: [her, shade(her, 0.42), shade(me, 0.54)] };
}

function matches(record, filter) {
  if (!record) return false;
  if (!filter || filter === 'all') return true;
  if (typeof filter === 'object') {
    return (!filter.status || filter.status === record.status) && (!filter.who || filter.who === record.who);
  }
  return filter === 'me' || filter === 'her' || filter === 'both'
    ? record.status === 'visited' && record.who === filter
    : record.status === filter;
}

function unwrapRing(ring) {
  let previous = ring[0][0];
  const points = ring.map(([lng, lat]) => {
    const longitude = lng + Math.round((previous - lng) / 360) * 360;
    previous = longitude;
    return projectMap(lat, longitude);
  });
  const [startX] = points[0];
  const [endX] = points.at(-1);
  if (Math.abs(startX - endX) > MAP_WIDTH / 2) {
    const poleY = ring[0][1] < 0 ? MAP_HEIGHT : 0;
    points.push([endX, poleY], [startX, poleY]);
  }
  return points;
}

function countryShape(item, index) {
  const id = String(item.id ?? '').padStart(3, '0');
  const name = item.properties?.name;
  const catalog = getCountry(name === 'Kosovo' ? 'XK' : id);
  if (!item.geometry) return null;
  const polygons = item.geometry.type === 'MultiPolygon' ? item.geometry.coordinates : [item.geometry.coordinates];
  const path = new Path2D();
  let left = MAP_WIDTH;
  let top = MAP_HEIGHT;
  let right = 0;
  let bottom = 0;
  for (const polygon of polygons) {
    for (const ring of polygon) {
      const points = unwrapRing(ring);
      let minX = Infinity;
      let maxX = -Infinity;
      for (const [x, y] of points) {
        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
        left = Math.min(left, x);
        top = Math.min(top, y);
        right = Math.max(right, x);
        bottom = Math.max(bottom, y);
      }
      const firstWrap = Math.ceil(-maxX / MAP_WIDTH);
      const lastWrap = Math.floor((MAP_WIDTH - minX) / MAP_WIDTH);
      for (let wrap = firstWrap; wrap <= lastWrap; wrap += 1) {
        const offset = wrap * MAP_WIDTH;
        path.moveTo(points[0][0] + offset, points[0][1]);
        for (const [x, y] of points.slice(1)) path.lineTo(x + offset, y);
        path.closePath();
      }
    }
  }
  const pick = index + 1;
  const lookup = `rgb(${pick & 255} ${pick >> 8 & 255} ${pick >> 16 & 255})`;
  return { catalog, path, pick, lookup, bounds: [left, top, right, bottom] };
}

function drawAtlas(context, shapes, countries, filter, colors = COLORS) {
  context.fillStyle = '#102f2c';
  context.fillRect(0, 0, MAP_WIDTH, MAP_HEIGHT);
  const land = context.createLinearGradient(0, 0, 0, MAP_HEIGHT);
  land.addColorStop(0, '#5c7763');
  land.addColorStop(0.33, '#58725c');
  land.addColorStop(0.72, '#46634e');
  land.addColorStop(1, '#799184');
  context.lineJoin = 'round';
  for (const shape of shapes) {
    const record = countries[shape.catalog?.code];
    const color = matches(record, filter) ? colors[colorKey(record)] : null;
    if (color) {
      const tint = context.createLinearGradient(...shape.bounds);
      tint.addColorStop(0, color[2] || color[0]);
      tint.addColorStop(0.52, color[1]);
      tint.addColorStop(1, color[0]);
      context.fillStyle = tint;
    } else {
      context.fillStyle = land;
    }
    context.fill(shape.path, 'evenodd');
  }
  // Draw outlines after every fill so neighboring countries cannot cover their borders.
  for (const shape of shapes) {
    context.lineWidth = 1.5;
    context.strokeStyle = '#0c2822';
    context.stroke(shape.path);
  }
  context.beginPath();
  for (let latitude = -75; latitude <= 75; latitude += 15) {
    const [, y] = projectMap(latitude, 0);
    context.moveTo(0, y);
    context.lineTo(MAP_WIDTH, y);
  }
  for (let longitude = -165; longitude <= 165; longitude += 15) {
    const [x] = projectMap(0, longitude);
    context.moveTo(x, 0);
    context.lineTo(x, MAP_HEIGHT);
  }
  context.strokeStyle = '#c3ddbc0e';
  context.lineWidth = 1;
  context.stroke();
}

function texturePixel(color, alpha = 255) {
  const texture = new THREE.DataTexture(new Uint8Array([color, color, color, alpha]), 1, 1);
  texture.needsUpdate = true;
  return texture;
}

function drawGeography(context, shapes, countries, filter) {
  context.fillStyle = '#000000';
  context.fillRect(0, 0, MAP_WIDTH, MAP_HEIGHT);
  context.lineJoin = 'round';
  for (const shape of shapes) {
    const record = countries[shape.catalog?.code];
    const highlighted = Boolean(colorKey(record)) && matches(record, filter);
    context.fillStyle = highlighted ? '#ff0000' : '#660000';
    context.fill(shape.path, 'evenodd');
  }
  context.globalCompositeOperation = 'lighter';
  for (const shape of shapes) {
    context.strokeStyle = '#0000ff';
    context.lineWidth = 1.5;
    context.stroke(shape.path);
  }
  context.globalCompositeOperation = 'source-over';
}

function starfield() {
  const positions = [];
  const colors = [];
  const count = 2400;
  let seed = 3921;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let index = 0; index < count; index += 1) {
    const y = random() * 2 - 1;
    const radius = Math.sqrt(1 - y * y);
    const angle = random() * Math.PI * 2;
    positions.push(Math.cos(angle) * radius * 9, y * 9, Math.sin(angle) * radius * 9);
    const brightness = 0.12 + Math.pow(random(), 3) * 0.88;
    colors.push(brightness * 0.74, brightness * 0.85, brightness);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const material = new THREE.PointsMaterial({ size: 0.021, vertexColors: true, transparent: true, opacity: 0.86, depthWrite: false });
  return new THREE.Points(geometry, material);
}

function routeArc(first, next) {
  const start = vectorAt(first.lat, first.lng);
  const end = vectorAt(next.lat, next.lng);
  const angle = start.angleTo(end);
  if (angle < 0.0001) return [];
  const quaternion = new THREE.Quaternion().setFromUnitVectors(start, end);
  const rotation = new THREE.Quaternion();
  const points = [];
  for (let index = 0; index <= 60; index += 1) {
    const t = index / 60;
    rotation.identity().slerp(quaternion, t);
    const altitude = Math.sin(t * Math.PI) * THREE.MathUtils.clamp(angle * 0.28, 0.018, 0.42);
    points.push(start.clone().applyQuaternion(rotation).multiplyScalar(1.014 + altitude));
  }
  return points;
}

function arcMaterial(time, color, offset) {
  return new THREE.ShaderMaterial({
    uniforms: { pathColor: { value: new THREE.Color(color) }, time, offset: { value: offset } },
    vertexShader: surfaceVertex,
    fragmentShader: `
      uniform vec3 pathColor;
      uniform float time;
      uniform float offset;
      varying vec2 vUv;
      void main() {
        float progress = fract(vUv.x - time * 0.24 + offset);
        float trail = smoothstep(0.67, 0.99, progress);
        gl_FragColor = vec4(pathColor * (1.05 + 0.4 * trail), 0.42 + 0.55 * trail);
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
  });
}

function loadTexture(path, callback, onError = () => {}) {
  const initiate = () => new THREE.TextureLoader().load(`${import.meta.env.BASE_URL}globe/${path}`, callback, undefined, onError);
  if ('requestIdleCallback' in window) return window.requestIdleCallback(initiate, { timeout: 1250 });
  return globalThis.setTimeout(initiate, 180);
}

function setupFallback(stage, source) {
  const display = canvas(1, 1);
  const context = display.getContext('2d');
  const disk = canvas(390, 390);
  const diskContext = disk.getContext('2d');
  const image = diskContext.createImageData(disk.width, disk.height);
  const sourceContext = source.getContext('2d');
  let map = sourceContext.getImageData(0, 0, MAP_WIDTH, MAP_HEIGHT).data;
  let lastRender = 0;
  let lastKey = '';
  let resizing = true;
  stage.prepend(display);

  return {
    domElement: display,
    setSize(width, height) {
      display.width = width;
      display.height = height;
      resizing = true;
    },
    refresh() {
      map = sourceContext.getImageData(0, 0, MAP_WIDTH, MAP_HEIGHT).data;
      resizing = true;
    },
    render(camera, night, paths, timestamp) {
      const key = camera.position.toArray().map((value) => value.toFixed(3)).join(',') + night;
      if (!resizing && (key === lastKey || timestamp - lastRender < 58)) return;
      lastRender = timestamp;
      lastKey = key;
      resizing = false;
      const [cx, cy, cz] = camera.position.clone().normalize().toArray();
      const [rx, ry, rz] = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion).toArray();
      const [ux, uy, uz] = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion).toArray();
      const distance = camera.position.length();
      const perspective = Math.sqrt(distance * distance - 1);
      const diameter = display.height / (Math.tan(camera.fov * DEG / 2) * perspective);
      const data = image.data;
      for (let y = 0; y < disk.height; y += 1) {
        const v = 1 - (y + 0.5) / disk.height * 2;
        for (let x = 0; x < disk.width; x += 1) {
          const u = (x + 0.5) / disk.width * 2 - 1;
          const r2 = u * u + v * v;
          const to = (y * disk.width + x) * 4;
          if (r2 >= 1) {
            data[to + 3] = 0;
            continue;
          }
          const m = (distance - Math.sqrt(1 - r2)) / (1 + r2 / (perspective * perspective));
          const front = distance - m;
          const right = m * u / perspective;
          const up = m * v / perspective;
          const dx = cx * front + rx * right + ux * up;
          const dy = cy * front + ry * right + uy * up;
          const dz = cz * front + rz * right + uz * up;
          const sx = Math.floor((Math.atan2(-dz, dx) / (Math.PI * 2) + 0.5) * MAP_WIDTH) % MAP_WIDTH;
          const sy = Math.min(MAP_HEIGHT - 1, Math.floor((0.5 - Math.asin(Math.max(-1, Math.min(1, dy))) / Math.PI) * MAP_HEIGHT));
          const from = (sy * MAP_WIDTH + sx) * 4;
          const light = (0.95 + 0.28 * Math.max(0, -0.5 * u + 0.45 * v)) * (1 - 0.13 * r2) * (night ? 0.67 : 1);
          const rim = r2 ** 6;
          data[to] = map[from] * light + rim * 4;
          data[to + 1] = map[from + 1] * light + rim * 28;
          data[to + 2] = map[from + 2] * light + rim * 34;
          data[to + 3] = Math.min(1, (1 - r2) * 145) * 255;
        }
      }
      diskContext.putImageData(image, 0, 0);
      context.clearRect(0, 0, display.width, display.height);
      context.shadowColor = '#74b59980';
      context.shadowBlur = 14;
      context.drawImage(disk, (display.width - diameter) / 2, (display.height - diameter) / 2, diameter, diameter);
      context.shadowBlur = 0;
      context.strokeStyle = '#ffc096';
      context.lineWidth = 1.5;
      for (const path of paths) {
        let drawing = false;
        context.beginPath();
        for (const point of path) {
          const blocked = point.dot(camera.position) < 0.9;
          if (blocked) {
            drawing = false;
            continue;
          }
          const projected = point.clone().project(camera);
          const x = (projected.x + 1) * display.width / 2;
          const y = (1 - projected.y) * display.height / 2;
          if (drawing) context.lineTo(x, y);
          else context.moveTo(x, y);
          drawing = true;
        }
        context.stroke();
      }
    },
  };
}

export function createGlobe(host, { onCountry, onPoint }: { onCountry?: (country) => void; onPoint?: (point) => void } = {}) {
  const stage = document.createElement('div');
  stage.className = 'atlas-globe-stage is-loading';
  stage.setAttribute('aria-busy', 'true');
  const styles = document.createElement('style');
  styles.textContent = style;
  const markers = document.createElement('div');
  markers.className = 'atlas-globe-markers';
  const hoverLabel = document.createElement('div');
  hoverLabel.className = 'atlas-globe-hover';
  hoverLabel.hidden = true;
  const loading = document.createElement('div');
  loading.className = 'atlas-globe-loading';
  loading.setAttribute('role', 'status');
  loading.textContent = 'Разворачиваем атлас…';
  stage.append(styles, markers, hoverLabel, loading);
  if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
  host.append(stage);

  const map = canvas(MAP_WIDTH, MAP_HEIGHT);
  const mapContext = map.getContext('2d', { willReadFrequently: true });
  const picker = canvas(MAP_WIDTH, MAP_HEIGHT);
  const pickContext = picker.getContext('2d', { willReadFrequently: true });
  const palette = new THREE.CanvasTexture(map);
  palette.colorSpace = THREE.SRGBColorSpace;
  palette.anisotropy = 4;
  const geographyMap = canvas(MAP_WIDTH, MAP_HEIGHT);
  const geographyContext = geographyMap.getContext('2d');
  const geography = new THREE.CanvasTexture(geographyMap);
  geography.anisotropy = 4;
  const surface = {
    atlas: { value: palette },
    geography: { value: geography },
    relief: { value: texturePixel(90) },
    terrainNormal: { value: texturePixel(128) },
    clouds: { value: texturePixel(0, 0) },
    sun: { value: new THREE.Vector3() },
    cloudOffset: { value: 0 },
    night: { value: 0 },
  };
  drawAtlas(mapContext, [], {}, 'all');

  const scene = new THREE.Scene();
  const stars = starfield();
  scene.add(stars);
  const camera = new THREE.PerspectiveCamera(34, 1, 0.01, 30);
  camera.position.copy(vectorAt(HOME.lat, HOME.lng, HOME.distance));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const paths = new THREE.Group();
  const time = { value: 0 };
  const sphereGeometry = new THREE.SphereGeometry(1, 96, 64);
  const body = new THREE.Mesh(sphereGeometry, new THREE.ShaderMaterial({
    uniforms: surface,
    vertexShader: surfaceVertex,
    fragmentShader: surfaceFragment,
  }));
  const atmosphere = new THREE.Mesh(sphereGeometry, new THREE.ShaderMaterial({
    vertexShader: surfaceVertex,
    fragmentShader: atmosphereFragment,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  }));
  atmosphere.scale.setScalar(1.045);
  scene.add(body, atmosphere, paths);

  let renderer;
  let fallback;
  const displayCanvas = canvas(1, 1);
  const contextOptions = { alpha: true, antialias: true, powerPreference: 'high-performance' as const };
  const context = displayCanvas.getContext('webgl2', contextOptions) as WebGL2RenderingContext;
  if (context) {
    try {
      renderer = new THREE.WebGLRenderer({ canvas: displayCanvas, context, ...contextOptions });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      palette.anisotropy = anisotropy;
      geography.anisotropy = anisotropy;
      stage.prepend(renderer.domElement);
    } catch (error) {
      console.warn('WebGL renderer unavailable', error);
    }
  }
  if (!renderer) fallback = setupFallback(stage, map);
  const display = (renderer || fallback).domElement;
  display.setAttribute('aria-label', 'Интерактивный глобус. Поворачивайте стрелками, меняйте масштаб клавишами плюс и минус или сочетанием Ctrl и колеса мыши.');
  display.tabIndex = 0;
  display.addEventListener('wheel', (event) => {
    if (!event.ctrlKey && !event.metaKey && document.activeElement !== display) event.stopImmediatePropagation();
  }, { capture: true, passive: true });
  const controls = new OrbitControls(camera, display);
  controls.enableDamping = !reduced.matches;
  controls.dampingFactor = 0.1;
  controls.enablePan = false;
  controls.rotateSpeed = 0.46;
  controls.zoomSpeed = 0.82;
  controls.minDistance = 2.65;
  controls.maxDistance = 8.4;
  controls.minPolarAngle = 0.09;
  controls.maxPolarAngle = Math.PI - 0.09;
  controls.autoRotateSpeed = 0.12;
  controls.update();

  let disposed = false;
  let frame;
  let visible = true;
  let lastAction = performance.now();
  let isDragging = false;
  let pointerDown;
  let latest: { countries?: Record<string, CountryRecord>; route?: any[]; points?: any[]; filter?: string; colors?: { me?: string; her?: string } } = {};
  let shapeList = [];
  let byColor = new Map();
  let mapSignature = '';
  let routePaths = [];
  let markerList = [];
  let flight;
  let mood = 'day';
  let colors = COLORS;
  let geographySettled = false;
  let surfaceSettled = !renderer;
  let loadingFailed = false;
  let loadingExpired = false;
  const loadingDeadline = window.setTimeout(() => {
    loadingExpired = true;
    updateLoading();
  }, 8000);

  function updateLoading() {
    if (disposed) return;
    const settled = geographySettled && surfaceSettled;
    if (!settled && !loadingExpired) return;
    clearTimeout(loadingDeadline);
    stage.classList.remove('is-loading');
    stage.setAttribute('aria-busy', 'false');
    const partial = loadingFailed || !settled;
    loading.hidden = !partial;
    loading.classList.toggle('is-partial', partial);
    if (partial) loading.textContent = 'Часть карты не загрузилась. Попробуйте обновить страницу.';
  }

  function redrawMap() {
    const { countries = {}, filter = 'all' } = latest;
    drawAtlas(mapContext, shapeList, countries, filter, colors);
    drawGeography(geographyContext, shapeList, countries, filter);
    palette.needsUpdate = true;
    geography.needsUpdate = true;
    fallback?.refresh();
  }

  const atlasRequest = new AbortController();
  fetch(`${import.meta.env.BASE_URL}globe/countries-50m.json`, { signal: atlasRequest.signal }).then((response) => {
    if (!response.ok) throw new Error('Country geometry unavailable');
    return response.json();
  }).then((topology) => {
    if (disposed) return;
    shapeList = feature(topology, topology.objects.countries as import("topojson-specification").GeometryCollection).features.map(countryShape).filter(Boolean);
    byColor = new Map(shapeList.map((shape) => [shape.pick, shape]));
    for (const shape of shapeList) {
      pickContext.fillStyle = shape.lookup;
      pickContext.fill(shape.path, 'evenodd');
    }
    redrawMap();
    geographySettled = true;
    updateLoading();
  }).catch((error) => {
    if (error.name !== 'AbortError') console.warn(error);
    geographySettled = true;
    loadingFailed = true;
    updateLoading();
  });

  if (renderer) {
    const earthTexture = renderer.capabilities.maxTextureSize >= 8192 && !window.matchMedia('(max-width: 700px)').matches
      ? 'earth-8k.webp' : 'earth-4k.webp';
    loadTexture(earthTexture, (texture) => {
      if (disposed) return texture.dispose();
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      surface.relief.value.dispose();
      surface.relief.value = texture;
      surfaceSettled = true;
      updateLoading();
    }, () => {
      surfaceSettled = true;
      loadingFailed = true;
      updateLoading();
    });
    loadTexture('normal.jpg', (texture) => {
      if (disposed) return texture.dispose();
      surface.terrainNormal.value.dispose();
      surface.terrainNormal.value = texture;
    });
    loadTexture('clouds.png', (texture) => {
      if (disposed) return texture.dispose();
      surface.clouds.value.dispose();
      surface.clouds.value = texture;
    });
  }

  function addMarker(point, number?: number) {
    if (!Number.isFinite(point.lat) || !Number.isFinite(point.lng)) return;
    const button = document.createElement('button');
    button.className = 'atlas-globe-point';
    button.type = 'button';
    button.hidden = true;
    const name = point.name || point.city || point.title || 'Точка маршрута';
    button.setAttribute('aria-label', number ? `День ${point.day || number}, ${name}` : name);
    button.style.setProperty('--marker', colors[colorKey(point)]?.[0] || '#ff9c72');
    let leader;
    if (number) {
      button.dataset.number = '';
      button.append(String(point.day || number));
      leader = document.createElement('i');
      leader.className = 'atlas-globe-pin-leader';
      leader.hidden = true;
      leader.setAttribute('aria-hidden', 'true');
      markers.append(leader);
    }
    if (point.status === 'wish') button.dataset.wish = '';
    if (point.visited) button.dataset.visited = '';
    const span = document.createElement('span');
    span.textContent = name;
    span.hidden = true;
    if (point.photo || point.image) {
      const image = document.createElement('img');
      image.src = point.photo || point.image;
      image.alt = '';
      image.loading = 'lazy';
      span.prepend(image);
    }
    button.append(span);
    button.addEventListener('click', () => {
      lastAction = performance.now();
      if (point.countryMarker) onCountry?.(point.countryMarker);
      else onPoint?.(point);
    });
    markers.append(button);
    markerList.push({ button, leader, span, point, position: vectorAt(point.lat, point.lng, 1.007) });
  }

  function clearPaths() {
    for (const mesh of [...paths.children]) {
      paths.remove(mesh);
      (mesh as THREE.Line).geometry.dispose();
      ((mesh as THREE.Line).material as THREE.Material).dispose();
    }
  }

  function setData(data: typeof latest = {}) {
    latest = data;
    const { countries = {}, route = [], points = [], filter = 'all', colors: profileColors } = data;
    colors = mapColors(profileColors);
    const signature = JSON.stringify([Object.entries(countries).map(([code, { status, who }]) => [code, status, who]), filter, profileColors]);
    if (signature !== mapSignature) {
      mapSignature = signature;
      redrawMap();
    }
    clearPaths();
    markers.replaceChildren();
    markerList = [];
    routePaths = [];
    const stops = route.filter((point) => Number.isFinite(point?.lat) && Number.isFinite(point?.lng));
    const seen = new Set();
    const key = (point) => `${point.lat.toFixed(3)}:${point.lng.toFixed(3)}`;
    stops.forEach((point, index) => {
      if (!seen.has(key(point))) addMarker(point, index + 1);
      seen.add(key(point));
      if (!index) return;
      const arc = routeArc(stops[index - 1], point);
      if (!arc.length) return;
      routePaths.push(arc);
      if (!renderer) return;
      const curve = new THREE.CatmullRomCurve3(arc);
      const geometry = new THREE.TubeGeometry(curve, 52, 0.0044, 4, false);
      paths.add(new THREE.Mesh(geometry, arcMaterial(time, point.visited ? '#89e6c7' : '#ffad81', index * 0.21)));
    });
    for (const point of points) {
      if (!Number.isFinite(point?.lat) || !Number.isFinite(point?.lng)) continue;
      if (seen.has(key(point))) continue;
      if (point.status && !matches(point, filter)) continue;
      addMarker(point);
      seen.add(key(point));
    }
    for (const [code, record] of Object.entries(countries)) {
      if (record.status !== 'wish' || !matches(record, filter)) continue;
      const country = getCountry(code);
      if (!country || !Number.isFinite(country.lat) || !Number.isFinite(country.lng) || seen.has(key(country))) continue;
      addMarker({ ...country, status: 'wish', countryMarker: country });
    }
    fallback?.refresh();
  }

  function focus(lat, lng, distance = Math.min(camera.position.length(), 3.6)) {
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
    lastAction = performance.now();
    controls.autoRotate = false;
    const to = vectorAt(THREE.MathUtils.clamp(lat, -84, 84), lng, distance);
    if (reduced.matches) {
      camera.position.copy(to);
      controls.update();
      camera.updateMatrixWorld();
      return;
    }
    const from = camera.position.clone().normalize();
    flight = { from, rotation: new THREE.Quaternion().setFromUnitVectors(from, to.clone().normalize()), start: lastAction, distance, startDistance: camera.position.length() };
  }

  function reset() {
    focus(HOME.lat, HOME.lng, HOME.distance);
  }

  function zoom(delta) {
    lastAction = performance.now();
    flight = undefined;
    const distance = THREE.MathUtils.clamp(camera.position.length() * (delta < 0 ? 1.18 : 0.85), controls.minDistance, controls.maxDistance);
    camera.position.setLength(distance);
    controls.update();
  }

  function setMood(next) {
    mood = next === 'night' ? 'night' : 'day';
  }

  function countryAt(event) {
    if (!shapeList.length) return null;
    const bounds = display.getBoundingClientRect();
    const pointer = new THREE.Vector2((event.clientX - bounds.left) / bounds.width * 2 - 1, -(event.clientY - bounds.top) / bounds.height * 2 + 1);
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(pointer, camera);
    const intersection = raycaster.ray.intersectSphere(SPHERE, new THREE.Vector3());
    if (!intersection) return null;
    const coordinates = coordinatesAt(intersection);
    const [x, y] = projectMap(coordinates.lat, coordinates.lng);
    const ix = THREE.MathUtils.clamp(Math.floor(x), 0, MAP_WIDTH - 1);
    const iy = THREE.MathUtils.clamp(Math.floor(y), 0, MAP_HEIGHT - 1);
    const rgba = pickContext.getImageData(ix, iy, 1, 1).data;
    if (rgba[3] < 232) return null;
    const shape = byColor.get(rgba[0] | rgba[1] << 8 | rgba[2] << 16);
    if (!shape?.catalog) return null;
    return { ...shape.catalog, ...coordinates };
  }

  function startPointer(event) {
    if (!event.isPrimary || event.button !== 0) return;
    pointerDown = { x: event.clientX, y: event.clientY, id: event.pointerId };
    hoverLabel.hidden = true;
  }

  function endPointer(event) {
    const start = pointerDown;
    pointerDown = undefined;
    if (!start || start.id !== event.pointerId || Math.hypot(start.x - event.clientX, start.y - event.clientY) > 5) return;
    const country = countryAt(event);
    if (country) onCountry?.(country);
  }

  function movePointer(event) {
    if (event.pointerType === 'touch' || event.buttons > 0) return;
    lastAction = performance.now();
    const country = countryAt(event);
    hoverLabel.hidden = !country;
    display.style.cursor = country ? 'pointer' : 'grab';
    if (!country) return;
    hoverLabel.textContent = country.name;
    const x = Math.min(event.offsetX + 12, display.clientWidth - hoverLabel.offsetWidth - 8);
    const y = Math.min(event.offsetY + 12, display.clientHeight - hoverLabel.offsetHeight - 8);
    hoverLabel.style.transform = `translate(${x}px,${y}px)`;
  }

  function keydown(event) {
    const directions = { ArrowLeft: [0, -9], ArrowRight: [0, 9], ArrowUp: [8, 0], ArrowDown: [-8, 0] };
    if (directions[event.key]) {
      const { lat, lng } = coordinatesAt(camera.position.clone().normalize());
      const [dLat, dLng] = directions[event.key];
      focus(lat + dLat, lng + dLng, camera.position.length());
    } else if (event.key === '+' || event.key === '=') zoom(1);
    else if (event.key === '-') zoom(-1);
    else if (event.key === 'Home') reset();
    else return;
    event.preventDefault();
  }

  display.addEventListener('pointerdown', startPointer);
  display.addEventListener('pointerup', endPointer);
  display.addEventListener('pointermove', movePointer);
  display.addEventListener('pointerleave', () => { hoverLabel.hidden = true; });
  display.addEventListener('pointercancel', () => { pointerDown = undefined; });
  display.addEventListener('keydown', keydown);
  controls.addEventListener('start', () => {
    lastAction = performance.now();
    controls.autoRotate = false;
    flight = undefined;
    isDragging = true;
  });
  controls.addEventListener('end', () => {
    lastAction = performance.now();
    isDragging = false;
  });

  let width = 1;
  let height = 1;
  const resize = new ResizeObserver(() => {
    width = Math.max(1, stage.clientWidth);
    height = Math.max(1, stage.clientHeight);
    camera.aspect = width / height;
    const handsetPadding = THREE.MathUtils.lerp(1.11, 1, THREE.MathUtils.clamp((width - 330) / 230, 0, 1));
    camera.fov = 2 * Math.atan(Math.tan(17 * DEG) * handsetPadding / Math.min(1, camera.aspect)) / DEG;
    camera.updateProjectionMatrix();
    (renderer || fallback).setSize(width, height, false);
  });
  resize.observe(stage);
  const visibility = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
  visibility.observe(stage);

  const projected = new THREE.Vector3();
  const flyRotation = new THREE.Quaternion();
  const sunRight = new THREE.Vector3();
  function spaceNumberedPin(anchorX, anchorY, placedPins) {
    const spacing = 20;
    let x = anchorX;
    let y = anchorY;
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const neighbor = placedPins.find(([px, py]) => Math.hypot(x - px, y - py) < spacing - 0.1);
      if (!neighbor) break;
      const [px, py] = neighbor;
      const angle = x === px && y === py ? 0 : Math.atan2(y - py, x - px);
      x = THREE.MathUtils.clamp(px + Math.cos(angle) * spacing, 11, width - 11);
      y = THREE.MathUtils.clamp(py + Math.sin(angle) * spacing, 11, height - 11);
    }
    placedPins.push([x, y]);
    return [x, y];
  }
  let previousFrame;
  function draw(timestamp) {
    frame = requestAnimationFrame(draw);
    const elapsed = Math.min(0.05, (timestamp - (previousFrame ?? timestamp)) / 1000);
    previousFrame = timestamp;
    if (!visible || document.hidden) return;
    const quiet = reduced.matches;
    controls.enableDamping = !quiet;
    controls.autoRotate = Boolean(renderer) && !quiet && !flight && !isDragging && timestamp - lastAction > IDLE_ROTATION_DELAY;
    if (controls.autoRotate) hoverLabel.hidden = true;
    if (flight) {
      const progress = quiet ? 1 : THREE.MathUtils.clamp((timestamp - flight.start) / 720, 0, 1);
      const eased = progress * progress * (3 - 2 * progress);
      flyRotation.identity().slerp(flight.rotation, eased);
      camera.position.copy(flight.from).applyQuaternion(flyRotation).multiplyScalar(THREE.MathUtils.lerp(flight.startDistance, flight.distance, eased));
      if (progress >= 1) flight = undefined;
    }
    controls.update(elapsed);
    camera.updateMatrixWorld();
    time.value = quiet ? 0.1 : timestamp / 1000;
    surface.cloudOffset.value = quiet ? 0 : timestamp / 900000;
    surface.night.value = quiet ? Number(mood === 'night') : THREE.MathUtils.lerp(surface.night.value, Number(mood === 'night'), 0.055);
    surface.sun.value.copy(camera.position).normalize().multiplyScalar(0.34);
    sunRight.set(-0.63, 0.58, 0).applyQuaternion(camera.quaternion);
    surface.sun.value.add(sunRight).normalize();
    if (renderer) renderer.render(scene, camera);
    else fallback.render(camera, mood === 'night', routePaths, timestamp);

    const placedLabels = [];
    const placedPins = [];
    for (const { position, button, leader, span, point } of markerList) {
      projected.copy(position).project(camera);
      const anchorX = (projected.x + 1) * width / 2;
      const anchorY = (1 - projected.y) * height / 2;
      const hidden = position.dot(camera.position) < 1.08 || Math.abs(projected.x) > 0.98 || Math.abs(projected.y) > 0.98;
      button.hidden = hidden;
      if (leader) leader.hidden = true;
      if (hidden) continue;
      const [x, y] = leader ? spaceNumberedPin(anchorX, anchorY, placedPins) : [anchorX, anchorY];
      if (leader) {
        const dx = x - anchorX;
        const dy = y - anchorY;
        const length = Math.hypot(dx, dy);
        if (length > 3) {
          leader.hidden = false;
          leader.style.left = `${anchorX}px`;
          leader.style.top = `${anchorY}px`;
          leader.style.width = `${length}px`;
          leader.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
        }
      }
      button.style.left = `${x}px`;
      button.style.top = `${y}px`;
      const label = !point.countryMarker && (point.label || point.active || placedLabels.length < 3) && x < width - 76
        && !placedLabels.some(([otherX, otherY]) => Math.abs(otherX - x) < 75 && Math.abs(otherY - y) < 22);
      span.hidden = !label;
      if (label) placedLabels.push([x, y]);
    }
  }
  frame = requestAnimationFrame(draw);

  function destroy() {
    disposed = true;
    clearTimeout(loadingDeadline);
    atlasRequest.abort();
    cancelAnimationFrame(frame);
    resize.disconnect();
    visibility.disconnect();
    controls.dispose();
    clearPaths();
    sphereGeometry.dispose();
    body.material.dispose();
    atmosphere.material.dispose();
    palette.dispose();
    geography.dispose();
    stars.geometry.dispose();
    stars.material.dispose();
    surface.relief.value.dispose();
    surface.terrainNormal.value.dispose();
    surface.clouds.value.dispose();
    renderer?.dispose();
    stage.remove();
  }

  return { setData, focus, reset, zoom, setMood, destroy };
}
