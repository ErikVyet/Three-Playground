import { createContext, type Dispatch, type SetStateAction } from "react";

export const ShowroomContext = createContext<{
    selectedUnit: null | "indoor" | "outdoor",
    setSelectedUnit: Dispatch<SetStateAction<null | "indoor" | "outdoor">>,
    enableIndoorUnitXRay: boolean,
    setEnableIndoorUnitXRay: Dispatch<SetStateAction<boolean>>,
    indoorUnitOpacity: number,
    setIndoorUnitOpacity: Dispatch<SetStateAction<number>>,
    enableOutdoorUnitXRay: boolean,
    setEnableOutdoorUnitXRay: Dispatch<SetStateAction<boolean>>,
    outdoorUnitOpacity: number,
    setOutdoorUnitOpacity: Dispatch<SetStateAction<number>>
} | null>(null);