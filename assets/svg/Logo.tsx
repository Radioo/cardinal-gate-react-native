import * as React from "react"
import {SvgProps, SvgXml} from "react-native-svg"
import {useColorScheme} from "@/hooks/useColorScheme"

const SIDE_COLOR = {
    light: "#484748",
    dark: "#7a797a",
} as const

function buildXml(sideColor: string) {
    return `
<svg viewBox="0 0 518 371.4" xmlns="http://www.w3.org/2000/svg">
    <path fill="${sideColor}" d="M239.27 169.66 114.28 353.49H0l124.53-183.83L238.56 1.33l.9-1.33v169.66h-.19z"/>
    <path fill="${sideColor}" d="M518 353.49H403.73L278.74 169.66h-.19V.01l.89 1.32 114.03 168.33L518 353.49z"/>
    <path fill="#f28b28" d="M259 185.66 132.72 371.4h252.57L259 185.66z"/>
</svg>
`
}

const Logo = (props: SvgProps) => {
    const sideColor = useColorScheme() === "dark" ? SIDE_COLOR.dark : SIDE_COLOR.light
    const xml = React.useMemo(() => buildXml(sideColor), [sideColor])
    return <SvgXml xml={xml} {...props}/>
}
export default Logo
