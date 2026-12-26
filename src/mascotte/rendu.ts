import * as THREE from 'three';
import type { ModeleMascotte } from './modele';

/** Cadrage de la caméra : centre visé (x, y) et hauteur visible, en unités du modèle. */
export type Cadre = { x: number; y: number; h: number };

export function creerRendu() {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFShadowMap;
  r.setClearColor(0, 0);
  const s = new THREE.Scene(),
    cam = new THREE.PerspectiveCamera(20, 1, 1, 40);
  s.add(new THREE.HemisphereLight(0xffffff, 0xcdd4e4, 2.1));
  const cle = new THREE.DirectionalLight(0xffffff, 1.9);
  cle.position.set(-2.6, 4.2, 6);
  cle.castShadow = true;
  cle.shadow.mapSize.set(1024, 1024);
  cle.shadow.radius = 5;
  cle.shadow.bias = -0.0006;
  cle.shadow.normalBias = 0.03;
  Object.assign(cle.shadow.camera, { left: -2.2, right: 2.2, top: 2.6, bottom: -2.4, near: 1, far: 14 });
  s.add(cle);
  const lum = (c: number, i: number, x: number, y: number, z: number) => {
    const l = new THREE.DirectionalLight(c, i);
    l.position.set(x, y, z);
    s.add(l);
    return l;
  };
  lum(0x1455e7, 3.2, -5, 2.5, -3.2);
  lum(0xda4a4a, 2.4, 4.4, 2.6, -4.6);

  // Trait d'encre : une passe de numéros et de profondeurs, puis un trait d'épaisseur constante sur leurs frontières.
  const cible = new THREE.WebGLRenderTarget(2, 2, {
    type: THREE.HalfFloatType,
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
  });
  const mats: THREE.ShaderMaterial[] = [],
    matId = (id: number) =>
      (mats[id] ||= new THREE.ShaderMaterial({
        uniforms: { id: { value: id } },
        vertexShader:
          'varying float z,h,x;void main(){h=position.y;x=position.x;vec4 p=modelViewMatrix*vec4(position,1.);z=-p.z;gl_Position=projectionMatrix*p;}',
        fragmentShader:
          'uniform float id;varying float z,h,x;void main(){float d=.60+.065*(id-11.),m=id>18.5&&id<19.5?smoothstep(.57,.665,h):id>10.5&&id<14.5?1.-smoothstep(d,d+.2,x):0.;gl_FragColor=vec4(id,z,m,1.);}',
      }));
  const PAS = 72,
    trait = new THREE.ShaderMaterial({
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        t: { value: cible.texture },
        o: { value: new THREE.Vector2() },
        n: { value: new THREE.Vector2() },
        R: { value: 5 },
      },
      vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `uniform sampler2D t;uniform vec2 o,n;uniform float R;
      bool main_(float i){return (i>10.5&&i<14.5)||i>19.5||abs(i-7.)<.5;}
      bool doigt(float i){return i>10.5&&i<14.5;}
      vec3 lire(vec2 p){return texelFetch(t,ivec2(clamp(p,vec2(0.),n-1.)),0).rgb;}
      void main(){vec2 p=gl_FragCoord.xy-o;vec3 c=lire(p);float s=0.;bool pres=false;
        for(int i=0;i<10;i++){float a=float(i)*.62832;vec3 q=lire(p+vec2(cos(a),sin(a))*R);if(abs(q.x-c.x)>.5||abs(q.y-c.y)>.1){pres=true;break;}}
        if(!pres)discard;               // loin de tout bord : rien à calculer
        for(int i=0;i<${PAS};i++){float k=(float(i)+.5)/${PAS}.,a=float(i)*2.39996;vec3 q=lire(p+vec2(cos(a),sin(a))*sqrt(k)*R);
          bool vide=min(q.x,c.x)<.5,poil=abs(c.x-4.)<.5;
          if(abs(q.x-c.x)>.5)s+=main_(q.x)&&main_(c.x)?(doigt(q.x)&&doigt(c.x)?1.-max(c.z,q.z):0.):vide||max(q.x,c.x)>19.5||max(q.x,c.x)<18.5||min(q.x,c.x)>1.5?1.:1.-max(c.z,q.z);else if(!poil)s+=smoothstep(.1,.34,abs(q.y-c.y));}
        gl_FragColor=vec4(vec3(.0024),smoothstep(.07,.17,s/${PAS}.));
        #include <colorspace_fragment>
      }`,
    });
  const plein = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), trait);
  plein.frustumCulled = false;
  const sEncre = new THREE.Scene();
  sEncre.add(plein);
  const T = { w: 0, h: 0 };
  function peindre(m: ModeleMascotte, cadre: Cadre, w: number, h: number) {
    // dessine la mascotte en haut à gauche du canevas de rendu
    if (T.w < w || T.h < h) {
      T.w = Math.max(T.w, w);
      T.h = Math.max(T.h, h);
      r.setPixelRatio(1);
      r.setSize(T.w, T.h, false);
      cible.setSize(T.w, T.h);
    }
    cam.aspect = w / h;
    cam.position.set(cadre.x, cadre.y, cadre.h / 2 / Math.tan((cam.fov * Math.PI) / 360));
    cam.updateProjectionMatrix();
    m.objet.visible = true;
    const y = T.h - h;
    r.setRenderTarget(null);
    r.setViewport(0, y, w, h);
    r.setScissor(0, y, w, h);
    r.setScissorTest(true);
    r.autoClear = true;
    r.render(s, cam);
    const garde: [THREE.Mesh, THREE.Material | THREE.Material[], boolean][] = [];
    m.objet.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        garde.push([o, o.material, o.visible]);
        if (o.userData.id) o.material = matId(o.userData.id);
        else o.visible = false;
      }
    });
    const ombre = r.shadowMap.autoUpdate;
    r.shadowMap.autoUpdate = false;
    cible.viewport.set(0, 0, w, h);
    cible.scissor.set(0, 0, w, h);
    cible.scissorTest = true;
    r.setRenderTarget(cible);
    r.render(s, cam);
    r.setRenderTarget(null);
    garde.forEach(([o, a, v]) => {
      o.material = a;
      o.visible = v;
    });
    r.shadowMap.autoUpdate = ombre;
    trait.uniforms.o.value.set(0, y);
    trait.uniforms.n.value.set(w, h);
    trait.uniforms.R.value = Math.max(1.6, (0.034 * h) / cadre.h);
    r.autoClear = false;
    r.render(sEncre, cam);
    r.autoClear = true;
    m.objet.visible = false;
  }
  return { rendu: r, scene: s, camera: cam, peindre };
}
