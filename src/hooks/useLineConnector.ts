import { useFrame } from "@react-three/fiber";
import { useMemo, type RefObject } from "react";
import { Vector3, type Object3D } from "three";
import { Line2 } from "three-stdlib";

export default function useLineConnector(
    lineRef: RefObject<Line2>, 
    startObjectRef: RefObject<Object3D>, 
    endObjectRef: RefObject<Object3D>
) {
    const startPosition = useMemo(() => new Vector3(), []);
    const endPosition = useMemo(() => new Vector3(), []);

    useFrame(() => {
        const line = lineRef.current;
        const startObject = startObjectRef.current;
        const endObject = endObjectRef.current;
        if (!line || !startObject || !endObject) return;

        startObject.updateMatrixWorld(true);
        endObject.updateMatrixWorld(true);
        startObject.getWorldPosition(startPosition);
        endObject.getWorldPosition(endPosition);

        line.geometry.setPositions([...startPosition.toArray(), ...endPosition.toArray()]);
        line.geometry.computeBoundingSphere();
    });
}