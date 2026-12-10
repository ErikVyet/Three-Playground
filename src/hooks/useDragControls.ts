import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useXR, useXRInputSourceState } from "@react-three/xr";
import type { RapierRigidBody } from "@react-three/rapier";
import { useRef, useState, type RefObject } from "react";
import { Plane, Vector3, type Mesh } from "three";

const MAX_DRAG_SPEED = 100;   // m/s while holding
const MAX_THROW_SPEED = 100;  // m/s on release
const THROW_SCALE = 20;

export default function useDragControls(
    meshRef: RefObject<Mesh>,
    bodyRef: RefObject<RapierRigidBody>,
    multiplier?: number,
    offsets?: { x?: number, y?: number, z?: number },
    throwable?: boolean
) {
    const dragPlaneRef = useRef(new Plane());
    const normalRef = useRef(new Vector3());
    const targetRef = useRef(new Vector3());
    const handPos = useRef(new Vector3());
    const grabOffset = useRef(new Vector3());
    const velocity = useRef(new Vector3());
    const history = useRef<{ p: Vector3; t: number }[]>([]);

    const [isDragging, setIsDragging] = useState(false);

    const session = useXR((s) => s.session);
    const controller = useXRInputSourceState("controller", "right");

    const getHand = () => controller?.object?.getWorldPosition(handPos.current) ?? null;

    const handlePointerDown = (event: ThreeEvent<PointerEvent>) => {
        event.stopPropagation();
        const mesh = meshRef.current;
        const body = bodyRef.current;
        if (!mesh || !body) return;

        setIsDragging(true);
        body.wakeUp();
        body.setLinvel({ x: 0, y: 0, z: 0 }, true);
        body.setAngvel({ x: 0, y: 0, z: 0 }, true);
        history.current = [];

        if (session) {
            const hand = getHand();
            if (hand) {
                const t = body.translation();
                grabOffset.current.set(t.x, t.y, t.z).sub(hand); // keep the dice where you grabbed it
            }
        } else {
            const normal = event.camera.getWorldDirection(normalRef.current).negate();
            dragPlaneRef.current.setFromNormalAndCoplanarPoint(normal, mesh.position);
        }
    };

    const release = () => {
        setIsDragging(false);
        const body = bodyRef.current;
        if (!body) return;

        if (!throwable) {
            body.setLinvel({ x: 0, y: 0, z: 0 }, true);
            return;
        }

        // average velocity over the last ~100 ms instead of the last frame
        const h = history.current;
        const first = h[0], last = h[h.length - 1];
        const dt = first && last ? (last.t - first.t) / 1000 : 0;
        const v = dt > 0.02
            ? last.p.clone().sub(first.p).divideScalar(dt).multiplyScalar(THROW_SCALE)
            : new Vector3();
        v.clampLength(0, MAX_THROW_SPEED);
        body.setLinvel({ x: v.x, y: v.y, z: v.z }, true);
    };

    useFrame(({ camera, pointer, raycaster }) => {
        const body = bodyRef.current;
        const mesh = meshRef.current;
        if (!mesh || !body || !isDragging) return;

        const k = multiplier ?? 10;
        const cur = body.translation();
        let target: Vector3 | null = null;

        if (session) {
            const hand = getHand();
            const trigger = controller?.gamepad?.["xr-standard-trigger"];
            if (!hand || trigger?.state !== "pressed") { release(); return; }
            target = hand.add(grabOffset.current);
        } 
        else {
            raycaster.setFromCamera(pointer, camera);
            target = raycaster.ray.intersectPlane(dragPlaneRef.current, targetRef.current);
        }
        if (!target) return;

        velocity.current.set(
            (target.x - cur.x - (offsets?.x ?? 0)) * k,
            (target.y - cur.y - (offsets?.y ?? 0)) * k,
            (target.z - cur.z - (offsets?.z ?? 0)) * k,
        ).clampLength(0, MAX_DRAG_SPEED);

        body.setLinvel(velocity.current, true);

        const now = performance.now();
        history.current.push({ p: new Vector3(cur.x, cur.y, cur.z), t: now });
        history.current = history.current.filter((s) => now - s.t < 100);
    });

    return { isDragging, handlers: { handlePointerUp: release, handlePointerDown } };
}