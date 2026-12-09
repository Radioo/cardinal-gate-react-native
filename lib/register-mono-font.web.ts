import {Asset} from "expo-asset";

const MONO_FAMILY = "JetBrains Mono";

const MONO_FACES: {weight: number; source: number}[] = [
    {weight: 400, source: require("@expo-google-fonts/jetbrains-mono/400Regular/JetBrainsMono_400Regular.ttf")},
    {weight: 500, source: require("@expo-google-fonts/jetbrains-mono/500Medium/JetBrainsMono_500Medium.ttf")},
    {weight: 600, source: require("@expo-google-fonts/jetbrains-mono/600SemiBold/JetBrainsMono_600SemiBold.ttf")},
    {weight: 700, source: require("@expo-google-fonts/jetbrains-mono/700Bold/JetBrainsMono_700Bold.ttf")},
    {weight: 800, source: require("@expo-google-fonts/jetbrains-mono/800ExtraBold/JetBrainsMono_800ExtraBold.ttf")},
];

export function registerMonoFont(): void {
    if (typeof document === "undefined" || typeof FontFace === "undefined") {
        return;
    }

    for (const {weight, source} of MONO_FACES) {
        const face = new FontFace(MONO_FAMILY, `url(${Asset.fromModule(source).uri})`, {
            weight: String(weight),
            display: "swap",
        });
        document.fonts.add(face);
        face.load().catch(() => undefined);
    }
}
