import { useEffect, useMemo, useRef } from "react";
import { CanvasTexture, SRGBColorSpace } from "three";

export default function usePaperInkCanvas(width = 0.3, height = 0.4, resolution = 1024, color = "#000000", lineWidth = 8, lineOpacity = 1, reset = false) {
    const { canvas, ctx, texture } = useMemo(() => {
        const c = document.createElement("canvas");
        c.width = resolution;
        c.height = Math.round(resolution * (height / width));
        const context = c.getContext("2d")!;
        context.fillStyle = "#f8f6f0";
        context.fillRect(0, 0, c.width, c.height);
        context.lineCap = "round";
        context.lineJoin = "round";
        context.strokeStyle = color;
        context.lineWidth = lineWidth;
        context.globalAlpha = 1;

        const tex = new CanvasTexture(c);
        tex.colorSpace = SRGBColorSpace;
        tex.anisotropy = 8;
        return { canvas: c, ctx: context, texture: tex };
    }, [width, height, resolution]);

    const prevPxRef = useRef<{ x: number; y: number } | null>(null);

    useEffect(() => {
        const context = canvas.getContext("2d");
        if (!context || !color) return;

        context.strokeStyle = color;
    }, [color]);

    useEffect(() => {
        const context = canvas.getContext("2d");
        if (!context) return;

        context.lineWidth = lineWidth;
    }, [lineWidth]);

    useEffect(() => {
        const context = canvas.getContext("2d");
        if (!context) return;

        context.globalAlpha = lineOpacity;
    }, [lineOpacity]);

    useEffect(() => {
        const context = canvas.getContext("2d");
        if (!context || !reset) return;

        const prevFillStyle = context.fillStyle;
        const prevGlobalAlpha = context.globalAlpha;

        context.fillStyle = "#f8f6f0";
        context.globalAlpha = 1;
        context.fillRect(0, 0, canvas.width, canvas.height);

        context.fillStyle = prevFillStyle;
        context.globalAlpha = prevGlobalAlpha;

        prevPxRef.current = null;
        texture.needsUpdate = true;
    }, [reset]);

    useEffect(() => () => texture.dispose(), [texture]);

    const toPx = (u: number, v: number) => ({
        x: u * canvas.width,
        y: (1 - v) * canvas.height, // CanvasTexture has flipY = true, so v=1 is the canvas top
    });

    const startStroke = (u: number, v: number) => {
        const { x: px, y: py } = toPx(u, v);
        prevPxRef.current = { x: px, y: py };
        ctx.beginPath();
        ctx.arc(px, py, ctx.lineWidth * 0.5, 0, Math.PI * 2);
        ctx.fillStyle = ctx.strokeStyle as string;
        ctx.fill();
        texture.needsUpdate = true;

        console.log(ctx.fillStyle);
    };

    const continueStroke = (u: number, v: number) => {
        const { x: px, y: py } = toPx(u, v);
        const prev = prevPxRef.current;
        if (!prev) return startStroke(u, v);

        ctx.beginPath();
        ctx.moveTo(prev.x, prev.y);
        ctx.lineTo(px, py);
        ctx.stroke();

        prevPxRef.current = { x: px, y: py };
        texture.needsUpdate = true;
    };

    const endStroke = () => {
        prevPxRef.current = null;
    };

    return { texture, startStroke, continueStroke, endStroke };
}