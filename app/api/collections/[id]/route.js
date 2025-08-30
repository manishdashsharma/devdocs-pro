import { NextResponse } from 'next/server'
import { auth } from '../../../../auth'
import { Collection, User } from '../../../../models'
import { connectToDatabase } from '../../../../lib/mongodb'
import { deleteFile } from '../../../../lib/imagekit'

export async function GET(request, { params }) {
  try {
    const { id } = params
    
    await connectToDatabase()
    
    const collection = await Collection.findById(id).populate('userId', 'name email')
    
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

    const response = {
      ...collection.toJSON(),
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
    console.error('Get collection error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch collection' },
      { status: 500 }
    )
  }
}

export async function PUT(request, { params }) {
  try {
    const session = await auth()
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = params
    await connectToDatabase()
    
    const collection = await Collection.findById(id)
    
    if (!collection) {
      return NextResponse.json({ error: 'Collection not found' }, { status: 404 })
    }

    const user = await User.findByEmail(session.user.email)
    if (!user || !collection.userId.equals(user._id)) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 })
    }

    const body = await request.json()
    const { name, description, isPublic } = body

    const updateData = {}
    if (name !== undefined) updateData.name = name
    if (description !== undefined) updateData.description = description
    if (isPublic !== undefined) updateData.isPublic = isPublic

    if (name && name !== collection.name) {
      // Generate new slug if name changed
      updateData.slug = Collection.generateSlug(name)
    }

    await collection.updateOne(updateData)
    
    const updatedCollection = await Collection.findById(id)

    return NextResponse.json({
      success: true,
      collection: updatedCollection.toJSON()
    })

  } catch (error) {
    console.error('Update collection error:', error)
    return NextResponse.json(
      { error: 'Failed to update collection' },
      { status: 500 }
    )
  }
}

export async function DELETE(request, { params }) {
  try {
    const session = await auth()
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = params
    await connectToDatabase()
    
    const collection = await Collection.findById(id)
    
    if (!collection) {
      return NextResponse.json({ error: 'Collection not found' }, { status: 404 })
    }

    const user = await User.findByEmail(session.user.email)
    if (!user || !collection.userId.equals(user._id)) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 })
    }

    // Delete file from ImageKit
    try {
      if (collection.fileId) {
        await deleteFile(collection.fileId)
      }
    } catch (error) {
      console.error('Failed to delete file from ImageKit:', error)
      // Continue with collection deletion even if file deletion fails
    }

    // Delete collection from database
    await Collection.findByIdAndDelete(id)

    // Update user collection count
    await user.decrementCollections()

    return NextResponse.json({
      success: true,
      message: 'Collection deleted successfully'
    })

  } catch (error) {
    console.error('Delete collection error:', error)
    return NextResponse.json(
      { error: 'Failed to delete collection' },
      { status: 500 }
    )
  }
}