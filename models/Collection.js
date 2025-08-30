import mongoose from 'mongoose'
import { connectToDatabase } from '../lib/mongodb'

const collectionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    default: '',
    trim: true
  },
  postmanData: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  fileUrl: {
    type: String,
    required: true
  },
  fileId: {
    type: String,
    required: true
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  slug: {
    type: String,
    required: true,
    lowercase: true
  },
  requestCount: {
    type: Number,
    default: 0,
    min: 0
  },
  views: {
    type: Number,
    default: 0,
    min: 0
  }
}, {
  timestamps: true
})

collectionSchema.index({ userId: 1, createdAt: -1 })
collectionSchema.index({ slug: 1 }, { unique: true })
collectionSchema.index({ isPublic: 1, createdAt: -1 })

collectionSchema.methods.getPublicUrl = function() {
  return `/docs/${this.slug}`
}

collectionSchema.methods.incrementViews = async function() {
  this.views += 1
  return await this.save()
}

collectionSchema.methods.toJSON = function() {
  const collectionObject = this.toObject()
  collectionObject.id = collectionObject._id
  collectionObject.publicUrl = this.getPublicUrl()
  delete collectionObject._id
  delete collectionObject.__v
  return collectionObject
}

collectionSchema.statics.findBySlug = async function(slug) {
  await connectToDatabase()
  return await this.findOne({ slug: slug.toLowerCase() }).populate('userId', 'name email')
}

collectionSchema.statics.findByUserId = async function(userId, options = {}) {
  await connectToDatabase()
  
  const {
    limit = 10,
    skip = 0,
    sortBy = 'createdAt',
    sortOrder = -1
  } = options
  
  const sort = {}
  sort[sortBy] = sortOrder
  
  return await this.find({ userId })
    .sort(sort)
    .limit(limit)
    .skip(skip)
    .select('-postmanData')
}

collectionSchema.statics.countByUserId = async function(userId) {
  await connectToDatabase()
  return await this.countDocuments({ userId })
}

collectionSchema.statics.generateSlug = function(name) {
  const baseSlug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '')
    .substring(0, 50)
  
  const randomSuffix = Math.random().toString(36).substring(7)
  return `${baseSlug}-${randomSuffix}`
}

collectionSchema.statics.createCollection = async function(collectionData) {
  await connectToDatabase()
  
  const collection = new this({
    ...collectionData,
    slug: this.generateSlug(collectionData.name)
  })
  
  return await collection.save()
}

collectionSchema.statics.getPublicCollections = async function(options = {}) {
  await connectToDatabase()
  
  const {
    limit = 20,
    skip = 0
  } = options
  
  return await this.find({ isPublic: true })
    .populate('userId', 'name')
    .sort({ createdAt: -1 })
    .limit(limit)
    .skip(skip)
    .select('-postmanData')
}

const Collection = mongoose.models.Collection || mongoose.model('Collection', collectionSchema)

export default Collection