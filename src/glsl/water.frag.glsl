uniform vec3 uSunDir;
varying vec3 vWorldPos;
varying vec3 vNormal;
varying float vCrest;

void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);

    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 4.0);

    vec3 deep = vec3(0.02, 0.12, 0.20);
    vec3 shallow = vec3(0.10, 0.45, 0.50);
    vec3 sky = vec3(0.60, 0.78, 0.95);

    // Tropical turquoise
    // vec3 deep = vec3(0.00, 0.25, 0.35);
    // vec3 shallow = vec3(0.10, 0.75, 0.70);
    // vec3 sky = vec3(0.60, 0.78, 0.95);

    // Dark stormy
    // vec3 deep = vec3(0.02, 0.05, 0.08);
    // vec3 shallow = vec3(0.12, 0.20, 0.25);
    // vec3 sky = vec3(0.45, 0.50, 0.55);

    // Murky green
    // vec3 deep = vec3(0.03, 0.10, 0.05);
    // vec3 shallow = vec3(0.25, 0.40, 0.15);
    // vec3 sky = vec3(0.60, 0.78, 0.95);

    vec3 col = mix(deep, shallow, clamp(vCrest * 1.5 + 0.5, 0.0, 1.0));
    col = mix(col, sky, fresnel);

    vec3 H = normalize(uSunDir + V);
    col += pow(max(dot(N, H), 0.0), 200.0); // sun glint

    col = mix(col, vec3(1.0), smoothstep(0.45, 0.7, vCrest)); // crest foam

    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}