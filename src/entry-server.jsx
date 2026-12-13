import React from 'react';import {renderToString} from 'react-dom/server';import {StaticRouter} from 'react-router-dom/server';import {MotionConfig} from 'framer-motion';
import App from './App.jsx';import {DataCtx} from './ctx.js';import {headStore,headHtml} from './seo.jsx';
export function render(url,data){headStore.v=null;
 const html=renderToString(<StaticRouter location={url}><MotionConfig reducedMotion="user"><DataCtx.Provider value={data}><App/></DataCtx.Provider></MotionConfig></StaticRouter>);
 return {html,head:headStore.v?headHtml(headStore.v):''};}
