import {createContext,useContext} from 'react';
export const DataCtx=createContext({posts:[],cases:[]});export const useData=()=>useContext(DataCtx);
