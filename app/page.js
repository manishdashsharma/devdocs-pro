'use client'

import { useSession } from 'next-auth/react'
import Link from 'next/link'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

export default function Home() {
  const { data: session, status } = useSession()

  return (
    <div className="bg-black min-h-screen text-white">
      <Navbar />

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="text-center">
          <h1 className="text-6xl md:text-8xl font-bold text-white mb-8">
            DevDocs Pro
          </h1>
          <p className="text-xl md:text-2xl text-gray-400 max-w-3xl mx-auto mb-12">
            Transform your Postman collections into beautiful, interactive API documentation in seconds
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            {status === 'loading' ? (
              <div className="w-48 h-12 bg-gray-800 rounded animate-pulse"></div>
            ) : session ? (
              <Link
                href="/dashboard"
                className="px-8 py-3 text-lg font-medium text-black bg-white hover:bg-gray-100 rounded-md transition-colors"
              >
                Go to Dashboard
              </Link>
            ) : (
              <Link
                href="/login"
                className="px-8 py-3 text-lg font-medium text-black bg-white hover:bg-gray-100 rounded-md transition-colors"
              >
                Get Started Free
              </Link>
            )}
            <button className="px-8 py-3 text-lg font-medium text-white border border-gray-600 hover:border-gray-500 rounded-md transition-colors">
              View Demo
            </button>
          </div>

          {/* Social Proof */}
          <div className="flex items-center justify-center gap-8 text-sm text-gray-500">
            <span>✓ No credit card required</span>
            <span>✓ Setup in 30 seconds</span>
            <span>✓ Free forever plan</span>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="border-t border-gray-800 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Why developers choose us
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Everything you need to create professional API documentation
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-8 border border-gray-800 rounded-lg hover:border-gray-700 transition-colors">
              <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center mx-auto mb-6">
                <svg className="w-6 h-6 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-white mb-4">Lightning Fast</h3>
              <p className="text-gray-400">
                Upload your Postman collection and get beautiful docs in under 10 seconds
              </p>
            </div>

            <div className="text-center p-8 border border-gray-800 rounded-lg hover:border-gray-700 transition-colors">
              <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center mx-auto mb-6">
                <svg className="w-6 h-6 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-white mb-4">Beautiful Design</h3>
              <p className="text-gray-400">
                Professional, clean documentation that makes your APIs look amazing
              </p>
            </div>

            <div className="text-center p-8 border border-gray-800 rounded-lg hover:border-gray-700 transition-colors">
              <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center mx-auto mb-6">
                <svg className="w-6 h-6 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-white mb-4">Interactive Testing</h3>
              <p className="text-gray-400">
                Let users test your APIs directly from the docs. No Postman needed
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Pricing Section */}
      <div className="border-t border-gray-800 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Simple pricing
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Start free, upgrade when you need more
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Free Plan */}
            <div className="p-8 border border-gray-800 rounded-lg">
              <div className="text-center">
                <h3 className="text-2xl font-bold text-white mb-2">Free</h3>
                <p className="text-gray-400 mb-6">Perfect for side projects</p>
                <div className="text-4xl font-bold text-white mb-6">$0</div>
                <ul className="space-y-3 text-left mb-8 text-gray-300">
                  <li className="flex items-center gap-2">
                    <span className="text-white">✓</span>
                    1 Postman collection
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-white">✓</span>
                    Beautiful documentation
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-white">✓</span>
                    API testing
                  </li>
                </ul>
                <Link href="/login" className="block w-full py-3 px-6 text-center text-black bg-white hover:bg-gray-100 rounded-md font-medium transition-colors">
                  Get Started
                </Link>
              </div>
            </div>

            {/* Pro Plan */}
            <div className="p-8 border-2 border-white rounded-lg relative">
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                <span className="bg-white text-black px-4 py-1 rounded-full text-sm font-medium">Popular</span>
              </div>
              <div className="text-center">
                <h3 className="text-2xl font-bold text-white mb-2">Pro</h3>
                <p className="text-gray-400 mb-6">For growing teams</p>
                <div className="text-4xl font-bold text-white mb-2">₹99<span className="text-lg font-normal text-gray-400">/month</span></div>
                <ul className="space-y-3 text-left mb-8 text-gray-300">
                  <li className="flex items-center gap-2">
                    <span className="text-white">✓</span>
                    10 Postman collections
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-white">✓</span>
                    Everything in Free
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-white">✓</span>
                    Priority support
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-white">✓</span>
                    Custom branding
                  </li>
                </ul>
                <Link href="/login" className="block w-full py-3 px-6 text-center text-black bg-white hover:bg-gray-100 rounded-md font-medium transition-colors">
                  Upgrade Now
                </Link>
              </div>
            </div>

            {/* Enterprise Plan */}
            <div className="p-8 border border-gray-800 rounded-lg">
              <div className="text-center">
                <h3 className="text-2xl font-bold text-white mb-2">Enterprise</h3>
                <p className="text-gray-400 mb-6">For large teams</p>
                <div className="text-4xl font-bold text-white mb-6">Custom</div>
                <ul className="space-y-3 text-left mb-8 text-gray-300">
                  <li className="flex items-center gap-2">
                    <span className="text-white">✓</span>
                    Unlimited collections
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-white">✓</span>
                    Self-hosted
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-white">✓</span>
                    24/7 support
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-white">✓</span>
                    SSO integration
                  </li>
                </ul>
                <Link href="/contact" className="block w-full py-3 px-6 text-center text-white bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-md font-medium transition-colors">
                  Contact Sales
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}