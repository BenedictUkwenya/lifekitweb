import { createContext, useContext } from 'react'

// Shared state for the website pages. `go` is false only while the home page's
// opening curtain is up (first visit to /); every other page starts "lifted".
export const SiteCtx = createContext({ go: true, setGo: () => {} })
export const useSite = () => useContext(SiteCtx)

/** Shared by the Services scene and the home page's teleport: has Gracy landed in Services yet? */
export const svcState = { landed: true }
