import React, {useState} from "react";
import {Pressable, StyleSheet, Text, View} from "react-native";
import useTheme from "@/hooks/useTheme";
import {ChevronLeft, ChevronRight} from "lucide-react-native";
import SetPageModal from "@/components/shared/modal/SetPageModal";
import {deriveTintPalette, getDividerColor, hexToRgba} from "@/lib/color-utils";
import {webStyle} from "@/lib/web-style";

const SLOT_COUNT = 7;

type PaginationProps = {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    isLoading?: boolean;
};

type Slot = {type: "page"; page: number} | {type: "ellipsis"};

function buildSlots(current: number, total: number): Slot[] {
    if (total <= 0) {
        return [];
    }

    if (total <= SLOT_COUNT) {
        return Array.from({length: total}, (_, i): Slot => ({type: "page", page: i + 1}));
    }

    const nearStart = current <= 4;
    const nearEnd = current >= total - 3;

    if (nearStart) {
        return [
            {type: "page", page: 1},
            {type: "page", page: 2},
            {type: "page", page: 3},
            {type: "page", page: 4},
            {type: "page", page: 5},
            {type: "ellipsis"},
            {type: "page", page: total},
        ];
    }

    if (nearEnd) {
        return [
            {type: "page", page: 1},
            {type: "ellipsis"},
            {type: "page", page: total - 4},
            {type: "page", page: total - 3},
            {type: "page", page: total - 2},
            {type: "page", page: total - 1},
            {type: "page", page: total},
        ];
    }

    return [
        {type: "page", page: 1},
        {type: "ellipsis"},
        {type: "page", page: current - 1},
        {type: "page", page: current},
        {type: "page", page: current + 1},
        {type: "ellipsis"},
        {type: "page", page: total},
    ];
}

export default function Pagination({
    currentPage,
    totalPages,
    onPageChange,
    isLoading = false,
}: PaginationProps) {
    const [modalVisible, setModalVisible] = useState(false);
    const theme = useTheme();
    const isDark = theme.scheme === "dark";
    const current = deriveTintPalette(theme.primary, isDark);
    const pressedBackground = hexToRgba(theme.text, isDark ? 0.08 : 0.06);

    const [lastTotalPages, setLastTotalPages] = useState(totalPages);
    if (!isLoading && totalPages > 0 && totalPages !== lastTotalPages) {
        setLastTotalPages(totalPages);
    }
    const stableTotalPages = isLoading ? lastTotalPages : totalPages;

    const clampPage = (page: number) =>
        Math.max(1, Math.min(stableTotalPages, page));

    const slots = buildSlots(currentPage, stableTotalPages);
    const prevDisabled = currentPage <= 1 || isLoading;
    const nextDisabled = currentPage >= stableTotalPages || isLoading;

    const pressableStyle = (disabled: boolean, width?: number) => ({pressed}: {pressed: boolean}) => [
        styles.target,
        width !== undefined && {width},
        pressed && {backgroundColor: pressedBackground},
        !disabled && webStyle({cursor: "pointer"}),
    ];

    return (
        <View style={[styles.root, {borderTopColor: getDividerColor(theme.text, isDark)}]}>
            <View style={[styles.row, isLoading && styles.loadingRow]}>
                <Pressable
                    onPress={() => onPageChange(clampPage(currentPage - 1))}
                    disabled={prevDisabled}
                    accessibilityRole="button"
                    accessibilityLabel="Previous page"
                    accessibilityState={{disabled: prevDisabled}}
                    style={pressableStyle(prevDisabled, TARGET_HEIGHT)}
                >
                    <ChevronLeft size={20} color={theme.text} opacity={prevDisabled ? 0.3 : 1}/>
                </Pressable>

                <View style={styles.slots}>
                    {slots.map((slot, index) => {
                        if (slot.type === "ellipsis") {
                            return (
                                <Pressable
                                    key={`ellipsis-${index}`}
                                    onPress={() => setModalVisible(true)}
                                    disabled={isLoading}
                                    accessibilityRole="button"
                                    accessibilityLabel="Go to page"
                                    style={pressableStyle(isLoading)}
                                >
                                    <Text style={[styles.pageText, {color: theme.icon}]}>…</Text>
                                </Pressable>
                            );
                        }
                        const isCurrent = slot.page === currentPage;
                        return (
                            <Pressable
                                key={slot.page}
                                onPress={() => onPageChange(slot.page)}
                                disabled={isLoading || isCurrent}
                                accessibilityRole="button"
                                accessibilityLabel={`Page ${slot.page}`}
                                accessibilityState={{selected: isCurrent}}
                                style={pressableStyle(isLoading || isCurrent)}
                            >
                                <View
                                    style={[
                                        styles.pageBox,
                                        isCurrent && {backgroundColor: current.background, borderColor: current.border},
                                    ]}
                                >
                                    <Text
                                        className="font-mono"
                                        style={[
                                            styles.pageText,
                                            isCurrent
                                                ? {color: current.text, fontWeight: "700"}
                                                : {color: theme.text},
                                        ]}
                                    >
                                        {slot.page}
                                    </Text>
                                </View>
                            </Pressable>
                        );
                    })}
                </View>

                <Pressable
                    onPress={() => onPageChange(clampPage(currentPage + 1))}
                    disabled={nextDisabled}
                    accessibilityRole="button"
                    accessibilityLabel="Next page"
                    accessibilityState={{disabled: nextDisabled}}
                    style={pressableStyle(nextDisabled, TARGET_HEIGHT)}
                >
                    <ChevronRight size={20} color={theme.text} opacity={nextDisabled ? 0.3 : 1}/>
                </Pressable>
            </View>

            <SetPageModal
                visible={modalVisible}
                onSubmit={page => {
                    onPageChange(clampPage(page));
                    setModalVisible(false);
                }}
                initialValue={currentPage.toString()}
                maxPage={stableTotalPages}
            />
        </View>
    );
}

export {buildSlots, SLOT_COUNT};

const TARGET_HEIGHT = 44;
const SLOT_WIDTH = 38;
const PAGE_BOX_SIZE = 32;

const styles = StyleSheet.create({
    root: {
        borderTopWidth: 1,
        paddingVertical: 4,
    },
    row: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    slots: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
    },
    target: {
        minWidth: SLOT_WIDTH,
        height: TARGET_HEIGHT,
        paddingHorizontal: 1,
        alignItems: "center",
        justifyContent: "center",
    },
    pageBox: {
        minWidth: PAGE_BOX_SIZE,
        height: PAGE_BOX_SIZE,
        paddingHorizontal: 3,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1,
        borderColor: "transparent",
    },
    pageText: {
        fontSize: 14,
        lineHeight: 18,
        fontVariant: ["tabular-nums"],
    },
    loadingRow: {
        opacity: 0.4,
    },
});
