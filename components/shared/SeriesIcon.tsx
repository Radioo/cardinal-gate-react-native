import {useMemo} from "react";
import {Gamepad2} from "lucide-react-native";
import {SvgXml} from "react-native-svg";
import {SERIES_ICON_SHAPES} from "@/assets/svg/series-icon-shapes";
import {Series} from "@/enums/series";

type SeriesIconProps = {
    series: Series;
    size: number;
    color: string;
};

function buildXml(shapes: string, color: string): string {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" fill="${color}">${shapes.replaceAll("currentColor", color)}</svg>`;
}

export default function SeriesIcon({series, size, color}: SeriesIconProps) {
    const shapes = SERIES_ICON_SHAPES[series];
    const xml = useMemo(() => (shapes ? buildXml(shapes, color) : null), [shapes, color]);

    if (xml === null) return <Gamepad2 size={size} color={color}/>;
    return <SvgXml testID={`series-icon-${series}`} xml={xml} width={size} height={size}/>;
}
