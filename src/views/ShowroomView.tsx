import { Box, Stack, Typography } from "@mui/material";
import { ShowroomContext } from "../contexts/ShowroomContext";
import { Canvas } from "@react-three/fiber";
import { FONT_FAMILY, PRIMARY_TEXT_COLOR } from "../constants/style";
import ShowroomScene from "../components/showroom_view/ShowroomScene";
import { useState } from "react";
import ShowroomControlPanel from "../components/showroom_view/ShowroomControlPanel";

export default function ShowroomView() {
    const [selectedUnit, setSelectedUnit] = useState<null | "indoor" | "outdoor">(null);
    const [enableIndoorUnitXRay, setEnableIndoorUnitXRay] = useState(false);
    const [indoorUnitOpacity, setIndoorUnitOpacity] = useState(0.5);
    const [enableOutdoorUnitXRay, setEnableOutdoorUnitXRay] = useState(false);
    const [outdoorUnitOpacity, setOutdoorUnitOpacity] = useState(0.5);

    return (
        <>
            <Stack className="pb-6 justify-center">
                <Typography className={`pb-4 ${FONT_FAMILY} ${PRIMARY_TEXT_COLOR} lg:text-2xl! xl: text-3xl! font-semibold! place-self-center`}>Showroom</Typography>
                <Typography className={`${FONT_FAMILY} ${PRIMARY_TEXT_COLOR} overflow-hidden text-ellipsis`}>{ }</Typography>
            </Stack>
            <Box className="relative size-full">
                <ShowroomContext.Provider value={{ selectedUnit, setSelectedUnit, enableIndoorUnitXRay, setEnableIndoorUnitXRay, indoorUnitOpacity, setIndoorUnitOpacity, enableOutdoorUnitXRay, setEnableOutdoorUnitXRay, outdoorUnitOpacity, setOutdoorUnitOpacity }}>
                    <Canvas className="size-full! bg-zinc-800! outline-2 outline-zinc-700 rounded-lg!" camera={{ position: [0, 1, 3], fov: 75 }} shadows>
                        <ShowroomScene/>
                    </Canvas>
                    {selectedUnit && (
                        <ShowroomControlPanel/>
                    )}
                </ShowroomContext.Provider>
            </Box>
        </>
    );
}