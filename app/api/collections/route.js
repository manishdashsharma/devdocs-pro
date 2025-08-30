import { NextResponse } from 'next/server'
import { auth } from '../../../auth'
import { Collection, User } from '../../../models'
import { connectToDatabase } from '../../../lib/mongodb'

export async function GET(request) {
  try {
    const session = await auth()
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectToDatabase()
    
    const user = await User.findByEmail(session.user.email)
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '10')
    const skip = parseInt(searchParams.get('skip') || '0')
    const sortBy = searchParams.get('sortBy') || 'createdAt'
    const sortOrder = searchParams.get('sortOrder') === 'asc' ? 1 : -1

    const collections = await Collection.findByUserId(user._id, {
      limit,
      skip,
      sortBy,
      sortOrder
    })

    const total = await Collection.countByUserId(user._id)

    return NextResponse.json({
      collections: collections.map(col => col.toJSON()),
      pagination: {
        total,
        limit,
        skip,
        hasMore: skip + limit < total
      }
    })

  } catch (error) {
    console.error('Collections API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request) {
  try {
    const session = await auth()
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectToDatabase()
    
    const user = await User.findByEmail(session.user.email)
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    if (!user.canAddCollection()) {
      return NextResponse.json(
        { error: 'Collection limit reached for your plan' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { name, description, postmanData, fileUrl, fileId, isPublic = false } = body

    if (!name || !postmanData || !fileUrl || !fileId) {
      return NextResponse.json(
        { error: 'Missing required fields: name, postmanData, fileUrl, fileId' },
        { status: 400 }
      )
    }

    // Create collection
    const collection = await Collection.createCollection({
      userId: user._id,
      name,
      description: description || '',
      postmanData,
      fileUrl,
      fileId,
      isPublic,
      requestCount: postmanData.item ? countRequests(postmanData.item) : 0
    })

    // Update user collection count
    await user.incrementCollections()

    return NextResponse.json({
      success: true,
      collection: collection.toJSON()
    }, { status: 201 })

  } catch (error) {
    console.error('Create collection error:', error)
    return NextResponse.json(
      { error: 'Failed to create collection' },
      { status: 500 }
    )
  }
}

function countRequests(items) {
  let count = 0
  for (const item of items) {
    if (item.request) {
      count++
    } else if (item.item && Array.isArray(item.item)) {
      count += countRequests(item.item)
    }
  }
  return count
}