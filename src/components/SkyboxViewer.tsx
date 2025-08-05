import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

interface SkyboxViewerProps {
  skyboxPath?: string;
  modelPath?: string;
}

const SkyboxViewer: React.FC<SkyboxViewerProps> = ({
  skyboxPath = "/space/",
  modelPath = "/models/source/model.gltf",
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const clockRef = useRef<THREE.Clock | null>(null);
  const cubeRef = useRef<THREE.Mesh | null>(null);

  const [isAnimationPaused, setIsAnimationPaused] = useState(false);
  const [modelLoaded, setModelLoaded] = useState(false);
  const [error, setError] = useState<string>("");

  // Create procedural skybox textures
  const createProceduralSkybox = () => {
    const createGradientTexture = (
      topColor: string,
      bottomColor: string,
      size = 512
    ) => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = size;
      const context = canvas.getContext("2d")!;

      const gradient = context.createLinearGradient(0, 0, 0, size);
      gradient.addColorStop(0, topColor);
      gradient.addColorStop(1, bottomColor);

      context.fillStyle = gradient;
      context.fillRect(0, 0, size, size);

      // Add some stars
      context.fillStyle = "white";
      for (let i = 0; i < 100; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const radius = Math.random() * 2;
        context.beginPath();
        context.arc(x, y, radius, 0, Math.PI * 2);
        context.fill();
      }

      return new THREE.CanvasTexture(canvas);
    };

    const skyboxTextures = [
      createGradientTexture("#4169E1", "#191970"), // right - royal blue to midnight blue
      createGradientTexture("#483D8B", "#2F4F4F"), // left - dark slate blue to dark slate gray
      createGradientTexture("#000080", "#191970"), // top - navy to midnight blue
      createGradientTexture("#2F4F4F", "#000000"), // bottom - dark slate gray to black
      createGradientTexture("#6495ED", "#4169E1"), // front - cornflower blue to royal blue
      createGradientTexture("#191970", "#483D8B"), // back - midnight blue to dark slate blue
    ];

    const cubeTexture = new THREE.CubeTexture(
      skyboxTextures.map((t) => t.image)
    );
    cubeTexture.needsUpdate = true;
    return cubeTexture;
  };

  useEffect(() => {
    if (!mountRef.current) return;

    const currentMount = mountRef.current;

    // Initialize clock
    clockRef.current = new THREE.Clock();

    // 1. Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.set(0, 2, 5);

    // 3. Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    currentMount.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 4. Lighting
    // Ambient light for general illumination
    const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
    scene.add(ambientLight);

    // Directional light for shadows and highlights
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(10, 10, 5);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);

    // Point light for additional lighting
    const pointLight = new THREE.PointLight(0xffffff, 0.8, 100);
    pointLight.position.set(-10, 10, -10);
    scene.add(pointLight);

    // 5. Load Skybox (try real textures first, then procedural fallback)
    const loadSkybox = () => {
      const loader = new THREE.CubeTextureLoader();

      // Try to load real skybox textures first
      loader.load(
        [
          `${skyboxPath}px.png`, // right
          `${skyboxPath}nx.png`, // left
          `${skyboxPath}py.png`, // top
          `${skyboxPath}ny.png`, // bottom
          `${skyboxPath}pz.png`, // front
          `${skyboxPath}nz.png`, // back
        ],
        (cubeTexture) => {
          console.log("✅ Real skybox textures loaded successfully");
          scene.background = cubeTexture;
        },
        (progress) => {
          console.log("Loading skybox textures...", progress);
        },
        (error) => {
          console.warn(
            "Could not load real skybox textures, using procedural fallback:",
            error
          );
          // Fallback to procedural skybox
          const proceduralSkybox = createProceduralSkybox();
          scene.background = proceduralSkybox;
        }
      );
    };

    loadSkybox();

    // 6. Load 3D Model or create fallback
    const loadModel = () => {
      const gltfLoader = new GLTFLoader();

      console.log("🎮 Loading 3D model from:", modelPath);

      gltfLoader.load(
        modelPath,
        (gltf) => {
          console.log("✅ 3D model loaded successfully:", gltf);

          const model = gltf.scene;

          // Scale and position the model appropriately
          model.scale.setScalar(1);
          model.position.set(0, 0, 0);

          // Enable shadows for all meshes in the model
          model.traverse((child) => {
            if (child instanceof THREE.Mesh) {
              child.castShadow = true;
              child.receiveShadow = true;
            }
          });

          scene.add(model);

          // Setup animations if available
          if (gltf.animations && gltf.animations.length > 0) {
            console.log(
              `🎬 Found ${gltf.animations.length} animation(s):`,
              gltf.animations.map((clip) => clip.name)
            );

            const mixer = new THREE.AnimationMixer(model);
            mixerRef.current = mixer;

            // Play all animations automatically
            gltf.animations.forEach((clip, index) => {
              const action = mixer.clipAction(clip);
              action.play();
              console.log(`▶️ Playing animation ${index + 1}: "${clip.name}"`);
            });
          } else {
            console.log("ℹ️ No animations found in model");
          }

          setModelLoaded(true);
          setError("");
        },
        (progress) => {
          const percentage = Math.round(
            (progress.loaded / progress.total) * 100
          );
          console.log(`⏳ Loading model progress: ${percentage}%`);
        },
        (error) => {
          console.error("❌ Error loading 3D model:", error);
          setError(
            "No se pudo cargar el modelo 3D. Usando cubo animado como respaldo."
          );

          // Add an animated cube as fallback
          const geometry = new THREE.BoxGeometry(2, 2, 2);
          const materials = [
            new THREE.MeshPhongMaterial({ color: 0xff0000 }), // right - red
            new THREE.MeshPhongMaterial({ color: 0x00ff00 }), // left - green
            new THREE.MeshPhongMaterial({ color: 0x0000ff }), // top - blue
            new THREE.MeshPhongMaterial({ color: 0xffff00 }), // bottom - yellow
            new THREE.MeshPhongMaterial({ color: 0xff00ff }), // front - magenta
            new THREE.MeshPhongMaterial({ color: 0x00ffff }), // back - cyan
          ];

          const cube = new THREE.Mesh(geometry, materials);
          cube.position.set(0, 1, 0);
          cube.castShadow = true;
          cube.receiveShadow = true;
          scene.add(cube);
          cubeRef.current = cube;

          console.log("🟩 Fallback cube created and added to scene");
          setModelLoaded(true);
        }
      );
    };

    loadModel();

    // 7. Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 2;
    controls.maxDistance = 20;
    controls.maxPolarAngle = Math.PI / 2;

    // 8. Ground plane
    const groundGeometry = new THREE.PlaneGeometry(20, 20);
    const groundMaterial = new THREE.MeshLambertMaterial({
      color: 0x999999,
      transparent: true,
      opacity: 0.3,
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // 9. Animation loop
    const animate = () => {
      requestAnimationFrame(animate);

      if (!isAnimationPaused) {
        const delta = clockRef.current?.getDelta() || 0;

        // Update model animations
        if (mixerRef.current) {
          mixerRef.current.update(delta);
        }

        // Update fallback cube animation
        if (cubeRef.current) {
          cubeRef.current.rotation.x += 0.01;
          cubeRef.current.rotation.y += 0.01;
          cubeRef.current.position.y = 1 + Math.sin(Date.now() * 0.002) * 0.5;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    // 10. Handle window resize
    const handleResize = () => {
      if (!camera || !renderer) return;

      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener("resize", handleResize);

    // Cleanup
    return () => {
      window.removeEventListener("resize", handleResize);

      if (mixerRef.current) {
        mixerRef.current.stopAllAction();
      }

      if (currentMount && renderer.domElement) {
        currentMount.removeChild(renderer.domElement);
      }

      renderer.dispose();

      // Dispose of materials and geometries
      scene.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.geometry.dispose();
          if (Array.isArray(child.material)) {
            child.material.forEach((material) => material.dispose());
          } else {
            child.material.dispose();
          }
        }
      });
    };
  }, [skyboxPath, modelPath, isAnimationPaused]);

  const toggleAnimation = () => {
    setIsAnimationPaused(!isAnimationPaused);
  };

  return (
    <div style={{ position: "relative", width: "100vw", height: "100vh" }}>
      <div ref={mountRef} style={{ width: "100%", height: "100%" }} />

      {/* Control Panel */}
      <div
        style={{
          position: "absolute",
          top: "20px",
          left: "20px",
          background: "rgba(0, 0, 0, 0.8)",
          color: "white",
          padding: "20px",
          borderRadius: "10px",
          fontFamily: "Arial, sans-serif",
          fontSize: "14px",
          zIndex: 100,
          boxShadow: "0 4px 15px rgba(0, 0, 0, 0.3)",
          backdropFilter: "blur(10px)",
        }}
      >
        <h3 style={{ margin: "0 0 15px 0", color: "#4CAF50" }}>
          Visor de Skybox
        </h3>
        <div style={{ marginBottom: "15px" }}>
          <button
            onClick={toggleAnimation}
            style={{
              padding: "10px 20px",
              backgroundColor: isAnimationPaused ? "#4CAF50" : "#f44336",
              color: "white",
              border: "none",
              borderRadius: "5px",
              cursor: "pointer",
              fontSize: "14px",
              fontWeight: "bold",
              transition: "all 0.3s ease",
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = "scale(1.05)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = "scale(1)";
            }}
          >
            {isAnimationPaused ? "▶️ Reanudar" : "⏸️ Pausar"} Animación
          </button>
        </div>

        <div style={{ fontSize: "12px", opacity: 0.9 }}>
          <div style={{ marginBottom: "8px" }}>
            <strong>Estado:</strong>
            <span
              style={{
                color: modelLoaded ? "#4CAF50" : "#FFA500",
                marginLeft: "8px",
              }}
            >
              {modelLoaded ? "Listo" : "Cargando..."}
            </span>
          </div>

          {error && (
            <div
              style={{
                color: "#ff6b6b",
                marginBottom: "10px",
                padding: "8px",
                backgroundColor: "rgba(255, 107, 107, 0.1)",
                borderRadius: "4px",
                border: "1px solid rgba(255, 107, 107, 0.3)",
              }}
            >
              ⚠️ {error}
            </div>
          )}

          <div style={{ marginTop: "15px", lineHeight: "1.6" }}>
            <strong>Controles:</strong>
            <br />
            <div style={{ marginLeft: "10px", marginTop: "5px" }}>
              • <strong>Ratón:</strong> Rotar cámara
              <br />• <strong>Scroll:</strong> Más Zoom / Menos Zoom
              <br />• <strong>Arrastrar:</strong> Mover cámara
              <br />• <strong>Botón:</strong> Pausar/Reanudar animación
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SkyboxViewer;
