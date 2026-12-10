import { useContext, useState, type ChangeEvent, type MouseEvent } from "react";
import { ShowroomContext } from "../../contexts/ShowroomContext";
import { IconButton, Popover, Stack, Tooltip } from "@mui/material";
import { Tune } from "@mui/icons-material";
import { ICON_SIZE, PRIMARY_TEXT_COLOR } from "../../constants/style";
import { POPOVER_COMMON_PROPS } from "../../constants/props";
import { CustomCheckbox, CustomSlider } from "../common/CustomInput";
import { INDOOR_UNIT_SEE_THROUGH_OPACITY_RANGE, OUTDOOR_UNIT_SEE_THROUGH_OPACITY_RANGE } from "../../constants/scene";

export default function ShowroomControlPanel() {
    const showroomContext = useContext(ShowroomContext);
    if (!showroomContext) return null;
    const { selectedUnit, enableIndoorUnitXRay, setEnableIndoorUnitXRay, indoorUnitOpacity, setIndoorUnitOpacity, enableOutdoorUnitXRay, setEnableOutdoorUnitXRay, outdoorUnitOpacity, setOutdoorUnitOpacity } = showroomContext;

    const [panelAnchor, setPanelAnchor] = useState<HTMLButtonElement | null>(null);

    const handleOpenPanel = (event: MouseEvent<HTMLButtonElement>) => setPanelAnchor(event.currentTarget);
    const handleClosePanel = () => setPanelAnchor(null);
    const handleIndoorUnitXRayCheck = (_event: ChangeEvent<HTMLInputElement>, checked: boolean) => setEnableIndoorUnitXRay(checked);
    const handleIndoorUnitOpacityChange = (_event: Event, value: number | number[], _activeThumb: number) => setIndoorUnitOpacity(value as number);
    const handleOutdoorUnitXRayCheck = (_event: ChangeEvent<HTMLInputElement>, checked: boolean) => setEnableOutdoorUnitXRay(checked);
    const handleOutdoorUnitOpacityChange = (_event: Event, value: number | number[], _activeThumb: number) => setOutdoorUnitOpacity(value as number);

    return (
        <>
            <Stack className="absolute! top-0 right-0 w-full p-3 justify-between items-center" direction={"row"}>
                <Stack className="w-full justify-end items-center" direction={"row"} spacing={1.5}>
                    <Tooltip title={"Control Panel"} placement={"top"}>
                        <IconButton className="bg-zinc-900! rounded-sm!" onClick={handleOpenPanel}>
                            <Tune className={`${ICON_SIZE} ${PRIMARY_TEXT_COLOR}`}/>
                        </IconButton>
                    </Tooltip>
                </Stack>
            </Stack>
            <Popover {...POPOVER_COMMON_PROPS(Boolean(panelAnchor), panelAnchor)} onClose={handleClosePanel}>
                <Stack className="size-full" spacing={1.5}>
                    {selectedUnit === "indoor" ? (
                        <>
                            <CustomCheckbox checked={enableIndoorUnitXRay} label={"X-Ray"} onChange={handleIndoorUnitXRayCheck}/>
                            <CustomSlider value={indoorUnitOpacity} range={INDOOR_UNIT_SEE_THROUGH_OPACITY_RANGE} step={0.1} label={"Opacity"} disabled={!enableIndoorUnitXRay} onChange={handleIndoorUnitOpacityChange}/>
                        </>
                    ) : (
                        <>
                            <CustomCheckbox checked={enableOutdoorUnitXRay} label={"X-Ray"} onChange={handleOutdoorUnitXRayCheck}/>
                            <CustomSlider value={outdoorUnitOpacity} range={OUTDOOR_UNIT_SEE_THROUGH_OPACITY_RANGE} step={0.1} label={"Opacity"} disabled={!enableOutdoorUnitXRay} onChange={handleOutdoorUnitOpacityChange}/>
                        </>
                    )}
                </Stack>
            </Popover>
        </>
    );
}