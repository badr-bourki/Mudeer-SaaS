import React from 'react'
import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'
import { TrialBanner } from './TrialBanner'

export function AppLayout() {
  return (
    <div className="min-h-screen bg-bg relative flex flex-col pt-16 lg:pt-0">
      <Sidebar />
      <TopBar />
      <div className="lg:mr-[240px] flex-col flex flex-1">
        <div className="fixed top-16 left-0 right-0 lg:right-[240px] z-20">
          <TrialBanner />
        </div>
        <main className="flex-1 w-full mt-0 lg:mt-16">
          <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
