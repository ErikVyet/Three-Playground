import { Tune } from "@mui/icons-material";
import { Divider, IconButton, Popover, Stack, Tooltip } from "@mui/material";
import { useContext, useState, type ChangeEvent, type MouseEvent } from "react";
import { ICON_SIZE, PRIMARY_TEXT_COLOR } from "../../constants/style";
import { POPOVER_COMMON_PROPS } from "../../constants/props";
import { CustomCheckbox, CustomSlider } from "../common/CustomInput";
import { ModelShowcaseContext } from "../../contexts/ModelShowcaseContext";
import { MODEL_SEE_THROUGH_OPACITY_RANGE, REFLECTION_RESOLUTION_RANGE, SHADOW_RESOLUTION_RANGE } from "../../constants/scene";

export default function ModelShowcaseControlPanel() {
    const modelShowcaseContext = useContext(ModelShowcaseContext);
    if (!modelShowcaseContext) return null;
    const { reflections, setReflections, shadows, setShadows, reflectionResolution, setReflectionResolution, shadowResolution, setShadowResolution, seeThrough, setSeeThrough, seeThroughOpacity, setSeeThroughOpacity } = modelShowcaseContext;

    const [panelAnchor, setPanelAnchor] = useState<HTMLButtonElement | null>(null);

    const handleOpenPanel = (event: MouseEvent<HTMLButtonElement>) => setPanelAnchor(event.currentTarget);
    const handleClosePanel = () => setPanelAnchor(null);
    const handleReflectionsChecked = (_event: ChangeEvent<HTMLInputElement>, checked: boolean) => setReflections(checked);
    const handleShadowsChecked = (_event: ChangeEvent<HTMLInputElement>, checked: boolean) => setShadows(checked);
    const handleReflectionResolutionsChange = (_event: Event, value: number | number[], _activeThumb: number) => setReflectionResolution(value as number);
    const handleShadowResolutionChange = (_event: Event, value: number | number[], _activeThumb: number) => setShadowResolution(value as number);
    const handleSeeThroughChecked = (_event: ChangeEvent<HTMLInputElement>, checked: boolean) => setSeeThrough(checked);
    const handleSeeThroughOpacityChange = (_event: Event, value: number | number[], _activeThumb: number) => setSeeThroughOpacity(value as number);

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
                    <CustomCheckbox checked={reflections as boolean} label={"Enable reflections"} onChange={handleReflectionsChecked}/>
                    <CustomSlider value={reflectionResolution} range={REFLECTION_RESOLUTION_RANGE} step={256} label={"Reflection resolution"} disabled={!reflections} onChange={handleReflectionResolutionsChange}/>
                    <Divider className="border-zinc-600!"/>
                    <CustomCheckbox checked={shadows as boolean} label={"Enable shadows"} onChange={handleShadowsChecked}/>
                    <CustomSlider value={shadowResolution} range={SHADOW_RESOLUTION_RANGE} step={1024} label={"Shadow resolution"} disabled={!shadows} onChange={handleShadowResolutionChange}/>
                    <Divider className="border-zinc-600!"/>
                    <CustomCheckbox checked={seeThrough} label={"X-ray"} onChange={handleSeeThroughChecked}/>
                    <CustomSlider value={seeThroughOpacity} range={MODEL_SEE_THROUGH_OPACITY_RANGE} step={0.05} label={"Opacity"} disabled={!seeThrough} onChange={handleSeeThroughOpacityChange}/>
                </Stack>
            </Popover>
        </>
    );
}