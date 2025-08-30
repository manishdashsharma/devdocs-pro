import mongoose from 'mongoose'
import { connectToDatabase } from '../lib/mongodb'

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  name: {
    type: String,
    required: true
  },
  image: {
    type: String,
    default: null
  },
  provider: {
    type: String,
    required: true,
    enum: ['github', 'google']
  },
  providerId: {
    type: String,
    required: true
  },
  plan: {
    type: String,
    enum: ['free', 'pro', 'enterprise'],
    default: 'free'
  },
  collectionsCount: {
    type: Number,
    default: 0,
    min: 0
  }
}, {
  timestamps: true
})

userSchema.methods.canAddCollection = function() {
  const limits = {
    free: 1,
    pro: 10,
    enterprise: Infinity
  }
  
  return this.collectionsCount < limits[this.plan]
}

userSchema.methods.getRemainingCollections = function() {
  const limits = {
    free: 1,
    pro: 10,
    enterprise: Infinity
  }
  
  const limit = limits[this.plan]
  return limit === Infinity ? Infinity : Math.max(0, limit - this.collectionsCount)
}

userSchema.methods.incrementCollections = async function() {
  this.collectionsCount += 1
  return await this.save()
}

userSchema.methods.decrementCollections = async function() {
  this.collectionsCount = Math.max(0, this.collectionsCount - 1)
  return await this.save()
}

userSchema.methods.toJSON = function() {
  const userObject = this.toObject()
  userObject.id = userObject._id
  delete userObject._id
  delete userObject.__v
  return userObject
}

userSchema.statics.findByEmail = async function(email) {
  await connectToDatabase()
  return await this.findOne({ email: email.toLowerCase() })
}

userSchema.statics.createUser = async function(userData) {
  await connectToDatabase()
  
  const user = new this({
    ...userData,
    email: userData.email.toLowerCase(),
    plan: 'free',
    collectionsCount: 0
  })
  
  return await user.save()
}

const User = mongoose.models.User || mongoose.model('User', userSchema)

export default User