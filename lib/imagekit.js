import ImageKit from 'imagekit'

if (!process.env.IMAGEKIT_PUBLIC_KEY || !process.env.IMAGEKIT_PRIVATE_KEY || !process.env.IMAGEKIT_URL_ENDPOINT) {
  throw new Error('Missing ImageKit environment variables')
}

const imagekit = new ImageKit({
  publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
  urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT
})

export default imagekit

export async function uploadFile(file, fileName, folder = 'collections') {
  try {
    const result = await imagekit.upload({
      file: file,
      fileName: fileName,
      folder: `devdocspro/${folder}`,
      useUniqueFileName: true,
      tags: ['postman', 'collection']
    })
    return result
  } catch (error) {
    console.error('ImageKit upload error:', error)
    throw error
  }
}

export async function deleteFile(fileId) {
  try {
    await imagekit.deleteFile(fileId)
    return true
  } catch (error) {
    console.error('ImageKit delete error:', error)
    throw error
  }
}