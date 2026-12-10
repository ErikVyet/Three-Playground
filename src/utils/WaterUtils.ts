import { Vector4 } from "three";
import { GRAVITY } from "../constants/scene";


export class WaterUtils {

    // direction: The direction the waves travels across the XZ plane.
    // amplitude: The aplitude (half the crest-to-trough height).
    // wavelength: The wavelength (crest to crest distance).
    private static raw = [
        { direction: [1, 0.2], amplitude: 0.35, wavelength: 18 },
        { direction: [0.7, 0.7], amplitude: 0.2, wavelength: 9 },
        { direction: [-0.3, 1], amplitude: 0.1, wavelength: 5 },
        { direction: [0.9, -0.5], amplitude: 0.05, wavelength: 2.5 }
    ];
    
    // Normalizes each direction to length 1. The shader uses dot(d, position) which only
    // measures distance along the direction if d is a unit vector.
    public static waves = this.raw.map(wave => {
        const length = Math.hypot(...wave.direction);
        return { ...wave, direction: [wave.direction[0] / length, wave.direction[1] / length] as [number, number] }
    });

    // Packs wach wave into one Vector4 (x, y is direction, z is amplitude, w is wavelength).
    public static waveUniforms = this.waves.map(wave => 
        new Vector4(wave.direction[0], wave.direction[1], wave.amplitude, wave.wavelength)
    );

    // t * 2pi / s is a sine with a [s]-second period, a compressed "tidal day". Multiplying
    // by n sets the height to +- 0.8 units.
    // The second sine has a nearly equal period (111 s) and smaller amplitude. 
    // Two close frequencies drift in and out of phase, so the combined tide alternates between 
    // big and small swings, like real spring and neap tides.
    // Real tides are sums of many such sinusoids (the M2 and S2 names are the real moon and 
    // sun constituents).
    public static getTide(t: number) {
        const m2 = Math.sin((t * Math.PI * 2) / 120) * 0.8;
        const s2 = Math.sin((t * Math.PI * 2) / 111) * 0.4;
        return m2 + s2;
    };

    // This mirros the shader so JS physics and the visible surface match.
    public static getWaterHeight(x: number, z: number, t: number) {
        // Starts from the tide level.
        let y = this.getTide(t); 
        for (const wave of this.waves) {
            // The wavenumber, the radians of phase per unit of distance.
            const k = (Math.PI * 2) / wave.wavelength; 

            // wave.direction[0] * x + wave.direction[1] * z is the dot product, the position 
            // measured along the wave's travel direction.

            // Math.sqrt(G * k) is the angular frequency ω from the deep-water dispersion 
            // relation, ω² = g·k. Short waves (large k) oscillate faster, but their speed ω/k 
            // is lower, so long swells outrun small ripples.
            
            // f is the phase: spatial term minus time term. The minus sign makes the pattern 
            // move forward along dir.
            const f = k * (wave.direction[0] * x + wave.direction[1] * z) - Math.sqrt(GRAVITY * k) * t;
            
            // Adds this wave's height.
            y += wave.amplitude * Math.sin(f);
        }
        return y;
    };

}