import './platform.css';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { FileRouter } from '@instinct/files';
import { primeData } from './platform';
import { App } from './AppLive';
import './style.css';

/* The lists come from data/page-data.json, so that file is the only place to
   change when he finishes something. */
primeData().finally(() => {
    createRoot(document.getElementById('root')!).render(
        <FileRouter>
            <App />
        </FileRouter>
    );
});
