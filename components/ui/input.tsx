import {forwardRef} from 'react';
import {cn} from '@/lib/utils';
import {Platform, TextInput, type TextInputInstance, type TextInputProps} from 'react-native';
import {useColorScheme} from '@/hooks/useColorScheme';

const fieldClassName = cn(
    'border-input bg-background dark:bg-secondary h-10 w-full min-w-0 flex-row items-center rounded-none border px-3 shadow-sm shadow-black/5 sm:h-9',
    Platform.select({
        web: 'outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]',
    })
);

const fieldTextClassName = cn('text-foreground text-base', Platform.select({web: 'md:text-sm'}));

const Input = forwardRef<TextInputInstance, TextInputProps>(({className, placeholderTextColor, ...props}, ref) => {
    const colorScheme = useColorScheme();
    const defaultPlaceholderColor = colorScheme === 'dark' ? 'hsla(200, 4%, 93%, 0.5)' : undefined;

    return (
        <TextInput
            ref={ref}
            placeholderTextColor={placeholderTextColor ?? defaultPlaceholderColor}
            className={cn(
                fieldClassName,
                fieldTextClassName,
                'py-1 leading-5 focus:border-ring',
                props.editable === false &&
                    cn(
                        'opacity-50',
                        Platform.select({web: 'disabled:pointer-events-none disabled:cursor-not-allowed'})
                    ),
                Platform.select({
                    web: cn(
                        'placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground',
                        'aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive'
                    ),
                    native: 'placeholder:text-muted-foreground/50',
                }),
                className
            )}
            {...props}
        />
    );
});
Input.displayName = "Input";

export {Input, fieldClassName, fieldTextClassName};
