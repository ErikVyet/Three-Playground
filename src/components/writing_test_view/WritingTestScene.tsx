import { grey } from "@mui/material/colors";
import { CameraControls, CameraControlsImpl, useGLTF } from "@react-three/drei";
import { useContext, useEffect, useRef, useState, type RefObject } from "react";
import { DoubleSide, MathUtils, type Mesh, type MeshPhysicalMaterial, type MeshStandardMaterial } from "three";
import { type GLTF } from "three-stdlib";
import type { Vector3Array } from "../../constants/types";
import { Physics, RapierRigidBody, RigidBody, type IntersectionEnterPayload } from "@react-three/rapier";
import { ActiveCollisionTypes } from "@dimforge/rapier3d-compat";
import { useFrame } from "@react-three/fiber";
import { BRUSH_LOWER_SPEED, BRUSH_MOVING_SPEED } from "../../constants/scene";
import { WritingTestContext } from "../../contexts/WritingTestContext";
import usePaperInkCanvas from "../../hooks/usePaperInkCanvas";

type GLTFBrushResult = GLTF & {
    nodes: {
        Object_6: Mesh
        Object_7: Mesh
        Object_9: Mesh
        Object_11: Mesh
        Object_13: Mesh
        Object_4: Mesh
    }
    materials: {
        ['.019']: MeshStandardMaterial
        ['.017']: MeshStandardMaterial
        ['.018']: MeshStandardMaterial
        material: MeshStandardMaterial
    }
}

type BrushProps = {
    position?: Vector3Array,
    rotation?: Vector3Array,
    scale?: number | Vector3Array,
    surfaceRef?: RefObject<Mesh>,
    intersectionOffsets?: Vector3Array
}

function Brush(props: BrushProps) {
    const writingTestContext = useContext(WritingTestContext);
    if (!writingTestContext) return null;
    const { isWriting } = writingTestContext;

    const { nodes, materials } = useGLTF("/models/chinese-calligraphy-brush.glb") as unknown as GLTFBrushResult;
    
    const { surfaceRef, intersectionOffsets = [0, 0, 0] } = props;

    const brushRef = useRef<RapierRigidBody>(null!);

    // Compute the brush's new position and rotation every frame
    useFrame(({ raycaster, camera, pointer }, delta) => {
        const brush = brushRef.current;
        const surface = surfaceRef?.current;
        if (!brush || !surface) return;

        raycaster.setFromCamera(pointer, camera);
        const intersections = raycaster.intersectObject(surface);
        if (intersections && intersections.length > 0) {
            const intersectedPoint = intersections[0].point.add({
                x: intersectionOffsets[0],
                y: intersectionOffsets[1],
                z: intersectionOffsets[2]
            });
            const currentPosition = brush.translation();
            
            const dt = Math.min(0.05, delta);
            const movementAlpha = 1 - Math.exp(-BRUSH_MOVING_SPEED * dt);
            const lowerAlpha = 1 - Math.exp(-BRUSH_LOWER_SPEED * dt);

            let targetY: number;
            if (isWriting) {
                targetY = MathUtils.lerp(currentPosition.y, -0.06, lowerAlpha);
            }
            else {
                targetY = MathUtils.lerp(currentPosition.y, 0, lowerAlpha);
            }
            const targetX = MathUtils.lerp(currentPosition.x, intersectedPoint.x, movementAlpha);
            const targetZ = MathUtils.lerp(currentPosition.z, intersectedPoint.z, movementAlpha);

            brush.setNextKinematicTranslation({ x: targetX, y: targetY, z: targetZ });
        }
    });

    return (
        <RigidBody ref={brushRef} name={"brush"} type={"kinematicPosition"} colliders={"hull"} activeCollisionTypes={ActiveCollisionTypes.KINEMATIC_FIXED} ccd>
            <group {...props} rotation={[0, 0, -Math.PI / 8]} dispose={null}>
                <group position={[0, 0.133, -0.001]} rotation={[-1.728, 0, 0]} scale={0.1}>
                    <mesh geometry={nodes.Object_6.geometry} material={materials['.019']} castShadow receiveShadow/>
                    <mesh geometry={nodes.Object_7.geometry} material={materials['.019']} castShadow receiveShadow/>
                </group>
                <mesh geometry={nodes.Object_4.geometry} material={materials.material} castShadow receiveShadow/>
                <mesh geometry={nodes.Object_9.geometry} material={materials['.017']} position={[0, 0.107, -0.001]} rotation={[-1.728, 0, 0]} scale={0.1} castShadow receiveShadow/>
                <mesh geometry={nodes.Object_11.geometry} material={materials['.018']} position={[0, -0.168, 0.001]} rotation={[-1.728, 0, 0]} scale={0.1} castShadow receiveShadow/>
                <mesh geometry={nodes.Object_13.geometry} material={materials['.017']} position={[0, -0.101, 0.001]} rotation={[-1.728, 0, 0]} scale={0.1} castShadow receiveShadow/>
            </group>
        </RigidBody>
    );
}

