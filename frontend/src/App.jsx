import { lazy, Suspense } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import './index.css'
import { IS_NATIVE } from './config'
import { MotionProvider, RouteTransition } from './components/MotionUI'
import { useWorkspace, WorkspacePreferences } from './components/WorkspacePreferences'

import QuickSetup from './components/QuickSetup'

function WorkspaceShell() {
    const { profile, ready, error, retry } = useWorkspace()
    if (IS_NATIVE && !ready) return <div className="loading-state" role="status">Opening your workspace…</div>
    if (IS_NATIVE && error) return <div className="loading-state" role="alert">
        <h1>Couldn’t open your workspace</h1>
        <p>{error}</p>
        <button type="button" className="btn btn-primary" onClick={retry}>Try again</button>
    </div>
    if (IS_NATIVE && ready && !error && !profile.onboarding_completed) return <QuickSetup />
    return <div className="app-container"><Navbar /><div className="content-container"><AppRoutes /></div></div>
}

const RoadmapView = lazy(() => import('./pages/RoadmapView'))
const Import = lazy(() => import('./pages/Import'))
const Edit = lazy(() => import('./pages/Edit'))
const Profile = lazy(() => import('./pages/Profile'))
const Agents = !IS_NATIVE ? lazy(() => import('./pages/Agents')) : null
const Downloads = !IS_NATIVE ? lazy(() => import('./pages/Downloads')) : null

function AppRoutes() {
    const location = useLocation()
    return (
        <div className="page-content">
            <Suspense fallback={<div className="loading-state" role="status">Opening your workspace…</div>}>
              <RouteTransition routeKey={location.pathname}>
               <Routes location={location}>
                <Route path="/" element={<Home />} />
                <Route path="/import" element={<Import />} />
                <Route path="/roadmap/:id" element={<RoadmapView />} />
                <Route path="/edit/:id" element={<Edit />} />
                <Route path="/profile" element={<Profile />} />
                {!IS_NATIVE && <Route path="/agents" element={<Agents />} />}
                {!IS_NATIVE && <Route path="/downloads" element={<Downloads />} />}
                <Route path="*" element={<Navigate to="/" replace />} />
               </Routes>
              </RouteTransition>
            </Suspense>
        </div>
    )
}

function App() {
    return (
        <WorkspacePreferences><MotionProvider><Router>
            <WorkspaceShell />
        </Router></MotionProvider></WorkspacePreferences>
    )
}

export default App
