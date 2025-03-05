import React, { Suspense, useEffect } from 'react'
import { BrowserRouter, Routes } from 'react-router-dom'
import { CSpinner, useColorModes } from '@coreui/react'
import './components/dashboard/scss/style.scss'
import './components/dashboard/scss/examples.scss'

import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { AuthProvider } from './components/context/AuthContext'
import DashboardRoutes from './routes/DashboardRoutes'
import AuthRoutes from './routes/AuthRoutes'
import PageRoutes from './routes/PageRoutes'

const App = () => {
  const { isColorModeSet, setColorMode } = useColorModes('coreui-free-react-admin-template-theme')

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.href.split('?')[1])
    const theme = urlParams.get('theme') && urlParams.get('theme').match(/^[A-Za-z0-9\s]+/)[0]
    if (theme) {
      setColorMode(theme)
    }

    if (isColorModeSet()) {
      return
    }
  }, [isColorModeSet, setColorMode])

  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastContainer />
        <Suspense
          fallback={
            <div className="pt-3 text-center">
              <CSpinner color="primary" variant="grow" />
            </div>
          }
        >
          <Routes>
            {PageRoutes}
            {AuthRoutes}
            {DashboardRoutes}
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App;
