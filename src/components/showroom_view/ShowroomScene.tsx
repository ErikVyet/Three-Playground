import { amber } from "@mui/material/colors";
import { CameraControls, Edges, useGLTF, type EdgesRef } from "@react-three/drei";
import { MathUtils, type Mesh, type MeshStandardMaterial } from "three";
import { type GLTF } from "three-stdlib";
import type { Vector3Array } from "../../constants/types";
import { useContext, useEffect, useRef, useState } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { ShowroomContext } from "../../contexts/ShowroomContext";

type AirConditionerProps = {
    position?: Vector3Array,
    rotation?: Vector3Array,
    scale?: number | Vector3Array
}

type GLTFIndoorUnitResult = GLTF & {
    nodes: {
        RoomToom: Mesh
        CrossFlow: Mesh
        DrainPan: Mesh
        CoppeTubes: Mesh
        ['GPU-gpu-1-back']: Mesh
        ['GPU-gpu-1-side']: Mesh
        ['GPU-gpu-1-front-shiny']: Mesh
        ['GPU-gpu-1-front']: Mesh
        SideCover: Mesh
        Cover: Mesh
        InsideCover: Mesh
        BoxCover: Mesh
        MountingPlate: Mesh
        HorizontalARFLow: Mesh
        FrontPanel: Mesh
    }
    materials: {
        RoomToom: MeshStandardMaterial
        CrossFlow: MeshStandardMaterial
        DrainPan: MeshStandardMaterial
        CoppeTubes: MeshStandardMaterial
        ['gpu-1-back']: MeshStandardMaterial
        ['gpu-1-side']: MeshStandardMaterial
        ['gpu-1-front-shiny']: MeshStandardMaterial
        ['gpu-1-front']: MeshStandardMaterial
        SideCover: MeshStandardMaterial
        ['Mat.5']: MeshStandardMaterial
        InsideCover2: MeshStandardMaterial
        InsideCover: MeshStandardMaterial
        MountingPlate: MeshStandardMaterial
        HorizontalARFLow: MeshStandardMaterial
        FrontPanel: MeshStandardMaterial
    }
}

function AirConditionerIndoorUnit(props: AirConditionerProps) {
    const showroomContext = useContext(ShowroomContext);
    if (!showroomContext) return null;
    const { selectedUnit, setSelectedUnit } = showroomContext;

    const { nodes, materials } = useGLTF("/models/air-conditioner-indoor-unit-v2.glb") as unknown as GLTFIndoorUnitResult;

    const coverEdgesRef = useRef<Map<string, EdgesRef | null>>(new Map());

    const [isHovering, setIsHovering] = useState(false);

    useFrame((_, delta) => {
        const dt = Math.min(delta, 0.05);

        for (const coverEdges of coverEdgesRef.current.values()) {
            if (!coverEdges) continue;

            const alpha = 1 - Math.exp(-15 * dt);
            const currentOpacity = coverEdges.material.opacity;
            let targetOpacity: number;
            if (isHovering || selectedUnit === "indoor") {
                targetOpacity = MathUtils.lerp(currentOpacity, 1, alpha);
            }
            else {
                targetOpacity = MathUtils.lerp(currentOpacity, 0, alpha);
            }
            coverEdges.material.opacity = targetOpacity;
        }
    });

    const handlePointerOverUnit = () => {
        setIsHovering(true);
        document.documentElement.style.cursor = "pointer";
    };
    const handlePointerOutUnit = () => {
        setIsHovering(false);
        document.documentElement.style.cursor = "default";
    };
    const handleUnitClick = (event: ThreeEvent<MouseEvent>) => {
        event.stopPropagation();
        setSelectedUnit(prev => prev === "indoor" ? null : "indoor");
    };

    return (
        <group {...props} dispose={null} onPointerOver={handlePointerOverUnit} onPointerOut={handlePointerOutUnit} onClick={handleUnitClick}>
            <group position={[0.004, 0.005, -0.014]}>
                <mesh geometry={nodes.RoomToom.geometry} material={materials.RoomToom} />
                <mesh geometry={nodes.CrossFlow.geometry} material={materials.CrossFlow} position={[-0.051, -0.047, 0.014]} rotation={[0, -1.571, 0]} />
                <mesh geometry={nodes.DrainPan.geometry} material={materials.DrainPan} position={[-0.057, 0, -0.004]} scale={[-1, -1, 1]} />
                <mesh geometry={nodes.CoppeTubes.geometry} material={materials.CoppeTubes} position={[-0.052, 0.029, -0.033]} />
            </group>
            <group position={[-0.049, -0.033, 0]}>
                <group position={[0.401, 0.048, 0.083]} rotation={[-Math.PI / 2, -Math.PI / 2, 0]} scale={100}>
                    <mesh geometry={nodes['GPU-gpu-1-back'].geometry} material={materials['gpu-1-back']} />
                    <mesh geometry={nodes['GPU-gpu-1-side'].geometry} material={materials['gpu-1-side']} />
                    <mesh geometry={nodes['GPU-gpu-1-front-shiny'].geometry} material={materials['gpu-1-front-shiny']} />
                    <mesh geometry={nodes['GPU-gpu-1-front'].geometry} material={materials['gpu-1-front']} />
                </group>
                <mesh geometry={nodes.InsideCover.geometry} material={materials.InsideCover2} position={[0.225, 0.026, 0.038]} />
                <mesh geometry={nodes.BoxCover.geometry} material={materials.InsideCover} position={[0.403, 0.046, 0.098]} />
                <mesh geometry={nodes.MountingPlate.geometry} material={materials.MountingPlate} position={[-0.032, -0.013, 0.028]} />
                <mesh geometry={nodes.SideCover.geometry} material={materials.SideCover} position={[0.049, 0.022, 0.013]} >
                    <Edges ref={(edges) => {
                        if (!edges) return;
                        coverEdgesRef.current.set(edges.uuid, edges);
                    }} color={"gold"} lineWidth={6} opacity={0} transparent/>
                </mesh>
                <mesh geometry={nodes.Cover.geometry} material={materials['Mat.5']} position={[0.049, 0.022, 0.02]} >
                    <Edges ref={(edges) => {
                        if (!edges) return;
                        coverEdgesRef.current.set(edges.uuid, edges);
                    }} color={"gold"} lineWidth={6} opacity={0} transparent/>
                </mesh>
                <mesh geometry={nodes.HorizontalARFLow.geometry} material={materials.HorizontalARFLow} position={[0.046, -0.093, 0.024]} rotation={[-0.012, 0, 0]} >
                    <Edges ref={(edges) => {
                        if (!edges) return;
                        coverEdgesRef.current.set(edges.uuid, edges);
                    }} color={"gold"} lineWidth={6} opacity={0} transparent/>
                </mesh>
                <mesh geometry={nodes.FrontPanel.geometry} material={materials.FrontPanel} position={[0.048, 0.053, 0.094]} >
                    <Edges ref={(edges) => {
                        if (!edges) return;
                        coverEdgesRef.current.set(edges.uuid, edges);
                    }} color={"gold"} lineWidth={6} opacity={0} transparent/>
                </mesh>
            </group>
        </group>
    );
}