/* ------------------------------------------------------------------------------------------------- */

type GLTFInkBottleResult = GLTF & {
    nodes: {
        Object_2: Mesh
        Object_4: Mesh
    }
    materials: {
        aiStandardSurface1SG: MeshPhysicalMaterial
        aiStandardSurface3SG: MeshStandardMaterial
    }
}

type InkBottleProps = {
    position?: Vector3Array,
    rotation?: Vector3Array,
    scale?: number | Vector3Array
}

function InkBottle(props: InkBottleProps) {
    const writingTestContext = useContext(WritingTestContext);
    if (!writingTestContext) return null;
    const { color, setInk } = writingTestContext;

    const { nodes, materials } = useGLTF("/models/ink-bottle.glb") as unknown as GLTFInkBottleResult;

    const handleIntersectionEnter = (payload: IntersectionEnterPayload) => {
        const objName = payload.other.rigidBodyObject?.name;
        if (objName !== "brush") return;

        setInk(prev => Math.min(100, prev + 10));
    };

    return (
        <RigidBody type={"fixed"} colliders={"hull"} activeCollisionTypes={ActiveCollisionTypes.KINEMATIC_FIXED} sensor ccd onIntersectionEnter={handleIntersectionEnter}>
            <group {...props} dispose={null}>
                <group position={[-0.043, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <mesh geometry={nodes.Object_2.geometry} material={materials.aiStandardSurface1SG} receiveShadow castShadow/>
                    <mesh geometry={nodes.Object_4.geometry} receiveShadow castShadow>
                        <meshStandardMaterial {...materials.aiStandardSurface3SG} color={color}/>
                    </mesh>
                </group>
            </group>
        </RigidBody>
    );
}

/* ------------------------------------------------------------------------------------------------- */

type GLTFDeskSetResult = GLTF & {
    nodes: {
        ['Desk-Door_02_Desk_0']: Mesh
        ['Desk-Door_01_Desk_0']: Mesh
        Desk_Desk_0: Mesh
        ['Office-Chair_Office-Chair_0']: Mesh
        ['Table-Lamp_Table-Lamp_0']: Mesh
        ['Lamp-Decorative_03_Lamp_Decorative_0']: Mesh
        ['Photography_Type1_Photography-Type_1_0']: Mesh
        ['Book-Type1_Book-Type_1_0']: Mesh
        ['Book-Type2_Book-Type_2_0']: Mesh
        ['Photography_Type2_Photography-Type_2_0']: Mesh
    }
    materials: {
        Desk: MeshStandardMaterial
        ['Office-Chair']: MeshStandardMaterial
        ['Table-Lamp']: MeshStandardMaterial
        Lamp_Decorative: MeshPhysicalMaterial
        ['Photography-Type_1']: MeshStandardMaterial
        ['Book-Type_1']: MeshStandardMaterial
        ['Book-Type_2']: MeshStandardMaterial
        ['Photography-Type_2']: MeshStandardMaterial
    }
}

type DeskSetProps = {
    deskSurfaceRef?: RefObject<Mesh>
}

function DeskSet({ deskSurfaceRef }: DeskSetProps) {
    const { nodes, materials } = useGLTF("/models/desk-set.glb") as unknown as GLTFDeskSetResult;

    return (
        <group dispose={null}>
            <mesh ref={deskSurfaceRef} position={[0, 0.817, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[1.5, 0.5, 32, 32]} />
                <meshBasicMaterial color={"green"} opacity={0} transparent />
            </mesh>
            <group position={[-1.29, 0, -0.844]} rotation={[-Math.PI / 2, 0, 0]} scale={0.001}>
                <group rotation={[Math.PI / 2, 0, 0]}>
                    <group position={[1287.773, 786.161, 833.715]} rotation={[-Math.PI / 2, 0, 0]}>
                        <group position={[360.063, -34.263, -77.9]}>
                            <mesh geometry={nodes['Desk-Door_01_Desk_0'].geometry} material={materials.Desk} position={[360.062, 25.21, 77.9]} castShadow receiveShadow />
                        </group>
                        <group position={[-360.062, -26.253, -77.9]}>
                            <mesh geometry={nodes['Desk-Door_02_Desk_0'].geometry} material={materials.Desk} position={[360.062, 25.21, 77.9]} castShadow receiveShadow />
                        </group>
                        <mesh geometry={nodes.Desk_Desk_0.geometry} material={materials.Desk} castShadow receiveShadow />
                    </group>
                    <group position={[1468.742, 0, 1477.194]} rotation={[-Math.PI / 2, 0, 0.96]}>
                        <mesh geometry={nodes['Office-Chair_Office-Chair_0'].geometry} material={materials['Office-Chair']} position={[-16.848, 2.917, 461.853]} castShadow receiveShadow />
                    </group>
                    <group position={[1891.646, 1021.561, 668.307]} rotation={[Math.PI, -0.313, Math.PI]} scale={0.838}>
                        <group position={[69.681, 160.084, 0.169]} rotation={[-Math.PI / 2, 0, -2.407]} scale={0.624}>
                            <mesh geometry={nodes['Lamp-Decorative_03_Lamp_Decorative_0'].geometry} material={materials.Lamp_Decorative} position={[0, 0, 640.943]} castShadow receiveShadow />
                        </group>
                        <mesh geometry={nodes['Table-Lamp_Table-Lamp_0'].geometry} material={materials['Table-Lamp']} position={[21.832, 64.609, -612.305]} castShadow receiveShadow />
                    </group>
                    <mesh geometry={nodes['Book-Type1_Book-Type_1_0'].geometry} material={materials['Book-Type_1']} position={[1910.513, 817.679, 947.855]} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow />
                    <mesh geometry={nodes['Book-Type2_Book-Type_2_0'].geometry} material={materials['Book-Type_2']} position={[1902.696, 860.16, 947.855]} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow />
                    <mesh geometry={nodes['Photography_Type1_Photography-Type_1_0'].geometry} material={materials['Photography-Type_1']} position={[850.093, 815.947, 645.349]} rotation={[-0.581, 0.114, -1.496]} castShadow receiveShadow />
                    <mesh geometry={nodes['Photography_Type2_Photography-Type_2_0'].geometry} material={materials['Photography-Type_2']} position={[681.144, 921.938, 581.522]} rotation={[2.879, -0.059, 3.126]} scale={1.17} castShadow receiveShadow />
                </group>
            </group>
        </group>
    );
}

/* ------------------------------------------------------------------------------------------------- */

type PaperSheetProps = {
    width?: number,
    height?: number,
    segsX?: number,
    segsY?: number,
    position?: Vector3Array,
    rotation?: Vector3Array
}

function PaperSheet({ width = 0.3, height = 0.4, segsX = 16, segsY = 20, position, rotation }: PaperSheetProps) {
    const writingTestContext = useContext(WritingTestContext);
    if (!writingTestContext) return null;
    const { isWriting, color, lineWidth, infiniteInk, ink, setInk, reset } = writingTestContext;

    const { texture, startStroke, continueStroke, endStroke } = usePaperInkCanvas(width, height, 1024, color, lineWidth, ink / 100, reset);

    const paperRef = useRef<Mesh>(null!);
    const wasDrawingRef = useRef(false);

    const [touched, setTouched] = useState(false);

    useEffect(() => {
        if (infiniteInk || !isWriting || !touched) return;

        const interval = setInterval(() => {
            setInk(prev => Math.max(0, prev - 1));
        }, 250 - lineWidth / 8);
        
        return () => { clearInterval(interval); }
    }, [isWriting, touched, infiniteInk]);

    useFrame(({ raycaster, camera, pointer }) => {
        const paper = paperRef.current;
        if (!paper) return;

        const canDraw = isWriting && touched;

        if (!canDraw) {
            if (wasDrawingRef.current) {
                endStroke();
                wasDrawingRef.current = false;
            }
            return;
        }

        raycaster.setFromCamera(pointer, camera);
        const intersections = raycaster.intersectObject(paper);
        if (intersections.length > 0) {
            const { uv } = intersections[0];
            if (uv) {
                if (!wasDrawingRef.current) {
                    startStroke(uv.x, uv.y);
                    wasDrawingRef.current = true;
                } 
                else {
                    continueStroke(uv.x, uv.y);
                }
            }
        } 
        else if (wasDrawingRef.current) {
            endStroke();
            wasDrawingRef.current = false;
        }
    });
    
    const handleIntersectionEnter = () => setTouched(true);
    const handleIntersectionExit = () => setTouched(false);

    return (
        <RigidBody type={"fixed"} colliders={"cuboid"} activeCollisionTypes={ActiveCollisionTypes.KINEMATIC_FIXED} sensor ccd onIntersectionEnter={handleIntersectionEnter} onIntersectionExit={handleIntersectionExit}>
            <mesh ref={paperRef} position={position} rotation={rotation} castShadow receiveShadow>
                <planeGeometry args={[width, height, segsX, segsY]}/>
                <meshStandardMaterial map={texture} color={"#f8f6f0"} roughness={0.85} metalness={0.0} side={DoubleSide} />
            </mesh>
        </RigidBody>
    );
}

/* ------------------------------------------------------------------------------------------------- */

export default function WritingTestScene() {
    const cameraControlsRef = useRef<CameraControlsImpl>(null!);
    const deskSurfaceRef = useRef<Mesh>(null!);

    useEffect(() => {
        const cameraControls = cameraControlsRef.current;
        if (!cameraControls) return;

        cameraControls.setLookAt(0, 1.25, 0.25, 0, 0, -0.5, true);
    }, [cameraControlsRef.current]);

    return (
        <>
            <ambientLight intensity={1}/>
            <spotLight intensity={10} distance={3} angle={Math.PI / 6} position={[0, 3, 0]} shadow-normalBias={0.1} shadow-mapSize={[4096, 4096]} castShadow/>
            <CameraControls ref={cameraControlsRef} enabled={false}/>
            
            <Physics>
                <Brush position={[0.25, 1, 0.01]} scale={0.75} surfaceRef={deskSurfaceRef} intersectionOffsets={[-0.2, 0, -0.01]}/>
                <InkBottle position={[0.23, 0.814, -0.1]} scale={0.06}/>
                <PaperSheet position={[0, 0.817, 0]} rotation={[-Math.PI / 2, 0, 0]}/>
                <DeskSet deskSurfaceRef={deskSurfaceRef}/>
            </Physics>
            <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                <planeGeometry args={[1000, 1000, 256, 256]}/>
                <meshStandardMaterial color={grey[400]} metalness={0.5} roughness={0.2}/>
            </mesh>
        </>
    );
}

useGLTF.preload("/models/chinese-calligraphy-brush.glb");
useGLTF.preload("/models/ink-bottle.glb");
useGLTF.preload("/models/desk-set.glb");