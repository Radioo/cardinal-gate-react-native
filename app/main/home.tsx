import {ScrollView} from "react-native";
import PlayCounts from "@/components/shared/PlayCounts";

export default function Home() {
    return (
        <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{flexGrow: 1}}>
            <PlayCounts/>
        </ScrollView>
    )
}
