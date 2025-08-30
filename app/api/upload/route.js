import { NextResponse } from 'next/server'
import { auth } from '../../../auth'
import { Collection, User } from '../../../models'
import { connectToDatabase } from '../../../lib/mongodb'
import { uploadFile } from '../../../lib/imagekit'
import { PostmanParser } from '../../../lib/postman-parser'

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
        { 
          error: 'Collection limit reached for your plan',
          currentCount: user.collectionsCount,
          limit: user.plan === 'free' ? 1 : user.plan === 'pro' ? 10 : 'unlimited'
        },
        { status: 403 }
      )
    }

    const formData = await request.formData()
    const file = formData.get('file')
    const name = formData.get('name')
    const description = formData.get('description') || ''
    const isPublic = formData.get('isPublic') === 'true'

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    // Validate file type
    if (!file.name.endsWith('.json')) {
      return NextResponse.json({ 
        error: 'Invalid file type. Please upload a JSON file.' 
      }, { status: 400 })
    }

    // Check file size (max 10MB)
    const maxSize = 10 * 1024 * 1024 // 10MB
    if (file.size > maxSize) {
      return NextResponse.json({ 
        error: 'File too large. Maximum size is 10MB.' 
      }, { status: 400 })
    }

    // Read and parse JSON
    let postmanData
    try {
      const fileContent = await file.text()
      postmanData = JSON.parse(fileContent)
    } catch (error) {
      return NextResponse.json({ 
        error: 'Invalid JSON file. Please check the file format.' 
      }, { status: 400 })
    }

    // Validate Postman collection structure
    const validation = PostmanParser.validate(postmanData)
    if (!validation.valid) {
      console.error('Validation failed:', {
        valid: validation.valid,
        message: validation.message,
        hasInfo: !!postmanData.info,
        hasName: !!postmanData.info?.name,
        nameValue: postmanData.info?.name,
        hasItem: !!postmanData.item,
        itemCount: postmanData.item?.length
      })
      return NextResponse.json({ 
        error: `Invalid Postman collection: ${validation.message}` 
      }, { status: 400 })
    }

    // Extract metadata
    const metadata = PostmanParser.extractMetadata(postmanData)
    
    // Use provided name or fall back to collection name
    const collectionName = name || metadata.name

    // Sanitize data for storage (remove sensitive information)
    const sanitizedData = PostmanParser.sanitizeForWeb(postmanData)

    // Upload file to ImageKit
    let uploadResult
    try {
      const fileName = `${user._id}-${Date.now()}-${file.name}`
      uploadResult = await uploadFile(
        Buffer.from(await file.arrayBuffer()),
        fileName,
        'collections'
      )
    } catch (error) {
      console.error('ImageKit upload error:', error)
      return NextResponse.json({ 
        error: 'Failed to upload file. Please try again.' 
      }, { status: 500 })
    }

    // Create collection in database
    try {
      const collection = await Collection.createCollection({
        userId: user._id,
        name: collectionName,
        description,
        postmanData: sanitizedData,
        fileUrl: uploadResult.url,
        fileId: uploadResult.fileId,
        isPublic,
        requestCount: metadata.requestCount
      })

      // Update user collection count
      await user.incrementCollections()

      // Return success response with collection data
      return NextResponse.json({
        success: true,
        message: 'Collection uploaded successfully',
        collection: {
          ...collection.toJSON(),
          metadata
        }
      }, { status: 201 })

    } catch (error) {
      console.error('Database save error:', error)
      
      // Clean up uploaded file if database save fails
      try {
        const { deleteFile } = await import('../../../lib/imagekit')
        await deleteFile(uploadResult.fileId)
      } catch (cleanupError) {
        console.error('Failed to cleanup file:', cleanupError)
      }

      return NextResponse.json({ 
        error: 'Failed to save collection. Please try again.' 
      }, { status: 500 })
    }

  } catch (error) {
    console.error('Upload API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// Validate endpoint - for validating files before upload
export async function PUT(request) {
  try {
    const session = await auth()
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { jsonData } = body

    if (!jsonData) {
      return NextResponse.json({ error: 'No JSON data provided' }, { status: 400 })
    }

    // Validate Postman collection structure
    const validation = PostmanParser.validate(jsonData)
    if (!validation.valid) {
      console.error('PUT Validation failed:', {
        valid: validation.valid,
        message: validation.message,
        hasInfo: !!jsonData.info,
        hasName: !!jsonData.info?.name,
        nameValue: jsonData.info?.name,
        hasItem: !!jsonData.item,
        itemCount: jsonData.item?.length
      })
      return NextResponse.json({ 
        valid: false,
        error: validation.message 
      }, { status: 200 })
    }

    // Extract metadata for preview
    const metadata = PostmanParser.extractMetadata(jsonData)
    
    return NextResponse.json({
      valid: true,
      metadata,
      message: 'Valid Postman collection'
    })

  } catch (error) {
    console.error('Validation API error:', error)
    console.error('Error stack:', error.stack)
    console.error('Error message:', error.message)
    return NextResponse.json({
      valid: false,
      error: `Failed to validate collection: ${error.message}`
    }, { status: 500 })
  }
}