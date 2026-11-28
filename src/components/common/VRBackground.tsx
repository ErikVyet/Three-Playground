import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import { Color } from "three";

export default function VRBackground() {
    const { scene } = useThree();
    useEffect(() => {
        const previous = scene.background;
        scene.background = new Color("#000000");
        return () => { scene.background = previous; };
    }, [scene]);
    return null;
}