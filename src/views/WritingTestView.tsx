import { Box, Stack, Typography } from "@mui/material";
import { FONT_FAMILY, PRIMARY_TEXT_COLOR } from "../constants/style";
import { Canvas } from "@react-three/fiber";
import { WritingTestContext } from "../contexts/WritingTestContext";
import WritingTestScene from "../components/writing_test_view/WritingTestScene";
import { useEffect, useState } from "react";
import WritingTestControlPanel from "../components/writing_test_view/WritingTestControlPanel";
import { VerticleProgressBar } from "../components/common/ProgressBar";

export default function WritingTestView() {
    const [isWriting, setIsWriting] = useState(false);
    const [color, setColor] = useState("#141824");
    const [lineWidth, setLineWidth] = useState(8);
    const [ink, setInk] = useState(100);
    const [infiniteInk, setInfiniteInk] = useState(false);
    const [reset, setReset] = useState(false);

    useEffect(() => {
        if (infiniteInk) {
            setInk(100);
        }
    }, [infiniteInk]);

    const handlePointerOverCanvas = () => {
        document.documentElement.style.cursor = "none";
    };
    const handlePointerOutCanvas = () => {
        document.documentElement.style.cursor = "default";
    };
    const handlePointerDownCanvas = () => {
        setIsWriting(true);
    };
    const handlePointerUpCanvas = () => {
        setIsWriting(false);
    };

    return (
        <>
            <Stack className="pb-6 justify-center">
                <Typography className={`pb-4 ${FONT_FAMILY} ${PRIMARY_TEXT_COLOR} lg:text-2xl! xl: text-3xl! font-semibold! place-self-center`}>Writing Test</Typography>
                <Typography className={`${FONT_FAMILY} ${PRIMARY_TEXT_COLOR} overflow-hidden text-ellipsis`}>{ }</Typography>
            </Stack>
            <Box className="relative size-full">
                <WritingTestContext.Provider value={{ isWriting, color, setColor, lineWidth, setLineWidth, ink, setInk, infiniteInk, setInfiniteInk, reset, setReset }}>
                    <Canvas className="size-full! bg-zinc-800! outline-2 outline-zinc-700 rounded-lg!" camera={{ position: [0, 1, 3], fov: 75 }} shadows onPointerOver={handlePointerOverCanvas} onPointerOut={handlePointerOutCanvas} onPointerDown={handlePointerDownCanvas} onPointerUp={handlePointerUpCanvas}>
                        <WritingTestScene/>
                    </Canvas>
                    <WritingTestControlPanel/>
                    <Box className="absolute bottom-6 right-6 h-9/10">
                        <VerticleProgressBar progress={ink} label={"Ink"} barColor={color}/>
                    </Box>
                </WritingTestContext.Provider>
            </Box>
        </>
    );
}