# DevDocs Pro 📚

Transform your Postman collections into beautiful, interactive API documentation that developers will actually want to use.

## 🎯 Vision

DevDocs Pro converts Postman JSON collections into stunning, professional API documentation. Perfect for developers who want to share their APIs in a clean, modern format without the hassle of maintaining separate documentation.

## ✨ Key Features

- **One-Click Import** - Upload Postman JSON collections instantly
- **Beautiful Documentation** - Auto-generated, clean black & white design
- **Professional Layout** - Modern interface with organized request structure
- **Authentication Options** - GitHub & Google OAuth only
- **Plan-Based Access** - Free, Pro, and Enterprise tiers

## 📦 Pricing Plans

| Plan | Collections | Price | Target Audience |
|------|------------|-------|----------------|
| **Free** | 1 collection | Free | Individual developers, testing |
| **Pro** | 10 collections | ₹99/month | Small teams, startups |
| **Enterprise** | Unlimited | Contact Sales | Large teams, custom deployment |

## 🏗️ Technical Architecture

### Tech Stack
- **Frontend**: Next.js 15, React 19, Tailwind CSS 4
- **Authentication**: NextAuth.js (GitHub & Google OAuth)
- **Database**: MongoDB (for user data, collections metadata)
- **File Storage**: ImageKit (for Postman JSON files and assets)
- **Deployment**: Vercel (main app) + Docker (self-hosted option)

### Core Components

#### 1. Authentication System
- NextAuth.js configuration
- GitHub & Google OAuth providers
- User profile management
- Plan-based access control

#### 2. Collection Management
- Postman JSON parser
- Collection metadata extraction
- Version control for collections
- Plan limit enforcement

#### 3. Documentation Generator
- JSON to beautiful docs converter
- Syntax highlighting
- Interactive request/response examples
- Dark/light theme support

#### 4. API Testing Interface
- In-browser API testing
- Request parameter editing
- Response visualization
- Authentication handling


## 🔧 Development Setup

### Environment Variables
```env
NEXTAUTH_SECRET=your-secret
NEXTAUTH_URL=http://localhost:3000

GITHUB_ID=your-github-oauth-id
GITHUB_SECRET=your-github-oauth-secret

GOOGLE_ID=your-google-oauth-id
GOOGLE_SECRET=your-google-oauth-secret

MONGODB_URI=mongodb+srv://...
MONGODB_DB=devdocspro

IMAGEKIT_PUBLIC_KEY=your-imagekit-public-key
IMAGEKIT_PRIVATE_KEY=your-imagekit-private-key
IMAGEKIT_URL_ENDPOINT=https://ik.imagekit.io/your_imagekit_id
```

*Transform your API documentation with DevDocs Pro! 🚀*
