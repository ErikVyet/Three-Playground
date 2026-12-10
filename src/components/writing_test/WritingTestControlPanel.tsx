import { useContext, useState, type ChangeEvent, type MouseEvent } from "react";
import { IconButton, Popover, Stack, Tooltip } from "@mui/material";
import { RestartAlt, Tune } from "@mui/icons-material";
import { ICON_SIZE, PRIMARY_TEXT_COLOR } from "../../constants/style";
import { POPOVER_COMMON_PROPS } from "../../constants/props";
import { CustomCheckbox, CustomColorInput, CustomSlider } from "../common/CustomInput";
import { BRUSH_LINE_WIDTH_RANGE } from "../../constants/scene";
import { WritingTestContext } from "../../contexts/WritingTestContext";

export default function WritingTestControlPanel() {
    const writingTestContext = useContext(WritingTestContext);
    if (!writingTestContext) return null;
    const { color, setColor, lineWidth, setLineWidth, infiniteInk, setInfiniteInk, setReset } = writingTestContext;

    const [panelAnchor, setPanelAnchor] = useState<HTMLButtonElement | null>(null);

    const handleOpenPanel = (event: MouseEvent<HTMLButtonElement>) => setPanelAnchor(event.currentTarget);
    const handleClosePanel = () => setPanelAnchor(null);
    const handleColorChange = (event: ChangeEvent<HTMLInputElement>) => setColor(event.target.value);
    const handleLineWidthChange = (_event: Event, value: number | number[], _activeThumb: number) => setLineWidth(value as number);
    const handleInfiniteInkCheck = (_event: ChangeEvent<HTMLInputElement>, checked: boolean) => setInfiniteInk(checked);
    const handleResetDrawing = () => {
        setReset(true);
        const timeout = setTimeout(() => setReset(false), 200);
        return () => { clearTimeout(timeout); }
    };
    
    return (
        <>
            <Stack className="absolute! top-0 right-0 w-full p-3 justify-between items-center" direction={"row"}>
                <Stack className="w-full justify-end items-center" direction={"row"} spacing={1.5}>
                    <Tooltip title={"Reset Paper"} placement={"top"}>
                        <IconButton className="bg-zinc-900! rounded-sm!" onClick={handleResetDrawing}>
                            <RestartAlt className={`${ICON_SIZE} ${PRIMARY_TEXT_COLOR}`}/>
                        </IconButton>
                    </Tooltip>
                    <Tooltip title={"Control Panel"} placement={"top"}>
                        <IconButton className="bg-zinc-900! rounded-sm!" onClick={handleOpenPanel}>
                            <Tune className={`${ICON_SIZE} ${PRIMARY_TEXT_COLOR}`}/>
                        </IconButton>
                    </Tooltip>
                </Stack>
            </Stack>
            <Popover {...POPOVER_COMMON_PROPS(Boolean(panelAnchor), panelAnchor)} onClose={handleClosePanel}>
                <Stack className="size-full" spacing={1.5}>
                    <CustomSlider value={lineWidth} range={BRUSH_LINE_WIDTH_RANGE} step={1} label={"Line width"} onChange={handleLineWidthChange}/>
                    <CustomColorInput value={color} label={"Color"} onChange={handleColorChange}/>
                    <CustomCheckbox checked={infiniteInk} label={"Infinite ink"} onChange={handleInfiniteInkCheck}/>
                </Stack>
            </Popover>
        </>
    );
}