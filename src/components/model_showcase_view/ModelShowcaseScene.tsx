import { grey } from "@mui/material/colors";
import { Edges, Line, MeshReflectorMaterial, OrbitControls, useGLTF, type EdgesRef } from "@react-three/drei";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { useContext, useEffect, useRef, useState } from "react";
import { Group, MathUtils, type Mesh, type MeshStandardMaterial } from "three";
import type { GLTF, Line2 } from "three-stdlib";
import { ModelShowcaseContext } from "../../contexts/ModelShowcaseContext";
import { useFrame } from "@react-three/fiber";
import useLineConnector from "../../hooks/useLineConnector";
import { PulsingOrb, TextBillboard } from "../common/Custom3DComponents";

type GLTFAirConditionerResult = GLTF & {
    nodes: {
        bo_hop_chip: Mesh
        bogas: Mesh
        chip: Mesh
        Day: Mesh
        Fan: Mesh
        Floor_Inside: Mesh
        plate_lockhi: Mesh
        Tacticle_Fan: Mesh
        tamKL: Mesh
        TrucQuay: Mesh
        All_Cover: Mesh
        Front_Cover: Mesh
        Side_Cover: Mesh
        Top_Cover: Mesh
    }
    materials: {
        ['Mat.1']: MeshStandardMaterial
        ['Mat.2']: MeshStandardMaterial
    }
}

