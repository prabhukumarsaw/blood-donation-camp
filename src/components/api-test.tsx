"use client"

import { useState, useEffect } from 'react'

export default function ApiTest() {
  const [apiData, setApiData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const testApi = async () => {
      try {
        const response = await fetch('/api/donors?limit=5')
        const data = await response.json()
        console.log('API Test Response:', data)
        setApiData(data)
      } catch (error) {
        console.error('API Test Error:', error)
      } finally {
        setLoading(false)
      }
    }

    testApi()
  }, [])

  if (loading) return <div>Testing API...</div>

  return (
    <div className="p-4 bg-gray-100 rounded-lg">
      <h3 className="font-bold mb-2">API Test Results:</h3>
      <pre className="text-xs bg-white p-2 rounded overflow-auto">
        {JSON.stringify(apiData, null, 2)}
      </pre>
    </div>
  )
}
