import { createContext, type Dispatch, type SetStateAction } from "react";

export const WritingTestContext = createContext<{
    isWriting: boolean,
    color: string,
    setColor: Dispatch<SetStateAction<string>>,
    lineWidth: number,
    setLineWidth: Dispatch<SetStateAction<number>>,
    ink: number,
    setInk: Dispatch<SetStateAction<number>>,
    infiniteInk: boolean,
    setInfiniteInk: Dispatch<SetStateAction<boolean>>
    reset: boolean,
    setReset: Dispatch<SetStateAction<boolean>>
} | null>(null);