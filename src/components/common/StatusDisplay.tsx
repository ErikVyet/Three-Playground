import { Box, Stack, Typography } from "@mui/material";
import { green, red } from "@mui/material/colors";
import { FONT_FAMILY, PRIMARY_TEXT_COLOR } from "../../constants/style";

type StatusDisplayProps = {
    value: boolean,
    labels: [enable: string, disable: string],
    colors?: [enable: string, disable: string]
}

export default function StatusDisplay({ value, labels, colors = [green[500], red[500]] }: StatusDisplayProps) {

    return (
        <Stack className="px-3.5 py-1.75 justify-center items-center outline outline-zinc-500 rounded-sm" direction={"row"} spacing={2}>
            <Typography className={`w-18 ${FONT_FAMILY} ${PRIMARY_TEXT_COLOR} text-center select-none`}>{value ? labels[0] : labels[1]}</Typography>
            <Box className="size-4 rounded-full" sx={{ bgcolor: value ? colors[0] : colors[1] }}/>
        </Stack>
    );
}