type GLTFOutdoorUnitResult = GLTF & {
    nodes: {
        Fan: Mesh
        Tacticle_Fan: Mesh
        WirningHarness: Mesh
        CondenserCoil: Mesh
        FloorInside: Mesh
        PlateMetal: Mesh
        ['4WayValve']: Mesh
        TrucQuay: Mesh
        PCB_HotBox: Mesh
        TerminalBlock: Mesh
        Hot_Front_Cover: Mesh
        Hot_Top_Cover: Mesh
        Hot_Side_Cover: Mesh
        Hot_All_Cover: Mesh
    }
    materials: {
        Fan: MeshStandardMaterial
        Tacticle_Fan: MeshStandardMaterial
        WirningHarness: MeshStandardMaterial
        CondenserCoil: MeshStandardMaterial
        FloorInside: MeshStandardMaterial
        PlateMetal: MeshStandardMaterial
        ['4WayValve']: MeshStandardMaterial
        PCB_HotBox: MeshStandardMaterial
        TerminalBlock: MeshStandardMaterial
        Hot_Front_Cover: MeshStandardMaterial
        Hot_Top_Cover: MeshStandardMaterial
        Hot_Side_Cover: MeshStandardMaterial
        Hot_All_Cover: MeshStandardMaterial
    }
}

