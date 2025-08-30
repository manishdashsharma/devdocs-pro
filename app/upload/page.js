'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'

export default function UploadPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [dragActive, setDragActive] = useState(false)
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [validating, setValidating] = useState(false)
  const [validation, setValidation] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    isPublic: false
  })

  useEffect(() => {
    if (status === 'loading') return
    if (!session) {
      router.push('/login')
      return
    }
    
    if (!session.user.canAddCollection) {
      router.push('/dashboard?error=limit_reached')
      return
    }
  }, [session, status, router])

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0])
    }
  }

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0])
    }
  }

  const handleFile = async (selectedFile) => {
    if (!selectedFile.name.endsWith('.json')) {
      alert('Please select a JSON file')
      return
    }

    setFile(selectedFile)
    setValidation(null)
    
    // Auto-validate the file
    try {
      setValidating(true)
      const fileContent = await selectedFile.text()
      const jsonData = JSON.parse(fileContent)
      
      const response = await fetch('/api/upload', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ jsonData })
      })
      
      const result = await response.json()
      setValidation(result)
      
      // Auto-fill name if available and not already set
      if (result.valid && result.metadata && !formData.name) {
        setFormData(prev => ({
          ...prev,
          name: result.metadata.name
        }))
      }
    } catch (error) {
      setValidation({
        valid: false,
        error: 'Invalid JSON file'
      })
    } finally {
      setValidating(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!file || !validation?.valid) {
      alert('Please select a valid Postman collection file')
      return
    }
    
    if (!formData.name.trim()) {
      alert('Please enter a collection name')
      return
    }

    setUploading(true)
    
    try {
      const uploadFormData = new FormData()
      uploadFormData.append('file', file)
      uploadFormData.append('name', formData.name.trim())
      uploadFormData.append('description', formData.description.trim())
      uploadFormData.append('isPublic', formData.isPublic.toString())
      
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: uploadFormData
      })
      
      const result = await response.json()
      
      if (result.success) {
        router.push(`/dashboard?success=uploaded&collection=${result.collection.id}`)
      } else {
        alert(result.error || 'Upload failed')
      }
    } catch (error) {
      console.error('Upload error:', error)
      alert('Upload failed. Please try again.')
    } finally {
      setUploading(false)
    }
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-2 border-white border-t-transparent"></div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl lg:text-5xl font-bold text-white mb-4">
            Upload Collection
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Transform your Postman collection into beautiful, interactive documentation
          </p>
        </div>

        {/* Upload Form */}
        <div className="border border-gray-800 rounded-lg p-8">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* File Drop Zone */}
            <div>
              <label className="block text-lg font-semibold text-white mb-6">
                Choose Your Postman Collection
              </label>
              
              <div
                className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
                  dragActive
                    ? 'border-white bg-gray-900'
                    : file
                    ? 'border-green-500 bg-green-900/20'
                    : 'border-gray-600 hover:border-gray-500'
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                {file ? (
                  <div className="space-y-4">
                    <div className="mx-auto w-16 h-16 bg-green-600 rounded-lg flex items-center justify-center">
                      <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-xl font-bold text-white mb-2">{file.name}</p>
                      <p className="text-gray-400">{(file.size / 1024).toFixed(1)} KB • Ready to process</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setFile(null)
                        setValidation(null)
                        setFormData(prev => ({ ...prev, name: '' }))
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-md font-medium transition-colors"
                    >
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                      Remove file
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="mx-auto w-16 h-16 bg-gray-800 rounded-lg flex items-center justify-center">
                      <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-xl font-bold text-white mb-2">
                        {dragActive ? 'Drop your file here!' : 'Drag & drop your Postman collection'}
                      </p>
                      <p className="text-gray-400 mb-4">
                        or{' '}
                        <label htmlFor="file-upload" className="cursor-pointer font-semibold text-white hover:text-gray-300 transition-colors">
                          browse to choose a file
                          <input
                            id="file-upload"
                            name="file-upload"
                            type="file"
                            className="sr-only"
                            accept=".json"
                            onChange={handleFileChange}
                            disabled={uploading}
                          />
                        </label>
                      </p>
                      <div className="flex items-center justify-center gap-4 text-sm text-gray-500">
                        <span>JSON only</span>
                        <span>•</span>
                        <span>Max 10MB</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Validation Status */}
              {validating && (
                <div className="mt-6 flex items-center justify-center gap-3 text-gray-400">
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                  <span>Validating your collection...</span>
                </div>
              )}

              {validation && (
                <div className={`mt-6 p-4 rounded-lg border ${
                  validation.valid 
                    ? 'bg-green-900/20 border-green-700' 
                    : 'bg-red-900/20 border-red-700'
                }`}>
                  <div className="flex items-start gap-3">
                    <div className={`flex-shrink-0 w-6 h-6 rounded flex items-center justify-center ${
                      validation.valid ? 'bg-green-600' : 'bg-red-600'
                    }`}>
                      {validation.valid ? (
                        <svg className="w-4 h-4 text-white" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      ) : (
                        <svg className="w-4 h-4 text-white" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                      )}
                    </div>
                    <div className="flex-1">
                      <p className={`font-semibold mb-1 ${
                        validation.valid ? 'text-green-300' : 'text-red-300'
                      }`}>
                        {validation.valid ? 'Valid Postman Collection' : 'Invalid Collection'}
                      </p>
                      {validation.error && (
                        <p className="text-red-300 text-sm mb-2">{validation.error}</p>
                      )}
                      {validation.metadata && (
                        <div className="flex gap-4 text-sm text-green-300">
                          <span>{validation.metadata.requestCount} requests</span>
                          {validation.metadata.folderCount > 0 && (
                            <span>{validation.metadata.folderCount} folders</span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Collection Details */}
            <div className="space-y-6">
              <h3 className="text-xl font-semibold text-white">Collection Details</h3>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-400 mb-2">
                    Collection Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    id="name"
                    required
                    className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white focus:border-transparent transition-all"
                    placeholder="My Awesome API"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>

                <div>
                  <label htmlFor="description" className="block text-sm font-medium text-gray-400 mb-2">
                    Description (Optional)
                  </label>
                  <input
                    type="text"
                    name="description"
                    id="description"
                    className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white focus:border-transparent transition-all"
                    placeholder="What does this API do?"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 p-4 bg-gray-900 rounded-lg border border-gray-800">
                <input
                  id="isPublic"
                  name="isPublic"
                  type="checkbox"
                  className="w-4 h-4 text-white bg-gray-800 border-gray-600 rounded focus:ring-white focus:ring-2"
                  checked={formData.isPublic}
                  onChange={(e) => setFormData(prev => ({ ...prev, isPublic: e.target.checked }))}
                />
                <div>
                  <label htmlFor="isPublic" className="text-white font-medium cursor-pointer">
                    Make this collection public
                  </label>
                  <p className="text-sm text-gray-400">Anyone with the link can view the documentation</p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-6">
              <button
                type="button"
                className="flex-1 px-6 py-3 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-md font-medium text-white transition-colors"
                onClick={() => router.push('/dashboard')}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!file || !validation?.valid || uploading || !formData.name.trim()}
                className="flex-1 px-6 py-3 bg-white hover:bg-gray-100 disabled:bg-gray-800 disabled:text-gray-500 text-black rounded-md font-medium transition-colors disabled:cursor-not-allowed"
              >
                {uploading ? (
                  <div className="flex items-center justify-center gap-3">
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-black border-t-transparent"></div>
                    <span>Creating Documentation...</span>
                  </div>
                ) : (
                  'Create Documentation'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      <Footer />
    </div>
  )
}