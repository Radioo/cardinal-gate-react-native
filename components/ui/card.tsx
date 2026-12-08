import {TextClassContext} from '@/components/ui/text';
import {cn} from '@/lib/utils';
import {View, type ViewInstance, type ViewProps} from 'react-native';

function Card({className, ...props}: ViewProps & React.RefAttributes<ViewInstance>) {
    return (
        <TextClassContext.Provider value="text-card-foreground">
            <View
                className={cn(
                    'bg-card border-border flex flex-col gap-6 rounded-none border py-6 shadow-sm shadow-black/5',
                    className
                )}
                {...props}
            />
        </TextClassContext.Provider>
    );
}

export {Card};