function AirConditionerOutdoorUnit(props: AirConditionerProps) {
    const showroomContext = useContext(ShowroomContext);
    if (!showroomContext) return null;
    const { selectedUnit, setSelectedUnit, enableOutdoorUnitXRay, outdoorUnitOpacity } = showroomContext;

    const { nodes, materials } = useGLTF("/models/air-conditioner-outdoor-unit-v2.glb") as unknown as GLTFOutdoorUnitResult;

    const coverEdgesRef = useRef<Map<string, EdgesRef | null>>(new Map());
    const coverMaterialsRef = useRef<Map<string, MeshStandardMaterial | null>>(new Map());

    const [isHovering, setIsHovering] = useState(false);

    useEffect(() => {
        if (enableOutdoorUnitXRay) return;

        for (const coverMaterial of coverMaterialsRef.current.values()) {
            if (!coverMaterial) continue;

            coverMaterial.opacity = 1;
        }
    }, [enableOutdoorUnitXRay]);

    useFrame((_, delta) => {
        const dt = Math.min(delta, 0.05);

        for (const coverEdges of coverEdgesRef.current.values()) {
            if (!coverEdges) continue;

            const alpha = 1 - Math.exp(-15 * dt);
            const currentOpacity = coverEdges.material.opacity;
            let targetOpacity: number;
            if ((isHovering || selectedUnit === "outdoor") && !enableOutdoorUnitXRay) {
                targetOpacity = MathUtils.lerp(currentOpacity, 1, alpha);
            }
            else {
                targetOpacity = MathUtils.lerp(currentOpacity, 0, alpha);
            }
            coverEdges.material.opacity = targetOpacity;
        }
    });

    useFrame((_, delta) => {
        if (!enableOutdoorUnitXRay) return;

        const dt = Math.min(delta, 0.05);

        for (const coverMaterial of coverMaterialsRef.current.values()) {
            if (!coverMaterial) continue;

            const alpha = 1 - Math.exp(-15 * dt);
            const currentOpacity = coverMaterial.opacity;
            const targetCoverOpacity = MathUtils.lerp(currentOpacity, outdoorUnitOpacity, alpha);

            coverMaterial.opacity = targetCoverOpacity;
        }
    });

    const handlePointerOverUnit = () => {
        setIsHovering(true);
        document.documentElement.style.cursor = "pointer";
    };
    const handlePointerOutUnit = () => {
        setIsHovering(false);
        document.documentElement.style.cursor = "default";
    };
    const handleUnitClick = (event: ThreeEvent<MouseEvent>) => {
        event.stopPropagation();
        setSelectedUnit(prev => prev === "outdoor" ? null : "outdoor");
    };

    return (
        <group {...props} dispose={null} onPointerOver={handlePointerOverUnit} onPointerOut={handlePointerOutUnit} onClick={handleUnitClick}>
            <mesh geometry={nodes.Fan.geometry} material={materials.Fan} position={[-0.145, 0.007, -0.02]} rotation={[-Math.PI, 0, -Math.PI]} castShadow receiveShadow />
            <mesh geometry={nodes.Tacticle_Fan.geometry} material={materials.Tacticle_Fan} position={[-0.145, -0.226, -0.047]} castShadow receiveShadow />
            <mesh geometry={nodes.WirningHarness.geometry} material={materials.WirningHarness} position={[0.148, -0.068, -0.213]} castShadow receiveShadow />
            <mesh geometry={nodes.CondenserCoil.geometry} material={materials.CondenserCoil} position={[-0.13, -0.005, -0.074]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow />
            <mesh geometry={nodes.FloorInside.geometry} material={materials.FloorInside} position={[0.086, -0.112, -0.085]} castShadow receiveShadow />
            <mesh geometry={nodes.PlateMetal.geometry} material={materials.PlateMetal} position={[0.225, -0.23, -0.065]} castShadow receiveShadow />
            <mesh geometry={nodes['4WayValve'].geometry} material={materials['4WayValve']} position={[0.256, -0.223, -0.077]} castShadow receiveShadow />
            <mesh geometry={nodes.TrucQuay.geometry} material={nodes.TrucQuay.material} position={[0.198, -0.112, -0.074]} castShadow receiveShadow />
            <mesh geometry={nodes.PCB_HotBox.geometry} material={materials.PCB_HotBox} position={[0.187, 0.217, -0.007]} rotation={[0, 1.571, 0]} />
            <mesh geometry={nodes.TerminalBlock.geometry} material={materials.TerminalBlock} position={[0.063, 0.188, -0.017]} castShadow receiveShadow />
            <group position={[-0.023, -0.004, 0.092]}>
                <mesh geometry={nodes.Hot_Front_Cover.geometry} castShadow receiveShadow >
                    <meshStandardMaterial ref={(material) => {
                        if (!material) return;
                        coverMaterialsRef.current.set(material.uuid, material);
                    }} {...materials.Hot_Front_Cover} opacity={1} transparent/>
                </mesh>
                <mesh geometry={nodes.Hot_Front_Cover.geometry}>
                    <meshBasicMaterial visible={false}/>
                    <Edges ref={(edges) => {
                        if (!edges) return;
                        coverEdgesRef.current.set(edges.uuid, edges);
                    }} color={"gold"} lineWidth={6} opacity={0} transparent />
                </mesh>
            </group>
            <mesh geometry={nodes.Hot_Top_Cover.geometry} position={[-0.024, 0.238, -0.049]} castShadow receiveShadow >
                <meshStandardMaterial ref={(material) => {
                    if (!material) return;
                    coverMaterialsRef.current.set(material.uuid, material);
                }} {...materials.Hot_Top_Cover} transparent/>
                <Edges ref={(edges) => {
                    if (!edges) return;
                    coverEdgesRef.current.set(edges.uuid, edges);
                }} color={"gold"} lineWidth={6} opacity={0} transparent />
            </mesh>
            <mesh geometry={nodes.Hot_Side_Cover.geometry} position={[-0.398, -0.009, -0.052]} castShadow receiveShadow >
                <meshStandardMaterial ref={(material) => {
                    if (!material) return;
                    coverMaterialsRef.current.set(material.uuid, material);
                }} {...materials.Hot_Side_Cover} transparent/>
                <Edges ref={(edges) => {
                    if (!edges) return;
                    coverEdgesRef.current.set(edges.uuid, edges);
                }} color={"gold"} lineWidth={6} opacity={0} transparent />
            </mesh>
            <mesh geometry={nodes.Hot_All_Cover.geometry} position={[-0.003, -0.294, -0.052]} castShadow receiveShadow >
                <meshStandardMaterial {...materials.Hot_All_Cover} ref={(material) => {
                    if (!material) return;
                    coverMaterialsRef.current.set(material.uuid, material);
                }} opacity={1} transparent/>
                <Edges ref={(edges) => {
                    if (!edges) return;
                    coverEdgesRef.current.set(edges.uuid, edges);
                }} color={"gold"} lineWidth={6} opacity={0} transparent />
            </mesh>
        </group>
    );
}

/* ------------------------------------------------------------------------------------------------------------------- */

type GLTFOfficeRoomResult = GLTF & {
    nodes: {
        Object_156: Mesh
        Object_157: Mesh
        Object_158: Mesh
        Object_159: Mesh
        Object_160: Mesh
        Object_161: Mesh
        Object_162: Mesh
        Object_163: Mesh
        Object_164: Mesh
        Object_165: Mesh
        Object_166: Mesh
        Object_71: Mesh
        Object_72: Mesh
        Object_74: Mesh
        Object_75: Mesh
        Object_151: Mesh
        Object_121: Mesh
        Object_122: Mesh
        Object_103: Mesh
        Object_104: Mesh
        Object_148: Mesh
        Object_149: Mesh
        Object_153: Mesh
        Object_154: Mesh
        Object_81: Mesh
        Object_187: Mesh
        Object_193: Mesh
        Object_199: Mesh
        Object_177: Mesh
        Object_178: Mesh
        Object_179: Mesh
        Object_180: Mesh
        Object_181: Mesh
        Object_170: Mesh
        Object_171: Mesh
        Object_168: Mesh
        Object_128: Mesh
        Object_25: Mesh
        Object_26: Mesh
        Object_22: Mesh
        Object_23: Mesh
        Object_19: Mesh
        Object_20: Mesh
        Object_28: Mesh
        Object_29: Mesh
        Object_130: Mesh
        Object_131: Mesh
        Object_132: Mesh
        Object_134: Mesh
        Object_135: Mesh
        Object_136: Mesh
        Object_138: Mesh
        Object_139: Mesh
        Object_140: Mesh
        Object_77: Mesh
        Object_78: Mesh
        Object_79: Mesh
        Object_31: Mesh
        Object_32: Mesh
        Object_13: Mesh
        Object_14: Mesh
        Object_10: Mesh
        Object_11: Mesh
        Object_16: Mesh
        Object_17: Mesh
        Object_4: Mesh
        Object_5: Mesh
        Object_37: Mesh
        Object_38: Mesh
        Object_124: Mesh
        Object_7: Mesh
        Object_8: Mesh
        Object_106: Mesh
        Object_107: Mesh
        Object_108: Mesh
        Object_109: Mesh
        Object_111: Mesh
        Object_112: Mesh
        Object_113: Mesh
        Object_114: Mesh
        Object_116: Mesh
        Object_117: Mesh
        Object_118: Mesh
        Object_119: Mesh
        Object_44: Mesh
        Object_45: Mesh
        Object_46: Mesh
        Object_47: Mesh
        Object_88: Mesh
        Object_89: Mesh
        Object_90: Mesh
        Object_91: Mesh
        Object_93: Mesh
        Object_94: Mesh
        Object_95: Mesh
        Object_96: Mesh
        Object_100: Mesh
        Object_101: Mesh
        Object_98: Mesh
        Object_99: Mesh
        Object_83: Mesh
        Object_84: Mesh
        Object_85: Mesh
        Object_86: Mesh
        Object_49: Mesh
        Object_53: Mesh
        Object_55: Mesh
        Object_51: Mesh
        Object_189: Mesh
        Object_190: Mesh
        Object_191: Mesh
        Object_195: Mesh
        Object_196: Mesh
        Object_197: Mesh
        Object_201: Mesh
        Object_202: Mesh
        Object_203: Mesh
        Object_183: Mesh
        Object_184: Mesh
        Object_185: Mesh
        Object_62: Mesh
        Object_60: Mesh
        Object_69: Mesh
        Object_64: Mesh
        Object_65: Mesh
        Object_66: Mesh
        Object_67: Mesh
        Object_34: Mesh
        Object_35: Mesh
        Object_57: Mesh
        Object_58: Mesh
        Object_142: Mesh
        Object_143: Mesh
        Object_145: Mesh
        Object_146: Mesh
        Object_40: Mesh
        Object_41: Mesh
        Object_42: Mesh
        Object_173: Mesh
        Object_126: Mesh
    }
    materials: {
        ['Material.057']: MeshStandardMaterial
        ['Material.058']: MeshStandardMaterial
        ['Material.056']: MeshStandardMaterial
        ['Material.051']: MeshStandardMaterial
        ['Material.046']: MeshStandardMaterial
        ['Material.052']: MeshStandardMaterial
        ['Material.049']: MeshStandardMaterial
        ['Material.050']: MeshStandardMaterial
        ['Material.053']: MeshStandardMaterial
        ['Material.054']: MeshStandardMaterial
        ['Material.055']: MeshStandardMaterial
        ['Material.034']: MeshStandardMaterial
        ['Material.035']: MeshStandardMaterial
        ['Material.033']: MeshStandardMaterial
        ['Material.036']: MeshStandardMaterial
        ['Material.042']: MeshStandardMaterial
        ['Material.021']: MeshStandardMaterial
        ['Material.031']: MeshStandardMaterial
        ['Material.040']: MeshStandardMaterial
        ['Material.045']: MeshStandardMaterial
        ['Material.041']: MeshStandardMaterial
        ['Material.014']: MeshStandardMaterial
        ['Material.032']: MeshStandardMaterial
        ['Material.047']: MeshStandardMaterial
        ['Material.025']: MeshStandardMaterial
        ['Material.061']: MeshStandardMaterial
        ['Material.062']: MeshStandardMaterial
        ['Material.064']: MeshStandardMaterial
        ['Material.009']: MeshStandardMaterial
        ['Material.010']: MeshStandardMaterial
        ['Material.022']: MeshStandardMaterial
        ['Material.024']: MeshStandardMaterial
        ['Material.026']: MeshStandardMaterial
        ['Material.012']: MeshStandardMaterial
        ['Material.011']: MeshStandardMaterial
        ['Material.001']: MeshStandardMaterial
        ['Material.002']: MeshStandardMaterial
        ['Material.003']: MeshStandardMaterial
        ['Material.004']: MeshStandardMaterial
        material_0: MeshStandardMaterial
        ['Material.006']: MeshStandardMaterial
        ['Material.044']: MeshStandardMaterial
        ['Material.016']: MeshStandardMaterial
        ['Material.017']: MeshStandardMaterial
        ['Material.018']: MeshStandardMaterial
        ['Material.019']: MeshStandardMaterial
        ['Material.037']: MeshStandardMaterial
        mouse_body: MeshStandardMaterial
        put_normal_here: MeshStandardMaterial
        ['Material.038']: MeshStandardMaterial
        ['Material.020']: MeshStandardMaterial
        ['Material.063']: MeshStandardMaterial
        ['Material.059']: MeshStandardMaterial
        ['Material.065']: MeshStandardMaterial
        ['Material.317']: MeshStandardMaterial
        ['Material.023']: MeshStandardMaterial
        ['Material.027']: MeshStandardMaterial
        ['Material.028']: MeshStandardMaterial
        material: MeshStandardMaterial
        ['Material.008']: MeshStandardMaterial
        ['Material.007']: MeshStandardMaterial
        ['Material.013']: MeshStandardMaterial
        ['Material.030']: MeshStandardMaterial
        ['Material.015']: MeshStandardMaterial
        ['Material.029']: MeshStandardMaterial
        beda: MeshStandardMaterial
        ['Material.005']: MeshStandardMaterial
        ['Material.048']: MeshStandardMaterial
        ['Material.039']: MeshStandardMaterial
        ['Material.043']: MeshStandardMaterial
    }
}

function OfficeRoom() {
    const { nodes, materials } = useGLTF("/models/office-room.glb") as unknown as GLTFOfficeRoomResult;
    
    return (
        <group dispose={null}>
            <AirConditionerIndoorUnit position={[3.575, 1.75, 0]} rotation={[0, -Math.PI / 2, 0]}/>
            <AirConditionerOutdoorUnit position={[-1.5, 1.75, 4.04]}/>
            <group position={[3.523, 0.465, -0.99]} rotation={[Math.PI / 2, 0, 0]} scale={0.008}>
                <mesh geometry={nodes.Object_156.geometry} material={materials['Material.057']} castShadow receiveShadow/>
                <mesh geometry={nodes.Object_157.geometry} material={materials['Material.058']} castShadow receiveShadow/>
                <mesh geometry={nodes.Object_158.geometry} material={materials['Material.056']} castShadow receiveShadow/>
                <mesh geometry={nodes.Object_159.geometry} material={materials['Material.051']} castShadow receiveShadow/>
                <mesh geometry={nodes.Object_160.geometry} material={materials['Material.046']} castShadow receiveShadow/>
                <mesh geometry={nodes.Object_161.geometry} material={materials['Material.052']} castShadow receiveShadow/>
                <mesh geometry={nodes.Object_162.geometry} material={materials['Material.049']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_163.geometry} material={materials['Material.050']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_164.geometry} material={materials['Material.053']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_165.geometry} material={materials['Material.054']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_166.geometry} material={materials['Material.055']} castShadow receiveShadow />
            </group>
            <group position={[-2.911, 0.88, -1.989]} scale={[0.015, 0.461, 0.56]}>
                <mesh geometry={nodes.Object_71.geometry} material={materials['Material.034']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_72.geometry} material={materials['Material.035']} castShadow receiveShadow />
            </group>
            <group position={[-2.911, 0.973, -0.025]} scale={[0.015, 0.461, 0.56]}>
                <mesh geometry={nodes.Object_74.geometry} material={materials['Material.034']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_75.geometry} material={materials['Material.033']} castShadow receiveShadow />
            </group>
            <group position={[3.642, 0.879, 2.525]} rotation={[Math.PI, 0, Math.PI]} scale={[0.015, 0.461, 0.56]}>
                <mesh geometry={nodes.Object_121.geometry} material={materials['Material.034']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_122.geometry} material={materials['Material.042']} castShadow receiveShadow />
            </group>
            <group position={[3.176, -0.714, 3.464]} scale={[0.434, 0.263, 0.271]}>
                <mesh geometry={nodes.Object_103.geometry} material={materials['Material.021']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_104.geometry} material={materials['Material.031']} castShadow receiveShadow />
            </group>
            <group position={[-0.036, -0.681, 3.464]} scale={[0.434, 0.263, 0.271]}>
                <mesh geometry={nodes.Object_148.geometry} material={materials['Material.021']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_149.geometry} material={materials['Material.031']} castShadow receiveShadow />
            </group>
            <group position={[-0.351, 1.918, 3.745]} rotation={[Math.PI / 2, 0, Math.PI]} scale={0.207}>
                <mesh geometry={nodes.Object_153.geometry} material={materials['Material.040']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_154.geometry} material={materials['Material.045']} castShadow receiveShadow />
            </group>
            <group position={[-1.332, -0.03, 2.763]} rotation={[Math.PI, 0, 3.054]} scale={[0.003, 0.134, 0.168]}>
                <mesh geometry={nodes.Object_177.geometry} material={materials['Material.014']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_178.geometry} material={materials['Material.014']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_179.geometry} material={materials['Material.014']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_180.geometry} material={materials['Material.032']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_181.geometry} material={materials['Material.047']} castShadow receiveShadow />
            </group>
            <group position={[3.391, 0.539, -0.987]} scale={[0.139, 0.287, 0.172]}>
                <mesh geometry={nodes.Object_170.geometry} material={materials['Material.025']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_171.geometry} material={materials['Material.061']} castShadow receiveShadow />
            </group>
            <group position={[2.722, -0.211, 0.278]} rotation={[Math.PI, 0, Math.PI]} scale={[0.064, 0.002, 0.01]}>
                <mesh geometry={nodes.Object_25.geometry} material={materials['Material.009']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_26.geometry} material={materials['Material.010']} castShadow receiveShadow />
            </group>
            <group position={[2.603, -0.211, 1.48]} scale={[0.064, 0.002, 0.01]}>
                <mesh geometry={nodes.Object_22.geometry} material={materials['Material.009']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_23.geometry} material={materials['Material.010']} castShadow receiveShadow />
            </group>
            <group position={[-1.477, -0.211, -1.716]} rotation={[0, 1.571, 0]} scale={[0.064, 0.002, 0.01]}>
                <mesh geometry={nodes.Object_19.geometry} material={materials['Material.009']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_20.geometry} material={materials['Material.010']} castShadow receiveShadow />
            </group>
            <group position={[-1.898, -0.211, 0.278]} rotation={[Math.PI, 0, Math.PI]} scale={[0.064, 0.002, 0.01]}>
                <mesh geometry={nodes.Object_28.geometry} material={materials['Material.009']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_29.geometry} material={materials['Material.010']} castShadow receiveShadow />
            </group>
            <group position={[-1.855, -0.304, -0.146]} rotation={[-Math.PI, 1.407, -Math.PI]} scale={[0.185, 0.172, 0.185]}>
                <mesh geometry={nodes.Object_130.geometry} material={materials['Material.022']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_131.geometry} material={materials['Material.024']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_132.geometry} material={materials['Material.026']} castShadow receiveShadow />
            </group>
            <group position={[2.75, -0.304, -0.146]} rotation={[-Math.PI, 1.407, -Math.PI]} scale={[0.185, 0.172, 0.185]}>
                <mesh geometry={nodes.Object_134.geometry} material={materials['Material.022']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_135.geometry} material={materials['Material.024']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_136.geometry} material={materials['Material.026']} castShadow receiveShadow />
            </group>
            <group position={[2.721, -0.304, 1.914]} rotation={[0, -1.407, 0]} scale={[0.185, 0.172, 0.185]}>
                <mesh geometry={nodes.Object_138.geometry} material={materials['Material.022']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_139.geometry} material={materials['Material.024']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_140.geometry} material={materials['Material.026']} castShadow receiveShadow />
            </group>
            <group position={[-0.924, -0.304, -1.815]} rotation={[0, 0.862, 0]} scale={[0.185, 0.172, 0.185]}>
                <mesh geometry={nodes.Object_77.geometry} material={materials['Material.022']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_78.geometry} material={materials['Material.024']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_79.geometry} material={materials['Material.026']} castShadow receiveShadow />
            </group>
            <group position={[2.422, -0.605, 3.457]} scale={[1.485, 0.035, 0.307]}>
                <mesh geometry={nodes.Object_31.geometry} material={materials['Material.012']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_32.geometry} material={materials['Material.011']} castShadow receiveShadow />
            </group>
            <group position={[-1.923, -0.573, 0.476]} scale={[1, 0.05, 0.408]}>
                <mesh geometry={nodes.Object_13.geometry} material={materials['Material.001']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_14.geometry} material={materials['Material.002']} castShadow receiveShadow />
            </group>
            <group position={[2.656, -0.573, 1.283]} rotation={[Math.PI, 0, Math.PI]} scale={[1, 0.05, 0.408]}>
                <mesh geometry={nodes.Object_10.geometry} material={materials['Material.001']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_11.geometry} material={materials['Material.002']} castShadow receiveShadow />
            </group>
            <group position={[2.657, -0.573, 0.476]} scale={[1, 0.05, 0.408]}>
                <mesh geometry={nodes.Object_16.geometry} material={materials['Material.001']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_17.geometry} material={materials['Material.002']} castShadow receiveShadow />
            </group>
            <group position={[-1.675, -0.407, -1.836]} rotation={[0, -1.571, 0]} scale={[1, 0.05, 0.5]}>
                <mesh geometry={nodes.Object_4.geometry} material={materials['Material.003']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_5.geometry} material={materials['Material.004']} castShadow receiveShadow />
            </group>
            <group position={[1.211, -0.494, 3.457]} scale={[1.306, 0.035, 0.307]}>
                <mesh geometry={nodes.Object_37.geometry} material={materials.material_0} castShadow receiveShadow />
                <mesh geometry={nodes.Object_38.geometry} material={materials['Material.006']} castShadow receiveShadow />
            </group>
            <group position={[-2.527, -0.351, -2.127]} rotation={[0, -1.571, 0]} scale={[1, 0.05, 0.235]}>
                <mesh geometry={nodes.Object_7.geometry} material={materials['Material.003']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_8.geometry} material={materials['Material.004']} castShadow receiveShadow />
            </group>
            <group position={[2.708, 0.036, 0.409]} rotation={[Math.PI / 2, 0, Math.PI]} scale={0.062}>
                <mesh geometry={nodes.Object_106.geometry} material={materials['Material.016']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_107.geometry} material={materials['Material.017']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_108.geometry} material={materials['Material.018']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_109.geometry} material={materials['Material.019']} castShadow receiveShadow />
            </group>
            <group position={[2.618, 0.036, 1.333]} rotation={[Math.PI / 2, 0, 0]} scale={0.062}>
                <mesh geometry={nodes.Object_111.geometry} material={materials['Material.016']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_112.geometry} material={materials['Material.017']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_113.geometry} material={materials['Material.018']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_114.geometry} material={materials['Material.019']} castShadow receiveShadow />
            </group>
            <group position={[-1.633, 0.038, -1.756]} rotation={[Math.PI / 2, 0, -Math.PI / 2]} scale={0.062}>
                <mesh geometry={nodes.Object_116.geometry} material={materials['Material.016']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_117.geometry} material={materials['Material.017']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_118.geometry} material={materials['Material.018']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_119.geometry} material={materials['Material.019']} castShadow receiveShadow />
            </group>
            <group position={[-1.874, 0.036, 0.409]} rotation={[Math.PI / 2, 0, Math.PI]} scale={0.062}>
                <mesh geometry={nodes.Object_44.geometry} material={materials['Material.016']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_45.geometry} material={materials['Material.017']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_46.geometry} material={materials['Material.018']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_47.geometry} material={materials['Material.019']} castShadow receiveShadow />
            </group>
            <group position={[-2.221, -0.206, 0.28]} scale={0.007}>
                <mesh geometry={nodes.Object_88.geometry} material={materials['Material.037']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_89.geometry} material={materials.mouse_body} castShadow receiveShadow />
                <mesh geometry={nodes.Object_90.geometry} material={materials.put_normal_here} castShadow receiveShadow />
                <mesh geometry={nodes.Object_91.geometry} material={materials['Material.038']} castShadow receiveShadow />
            </group>
            <group position={[-1.497, -0.203, -2.044]} rotation={[0, -Math.PI / 2, 0]} scale={0.007}>
                <mesh geometry={nodes.Object_93.geometry} material={materials['Material.037']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_94.geometry} material={materials.mouse_body} castShadow receiveShadow />
                <mesh geometry={nodes.Object_95.geometry} material={materials.put_normal_here} castShadow receiveShadow />
                <mesh geometry={nodes.Object_96.geometry} material={materials['Material.038']} castShadow receiveShadow />
            </group>
            <group position={[2.946, -0.206, 1.485]} rotation={[-Math.PI, 0, -Math.PI]} scale={0.007}>
                <mesh geometry={nodes.Object_100.geometry} material={materials.put_normal_here} castShadow receiveShadow />
                <mesh geometry={nodes.Object_101.geometry} material={materials['Material.038']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_98.geometry} material={materials['Material.037']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_99.geometry} material={materials.mouse_body} castShadow receiveShadow />
            </group>
            <group position={[2.407, -0.206, 0.28]} scale={0.007}>
                <mesh geometry={nodes.Object_83.geometry} material={materials['Material.037']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_84.geometry} material={materials.mouse_body} castShadow receiveShadow />
                <mesh geometry={nodes.Object_85.geometry} material={materials.put_normal_here} castShadow receiveShadow />
                <mesh geometry={nodes.Object_86.geometry} material={materials['Material.038']} castShadow receiveShadow />
            </group>
            <group position={[3.083, -0.117, 1.364]} rotation={[0.056, -0.918, 0.045]}>
                <mesh geometry={nodes.Object_189.geometry} material={materials['Material.063']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_190.geometry} material={materials['Material.059']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_191.geometry} material={materials['Material.065']} castShadow receiveShadow />
            </group>
            <group position={[-1.504, -0.12, 0.311]} rotation={[0.131, -0.972, 0.379]}>
                <mesh geometry={nodes.Object_195.geometry} material={materials['Material.063']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_196.geometry} material={materials['Material.059']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_197.geometry} material={materials['Material.065']} castShadow receiveShadow />
            </group>
            <group position={[-2.784, 0.063, -2.37]} rotation={[-2.98, -0.825, -2.941]}>
                <mesh geometry={nodes.Object_201.geometry} material={materials['Material.063']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_202.geometry} material={materials['Material.059']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_203.geometry} material={materials['Material.065']} castShadow receiveShadow />
            </group>
            <group position={[2.281, -0.118, 0.491]} rotation={[2.638, -1.323, 2.484]}>
                <mesh geometry={nodes.Object_183.geometry} material={materials['Material.063']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_184.geometry} material={materials['Material.059']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_185.geometry} material={materials['Material.065']} castShadow receiveShadow />
            </group>
            <group position={[-1.74, 0.137, 3.496]} scale={[0.2, 0.075, 0.175]}>
                <mesh geometry={nodes.Object_64.geometry} material={materials['Material.023']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_65.geometry} material={materials['Material.027']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_66.geometry} material={materials['Material.028']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_67.geometry} material={materials.material} castShadow receiveShadow />
            </group>
            <group position={[-2.531, 0.14, -1.075]} scale={0.352}>
                <mesh geometry={nodes.Object_34.geometry} material={materials['Material.008']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_35.geometry} material={materials['Material.007']} castShadow receiveShadow />
            </group>
            <group position={[-1.733, 0.099, 3.512]} scale={[1.065, 0.352, 0.352]}>
                <mesh geometry={nodes.Object_57.geometry} material={materials['Material.008']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_58.geometry} material={materials['Material.007']} castShadow receiveShadow />
            </group>
            <group position={[1.012, 0.121, -2.873]} scale={[3, 1, 2.91]}>
                <mesh geometry={nodes.Object_142.geometry} material={materials['Material.013']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_143.geometry} material={materials['Material.030']} castShadow receiveShadow />
            </group>
            <group position={[-0.536, 0.12, -3.36]} scale={[3, 1, 2.91]}>
                <mesh geometry={nodes.Object_145.geometry} material={materials['Material.015']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_146.geometry} material={materials['Material.029']} castShadow receiveShadow />
            </group>
            <group position={[0.386, -11.353, -27.764]} scale={[3, 1, 2.91]}>
                <mesh geometry={nodes.Object_40.geometry} material={materials.beda} castShadow receiveShadow />
                <mesh geometry={nodes.Object_41.geometry} material={materials['Material.005']} castShadow receiveShadow />
                <mesh geometry={nodes.Object_42.geometry} material={materials['Material.048']} receiveShadow />
            </group>
            <mesh geometry={nodes.Object_151.geometry} material={materials['Material.036']} position={[-2.912, 0.674, 2.008]} scale={[0.015, 0.461, 0.56]} castShadow receiveShadow />
            <mesh geometry={nodes.Object_81.geometry} material={materials['Material.041']} position={[2.31, -0.168, 0.462]} scale={0.814} castShadow receiveShadow />
            <mesh geometry={nodes.Object_187.geometry} material={materials['Material.041']} position={[3.076, -0.168, 1.319]} rotation={[0, -0.995, 0]} scale={0.814} castShadow receiveShadow />
            <mesh geometry={nodes.Object_193.geometry} material={materials['Material.041']} position={[-1.469, -0.168, 0.326]} rotation={[Math.PI, -1.57, Math.PI]} scale={0.814} castShadow receiveShadow />
            <mesh geometry={nodes.Object_199.geometry} material={materials['Material.041']} position={[-2.814, 0.012, -2.401]} rotation={[Math.PI, -1.57, Math.PI]} scale={0.814} castShadow receiveShadow />
            <mesh geometry={nodes.Object_168.geometry} material={materials['Material.062']} position={[3.553, 0.539, -0.989]} scale={[0.139, 0.287, 0.172]} castShadow receiveShadow />
            <mesh geometry={nodes.Object_128.geometry} material={materials['Material.064']} position={[-2.739, -0.714, -0.55]} scale={1.979} castShadow receiveShadow />
            <mesh geometry={nodes.Object_124.geometry} material={materials['Material.044']} position={[2.86, -0.713, -1.476]} rotation={[0, 1.571, 0]} scale={[0.4, 0.264, 0.4]} castShadow receiveShadow />
            <mesh geometry={nodes.Object_49.geometry} material={materials['Material.020']} position={[2.414, -0.221, 0.271]} scale={0.089} castShadow receiveShadow />
            <mesh geometry={nodes.Object_53.geometry} material={materials['Material.020']} position={[-2.229, -0.221, 0.292]} scale={0.089} castShadow receiveShadow />
            <mesh geometry={nodes.Object_55.geometry} material={materials['Material.020']} position={[-1.488, -0.219, -2.037]} scale={0.089} castShadow receiveShadow />
            <mesh geometry={nodes.Object_51.geometry} material={materials['Material.020']} position={[2.942, -0.221, 1.478]} scale={0.089} castShadow receiveShadow />
            <mesh geometry={nodes.Object_62.geometry} material={materials['Material.317']} position={[-1.748, -0.422, 3.495]} rotation={[0, 0.001, 0]} scale={[0.204, 0.106, 0.222]} castShadow receiveShadow />
            <mesh geometry={nodes.Object_60.geometry} material={materials['Material.317']} position={[-2.682, -0.1, 0.519]} rotation={[0, -1.57, 0]} scale={[0.222, 0.106, 0.222]} castShadow receiveShadow />
            <mesh geometry={nodes.Object_69.geometry} material={materials['Material.317']} position={[-0.041, -0.138, 3.437]} rotation={[0, 0.001, 0]} scale={[0.204, 0.106, 0.222]} castShadow receiveShadow />
            <mesh geometry={nodes.Object_173.geometry} material={materials['Material.039']} position={[-0.21, 1.463, 3.697]} rotation={[Math.PI / 2, Math.PI / 2, 0]} scale={[0.025, 1, 1]} castShadow receiveShadow />
            <mesh geometry={nodes.Object_126.geometry} material={materials['Material.043']} position={[3.021, -0.733, -2.406]} rotation={[-Math.PI, 0.519, -Math.PI]} scale={[0.306, 0.14, 0.306]} castShadow receiveShadow />
        </group>
    )
}

/* ------------------------------------------------------------------------------------------------------------------- */

export default function ShowroomScene() {

    return (
        <>
            <color attach={"background"} args={["white"]}/>
            <ambientLight intensity={1}/>
            <directionalLight position={[2, 2, 5]} intensity={2} color={amber[200]} shadow-normalBias={0.1} shadow-camera-left={-25} shadow-camera-right={25} shadow-camera-top={25} shadow-camera-bottom={-25} shadow-camera-near={0.5} shadow-camera-far={60} shadow-mapSize={[4096, 4096]} castShadow/>
            <CameraControls maxDistance={8} maxPolarAngle={Math.PI / 2}/>

            <OfficeRoom/>
            <mesh position={[0, -1, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                <planeGeometry args={[1000, 1000, 256, 256]}/>
                <meshStandardMaterial color={"white"} metalness={0.1} roughness={0.1}/>
            </mesh>
        </>
    );
}

useGLTF.preload("/models/air-conditioner-outdoor-unit-v2.glb")
useGLTF.preload("/models/air-conditioner-indoor-unit-v2.glb");
useGLTF.preload("/models/office-room.glb");