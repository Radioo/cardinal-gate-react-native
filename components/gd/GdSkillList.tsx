import {GdMusicSkillItem} from "@/types/gd-skill-data-response";
import {FlatList} from "react-native";
import EmptyState from "@/components/shared/feedback/EmptyState";
import * as React from "react";
import GdSkillListItem from "@/components/gd/GdSkillListItem";

export default function GdSkillList({items}: {items: GdMusicSkillItem[]}) {

    if(items.length === 0) {
        return <EmptyState/>;
    }

    return (
        <FlatList data={items}
                  contentInsetAdjustmentBehavior="automatic"
                  keyExtractor={(_item, index) => index.toString()}
                  renderItem={({item, index}) => (
                      <GdSkillListItem item={item} index={index} />
                  )}
        />
    )
}
