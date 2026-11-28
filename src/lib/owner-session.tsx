import { createContext, useContext } from "react";
export const OwnerSessionContext = createContext(false);
export const useOwnerSession = () => useContext(OwnerSessionContext);
