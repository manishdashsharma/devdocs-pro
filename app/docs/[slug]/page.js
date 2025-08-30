'use client'

import { useParams } from 'next/navigation'
import { useState, useEffect } from 'react'
import Link from 'next/link'

export default function DocsPage() {
  const params = useParams()
  const [collection, setCollection] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedRequest, setSelectedRequest] = useState(null)

  useEffect(() => {
    async function fetchCollection() {
      try {
        const response = await fetch(`/api/collections/slug/${params.slug}`)
        if (!response.ok) {
          throw new Error('Collection not found')
        }
        const data = await response.json()
        setCollection(data)
        
        // Auto-select first request if available
        if (data.structure?.items?.length > 0) {
          const firstRequest = findFirstRequest(data.structure.items)
          if (firstRequest) {
            setSelectedRequest(firstRequest)
          }
        }
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchCollection()
  }, [params.slug])

  const findFirstRequest = (items) => {
    for (const item of items) {
      if (item.type === 'request') {
        return item
      } else if (item.type === 'folder' && item.items?.length > 0) {
        const found = findFirstRequest(item.items)
        if (found) return found
      }
    }
    return null
  }

  const renderSidebar = (items, depth = 0) => {
    return items.map((item, index) => (
      <div key={index}>
        {item.type === 'folder' ? (
          <div className={`mb-2 ${depth > 0 ? 'ml-4' : ''}`}>
            <div className="font-semibold text-gray-300 py-2 px-3 rounded bg-gray-800 mb-2">
              📁 {item.name}
            </div>
            {item.items && renderSidebar(item.items, depth + 1)}
          </div>
        ) : (
          <button
            key={index}
            onClick={() => setSelectedRequest(item)}
            className={`w-full text-left p-3 rounded mb-1 flex items-center gap-3 transition-colors ${
              selectedRequest?.name === item.name
                ? 'bg-white text-black'
                : 'text-gray-300 hover:bg-gray-800'
            } ${depth > 0 ? 'ml-4' : ''}`}
          >
            <span className={`px-2 py-1 rounded text-xs font-bold ${
              getMethodColor(item.method)
            }`}>
              {item.method}
            </span>
            <span className="truncate">{item.name}</span>
          </button>
        )}
      </div>
    ))
  }

  const getMethodColor = (method) => {
    const colors = {
      GET: 'bg-green-600 text-white',
      POST: 'bg-blue-600 text-white',
      PUT: 'bg-orange-600 text-white',
      PATCH: 'bg-yellow-600 text-black',
      DELETE: 'bg-red-600 text-white'
    }
    return colors[method] || 'bg-gray-600 text-white'
  }

  const renderHeaders = (headers) => {
    if (!headers || headers.length === 0) return null
    
    return (
      <div className="mb-6">
        <h4 className="text-lg font-semibold text-white mb-3">Headers</h4>
        <div className="bg-gray-900 rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-800">
              <tr>
                <th className="text-left p-3 text-gray-300">Key</th>
                <th className="text-left p-3 text-gray-300">Value</th>
                <th className="text-left p-3 text-gray-300">Description</th>
              </tr>
            </thead>
            <tbody>
              {headers.filter(h => !h.disabled).map((header, index) => (
                <tr key={index} className="border-t border-gray-700">
                  <td className="p-3 font-mono text-sm text-green-400">{header.key}</td>
                  <td className="p-3 font-mono text-sm text-gray-300">{header.value}</td>
                  <td className="p-3 text-sm text-gray-400">{header.description || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )
  }

  const renderBody = (body) => {
    if (!body || body.mode === 'none') return null

    return (
      <div className="mb-6">
        <h4 className="text-lg font-semibold text-white mb-3">Request Body</h4>
        <div className="bg-gray-900 rounded-lg p-4">
          <div className="mb-2">
            <span className="text-sm text-gray-400">Type: </span>
            <span className="text-white font-mono">{body.mode}</span>
          </div>
          {body.mode === 'raw' && body.raw && (
            <pre className="bg-black rounded p-3 text-sm text-green-400 overflow-x-auto">
              <code>{body.raw}</code>
            </pre>
          )}
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-2 border-white border-t-transparent mx-auto mb-4"></div>
          <p className="text-white">Loading documentation...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-white mb-4">404</h1>
          <p className="text-gray-400 mb-6">{error}</p>
          <Link 
            href="/dashboard"
            className="bg-white text-black px-6 py-3 rounded-lg font-medium hover:bg-gray-100 transition-colors"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black text-white flex">
      {/* Sidebar */}
      <div className="w-80 bg-gray-900 p-6 overflow-y-auto">
        <div className="mb-6">
          <Link href="/dashboard" className="text-gray-400 hover:text-white transition-colors">
            ← Back to Dashboard
          </Link>
        </div>
        
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white mb-2">{collection.name}</h1>
          {collection.description && (
            <p className="text-gray-400 text-sm">{collection.description}</p>
          )}
          <div className="mt-3 flex gap-4 text-sm text-gray-400">
            <span>{collection.requestCount} requests</span>
            <span>•</span>
            <span>{collection.isPublic ? 'Public' : 'Private'}</span>
          </div>
        </div>

        <div className="space-y-2">
          {collection.structure?.items && renderSidebar(collection.structure.items)}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-8 overflow-y-auto">
        {selectedRequest ? (
          <div>
            <div className="mb-8">
              <div className="flex items-center gap-4 mb-4">
                <span className={`px-3 py-1 rounded font-bold ${getMethodColor(selectedRequest.method)}`}>
                  {selectedRequest.method}
                </span>
                <h2 className="text-3xl font-bold text-white">{selectedRequest.name}</h2>
              </div>
              
              <div className="bg-gray-900 rounded-lg p-4 mb-6">
                <div className="flex items-center gap-2">
                  <span className="text-gray-400">URL:</span>
                  <code className="text-green-400 font-mono bg-black px-2 py-1 rounded">
                    {selectedRequest.url?.raw || 'No URL specified'}
                  </code>
                </div>
              </div>
            </div>

            {renderHeaders(selectedRequest.headers)}
            {renderBody(selectedRequest.body)}

            {/* Authentication */}
            {selectedRequest.auth && (
              <div className="mb-6">
                <h4 className="text-lg font-semibold text-white mb-3">Authentication</h4>
                <div className="bg-gray-900 rounded-lg p-4">
                  <span className="text-white font-mono">{selectedRequest.auth.type}</span>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-white mb-4">
                Welcome to {collection.name}
              </h2>
              <p className="text-gray-400 mb-6">
                Select a request from the sidebar to view its documentation
              </p>
              <div className="text-gray-500">
                This collection contains {collection.requestCount} requests
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}