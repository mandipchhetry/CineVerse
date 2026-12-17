import React, { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom';

const Loading = () => {
  const { nextUrl } = useParams()
  const navigate = useNavigate()

  useEffect(() => {
    if (nextUrl) {
      const timer = setTimeout(() => {
        navigate('/' + nextUrl)
      }, 5000)
      return () => clearTimeout(timer)
    }
  }, [nextUrl, navigate])

  return (
    <div className="flex flex-col justify-center items-center h-screen gap-4">
      {/* Brand logo */}
      <h1 className="text-3xl font-bold tracking-tight mb-2">
        Cine<span className="text-primary">Verse</span>
      </h1>

      {/* Spinner */}
      <div className="relative">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary/20 border-t-primary"></div>
        <div className="absolute inset-0 rounded-full animate-pulse-glow bg-primary/10 blur-xl"></div>
      </div>

      <p className="text-gray-500 text-sm mt-2 animate-pulse">Loading...</p>
    </div>
  );
};

export default Loading;
