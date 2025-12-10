import { ShapeType } from '../types';

// Helper to get random point on sphere
const randomOnSphere = () => {
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  const r = 1;
  return {
    x: r * Math.sin(phi) * Math.cos(theta),
    y: r * Math.sin(phi) * Math.sin(theta),
    z: r * Math.cos(phi)
  };
};

export const generateParticles = (shape: ShapeType, count: number): Float32Array => {
  const positions = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    let x = 0, y = 0, z = 0;
    const i3 = i * 3;

    switch (shape) {
      case ShapeType.SPHERE: {
        const p = randomOnSphere();
        x = p.x * 2.5;
        y = p.y * 2.5;
        z = p.z * 2.5;
        break;
      }
      case ShapeType.CUBE: {
        x = (Math.random() - 0.5) * 4;
        y = (Math.random() - 0.5) * 4;
        z = (Math.random() - 0.5) * 4;
        break;
      }
      case ShapeType.HEART: {
        // Heart formula
        // x = 16sin^3(t)
        // y = 13cos(t) - 5cos(2t) - 2cos(3t) - cos(4t)
        // We extend to 3D by rotating slightly or using layers
        const t = Math.random() * Math.PI * 2;
        const r = Math.random(); // volume filler
        
        // Basic 2D heart shape
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        
        // Add thickness
        const thickness = (Math.random() - 0.5) * 2;
        
        x = hx * 0.15;
        y = hy * 0.15;
        z = thickness;
        break;
      }
      case ShapeType.SATURN: {
        const isRing = Math.random() > 0.4; // 60% ring, 40% planet
        if (isRing) {
          const angle = Math.random() * Math.PI * 2;
          const dist = 3 + Math.random() * 2; // Ring radius 3-5
          x = Math.cos(angle) * dist;
          z = Math.sin(angle) * dist;
          y = (Math.random() - 0.5) * 0.2; // Flat ring
        } else {
          const p = randomOnSphere();
          x = p.x * 1.5;
          y = p.y * 1.5;
          z = p.z * 1.5;
        }
        break;
      }
      case ShapeType.FLOWER: {
        // Rose curve / Flower shape 3D
        const u = Math.random() * Math.PI * 2;
        const v = Math.random() * Math.PI;
        const k = 5; // petals
        
        // r = cos(k * theta) shape
        const r = 2 * Math.sin(k * u) + 1; 
        
        x = r * Math.sin(v) * Math.cos(u);
        y = r * Math.sin(v) * Math.sin(u);
        z = r * Math.cos(v);
        break;
      }
      case ShapeType.DNA: {
         const t = Math.random() * Math.PI * 10;
         const radius = 1.5;
         const height = 8;
         
         // Double helix
         const strand = Math.random() > 0.5 ? 0 : Math.PI;
         
         x = Math.cos(t + strand) * radius;
         z = Math.sin(t + strand) * radius;
         y = (t / (Math.PI * 10) - 0.5) * height;
         break;
      }
    }

    positions[i3] = x;
    positions[i3 + 1] = y;
    positions[i3 + 2] = z;
  }

  return positions;
};