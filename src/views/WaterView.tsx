import { Box, Stack, Typography } from "@mui/material";
import { FONT_FAMILY, PRIMARY_TEXT_COLOR } from "../constants/style";
import { WaterContext } from "../contexts/WaterContext";
import { Canvas } from "@react-three/fiber";
import WaterScene from "../components/water_view/WaterScene";

export default function WaterView() {

    return (
        <>
            <Stack className="pb-6 justify-center">
                <Typography className={`pb-4 ${FONT_FAMILY} ${PRIMARY_TEXT_COLOR} lg:text-2xl! xl: text-3xl! font-semibold! place-self-center`}>Water</Typography>
                <Typography className={`${FONT_FAMILY} ${PRIMARY_TEXT_COLOR} overflow-hidden text-ellipsis`}>{ }</Typography>
            </Stack>
            <Box className="relative size-full">
                <WaterContext.Provider value={{  }}>
                    <Canvas className="size-full! bg-zinc-800! outline-2 outline-zinc-700 rounded-lg!" camera={{ position: [0, 1, 3], fov: 75 }} shadows>
                        <WaterScene/>
                    </Canvas>
                    
                </WaterContext.Provider>
            </Box>
        </>
    );
}