function AirConditioner() {
    const modelShowcaseContext = useContext(ModelShowcaseContext);
    if (!modelShowcaseContext) return null;
    const { shadows, seeThrough, seeThroughOpacity } = modelShowcaseContext;

    const { nodes, materials } = useGLTF("/models/air-conditioner-outdoor-unit.glb") as unknown as GLTFAirConditionerResult;
    
    const coverMaterialsRef = useRef<(MeshStandardMaterial | null)[]>([]);
    const fanRef = useRef<Mesh>(null!);
    const fanEdgesRef = useRef<EdgesRef>(null!);
    const fanBillboardRef = useRef<Group>(null!);
    const fanLineRef = useRef<Line2>(null!)
    const gasRef = useRef<Mesh>(null!);
    const gasMaterialRef = useRef<MeshStandardMaterial>(null!);
    const gasBillboardRef = useRef<Group>(null!);
    const gasLineRef = useRef<Line2>(null!);

    useLineConnector(fanLineRef, fanRef, fanBillboardRef);
    useLineConnector(gasLineRef, gasRef, gasBillboardRef);

    const [isHoveringFan, setIsHoveringFan] = useState(false);
    const [fanSelected, setFanSelected] = useState(false);
    const [isHoveringGas, setIsHoveringGas] = useState(false);
    const [gasSelected, setGasSelected] = useState(false);

    useEffect(() => {
        if (!seeThrough) {
            setIsHoveringFan(false);
            setFanSelected(false);
            setIsHoveringGas(false);
            setGasSelected(false);
        }
    }, [seeThrough]);

    useFrame((_, delta) => {
        const dt = Math.min(delta, 0.05);

        // Animations for the covers
        for (const coverMaterial of coverMaterialsRef.current) {
            if (!coverMaterial) continue;

            const alpha = 1 - Math.exp(-2 * dt);

            let opacity: number;
            if (seeThrough && coverMaterial.opacity != seeThroughOpacity) {
                opacity = MathUtils.lerp(coverMaterial.opacity, seeThroughOpacity, alpha);
            }
            else if (!seeThrough && coverMaterial.opacity < 1) {
                opacity = MathUtils.lerp(coverMaterial.opacity, 1, alpha);
            }
            coverMaterial.opacity = opacity! ?? coverMaterial.opacity;
        }

        // Animations for the fan
        const fanEdges = fanEdgesRef.current;
        const fanEdgesAlpha = 1 - Math.exp(-12 * dt);
        let fanEdgesOpacity: number;
        if ((isHoveringFan || fanSelected) && fanEdges) {
            fanEdgesOpacity = MathUtils.lerp(fanEdges.material.opacity, 1, fanEdgesAlpha);
        }
        else if (!isHoveringFan && !fanSelected && fanEdges) {
            fanEdgesOpacity = MathUtils.lerp(fanEdges.material.opacity, 0, fanEdgesAlpha);
        }
        fanEdges.material.opacity = fanEdgesOpacity! ?? fanEdges.material.opacity;

        // Animations for the gas thing
        const gasMaterial = gasMaterialRef.current;
        const gasEmissiveAlpha = 1 - Math.exp(-16 * dt);
        let gasEmissiveIntensity: number;
        if ((isHoveringGas || gasSelected) && gasMaterial) {
            gasEmissiveIntensity = MathUtils.lerp(gasMaterial.emissiveIntensity, 10, gasEmissiveAlpha);
        }
        else if (!isHoveringGas && !gasSelected && gasMaterial) {
            gasEmissiveIntensity = MathUtils.lerp(gasMaterial.emissiveIntensity, 0, gasEmissiveAlpha);
        }
        gasMaterial.emissiveIntensity = gasEmissiveIntensity! ?? gasMaterial.emissiveIntensity;
    });

    const handlePointerOverFan = () => {
        if (!seeThrough) return;
        setIsHoveringFan(true);
        document.documentElement.style.cursor = "pointer";
    };
    const handlePointerOutFan = () => {
        if (!seeThrough) return;
        setIsHoveringFan(false);
        document.documentElement.style.cursor = "default";
    };
    const handleFanClick = () => {
        if (!seeThrough) return;
        setFanSelected(prev => !prev);
    };
    const handlePointerOverGas = () => {
        if (!seeThrough) return;
        setIsHoveringGas(true);
        document.documentElement.style.cursor = "pointer";
    };
    const handlePointerOutGas = () => {
        if (!seeThrough) return;
        setIsHoveringGas(false);
        document.documentElement.style.cursor = "default";
    };
    const handleGasClick = () => {
        if (!seeThrough) return;
        setGasSelected(prev => !prev);
    };

    return (
        <group>
            <group position={[0, 0.4, 0]} scale={2} dispose={null}>
                <group rotation={[Math.PI / 2, 0, 0]} scale={0.01}>
                    <mesh geometry={nodes.bo_hop_chip.geometry} material={materials['Mat.1']} position={[6.258, -1.681, -28.971]} />
                    <group position={[25.552, -7.691, 12.138]}>
                        <mesh ref={gasRef} geometry={nodes.bogas.geometry} onPointerOver={handlePointerOverGas} onPointerOut={handlePointerOutGas} onClick={handleGasClick}>
                            <meshStandardMaterial ref={gasMaterialRef} {...materials['Mat.1']} emissive={"gold"} emissiveIntensity={10}/>
                        </mesh>
                        <PulsingOrb radius={0.5} pulsingScale={1.5} position={[0, 0, -10]} visible={seeThrough && !gasSelected}/>
                    </group>
                    <mesh geometry={nodes.chip.geometry} material={materials['Mat.1']} position={[18.662, -0.651, -31.899]} rotation={[0, 0, -Math.PI / 2]} />
                    <mesh geometry={nodes.Day.geometry} material={materials['Mat.1']} position={[14.847, -21.324, -3.409]} />
                    <group position={[-14.458, -2.035, -10.86]} rotation={[0, 0, Math.PI]}>
                        <mesh ref={fanRef} geometry={nodes.Fan.geometry} material={materials['Mat.1']}  onPointerOver={handlePointerOverFan} onPointerOut={handlePointerOutFan} onClick={handleFanClick}>
                            <Edges ref={fanEdgesRef} color={"gold"} opacity={0} transparent/>
                        </mesh>
                        <PulsingOrb radius={0.5} pulsingScale={1.5} position={[0, 0, 0]} visible={seeThrough && !fanSelected}/>
                    </group>
                    <mesh geometry={nodes.Floor_Inside.geometry} material={materials['Mat.1']} position={[8.604, -8.507, 0.973]} />
                    <mesh geometry={nodes.plate_lockhi.geometry} material={materials['Mat.1']} position={[-13.009, -7.436, -9.735]} rotation={[Math.PI / 2, 0, 0]} />
                    <mesh geometry={nodes.Tacticle_Fan.geometry} material={materials['Mat.1']} position={[-14.465, -4.744, 12.439]} />
                    <mesh geometry={nodes.tamKL.geometry} material={materials['Mat.1']} position={[22.451, -6.461, 12.828]} />
                    <mesh geometry={nodes.TrucQuay.geometry} material={materials['Mat.1']} position={[19.843, -7.432, 1.029]} />
                    <mesh geometry={nodes.All_Cover.geometry} position={[-0.272, -5.22, 19.162]} castShadow={shadows}>
                        <meshStandardMaterial ref={(material) => coverMaterialsRef.current.push(material)} {...materials["Mat.2"]} transparent/>
                    </mesh>
                    <mesh geometry={nodes.Front_Cover.geometry} position={[-2.294, 9.198, -9.763]} castShadow={shadows}>
                        <meshStandardMaterial ref={(material) => coverMaterialsRef.current.push(material)} {...materials["Mat.2"]} transparent/>
                    </mesh>
                    <mesh geometry={nodes.Side_Cover.geometry} position={[-39.803, -5.171, -9.275]} castShadow={shadows}>
                        <meshStandardMaterial ref={(material) => coverMaterialsRef.current.push(material)} {...materials["Mat.2"]} transparent/>
                    </mesh>
                    <mesh geometry={nodes.Top_Cover.geometry} position={[-2.395, -4.926, -33.983]} castShadow={shadows}>
                        <meshStandardMaterial ref={(material) => coverMaterialsRef.current.push(material)} {...materials["Mat.2"]} transparent/>
                    </mesh>
                </group>
            </group>
            <group>
                <TextBillboard ref={fanBillboardRef} size={[1, 0.3]} position={[-1.25, 0.75, 0.5]} color={grey[900]} fontSize={0.065} visible={fanSelected} edge follow>
                    {"This is the fan, \nuses blow hot air out"}
                </TextBillboard>
                <Line ref={fanLineRef} points={[[0, 0, 0], [0, 0, 0]]} color={grey[600]} lineWidth={1} visible={fanSelected}/>
            </group>
            <group>
                <TextBillboard ref={gasBillboardRef} size={[1, 0.3]} position={[1.25, 0.75, 0.5]} color={grey[900]} fontSize={0.065} visible={gasSelected} edge follow>
                    {"Don't know what this is \nbut its very important"}
                </TextBillboard>
                <Line ref={gasLineRef} points={[[0, 0, 0], [0, 0, 0]]} color={grey[600]} lineWidth={1} visible={gasSelected}/>
            </group>
        </group>
    )
}

export default function ModelShowcaseScene() {
    const modelShowcaseContext = useContext(ModelShowcaseContext);
    if (!modelShowcaseContext) return null;
    const { reflections, reflectionResolution, shadows, shadowResolution } = modelShowcaseContext;

    return (
        <>
            <directionalLight position={[10, 5, 10]} intensity={2} shadow-mapSize={[shadowResolution, shadowResolution]} castShadow={shadows}/>
            <ambientLight position={[0, 5, 2]} intensity={1} />
            
            <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                <planeGeometry args={[1000, 1000, 128, 128]}/>
                {reflections ? (
                    <MeshReflectorMaterial color={grey[600]} resolution={reflectionResolution} mirror={0.5}/>
                ) : (
                    <meshStandardMaterial color={grey[600]}/>
                )}
            </mesh>

            <AirConditioner/>

            <OrbitControls minDistance={2} maxDistance={3} enablePan={false}/>
            <EffectComposer>
                <Bloom luminanceThreshold={4} luminanceSmoothing={10} intensity={1} mipmapBlur/>
            </EffectComposer>
        </>
    );
}

useGLTF.preload("/models/air-conditioner-outdoor-unit.glb");