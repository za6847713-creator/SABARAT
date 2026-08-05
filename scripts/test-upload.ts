import { processImage, ensureUploadDir } from '../src/lib/media'
import { existsSync } from 'fs'
import sharp from 'sharp'

async function test() {
  // Create a test image
  const testBuffer = await sharp({
    create: {
      width: 100,
      height: 100,
      channels: 3,
      background: { r: 0, g: 102, b: 255 }
    }
  }).png().toBuffer()

  const testFile = new File([testBuffer], 'test.png', { type: 'image/png' })
  console.log('Test file created:', testFile.name, testFile.size, 'bytes')

  const uploadDir = await ensureUploadDir('images')
  console.log('Upload dir:', uploadDir, 'exists:', existsSync(uploadDir))

  const result = await processImage(testFile, uploadDir)
  console.log('Result:', result)
  console.log('File exists:', existsSync('/home/z/my-project/public' + result.url))
}

test().catch(console.error).finally(() => process.exit(0))
