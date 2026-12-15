import {Text, View} from "react-native";
import useTheme from "@/hooks/useTheme";
import {deriveTintPalette} from "@/lib/color-utils";

const DIFFICULTY_TILE_WIDTH = 40;
const DIFFICULTY_TILE_MIN_HEIGHT = 38;

const LEVEL_DECIMAL_SEPARATOR = ".";

type DifficultyTileProps = {
    label: string;
    level: string;
    color: string;
    minDigits?: number;
};

export default function DifficultyTile({label, level, color, minDigits = 2}: DifficultyTileProps) {
    const theme = useTheme();
    const palette = deriveTintPalette(color, theme.scheme === "dark");
    const [whole, fraction] = level.split(LEVEL_DECIMAL_SEPARATOR);

    return (
        <View
            style={{
                width: DIFFICULTY_TILE_WIDTH,
                minHeight: DIFFICULTY_TILE_MIN_HEIGHT,
                alignSelf: "stretch",
                alignItems: "center",
                justifyContent: "center",
                gap: 1,
                backgroundColor: palette.background,
                borderWidth: 1,
                borderColor: palette.border,
            }}
        >
            <Text
                style={{fontSize: 11, fontWeight: "700", lineHeight: 12, letterSpacing: 0.4, color: palette.text}}
                numberOfLines={1}
            >
                {label}
            </Text>
            <Text
                className="font-mono"
                style={{fontSize: 16, fontWeight: "700", lineHeight: 18, color: theme.text}}
                numberOfLines={1}
            >
                {whole.padStart(minDigits, "0")}
                {fraction !== undefined && (
                    <Text style={{fontSize: 11, fontWeight: "700"}}>
                        {LEVEL_DECIMAL_SEPARATOR}{fraction}
                    </Text>
                )}
            </Text>
        </View>
    );
}
