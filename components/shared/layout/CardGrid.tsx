import {ReactNode, Children} from "react";
import {View, StyleSheet} from "react-native";
import useDesktopLayout from "@/hooks/useDesktopLayout";

const BREAKPOINT_MD = 768;
const BREAKPOINT_LG = 1024;

type CardGridProps = {
    children: ReactNode;
    maxColumns?: 2 | 3;
};

function getGridColumnsForBreakpoints(width: number, maxColumns: number): number {
    if (width >= BREAKPOINT_LG) return maxColumns;
    if (width >= BREAKPOINT_MD) return 2;
    return 1;
}

export default function CardGrid({children, maxColumns = 2}: CardGridProps) {
    const {contentWidth} = useDesktopLayout();
    const columns = getGridColumnsForBreakpoints(contentWidth, maxColumns);

    if (columns === 1) {
        return <>{children}</>;
    }

    const childArray = Children.toArray(children);
    const cellWidth = `${100 / columns}%` as const;

    return (
        <View style={styles.grid}>
            {childArray.map((child, index) => (
                <View key={index} testID="card-grid-cell" style={[styles.cell, {width: cellWidth}]}>
                    {child}
                </View>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    grid: {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "stretch",
    },
    cell: {
        flexShrink: 0,
    },
});
