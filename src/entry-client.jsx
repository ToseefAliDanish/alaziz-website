import React from 'react';import {createRoot,hydrateRoot} from 'react-dom/client';import {BrowserRouter} from 'react-router-dom';import {MotionConfig} from 'framer-motion';
import App from './App.jsx';import {DataCtx} from './ctx.js';import {CASES} from '../shared/content.js';import './index.css';
const el=document.getElementById('__DATA__');
const data=el?JSON.parse(el.textContent):{posts:[],cases:CASES};
const root=document.getElementById('root');
const app=<React.StrictMode><BrowserRouter><MotionConfig reducedMotion="user"><DataCtx.Provider value={data}><App/></DataCtx.Provider></MotionConfig></BrowserRouter></React.StrictMode>;
root.hasChildNodes()&&el?hydrateRoot(root,app):createRoot(root).render(app);
