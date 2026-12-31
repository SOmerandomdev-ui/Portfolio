import { Canvas, useThree, useFrame } from "@react-three/fiber";
import { Suspense, memo, useMemo, useRef, useEffect, useState } from "react";
import * as THREE from "three";
import { Stars, useTexture } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import { Planet } from "./Planets/Earth.jsx"

function VisibilityController() {
    const { invalidate, clock } = useThree();
    const [visible, setVisible] = useState(!document.hidden);

    useEffect(() => {
        const onChange = () => {
            const isVisible = !document.hidden;
            setVisible(isVisible);
            if (isVisible) {
                invalidate();
            }
        };
        document.addEventListener("visibilitychange", onChange);
        return () => document.removeEventListener("visibilitychange", onChange);
    }, [invalidate]);

    useFrame(() => {
        if (!visible) {
            clock.stop();
        } else if (!clock.running) {
            clock.start();
        }
    });

    return null;
}

const bodies = [
    { name: "Sun", page: "About", radius: 0, size: 5 },
    { name: "Mercury", page: "Projects", radius: 30, size: 1.9, speed: 0.02 },
    { name: "Venus", page: "Skills", radius: 55.4, size: 1.7, speed: 0.01 },
    { name: "Earth", page: "Education", radius: 76.9, size: 2.1, speed: 0.005 },
    { name: "Mars", page: "Contact", radius: 116.9, size: 2, speed: 0.0025 },
    { name: "Jupiter", radius: 170, size: 4, speed: 0.00125 },
];

// Keep full textures out of the initial request. Hover, focus and navigation
// share the same promise, even when the user changes pages rapidly.
const details = new Map();
function loadDetail(name) {
    if (!details.has(name)) {
        const request = new THREE.TextureLoader().loadAsync(`/${name}.jpg`).then(texture => {
            texture.colorSpace = THREE.SRGBColorSpace;
            return texture;
        }).catch(() => {
            details.delete(name);
            return null; // Keep the preview if the request fails.
        });
        details.set(name, request);
    }
    return details.get(name);
}

const SPACE_TARGET = new THREE.Vector3(0, 320, 0);
const SUN_CAMERA_TARGET = new THREE.Vector3(-12, 0, 7);
const FAR_X = new THREE.Vector3(10000, 0, 0);
const ORIGIN = new THREE.Vector3(0, 0, 0);
const scratchTarget = new THREE.Vector3();
function CameraController({ Place, Refs }) {
    const previous = useRef(Place);

    useFrame(({ camera }, delta) => {
        if (Place === "Home") {
            // Home only paints on demand, so settle the camera in one frame.
            previous.current = "Home";
            camera.position.copy(SPACE_TARGET);
            camera.lookAt(ORIGIN);
            return;
        }

        let target;
        if (Place === "About") {
            target = SUN_CAMERA_TARGET;
        } else {
            const planet = {
                Projects: Refs.MercuryRef,
                Skills: Refs.VenusRef,
                Education: Refs.EarthRef,
                Contact: Refs.MarsRef,
            }[Place]?.current;
            if (!planet) return;
            const { x, z } = planet.position;
            const offsetZ = Place === "Projects" ? 8.5 : Place === "Skills" ? 5 : -8;
            target = scratchTarget.set(x - (Place === "Skills" ? 15 : 10), 0, z + offsetZ);
        }

        // Go directly from Home to the destination. Keep normal planet tracking.
        if (previous.current === "Home" || camera.position.distanceTo(target) <= 1) {
            camera.position.copy(target);
        } else {
            camera.position.lerp(target, 1 - Math.exp(-7.67 * delta));
        }
        previous.current = Place;
        camera.lookAt(FAR_X);
    });

    return null;
}
const PostFX = memo(function PostFX() {
    return (
        <EffectComposer multisampling={0}>
            <Bloom
                intensity={1.2}
                luminanceThreshold={0.3}
                luminanceSmoothing={0.2}
                levels={4}
                mipmapBlur
            />
        </EffectComposer>
    );
});


const previewUrls = bodies.map(body => `/planet-previews/${body.name}.jpg`);

function SolarSystem({ Refs, focus }) {
    const previews = useTexture(previewUrls);
    const { gl, scene, camera } = useThree();
    const refs = [null, Refs.MercuryRef, Refs.VenusRef, Refs.EarthRef, Refs.MarsRef];

    useEffect(() => {
        // Compile the actual materials after the preview maps are attached.
        // Three traverses hidden meshes here without drawing them on Home.
        if (!gl.compileAsync) return;
        const compile = () => gl.compileAsync(scene, camera).catch(() => {
            // The renderer can still compile on first use.
        });
        if (window.requestIdleCallback) {
            const id = window.requestIdleCallback(compile, { timeout: 1200 });
            return () => window.cancelIdleCallback(id);
        }
        const id = window.setTimeout(compile, 200);
        return () => window.clearTimeout(id);
    }, [gl, scene, camera]);

    return bodies.map((body, i) => (
        <Planet
            key={body.name}
            body={body}
            preview={previews[i]}
            otherref={refs[i]}
            active={focus >= 0 && (i === focus || i === focus + 1)}
            focused={i === focus}
            loadDetail={loadDetail}
        />
    ));
}

const SceneContent = memo(function SceneContent({ Refs, Place }) {
    const focus = bodies.findIndex(body => body.page === Place);
    const [bloom] = useState(() => !navigator.connection?.saveData &&
        !window.matchMedia("(pointer: coarse) and (max-width: 900px)").matches);

    useEffect(() => {
        if (navigator.connection?.saveData) return;
        function prefetch(event) {
            const link = event.target.closest?.("header a[href], #home a[href]");
            if (!link || link.origin !== location.origin) return;
            const body = bodies.find(item => item.page === link.pathname.slice(1));
            if (body) loadDetail(body.name);
        }
        document.addEventListener("pointerover", prefetch);
        document.addEventListener("focusin", prefetch);
        return () => {
            document.removeEventListener("pointerover", prefetch);
            document.removeEventListener("focusin", prefetch);
        };
    }, []);

    return (
        <>
            <ambientLight intensity={0.02} />
            <pointLight position={[0, 0, 0]} intensity={3} decay={0} />
            <Stars radius={250} depth={80} count={2500} factor={4} saturation={0} fade speed={2} />
            <color attach="background" args={["#000107"]} />
            {focus >= 0 && bloom && <PostFX />}
            <Suspense fallback={null}>
                <SolarSystem Refs={Refs} focus={focus} />
            </Suspense>
        </>
    );
});

function SpaceScene({ Place }) {
    const MercuryRef = useRef(null);
    const VenusRef = useRef(null);
    const EarthRef = useRef(null);
    const MarsRef = useRef(null);
    // Keep refs stable across route changes.
    const Refs = useMemo(
        () => ({ MercuryRef, VenusRef, EarthRef, MarsRef }),
        [],
    );

    return (
        <Canvas
            className="h-full w-full"
            frameloop={Place === "Home" ? "demand" : "always"}
            dpr={[1, 1.25]}
            gl={{ antialias: false }}
        >
            <VisibilityController />
            <CameraController Place={Place} Refs={Refs} />
            <Suspense fallback={null}>
                <SceneContent Refs={Refs} Place={Place} />
            </Suspense>
        </Canvas>
    );
}

export default memo(SpaceScene);
