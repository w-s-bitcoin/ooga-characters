(() => {
  "use strict";
  const BL = window.BL;
  const { geometry, pushVert, face, tube, lathe, merge } = BL.models;
  const { hexToRgb } = BL.math;
  const beveledStone = (outline, center, bodyDepth, edgeDepth, color, chipColor) => {
    const geo = geometry(), innerFront = [], innerBack = [], outerFront = [], outerBack = [];
    const bodyHalf = bodyDepth / 2, edgeHalf = edgeDepth / 2;
    for (let i = 0; i < outline.length; i++) {
      const point = outline[i], inset = 0.68 + (i % 3) * 0.025;
      const x = center[0] + (point[0] - center[0]) * inset;
      const y = center[1] + (point[1] - center[1]) * inset;
      const shoulder = bodyHalf * (0.84 + (i % 4) * 0.04);
      innerFront.push(pushVert(geo, x, y, shoulder));
      innerBack.push(pushVert(geo, x, y, -shoulder));
      outerFront.push(pushVert(geo, point[0], point[1], edgeHalf));
      outerBack.push(pushVert(geo, point[0], point[1], -edgeHalf));
    }
    const front = pushVert(geo, center[0], center[1], bodyHalf);
    const back = pushVert(geo, center[0], center[1], -bodyHalf);
    const stone = hexToRgb(color), chip = hexToRgb(chipColor);
    for (let i = 0; i < outline.length; i++) {
      const next = (i + 1) % outline.length;
      face(geo, [front, innerFront[i], innerFront[next]], stone);
      face(geo, [back, innerBack[next], innerBack[i]], stone);
      face(geo, [innerFront[i], outerFront[i], outerFront[next]], i % 3 ? chip : stone);
      face(geo, [innerFront[i], outerFront[next], innerFront[next]], i % 3 ? stone : chip);
      face(geo, [innerBack[i], outerBack[next], outerBack[i]], i % 3 ? chip : stone);
      face(geo, [innerBack[i], innerBack[next], outerBack[next]], i % 3 ? stone : chip);
      face(geo, [outerFront[i], outerBack[i], outerBack[next], outerFront[next]], i % 3 ? chip : stone);
    }
    return geo;
  };
  const stoneAxeGeometry = (h, slim = false) => {
    const u = h / 16, pieces = [], thin = slim ? 0.75 : 1, head = slim ? 0.9 : 1, seat = 12.7;
    const wood = "#4a2b16", woodShade = "#2f1a0d", woodLight = "#68401f";
    const stone = "#68635a";
    const stoneChip = "#918a7c";
    const profile = (points) => points.map(([x, y]) => [x * 0.84 * head * u, (seat + (y - seat) * head) * u]);
    pieces.push(
      tube({
        rings: 12, segments: 8,
        path: (t) => ({ x: Math.sin(t * Math.PI) * (slim ? 0.15 : 0.7) * u, y: (-3 + t * 16.6) * u, z: Math.sin(t * Math.PI * 2) * 0.08 * u }),
        radius: (t) => (1.08 + 0.16 * Math.cos(t * Math.PI * 2) + 0.16 * t) * thin * u,
        colorFn: (t) => t < 0.22 ? woodShade : t > 0.72 ? wood : woodLight
      }),
      lathe({ profile: [[0, -3 * u], [1.45 * thin * u, -2.85 * u], [1.3 * thin * u, -2.3 * u], [1.15 * thin * u, -2.05 * u]], segments: 8, color: woodShade })
    );
    pieces.push(
      beveledStone(profile([[0, 14.1], [-2.3, 14.75], [-4.8, 14.95], [-6.7, 14.3], [-7.65, 13.05], [-7.85, 11.65], [-7.25, 10.4], [-6.1, 9.55], [-4.4, 9.3], [-2.75, 9.85], [-0.95, 10.75], [0.6, 11.35], [2.25, 11.55], [3.75, 11.25], [4.9, 11.7], [6.4, 12.5], [7.25, 13.25], [6, 14], [4.25, 14.5], [2.35, 14.65]]),
        [0, seat * u], 2.3 * head * u, 0.12 * u, stone, stoneChip)
    );
    pieces.push(
      beveledStone(profile([[-1.25, 13.7], [1.2, 14.05], [0.45, 15.95], [-0.3, 17], [-0.9, 15.15]]),
        [0, (seat + 2.2 * head) * u], 2.15 * head * u, 0.1 * u, stone, stoneChip)
    );
    const axe = merge(...pieces);
    axe.stoneAxe = true;
    axe.weaponLength = 20 * u;
    return axe;
  };
  const { createNode, addChild } = BL.scene;
  const DOG = ["#242222", "#332d2c", "#141314", "#a85b31", "#753919", "#0e0e10", "#d9883d"].map(hexToRgb);
  const DU = 0.032;
  const coat = (x, y, z) => (Math.abs(x * 13 + y * 37 + z * 19) % 11 < 3 ? 1 : 0);
  const rottweiler = (k) => {
    const { makeVox, voxelGeometry } = BL.models;
    const mesh = (v, origin) => voxelGeometry(v, { unit: DU, palette: DOG, origin });
    const body = makeVox();
    body.fill(-6, 5, 11, 23, -14, 10, (x, y, z) => {
      const side = x === -6 || x === 5, top = y === 23;
      if (side && (y < 13 || y > 21 || z < -12 || z > 8)) return null;
      if (z === -14 && top) return null;
      if (z > 7 && y < 17 && x >= -3 && x <= 2) return y > 13 ? 3 : 4;
      return top ? 1 : coat(x, y, z);
    });
    body.fill(-5, 4, 21, 28, 10, 17, (x, y, z) => {
      if ((x === -5 || x === 4) && (y === 28 || z === 17 || (z <= 11 && y <= 24))) return null;
      if (y === 21 && z <= 11) return null;
      return coat(x, y, z);
    });
    body.fill(-3, 2, 20, 25, 17, 21, (x, y, z) => {
      if (z === 21 && (y === 25 || x === -3 || x === 2)) return null;
      return y <= 22 ? 3 : 2;
    });
    body.fill(-2, 1, 23, 24, 21, 21, 5);
    body.fill(-2, 1, 20, 20, 21, 21, 4);
    for (const side of [-1, 1]) {
      const edge = side < 0 ? -5 : 4, eye = side < 0 ? -3 : 2;
      body.fill(edge - 1, edge + 1, 24, 28, 11, 13, (x, y, z) => y === 28 && z === 13 ? null : 2);
      body.fill(edge, edge + 1, 22, 24, 12, 14, 2);
      body.set(eye, 27, 17, 3);
      body.set(eye, 26, 17, 6);
      body.set(eye, 25, 17, 5);
      body.set(eye, 22, 17, 3);
    }
    // As on DSB's rescue dogs, use a forward-sloping cross-section rather than a boxy collar band.
    // Continuous, faceted rings connect the broad chest to the jaw and keep a clean side silhouette.
    const M = BL.models, neck = M.geometry(), tau = 2 * Math.PI;
    const cx = -0.5 * DU, cy = 0.700, cz = 0.360, ay = 0.66, az = Math.sqrt(1 - ay * ay);
    // axial position, half width, depth toward the throat, depth toward the back of the neck
    const rings = [[-0.21, 0.176, 0.159, 0.173], [-0.115, 0.180, 0.157, 0.180], [-0.054, 0.154, 0.148, 0.171],
      [0, 0.143, 0.137, 0.154], [0.052, 0.145, 0.138, 0.146], [0.110, 0.150, 0.141, 0.142], [0.165, 0.117, 0.101, 0.103]];
    const power = 0.80, curve = (x) => Math.sign(x) * Math.pow(Math.abs(x), power);
    const ringPoint = ([t, w, throat, back], a, extra = 0) => {
      const sin = Math.sin(a), v = curve(sin) * ((sin >= 0 ? throat : back) + extra);
      return [cx + curve(Math.cos(a)) * (w + extra), cy + ay * t - az * v, cz + az * t + ay * v];
    };
    const segments = 20;
    const ids = rings.map((r) => Array.from({ length: segments }, (_, i) => M.pushVert(neck, ...ringPoint(r, i * tau / segments))));
    for (let k = 1; k < ids.length; k++) for (let i = 0; i < segments; i++) {
      const j = (i + 1) % segments, throat = Math.sin((i + 0.5) * tau / segments);
      const ink = k <= 3 && throat > 0.86 ? DOG[k === 1 ? 3 : 4] : DOG[throat > 0.65 || throat < -0.7 ? 1 : 0];
      M.face(neck, [ids[k - 1][i], ids[k][i], ids[k][j], ids[k - 1][j]], ink);
    }
    M.face(neck, ids[0], DOG[0]);
    M.face(neck, ids[ids.length - 1].slice().reverse(), DOG[0]);
    const insideFur = (x, y, z) => {
      // Let the metal sit slightly into the coat, but keep most of each link visible.
      const side = x - cx, v0 = -(y - cy) * az + (z - cz) * ay;
      const fur = 0.010 / (Math.hypot(side, v0) || 1);
      x += side * fur; y -= az * v0 * fur; z += ay * v0 * fur;
      if (body.get(Math.floor(x / DU), Math.floor(y / DU), Math.floor(z / DU)) !== undefined) return true;
      const t = (y - cy) * ay + (z - cz) * az, v = -(y - cy) * az + (z - cz) * ay;
      if (t < rings[0][0] || t > rings[rings.length - 1][0]) return false;
      const j = rings.findIndex((r) => r[0] >= t);
      if (j === 0) return false;
      const a = rings[j - 1], b = rings[j], f = (t - a[0]) / (b[0] - a[0]);
      const w = a[1] + (b[1] - a[1]) * f, h = v > 0 ? 2 : 3, d = a[h] + (b[h] - a[h]) * f;
      return Math.pow(Math.abs((x - cx) / (w + 0.003)), 2 / power) + Math.pow(Math.abs(v / (d + 0.003)), 2 / power) < 1;
    };
    const gold = ["#60400f", "#a87123", "#dcaa42", "#ffe6a3"].map(hexToRgb);
    const sub = (a, b) => a.map((v, j) => v - b[j]);
    const dot = (a, b) => a.reduce((n, v, j) => n + v * b[j], 0);
    const unit = (a) => a.map((v) => v / Math.hypot(...a));
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    // Place links by distance along the collar, not by angle, so the curved sections do not leave gaps.
    const contour = (a) => ringPoint(rings[3], a, 0.002);
    const divisions = 240, arcs = [0];
    for (let j = 1; j <= divisions; j++) arcs.push(arcs[j - 1] + Math.hypot(...sub(contour(j * tau / divisions), contour((j - 1) * tau / divisions))));
    const count = 24, sides = 16, tube = 6, minor = 0.023, thickness = 0.0048;
    const specs = Array.from({ length: count }, (_, i) => {
      const length = arcs[divisions] * (i + 0.25) / count;
      const j = arcs.findIndex((v) => v >= length);
      const a = (j - 1 + (length - arcs[j - 1]) / (arcs[j] - arcs[j - 1])) * tau / divisions;
      const p = contour(a), t = unit(sub(contour(a + 0.02), contour(a - 0.02)));
      const push = unit(sub(ringPoint(rings[3], a, 0.003), p));
      const radial = unit(push.map((v, k) => v - dot(push, t) * t[k]));
      const q = i % 2 ? cross(t, radial) : radial;
      return { p, origin: p, t, q, n: cross(t, q), push, major: 0.033, lift: 0 };
    });
    const line = ({ p, t, q, major }, a) => p.map((v, k) => v + t[k] * major * Math.cos(a) + q[k] * minor * Math.sin(a));
    const buildLink = (spec) => {
      const g = M.geometry();
      for (let i = 0; i < sides; i++) {
        const a = i * tau / sides, base = line(spec, a);
        for (let j = 0; j < tube; j++) {
          const b = j * tau / tube, r = thickness * Math.cos(b), lift = thickness * Math.sin(b);
          M.pushVert(g, ...base.map((v, k) => v + (spec.t[k] * Math.cos(a) + spec.q[k] * Math.sin(a)) * r + spec.n[k] * lift));
        }
      }
      for (let i = 0; i < sides; i++) for (let j = 0; j < tube; j++) {
        const a = (i + 0.5) * tau / sides, b = (j + 0.5) * tau / tube;
        const normal = spec.t.map((v, k) => (v * Math.cos(a) + spec.q[k] * Math.sin(a)) * Math.cos(b) + spec.n[k] * Math.sin(b));
        const glint = dot(normal, [0.32, 0.88, 0.34]), k = (i + 1) % sides, l = (j + 1) % tube;
        M.face(g, [i * tube + j, k * tube + j, k * tube + l, i * tube + l], gold[glint > 0.68 ? 3 : glint > 0.13 ? 2 : glint > -0.49 ? 1 : 0]);
      }
      return g;
    };
    const clearLink = (g) => {
      const v = g.verts;
      for (let j = 0; j < v.length; j += 3) if (insideFur(v[j], v[j + 1], v[j + 2])) return false;
      for (const f of g.faces) for (let j = 0; j < f.i.length; j++) {
        const a = f.i[j] * 3, b = f.i[(j + 1) % f.i.length] * 3;
        if (insideFur((v[a] + v[b]) / 2, (v[a + 1] + v[b + 1]) / 2, (v[a + 2] + v[b + 2]) / 2)) return false;
      }
      return true;
    };
    const fitLink = (spec) => {
      let g = buildLink(spec);
      for (let n = 0; n < 32 && !clearLink(g); n++) {
        spec.lift += 0.002;
        spec.p = spec.origin.map((v, k) => v + spec.push[k] * spec.lift);
        g = buildLink(spec);
      }
      if (!clearLink(g)) throw new Error("Gold collar link intersects the neck");
      return g;
    };
    // A linked ring passes through its neighbour's opening exactly once. Include the final closing pair.
    const through = (a, b) => {
      let hits = 0;
      for (let j = 0; j < sides; j++) {
        const lo = sub(line(a, j * tau / sides), b.p), hi = sub(line(a, (j + 1) * tau / sides), b.p);
        const d0 = dot(lo, b.n), d1 = dot(hi, b.n);
        if ((d0 < 0) === (d1 < 0)) continue;
        const at = lo.map((v, k) => v + (hi[k] - v) * d0 / (d0 - d1));
        if ((dot(at, b.t) / (b.major - thickness * 0.6)) ** 2 + (dot(at, b.q) / (minor - thickness * 0.6)) ** 2 < 1) hits++;
      }
      return hits === 1;
    };
    const links = specs.map(fitLink);
    for (let pass = 0; pass < 8; pass++) {
      // Feather any outward adjustment along the chain rather than popping one ring away from its neighbours.
      const minimums = specs.map((s) => s.lift);
      for (let i = 0; i < count; i++) {
        const lift = Math.max(...minimums.map((v, j) => v - 0.004 * Math.min(Math.abs(i - j), count - Math.abs(i - j))));
        const s = specs[i];
        if (lift <= s.lift + 0.0001) continue;
        s.lift = lift;
        s.p = s.origin.map((v, k) => v + s.push[k] * lift);
        links[i] = fitLink(s);
      }
      const gaps = [];
      for (let i = 0; i < count; i++) {
        const j = (i + 1) % count;
        if (!through(specs[i], specs[j]) || !through(specs[j], specs[i])) gaps.push(i, j);
      }
      if (!gaps.length) break;
      if (pass === 7) throw new Error("Unlinked gold collar pairs: " + gaps.join(","));
      for (const i of new Set(gaps)) {
        specs[i].major += 0.002;
        links[i] = fitLink(specs[i]);
      }
    }
    // The back rests on the coat; a smooth, shared drape gives the throat slack
    // without disconnecting neighboring links.
    const drape = (x, y, z) => {
      const v = -(y - cy) * az + (z - cz) * ay;
      const throat = Math.max(0, Math.min(1, v / 0.174));
      const slack = throat ** 1.55, shoulder = 4 * throat * (1 - throat);
      // Let the tag pull the two sides into a shallow V, with a soft bend at the center.
      const reach = Math.hypot(x, 0.009) - 0.009;
      const tension = 0.58 * reach * slack;
      return [cx + (x - cx) * (0.97 + 0.11 * shoulder),
        cy + (y - cy) * 0.895 - 0.021 - 0.106 * slack - 0.021 * shoulder + tension,
        z - 0.071 * slack - 0.011 * shoulder];
    };
    for (const { verts } of links) for (let j = 0; j < verts.length; j += 3) {
      [verts[j], verts[j + 1], verts[j + 2]] = drape(verts[j], verts[j + 1], verts[j + 2]);
    }
    // Tuck the outer edge of the right-hand shoulder link into the coat.
    // Blend the same local displacement into adjacent metal at the interlocks.
    const shoulderLink = links[0].verts;
    let outer = 0;
    for (let j = 3; j < shoulderLink.length; j += 3) if (shoulderLink[j] > shoulderLink[outer]) outer = j;
    const [sx, sy, sz] = shoulderLink.slice(outer, outer + 3);
    for (const { verts } of links) for (let j = 0; j < verts.length; j += 3) {
      const distance = ((verts[j] - sx) / 0.060) ** 2 + ((verts[j + 1] - sy) / 0.053) ** 2 + ((verts[j + 2] - sz) / 0.050) ** 2;
      verts[j] -= 0.024 * Math.max(0, 1 - distance) ** 2;
    }
    // Hang from the lowest wire that actually crosses the chest centerline.
    const chestCenter = 0;
    let lowest = null;
    for (const spec of specs) for (let j = 0; j < sides; j++) {
      const a = drape(...line(spec, j * tau / sides));
      const b = drape(...line(spec, (j + 1) * tau / sides));
      if (a[0] === b[0] || (a[0] - chestCenter) * (b[0] - chestCenter) > 0) continue;
      const f = (chestCenter - a[0]) / (b[0] - a[0]), y = a[1] + f * (b[1] - a[1]), z = a[2] + f * (b[2] - a[2]);
      if (z > cz && (!lowest || y < lowest[1])) lowest = [chestCenter, y, z];
    }
    if (!lowest) throw new Error("No front collar wire for the tag");
    const [tx, wireY, tz] = lowest, eye = M.geometry(), disk = M.geometry();
    // The connector surrounds the bottom wire and the tag hangs from the connector.
    const eyeY = wireY - 0.009, eyeR = 0.015, eyeTube = 0.0038;
    for (let i = 0; i < 12; i++) for (let j = 0; j < 6; j++) {
      const a = i * tau / 12, b = j * tau / 6, r = eyeR + eyeTube * Math.cos(b);
      const h = r * Math.cos(a), d = eyeTube * Math.sin(b);
      M.pushVert(eye, tx + 0.66 * h + 0.75 * d, eyeY + r * Math.sin(a), tz + 0.75 * h - 0.66 * d);
    }
    for (let i = 0; i < 12; i++) for (let j = 0; j < 6; j++) {
      const k = (i + 1) % 12, l = (j + 1) % 6;
      M.face(eye, [6 * i + j, 6 * k + j, 6 * k + l, 6 * i + l], gold[j < 2 ? 3 : j < 4 ? 2 : 1]);
    }
    // Keep the disk flat and let the small connector ring carry it.
    const radius = 0.037, diskY = eyeY - 0.012 - radius, diskZ = tz + 0.006;
    const plate = (depth) => Array.from({ length: 24 }, (_, i) => {
      const a = i * tau / 24;
      return M.pushVert(disk, tx - radius * Math.sin(a), diskY + radius * Math.cos(a), diskZ + depth);
    });
    const back = plate(-0.003), front = plate(0.003), flatGold = hexToRgb("#dbad52");
    for (let i = 0; i < front.length; i++) {
      const j = (i + 1) % front.length;
      M.face(disk, [back[i], back[j], front[j], front[i]], gold[1]);
    }
    M.face(disk, front.slice().reverse(), flatGold);
    M.face(disk, back, flatGold);
    const node = createNode({ position: { x: 0.88 * k.h, y: -k.legH, z: -0.25 * k.h }, geometry: M.merge(mesh(body), neck, ...links, eye, disk) });
    const makeLeg = (hind) => {
      const v = makeVox();
      // Round the shoulder or haunch into the body. The front shins stay straight while the hind hock bends back.
      v.fill(-2, 2, -4, 4, -2, 2, (x, y, z) => {
        const edge = Math.abs(x) === 2, rim = Math.abs(z) === 2;
        if ((edge && rim) || (y >= 3 && (edge || rim)) || (y <= -3 && edge)) return null;
        if (hind && y < 0 && z === 2) return null;
        return coat(x, y, z);
      });
      if (hind) v.fill(-1, 1, -3, 3, -3, -2, (x, y, z) => y < -1 && z === -3 ? null : coat(x, y, z));
      v.fill(-1, 1, -10, -3, -2, 1, (x, y, z) => {
        const back = hind && y > -9 && y < -5;
        if (back ? z === 1 : z === -2) return null;
        if (y >= -6 && z < 1 && (x !== 0 || y === -3)) return y === -6 ? 4 : coat(x, y, z);
        return y < -8 ? 3 : 4;
      });
      v.fill(-1, 1, -11, -10, -1, 2, (x, y, z) => Math.abs(x) === 1 && z === 2 && y === -10 ? null : 3);
      return mesh(v);
    };
    const nearLeg = makeLeg(false), rearLeg = makeLeg(true);
    node.legs = [[-3.6, 7], [2.6, 7], [-3.6, -11], [2.6, -11]].map(([x, z], i) => {
      const n = createNode({ position: { x: x * DU, y: 11 * DU, z: z * DU }, geometry: i < 2 ? nearLeg : rearLeg });
      addChild(node, n);
      return n;
    });
    const tail = makeVox();
    tail.fill(-1, 1, -1, 1, -2, 0, (x, y, z) => z === -2 && Math.abs(x) + Math.abs(y) > 1 ? null : coat(x, y, z));
    tail.fill(0, 0, 0, 1, -3, -3, 1);
    node.tail = createNode({ position: { x: 0, y: 20 * DU, z: -13.5 * DU }, geometry: mesh(tail, { x: -DU / 2, y: -DU / 2, z: -DU / 2 }) });
    addChild(node, node.tail);
    node.packAt = { y: 24 * DU - 0.006, z: -6.7 * DU, scale: 0.67 };
    return node;
  };
  BL.characters.add({
    handle: "w-s-bitcoin",
    joined: 1788800916,
    lastCommit: 1788178261,
    look: { portrait: { min: [-1, -2, 0], max: [7, 7, 8] }, stoneAxe: true, hairless: true },
    dress: {
      extras(k) {
        k.parts.dog = rottweiler(k);
        addChild(k.root, k.parts.dog);
      },
      model(k) {
        const H = BL.heroBody, { makeVox, voxelGeometry } = BL.models, u = k.u;
        const skin = "#e2a468", brown = "#4a2c17", brownDark = "#3a2011", fur = "#6b4226", furDark = "#553219", cream = "#f1e0b5", creamDark = "#e2cb95";
        const wraps = { wrap: fur, wrapDark: "#3a2212", trim: cream };
        const body = H.build(k, {
          skin, pecs: "#a8643a",
          belt: { color: "#5a3a22", gold: "#f0b020", goldDark: "#b9770f", goldLight: "#ffe07a", coin: true },
          skirt: [[2.5, fur, furDark, 0.14], [3.2, cream, creamDark, 0.02]], cuffs: wraps, anklets: wraps
        });
        const red = "#c8342a", redDark = "#8f231b", palette = [red, redDark, brown, brownDark], v = makeVox();
        const tone = (x, y, z) => ((Math.imul(x + 3, 73856093) ^ Math.imul(y + 5, 19349663) ^ Math.imul(z + 7, 83492791)) >>> 0) % 100;
        for (let x = 0; x < 9; x++) for (let y = 0; y < 8; y++) for (let z = 0; z < 8; z++) {
          const d = [Math.min(x, 8 - x), Math.min(y, 7 - y), Math.min(z, 7 - z)].sort((p, q) => p - q);
          if (d[0] + d[1] === 0 || d[2] <= 1 && d[0] + d[1] + d[2] <= 2 || y === 7 && x === 4 && (z === 3 || z === 4)) continue;
          v.set(x, y, z, tone(x, y, z) < 14 ? 1 : 0);
        }
        for (let x = 1; x <= 7; x++) for (let y = -2; y <= 1; y++) for (let z = 6; z <= 9; z++) {
          if (y < 0 && (x < 2 || x > 6 || y === -2 && tone(x, 9, z) < 34)) continue;
          v.set(x, y, z, tone(x, y, z) < 22 ? 3 : 2);
        }
        const apple = voxelGeometry(v, { unit: u, palette, origin: { x: -4.5 * u, y: 0, z: -4.5 * u } });
        const face = (shut) => {
          const g = BL.models.geometry(), z = 3.501, F = H.FRONT;
          for (const side of [-1, 1]) {
            const X = (a, b) => [Math.min(a * side, b * side), Math.max(a * side, b * side)];
            const [bx0, bx1] = X(0, 3.55);
            H.slab(g, H.rect(bx0, bx1, 4, 5.05, z, 0.18, 0.07 * side), F, 1, 0.9, brown, brownDark);
            const [ex0, ex1] = X(1.5, 3.5);
            if (shut) {
              H.slab(g, H.rect(ex0, ex1, 2, 4, z), F, 0.1, 1, redDark);
              H.slab(g, H.rect(ex0, ex1, 2.55, 2.75, z + 0.1), F, 0.03, 1, "#4a120c");
            } else {
              H.slab(g, H.rect(ex0, ex1, 2, 4, z, 0.12), F, 0.06, 1, "#f4f0e6", "#d9d2c2");
              const [px0, px1] = X(1.55, 2.55);
              H.slab(g, H.rect(px0, px1, 2.05, 3.05, z + 0.06, 0.1), F, 0.05, 1, "#17110d");
              const gx = (px0 + px1) / 2 + 0.2;
              H.slab(g, H.rect(gx, gx + 0.28, 2.62, 2.9, z + 0.11), F, 0.03, 1, "#ffffff");
            }
            H.loft(g, [[-0.32, 0.16, 0.16, 0.07, 2 * side, z + 1.68], [-0.2, 0.33, 0.33, 0.14, 2.01 * side, z + 1.7], [0.02, 0.46, 0.46, 0.19, 2.04 * side, z + 1.74], [0.3, 0.5, 0.5, 0.2, 2.08 * side, z + 1.78],
              [0.95, 0.43, 0.43, 0.17, 2.2 * side, z + 1.9], [1.65, 0.27, 0.27, 0.1, 2.38 * side, z + 2], [2.2, 0.05, 0.05, 0.02, 2.52 * side, z + 2.02]],
              ["#e6dabd", "#e6dabd", "#e6dabd", "#e6dabd", "#f3ebd6", "#fcf8ec"]);
          }
          H.noseBlock(g, H.rect(-1.5, 1.5, 2, 4, z, 0.4), F, 1.9, "#b33026", redDark);
          return g;
        };
        const stalk = tube({ rings: 5, segments: 6, path: (t) => ({ x: 0.05 + 0.95 * t * t, y: 7 + 2.9 * t, z: -0.5 - 0.25 * t }), radius: (t) => 0.36 - 0.1 * t, colorFn: (t) => t > 0.8 ? "#7a4a26" : "#63391d" });
        const leafGeo = BL.models.geometry(), lz = -0.55, A = [0.8, 9.3, lz + 0.22], T = [4.5, 10.65, lz + 0.22];
        const U1 = [1.45, 10.4, lz], U2 = [3, 11.1, lz], L1 = [2.3, 9.3, lz], L2 = [3.75, 9.75, lz];
        H.both(leafGeo, [A, T, U2, U1], "#6ad040", "#3f9a2b");
        H.both(leafGeo, [A, L1, L2, T], "#4cae2e", "#398c27");
        const head = (shut) => merge(apple, H.scaled(k.traits.equipmentBare ? face(shut) : merge(face(shut), stalk, leafGeo), u));
        return { ...body, headOpen: head(false), headClosed: head(true) };
      },
      skull(k, v) {
        const apple = k.color("#c8342a"), appleDk = k.color("#8f231b");
        const appleJ = k.jit(apple, appleDk, 0.14);
        v.fill(-1, 7, 0, 7, -1, 5, appleJ);
        for (let x = -1; x <= 7; x++) {
          for (let z = -1; z <= 5; z++) {
            const rim = x === -1 || x === 7 || z === -1 || z === 5;
            if (rim) v.del(x, 7, z);
            if (x === -1 || x === 7 || z === -1) v.del(x, 0, z);
          }
        }
        v.fill(1, 5, 0, 1, 6, 6, appleJ);
        v.set(3, 8, 2, k.P.wood);
        v.set(3, 9, 2, k.P.wood);
        v.set(4, 9, 2, k.color("#4f8a3d"));
        k.nose = [appleDk, apple];
        return true;
      },
      club: (k) => ({ default: stoneAxeGeometry(k.h, BL.models.STYLE === "R"), rest: { x: 0, y: Math.PI / 2, z: 0.24 }, carry: { x: 0, y: Math.PI / 2, z: 0.95 } }),
      mark(k, v) {
        const P = k.P;
        for (let x = 0; x <= 6; x++) {
          for (let y = 0; y <= 1; y++) {
            v.set(x, y, 7, P.hair);
            for (let z = 5; z <= 6; z++) if (v.get(x, y, z) === P.stubble) v.set(x, y, z, P.hair);
          }
        }
        for (const x of [0, 6]) {
          v.set(x, 0, 7, P.stubble);
          v.set(x, 1, 7, P.stubble);
          v.del(x, 0, 6);
        }
        v.set(1, 0, 7, P.white);
        v.set(5, 0, 7, P.white);
      }
    }
  });
})();
