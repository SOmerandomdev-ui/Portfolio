import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export function Planet({ body, preview, otherref, active, focused, loadDetail }) {
    const localRef = useRef(null);
    const mesh = otherref ?? localRef;
    const material = useRef(null);
    const angle = useRef(0);
    const { name, radius, size, speed } = body;
    const sun = name === "Sun";

    useEffect(() => {
        if (!focused) return;
        const surface = material.current;
        let current = true;
        loadDetail(name).then(texture => {
            // Both maps use the same shader, so swapping does not recompile it.
            if (current && texture) surface.map = texture;
        });
        return () => {
            current = false;
            surface.map = preview;
        };
    }, [focused, loadDetail, name, preview]);

    useFrame(() => {
        if (!active || !mesh.current) return;
        const object = mesh.current;
        const tilt = sun ? 0.0005 : name === "Earth" ? 0.005 : 0;
        object.rotation.set(0, object.rotation.y + (sun ? 0.001 : 0.004), object.rotation.z + tilt);
        if (sun) return;
        angle.current += 0.5 * speed;
        object.position.set(Math.cos(angle.current) * radius, 0, Math.sin(angle.current) * radius);
    });

    return (
        <group visible={active}>
            <mesh ref={mesh} position={[radius, 0, 0]}>
                <sphereGeometry args={[size, 32, 32]} />
                {sun
                    ? <meshBasicMaterial ref={material} map={preview} />
                    : <meshStandardMaterial ref={material} map={preview} />}
            </mesh>
            {!sun && (
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                    <ringGeometry args={[radius - 0.1, radius + 0.1, 64]} />
                    <meshBasicMaterial color="white" side={THREE.DoubleSide} transparent opacity={0.6} />
                </mesh>
            )}
        </group>
    );
}
