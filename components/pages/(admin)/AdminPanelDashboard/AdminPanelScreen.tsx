"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/app/authProvider";
import { getDashboardStats } from "@/api/admin";
import SignupChart from "./SignupChart";
import LoginChart from "./LoginChart";
import VisitorChart from "./VisitorChart";

export default function AdminPanelScreen() {
  const { user, isAdminAuthenticated } = useAuth();
  const [stats, setStats] = useState({
    activeSurrogates: 0,
    verifiedSurrogates: 0,
    unverifiedSurrogates: 0,
    agencyRepresentedSurrogates: 0,
    activeParents: 0,
    freeActiveParents: 0,
    premiumActiveParents: 0,
    agencyRepresentedParents: 0,
    activeAgencies: 0,
    freeActiveAgencies: 0,
    premiumActiveAgencies: 0,
    eliteActiveAgencies: 0,
    loading: true,
    error: null,
  });

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const response = await getDashboardStats();
        if (response.success) {
          setStats({
            ...response.data,
            loading: false,
            error: null,
          });
        } else {
          setStats((prev) => ({
            ...prev,
            loading: false,
            error: "Failed to load dashboard statistics",
          }));
        }
      } catch (error) {
        console.error("Error fetching dashboard stats:", error);
        setStats((prev) => ({
          ...prev,
          loading: false,
          error: "Failed to load dashboard statistics",
        }));
      }
    };

    fetchDashboardStats();
  }, []);

  return (
    <div className="grid gap-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4">Welcome back, Admin</h2>
        <p className="text-gray-600">Here&apos;s what&apos;s happening with your platform today.</p>
      </div>

      {stats.error && (
        <div
          className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative"
          role="alert"
        >
          <strong className="font-bold">Error!</strong>
          <span className="block sm:inline"> {stats.error}</span>
        </div>
      )}

      {stats.loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-white rounded-lg shadow-md p-6 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
              <div className="h-8 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      ) : (
        <>
          {/* Surrogates Section */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-medium text-gray-500">Total Surrogates</h3>
              <p className="text-3xl font-bold mt-2">{stats.activeSurrogates}</p>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-medium text-gray-500">Free Surrogates</h3>
              <p className="text-3xl font-bold mt-2">{stats.verifiedSurrogates}</p>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-medium text-gray-500">Verified Surrogates</h3>
              <p className="text-3xl font-bold mt-2">{stats.unverifiedSurrogates}</p>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-medium text-gray-500">Agency-Represented Surrogates</h3>
              <p className="text-3xl font-bold mt-2">{stats.agencyRepresentedSurrogates}</p>
            </div>
          </div>

          {/* Parents Section */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-medium text-gray-500">Total Parents</h3>
              <p className="text-3xl font-bold mt-2">{stats.activeParents}</p>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-medium text-gray-500">Free Parents</h3>
              <p className="text-3xl font-bold mt-2">{stats.freeActiveParents}</p>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-medium text-gray-500">Premium Parents</h3>
              <p className="text-3xl font-bold mt-2">{stats.premiumActiveParents}</p>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-medium text-gray-500">Agency-Represented Parents</h3>
              <p className="text-3xl font-bold mt-2">{stats.agencyRepresentedParents}</p>
            </div>
          </div>

          {/* Agencies Section */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-medium text-gray-500">Total Agencies</h3>
              <p className="text-3xl font-bold mt-2">{stats.activeAgencies}</p>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-medium text-gray-500">Free Agencies</h3>
              <p className="text-3xl font-bold mt-2">{stats.freeActiveAgencies}</p>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-medium text-gray-500">Premium Agencies</h3>
              <p className="text-3xl font-bold mt-2">{stats.premiumActiveAgencies}</p>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-medium text-gray-500">Elite Agencies</h3>
              <p className="text-3xl font-bold mt-2">{stats.eliteActiveAgencies}</p>
            </div>
          </div>
        </>
      )}

      {/* User Login Chart */}
      <LoginChart />
      
      {/* User Signup Chart */}
      <SignupChart />
      
      {/* Website Visitor Chart */}
      <VisitorChart />
    </div>
  );
}
