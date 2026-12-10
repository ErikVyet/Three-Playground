import vertexShader from "../../glsl/water.vert.glsl?raw";
import fragmentShader from "../../glsl/water.frag.glsl?raw";
import { useMemo, useRef } from "react";
import { PlaneGeometry, Quaternion, Vector3, type ShaderMaterial } from "three";
import { WATER_STEEPNESS } from "../../constants/scene";
import { WaterUtils } from "../../utils/WaterUtils";
import { useFrame } from "@react-three/fiber";
import { Environment, OrbitControls } from "@react-three/drei";
import { Physics, RapierRigidBody, RigidBody } from "@react-three/rapier";

type OceanProps = {
    size: number,
    segments?: number
}

function Ocean({ size, segments = 256 }: OceanProps) {
    const materialRef = useRef<ShaderMaterial>(null!);

    const geometry = useMemo(() => {
        const planeGeometry = new PlaneGeometry(size, size, segments, segments);
        planeGeometry.rotateX(-Math.PI / 2);
        return planeGeometry;
    }, [size, segments]);

    const uniforms = useMemo(() => ({
        uTime: { value: 0 },
        uSeaLevel: { value: 0 },
        uSteepness: { value: WATER_STEEPNESS },
        uWaves: { value: WaterUtils.waveUniforms },
        uSunDirection: { value: new Vector3(0.4, 0.8, 0.3).normalize() }   
    }), []);

    useFrame(({ clock }) => {
        const material = materialRef.current;
        if (!material) return;

        const t = clock.elapsedTime;

        material.uniforms.uTime.value = t;
        material.uniforms.uSeaLevel.value = WaterUtils.getTide(t);
    });

    return (
        <mesh geometry={geometry}>
            <shaderMaterial ref={materialRef} uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader}/>
        </mesh>
    );
}

/* ------------------------------------------------------------------------------------------ */

function Floater() {
    const bodyRef = useRef<RapierRigidBody>(null!);
    const quaternionRef = useRef<Quaternion>(new Quaternion());
    const worldFloatPointRef = useRef<Vector3>(new Vector3());

    const FLOAT_POINTS: [number, number, number][] = [
        [1, 0, 1], [-1, 0, 1], [1, 0, -1], [-1, 0, -1],
    ];

    useFrame(({ clock }, delta) => {
        const body = bodyRef.current;
        if (!body) return;

        const dt = Math.min(0.05, delta);

        const quaternion = quaternionRef.current;
        const worldFLoatPoint = worldFloatPointRef.current;

        const t = clock.elapsedTime;
        const position = body.translation();
        const rotation = body.rotation();
        quaternion.set(rotation.x,rotation.y, rotation.z, rotation.w);

        for (const localFloatPoint of FLOAT_POINTS) {
            worldFLoatPoint.set(...localFloatPoint).applyQuaternion(quaternion).add(position);
            const depth = WaterUtils.getWaterHeight(worldFLoatPoint.x, worldFLoatPoint.z, t) - worldFLoatPoint.y;
            if (depth > 0) {
                const lift = Math.min(depth, 1.25) * 25; // buoyancy strength
                body.applyImpulseAtPoint({ x: 0, y: lift * dt, z: 0 }, worldFLoatPoint, true);
            }
        }
    })

    return (
        <RigidBody ref={bodyRef} colliders={"cuboid"} linearDamping={0.8} angularDamping={1.2}>
            <mesh>
                <boxGeometry args={[2, 1, 2]} />
                <meshStandardMaterial color={"orange"} />
            </mesh>
        </RigidBody>
    );
}

/* ------------------------------------------------------------------------------------------ */

export default function WaterScene() {

    return (
        <>
            <Physics debug>
                <Ocean size={200} segments={1024}/>
                <Floater/>
            </Physics>

            <OrbitControls/>
            <Environment preset={"dawn"}/>
        </>
    );
}