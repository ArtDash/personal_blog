import { navigation } from "./navigation.js"

export const ReadingProgress = () => {
  const Component = () => null
  Component.afterDOMLoaded = "(" + navigation.toString() + ")()"
  return Component
}
