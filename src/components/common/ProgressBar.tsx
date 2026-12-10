import { Box, Stack, Typography } from "@mui/material";
import { FONT_FAMILY } from "../../constants/style";

type ProgressBarProps = {
    progress: number,
    label?: string,
    barColor?: string
}

export function VerticleProgressBar({ progress, label, barColor = "black" }: ProgressBarProps) {

    return (
        <Stack className="h-full items-center justify-center" spacing={1.5}>
            <Box className="w-6 h-full place-content-end outline-2 outline-zinc-100 bg-zinc-900/30 rounded-full overflow-hidden">
                <Box className="w-full transition-all duration-300" sx={{ height: `${progress}%`, bgcolor: barColor }}/>
            </Box>
            {label && (
                <Typography className={`${FONT_FAMILY} text-zinc-100 font-semibold! text-lg!`}>{label}</Typography>
            )}
        </Stack>
    );
}