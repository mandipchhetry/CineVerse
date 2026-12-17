import React from 'react'
import HeroSection from '../components/HeroSection'
import FeaturedSection from '../components/FeaturedSection'
import TrailersSection from '../components/TrailerSection'
import StatsStrip from '../components/StatsStrip'
import Loading from '../components/Loading'
import { useAppContext } from '../context/AppContext'

const Home = () => {
  const { loading } = useAppContext();

  if (loading) {
    return <Loading />;
  }

  return (
    <>
     <HeroSection/>
     <StatsStrip />
     <FeaturedSection/>
     <TrailersSection/>
    </>
  )
}

export default Home
