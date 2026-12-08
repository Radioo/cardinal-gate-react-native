import React, {useState} from "react";
import {Pressable, StyleSheet, View} from "react-native";
import {Button} from "@/components/ui/button";
import {Text} from "@/components/ui/text";
import useTheme from "@/hooks/useTheme";
import {ChevronLeft, ChevronRight} from "lucide-react-native";
import SetPageModal from "@/components/shared/modal/SetPageModal";

const SLOT_COUNT = 7;

type PaginationProps = {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    isLoading?: boolean;
};

type Slot = {type: "page"; page: number} | {type: "ellipsis"} | {type: "empty"};

function buildSlots(current: number, total: number): Slot[] {
    if (total <= 0) {
        return Array.from({length: SLOT_COUNT}, (): Slot => ({type: "empty"}));
    }

    if (total <= SLOT_COUNT) {
        const slots: Slot[] = [];
        for (let i = 1; i <= total; i++) {
            slots.push({type: "page", page: i});
        }
        while (slots.length < SLOT_COUNT) {
            slots.push({type: "empty"});
        }
        return slots;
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

    const [lastTotalPages, setLastTotalPages] = useState(totalPages);
    if (!isLoading && totalPages > 0 && totalPages !== lastTotalPages) {
        setLastTotalPages(totalPages);
    }
    const stableTotalPages = isLoading ? lastTotalPages : totalPages;

    const clampPage = (page: number) =>
        Math.max(1, Math.min(stableTotalPages, page));

    const slots = buildSlots(currentPage, stableTotalPages);

    return (
        <View style={styles.root}>
            <View style={[styles.row, isLoading && styles.loadingRow]}>
                <Button
                    variant="ghost"
                    size="icon"
                    onPress={() => onPageChange(clampPage(currentPage - 1))}
                    disabled={currentPage === 1 || isLoading}
                    style={styles.navButton}
                >
                    <ChevronLeft size={20} color={theme.text} />
                </Button>

                {slots.map((slot, index) => {
                    if (slot.type === "empty") {
                        return <View key={`empty-${index}`} style={styles.slot} />;
                    }
                    if (slot.type === "ellipsis") {
                        return (
                            <Pressable
                                key={`ellipsis-${index}`}
                                style={styles.slot}
                                onPress={() => setModalVisible(true)}
                                disabled={isLoading}
                            >
                                <Text style={{color: theme.icon}}>…</Text>
                            </Pressable>
                        );
                    }
                    const isCurrent = slot.page === currentPage;
                    return (
                        <Pressable
                            key={slot.page}
                            style={[
                                styles.slot,
                                isCurrent && {backgroundColor: theme.primary},
                            ]}
                            onPress={() => onPageChange(slot.page)}
                            disabled={isLoading}
                        >
                            <Text
                                style={[
                                    styles.pageText,
                                    isCurrent
                                        ? {color: theme.background, fontWeight: "700"}
                                        : {color: theme.text},
                                ]}
                            >
                                {slot.page}
                            </Text>
                        </Pressable>
                    );
                })}

                <Button
                    variant="ghost"
                    size="icon"
                    onPress={() => onPageChange(clampPage(currentPage + 1))}
                    disabled={currentPage === stableTotalPages || isLoading}
                    style={styles.navButton}
                >
                    <ChevronRight size={20} color={theme.text} />
                </Button>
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

const SLOT_SIZE = 40;

const styles = StyleSheet.create({
    root: {
        paddingVertical: 8,
    },
    row: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        gap: 2,
    },
    navButton: {
        width: 44,
        height: 44,
    },
    slot: {
        width: SLOT_SIZE,
        height: SLOT_SIZE,
        alignItems: "center",
        justifyContent: "center",
    },
    pageText: {
        fontSize: 14,
    },
    loadingRow: {
        opacity: 0.4,
    },
});
