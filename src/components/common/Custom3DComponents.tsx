import { useRef, type ReactNode, type RefObject } from "react"
import type { Vector2Array, Vector3Array } from "../../constants/types"
import { DoubleSide, MathUtils, Mesh, MeshBasicMaterial, type Group } from "three"
import { grey } from "@mui/material/colors"
import { Billboard, Edges, Text } from "@react-three/drei"
import { useFrame } from "@react-three/fiber"

type CommonProps = {
    position: Vector3Array,
    rotation?: Vector3Array,
    scale?: number
}

/* ---------------------------------------------------------------------------------------------------- */

type TextBillboardProps = {
    size: Vector2Array,
    ref?: RefObject<Group>,
    children: ReactNode,
    fontSize: number,
    color?: string,
    edge?: boolean,
    edgeColor?: string,
    follow?: boolean,
    visible?: boolean
}

export function TextBillboard({ position, rotation = [0, 0, 0], scale = 1, size, ref, children, fontSize, color = grey[900], edge = true, edgeColor = "white", follow = false, visible = true }: CommonProps & TextBillboardProps) {
    return (
        <Billboard ref={ref} position={position} rotation={rotation} scale={scale} visible={visible} follow={follow}>
            <mesh>
                <planeGeometry args={[...size, 32, 32]} />
                <meshBasicMaterial color={color} />
                <Edges color={edgeColor} visible={edge}/>
            </mesh>
            <Text position={[0, 0, 0.0001]} font={"/fonts/SourceCodePro-Regular.ttf"} fontSize={fontSize} anchorX={"center"} anchorY={"middle"} textAlign={"center"}>
                {children}
            </Text>
        </Billboard>
    );
}

/* ---------------------------------------------------------------------------------------------------- */

type PulsingOrbProps = {
    radius: number,
    pulsingScale: number,
    pulsingSpeed?: number,
    color?: string,
    visible?: boolean
}

export function PulsingOrb({ position, rotation = [0, 0, 0], scale = 1, radius, pulsingScale, pulsingSpeed = 4.5, color = "white", visible = true }: CommonProps & PulsingOrbProps) {
    const orbMaterialRef = useRef<MeshBasicMaterial>(null!);
    const ringRef = useRef<Mesh>(null!);
    const ringMaterialRef = useRef<MeshBasicMaterial>(null!);
    const ringTargetScaleRef = useRef(1);
    const targetOpacityRef = useRef(1);

    useFrame((_, delta) => {
        const orbMaterial = orbMaterialRef.current;
        const ring = ringRef.current;
        const ringMaterial = ringMaterialRef.current;
        if (!orbMaterial || !ring || !ringMaterial) return;

        const dt = Math.min(delta, 0.05);

        const alpha = 1 - Math.exp(-pulsingSpeed * dt);
        if (ringTargetScaleRef.current < pulsingScale - 0.01) {
            ringTargetScaleRef.current = MathUtils.lerp(ringTargetScaleRef.current, pulsingScale, alpha);
            targetOpacityRef.current = MathUtils.lerp(targetOpacityRef.current, 0, alpha);
        }
        else {
            ringTargetScaleRef.current = 1;
            targetOpacityRef.current = 1;
        }
        orbMaterial.opacity = targetOpacityRef.current;
        ring.scale.set(ringTargetScaleRef.current, ringTargetScaleRef.current, 1);   
        ringMaterial.opacity = targetOpacityRef.current;
    });

    return (
        <Billboard position={position} rotation={rotation} scale={scale} visible={visible}>
            <mesh>
                <sphereGeometry args={[radius, 128, 128]}/>
                <meshBasicMaterial ref={orbMaterialRef} color={color} opacity={0.8} depthTest={false} depthWrite={false} transparent/>
            </mesh>
            <mesh ref={ringRef} rotation={[0, 0, 0]}>
                <ringGeometry args={[radius + 0.5, radius + 0.8]}/>
                <meshBasicMaterial ref={ringMaterialRef} color={color} opacity={0.8} side={DoubleSide} depthTest={false} depthWrite={false} transparent/>
            </mesh>
        </Billboard>
    );
}

/* ---------------------------------------------------------------------------------------------------- */
