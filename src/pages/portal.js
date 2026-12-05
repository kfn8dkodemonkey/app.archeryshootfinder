// src/pages/portal.js
import React, { useEffect, useState } from "react"
import { Router } from "@reach/router"
import { navigate } from "gatsby"
import Layout from "../components/layout/Layout"
import Seo from "../components/seo"
import AdminDash from "../components/AdminDash"
import Profile from "../components/Profile"

const Portal = () => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    const check = async () => {
      // Wait up to ~2 seconds for Snipcart to become available
      for (let i = 0; i < 20; i++) {
        if (window.Snipcart?.api?.user?.current) break
        await new Promise(r => setTimeout(r, 100))
      }

      if (cancelled) return

      if (window.Snipcart?.api?.user?.current) {
        try {
          const c = await window.Snipcart.api.user.current()
          if (c?.email) {
            setUser({
              name: c.billingAddress?.company || c.email.split("@")[0],
              email: c.email,
              isLoggedIn: true,
              venue: {
                name: c.billingAddress?.company || "Venue",
                email: c.email,
              },
            })
            setLoading(false)
            return
          }
        } catch (_) {}
      }

      // No Snipcart user → send them to pricing (or any public page)
      setLoading(false)
      navigate("/pricing")
    }

    check()
    return () => {
      cancelled = true
    }
  }, [])

  if (loading) {
    return (
      <Layout>
        <div className="container py-5 my-5 text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading Portal...</span>
          </div>
        </div>
      </Layout>
    )
  }

  if (!user) return null

  // Format subscription plan naming rules for the badge string display
  // const getPlanBadgeLabel = () => {
  //   const plan = user.planId ? user.planId.toUpperCase() : ""
  //   if (plan.includes("DESTINATION")) return "Destination Tier"
  //   if (plan.includes("PREMIUM")) return "⭐ Premium Tier"
  //   return "Freemium Non-Profit"
  // }

  return (
    <Layout>
      <Seo title="Venue Management Portal" />
      <div className="container-fluid portal-page">
        <div className="row">
          <div className="col-12 px-md-3">
            {/* FIXED TOP ACTION BAR: Displays welcome and subscription label */}
            <div className="d-flex justify-content-between flex-wrap flex-md-nowrap align-items-center pt-3 pb-2 mb-4 border-bottom">
              <div>
                <h1 className="h2 fw-bold text-dark mb-0">
                  Welcome back, {user.name}!
                </h1>
                <p className="fs-5 text-muted small mb-0">
                  Managing Account & Events.
                </p>
              </div>

              {/* TOP RIGHT: Replaced buttons with Active Subscription level indicator badge */}
              {/* <div className="btn-toolbar mb-2 mb-md-0 mt-2 mt-md-0">
                <span className="badge bg-success fs-6 py-2 px-3 shadow-sm border border-success">
                  {getPlanBadgeLabel()}
                </span>
              </div>*/}
            </div>

            {/* DYNAMIC CONTENT ROUTER PANEL */}
            <div className="py-2">
              <Router basepath="/portal">
                <AdminDash path="/" user={user} />
                <Profile path="/profile" user={user} />
              </Router>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default Portal
