
// water.vert.glsl
uniform float uTime;
uniform float uSeaLevel;
uniform float uSteepness;
uniform vec4 uWaves[4]; // xy = direction, z = amplitude, w = wavelength

varying vec3 vWorldPos;
varying vec3 vNormal;
varying float vCrest;

const float G = 9.81;
const float TAU = 6.28318530718;

void main() {
    vec3 p = position;
    vec3 T = vec3(1.0, 0.0, 0.0); // tangent
    vec3 B = vec3(0.0, 0.0, 1.0); // binormal
    vec3 disp = vec3(0.0);

    for (int i = 0; i < 4; i++) {
        vec2 d = uWaves[i].xy;
        float a = uWaves[i].z;
        float k = TAU / uWaves[i].w;
        float f = k * dot(d, p.xz) - sqrt(G * k) * uTime;
        float s = sin(f);
        float c = cos(f);

        // Gerstner: points also move horizontally, which sharpens crests
        disp.xz += d * (uSteepness * a * c);
        disp.y  += a * s;

        T += vec3(-d.x * d.x * uSteepness * a * k * s,
                d.x * a * k * c,
                -d.x * d.y * uSteepness * a * k * s);
        B += vec3(-d.x * d.y * uSteepness * a * k * s,
                d.y * a * k * c,
                -d.y * d.y * uSteepness * a * k * s);
    }

    p += disp;
    p.y += uSeaLevel; // tide raises/lowers the whole surface

    vNormal = normalize(cross(B, T));
    vCrest = disp.y;
    vec4 world = modelMatrix * vec4(p, 1.0);
    vWorldPos = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
}