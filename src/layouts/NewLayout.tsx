import React, { useState, useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import bell from '@/assets/images/bell.svg'
import set from '@/assets/images/set.svg'
import user from '@/assets/images/user.svg'
import logo from '@/assets/images/logo.svg'
import mnIco1 from '@/assets/images/mn-ico1.svg'
import { getStations } from '@/api/devImageBackendApi'
import { StationContext } from '@/contexts/StationContext'

const NewLayout: React.FC = () => {
  const alertCount = 3
  const [stations, setStations] = useState<
    Awaited<ReturnType<typeof getStations>>['stations']
  >([])
  const [selectedStation, setSelectedStation] = useState<string>('')

  useEffect(() => {
    const loadStations = async () => {
      try {
        const response = await getStations()
        setStations(response.stations)
        if (response.stations.length > 0) {
          setSelectedStation(response.stations[0].stationId)
        }
      } catch (error) {
        console.error('Failed to load stations:', error)
      }
    }
    loadStations()
  }, [])

  return (
    <div
      style={{
        display: 'flex',
        width: '100vw',
        height: '100vh',
        overflow: 'hidden',
        backgroundColor: '#410d3b',
      }}
    >
      <div
        style={{
          width: '7rem',
          height: '100vh',
          backgroundColor: '#410d3b',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          paddingTop: '4.5rem',
          flexShrink: 0,
          position: 'relative',
          zIndex: 100,
        }}
      >
        <div
          style={{
            width: '100%',
            display: 'flex',
            justifyContent: 'center',
            marginBottom: '3rem',
          }}
        >
          <img src={logo} alt="Tmoney" style={{ maxWidth: '80%' }} />
        </div>

        <nav style={{ width: '100%' }}>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            <li>
              <div
                style={{
                  padding: '1rem',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  cursor: 'pointer',
                }}
              >
                <img src={mnIco1} alt="" />
              </div>
            </li>
          </ul>
        </nav>
      </div>

      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          height: '100vh',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        <header
          style={{
            padding: '1.2rem 5rem',
            background: 'rgba(255, 255, 255, 0.09)',
            backdropFilter: 'blur(24px)',
            position: 'relative',
            zIndex: 5,
            flexShrink: 0,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '2.8rem',
              }}
            >
              <p
                style={{
                  display: 'inline-block',
                  background: 'rgba(146, 7, 131, 0.43)',
                  color: '#fff',
                  padding: '0.8rem 1.2rem',
                  borderRadius: '3rem',
                  fontSize: '1.5rem',
                  margin: 0,
                }}
              >
                AI Smart Surveillance Center
              </p>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '2.8rem',
                  paddingLeft: '3rem',
                  position: 'relative',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    height: '1.6rem',
                    width: '1px',
                    background: 'rgba(204, 204, 204, 1)',
                  }}
                />
                <p
                  style={{
                    color: 'rgba(255, 255, 255, 0.7)',
                    fontSize: '1.4rem',
                    margin: 0,
                  }}
                >
                  selected station
                </p>
                <div>
                  <select
                    value={selectedStation}
                    onChange={e => setSelectedStation(e.target.value)}
                    style={{
                      height: '3.6rem',
                      fontSize: '1.5rem',
                      padding: '0.8rem 1.2rem',
                      borderRadius: '0.6rem',
                      outline: 'none',
                      border: '1px solid rgba(255, 255, 255, 0.21)',
                      backgroundColor: '#555',
                      color: '#fff',
                      paddingRight: '4rem',
                      cursor: 'pointer',
                    }}
                  >
                    {stations.map(station => (
                      <option key={station.stationId} value={station.stationId}>
                        {station.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'flex-end',
                gap: '3rem',
              }}
            >
              <button
                style={{
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '0.5rem',
                  position: 'relative',
                }}
              >
                <img src={bell} alt="notification" />
                {alertCount > 0 && (
                  <span
                    style={{
                      position: 'absolute',
                      top: '0',
                      right: '0',
                      minWidth: '1.8rem',
                      height: '1.8rem',
                      backgroundColor: '#f6335a',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#fff',
                      fontSize: '1.1rem',
                      fontWeight: 'bold',
                      padding: '0 0.4rem',
                    }}
                  >
                    {alertCount}
                  </span>
                )}
              </button>
              <button
                style={{
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '0.5rem',
                }}
              >
                <img src={set} alt="settings" />
              </button>
              <button
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  color: '#fff',
                  fontSize: '1.4rem',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '0.5rem',
                }}
              >
                <img src={user} alt="user" />
                Login
              </button>
            </div>
          </div>
        </header>

        <div style={{ flex: 1, overflow: 'hidden' }}>
          <StationContext.Provider
            value={{ selectedStation, setSelectedStation, stations }}
          >
            <Outlet />
          </StationContext.Provider>
        </div>
      </div>
    </div>
  )
}

export default NewLayout
