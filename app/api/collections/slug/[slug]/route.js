import { NextResponse } from 'next/server'
import { auth } from '../../../../../auth'
import { Collection } from '../../../../../models'
import { connectToDatabase } from '../../../../../lib/mongodb'
import { PostmanParser } from '../../../../../lib/postman-parser'

export async function GET(request, { params }) {
  try {
    const { slug } = params
    
    await connectToDatabase()
    
    const collection = await Collection.findBySlug(slug)
    
    if (!collection) {
      return NextResponse.json({ error: 'Collection not found' }, { status: 404 })
    }

    // Check if collection is public or user owns it
    const session = await auth()
    const isOwner = session && session.user.email === collection.userId.email
    
    if (!collection.isPublic && !isOwner) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 })
    }

    // Increment views for public collections
    if (collection.isPublic && !isOwner) {
      await collection.incrementViews()
    }

    // Generate documentation structure from Postman data
    const structure = PostmanParser.generateStructure(collection.postmanData)

    const response = {
      ...collection.toJSON(),
      structure,
      owner: {
        name: collection.userId.name,
        email: isOwner ? collection.userId.email : undefined
      }
    }

    // Remove sensitive data for non-owners
    if (!isOwner) {
      delete response.fileId
      delete response.fileUrl
    }

    return NextResponse.json(response)

  } catch (error) {
    console.error('Get collection by slug error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch collection' },
      { status: 500 }
    )
  }
}