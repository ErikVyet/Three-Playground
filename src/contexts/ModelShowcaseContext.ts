import { createContext, type Dispatch, type SetStateAction } from "react";

export const ModelShowcaseContext = createContext<{
    reflectionResolution: number,
    setReflectionResolution: Dispatch<SetStateAction<number>>,
    shadowResolution: number,
    setShadowResolution: Dispatch<SetStateAction<number>>,
    reflections?: boolean,
    setReflections: Dispatch<SetStateAction<boolean>>,
    shadows?: boolean,
    setShadows: Dispatch<SetStateAction<boolean>>,
    seeThrough: boolean,
    setSeeThrough: Dispatch<SetStateAction<boolean>>,
    seeThroughOpacity: number,
    setSeeThroughOpacity: Dispatch<SetStateAction<number>>
} | null>(null);