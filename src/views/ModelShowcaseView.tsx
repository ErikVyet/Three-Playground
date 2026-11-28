import { Box, Stack, Typography } from "@mui/material";
import { Canvas } from "@react-three/fiber";
import { FONT_FAMILY, PRIMARY_TEXT_COLOR } from "../constants/style";
import ModelShowcaseScene from "../components/model_showcase_view/ModelShowcaseScene";
import ModelShowcaseControlPanel from "../components/model_showcase_view/ModelShowcaseControlPanel";
import { ModelShowcaseContext } from "../contexts/ModelShowcaseContext";
import { useState } from "react";

export default function ModelShowcaseView() {
    const [reflectionResolution, setReflectionResolution] = useState(1024);
    const [shadowResolution, setShadowResolution] = useState(4096);
    const [reflections, setReflections] = useState(true);
    const [shadows, setShadows] = useState(true);
    const [seeThrough, setSeeThrough] = useState(false);
    const [seeThroughOpacity, setSeeThroughOpacity] = useState(0.1);

    return (
        <>
            <Stack className="pb-6 justify-center">
                <Typography className={`pb-4 ${FONT_FAMILY} ${PRIMARY_TEXT_COLOR} lg:text-2xl! xl: text-3xl! font-semibold! place-self-center`}>Model Showcase</Typography>
                <Typography className={`${FONT_FAMILY} ${PRIMARY_TEXT_COLOR} overflow-hidden text-ellipsis`}>{}</Typography>
            </Stack>
            <Box className="relative size-full">
                <ModelShowcaseContext.Provider value={{ reflectionResolution, setReflectionResolution, shadowResolution, setShadowResolution, reflections, setReflections, shadows, setShadows, seeThrough, setSeeThrough, seeThroughOpacity, setSeeThroughOpacity }}>
                    <Canvas className="size-full! bg-zinc-800! outline-2 outline-zinc-700 rounded-lg!" camera={{ position: [0, 1, 3], fov: 75 }} shadows>
                        <ModelShowcaseScene/>
                    </Canvas>
                    <ModelShowcaseControlPanel/>
                </ModelShowcaseContext.Provider>
            </Box>
        </>
    );
}